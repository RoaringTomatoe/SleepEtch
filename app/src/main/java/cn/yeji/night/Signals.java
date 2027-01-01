package cn.yeji.night;

import android.app.AppOpsManager;
import android.app.usage.*;
import android.content.*;
import android.database.*;
import android.database.sqlite.*;
import android.os.*;
import java.io.Writer;
import org.json.JSONObject;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;
import static android.app.usage.UsageEvents.Event.*;

final class Signals extends SQLiteOpenHelper {
    static final ExecutorService IO = Executors.newSingleThreadExecutor();
    static final long DAY = 86400000L;
    private final Context app;

    Signals(Context c) {
        super(c.getApplicationContext(), "night.db", null, 3);
        app = c.getApplicationContext();
    }
    @Override public void onCreate(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE hours(h INTEGER PRIMARY KEY, data BLOB NOT NULL)");
    }
    @Override public void onUpgrade(SQLiteDatabase db,int from,int to) {
        // SQLiteOpenHelper wraps the entire migration in a transaction.
        if(from<3){
            onCreate(db);
            try(Cursor c=db.rawQuery("SELECT DISTINCT t,kind FROM signals ORDER BY t,kind",null);
                HourStore dst=new HourStore(db)){
                while(c.moveToNext())dst.insert(c.getLong(0),c.getInt(1));
            }
            db.execSQL("DROP TABLE signals");
        }
    }
    @Override public void onOpen(SQLiteDatabase db) {
        Transfer.finish(app,db);
        // Reclaim unused pages after a table migration, not on ordinary syncs.
        long free=DatabaseUtils.longForQuery(db,"PRAGMA freelist_count",null);
        if(!db.isReadOnly() && free>=32 && free*3>DatabaseUtils.longForQuery(db,"PRAGMA page_count",null)){
            try {db.execSQL("VACUUM");} catch(SQLiteException ignored) { /* Reuse the free pages. */ }
        }
    }
    @Override public void onConfigure(SQLiteDatabase db) {
        super.onConfigure(db);
        try(Cursor c=db.rawQuery("PRAGMA secure_delete=ON",null)) { c.moveToFirst(); }
    }

    static boolean allowed(Context c) {
        AppOpsManager ops = c.getSystemService(AppOpsManager.class);
        return ops.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS,
                android.os.Process.myUid(), c.getPackageName()) == AppOpsManager.MODE_ALLOWED;
    }

    // Only timestamp and event category go to storage. Package names are never requested here.
    boolean successful;
    long readAt;
    String scan(long opened, boolean foreground) throws Exception {
        return scan(opened,foreground,false);
    }
    String scan(long opened, boolean foreground, boolean manual) throws Exception {
        long begin=SystemClock.elapsedRealtime();
        long now = System.currentTimeMillis();
        SharedPreferences p = app.getSharedPreferences("user",0);
        long floor = p.getLong("floor",0);
        long start = Math.max(floor, Math.max(now-8*DAY, p.getLong("synced",0)-900000));
        if (start>now) start = Math.max(floor,now-8*DAY);
        long lastBackfill=p.getLong("lastBackfill",0);
        boolean backfill=foreground && (manual || now<lastBackfill || now-lastBackfill>=6*3600000L);
        if(backfill)start=Math.max(floor,Math.min(start,now-(manual?8:2)*DAY));
        SQLiteDatabase db = getWritableDatabase();
        boolean access = allowed(app);
        boolean setup=p.contains("state");
        boolean available = false;
        UsageStatsManager usage = app.getSystemService(UsageStatsManager.class);
        db.beginTransaction();
        try {
          try (HourStore q=new HourStore(db)) {
            q.expire(now-33*DAY);
            if(access && setup && start<=now) {
                // Keep each binder response small, including on phones with dense event histories.
                for(long slice=start;slice<=now;slice+=6*3600000L){
                UsageEvents list = usage.queryEvents(slice,Math.min(slice+6*3600000L,now+1));
                if(list!=null) {
                    UsageEvents.Event e = new UsageEvents.Event();
                    while(list.hasNextEvent()) {
                        list.getNextEvent(e);
                        int k=e.getEventType();
                        switch(k) {
                            case ACTIVITY_RESUMED: case USER_INTERACTION: case KEYGUARD_HIDDEN:
                            case SCREEN_NON_INTERACTIVE: case KEYGUARD_SHOWN: case SHORTCUT_INVOCATION:
                            case SCREEN_INTERACTIVE: case DEVICE_SHUTDOWN: case DEVICE_STARTUP:
                                available=true;
                                q.insert(e.getTimeStamp()/1000*1000,k); break;
                            default: break;
                        }
                    }
                }
                }
                if(foreground){
                    // A real foreground entry can close a gap before Android flushes its event log.
                    if(opened>=floor && opened<=now) q.insert(opened/1000*1000,7);
                }
            }
          }
          db.setTransactionSuccessful();
        } finally { db.endTransaction(); }
        successful=available;
        readAt=now;
        if (available) p.edit().putLong("synced",now)
            .putLong("lastBackfill",backfill?now:lastBackfill)
            .putLong("lastReadMs",SystemClock.elapsedRealtime()-begin)
            .putString("lastOrigin",foreground?"foreground":"background").apply();
        if (!foreground) return null;
        // Delta-coded seconds, followed by the event kind. No intermediate object per event.
        StringBuilder result=new StringBuilder(8192);
        result.append("{now:").append(now).append(",access:").append(access)
              .append(",lastRead:").append(p.getLong("synced",0)).append(",start:").append(start)
              .append(",ready:").append(available).append(",ticks:[");
        long[] prev={0};
        HourStore.read(db,now,(t,kind)->{
            if(prev[0]!=0)result.append(',');
            result.append(t/1000-prev[0]).append(',').append(kind);
            prev[0]=t/1000;
        });
        return result.append("]}").toString();
    }

    // Write all retained data, including events that have no inferred record.
    void exportAll(Writer out, String summary) throws Exception {
        SharedPreferences p=app.getSharedPreferences("user",0);
        JSONObject header=new JSONObject()
          .put("format","yeji/1").put("version","1.0.0-rc2")
          .put("exportedAt",System.currentTimeMillis())
          .put("zone",java.util.TimeZone.getDefault().getID())
          .put("lastRead",p.getLong("synced",0))
          .put("lastReadMs",p.getLong("lastReadMs",-1)).put("lastOrigin",p.getString("lastOrigin",""))
          .put("readFrom",p.getLong("floor",0))
          .put("preferences",new JSONObject(p.getString("state","{}")))
          .put("appearance",new JSONObject(p.getString("look","{}")))
          .put("history",new JSONObject(summary))
          .put("columns",new org.json.JSONArray().put("unixMilliseconds").put("usageEventType"));
        String meta=header.toString(2);
        out.write(meta,0,meta.length()-1);
        out.write(",\"events\":[");
        boolean[] first={true};
        HourStore.read(getReadableDatabase(),Long.MAX_VALUE,(t,k)->{
            if(!first[0])out.write(',');
            out.write("["+t+","+k+"]");
            first[0]=false;
        });
        out.write("]}");
    }

    void erase() {
        SQLiteDatabase db=getWritableDatabase();
        db.delete("hours",null,null);
        try {db.execSQL("VACUUM");} catch(SQLiteException ignored) {}
        if(!app.getSharedPreferences("user",0).edit().clear()
            .putLong("floor",System.currentTimeMillis()).commit())throw new IllegalStateException();
    }
}
