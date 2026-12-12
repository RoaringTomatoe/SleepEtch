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
        super(c.getApplicationContext(), "night.db", null, 2);
        app = c.getApplicationContext();
    }
    @Override public void onCreate(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE signals(t INTEGER NOT NULL, kind INTEGER NOT NULL, PRIMARY KEY(t,kind)) WITHOUT ROWID");
    }
    @Override public void onUpgrade(SQLiteDatabase db,int from,int to) {
        if(from<2){
            db.execSQL("ALTER TABLE signals RENAME TO legacy");
            onCreate(db);
            db.execSQL("INSERT OR IGNORE INTO signals SELECT t,kind FROM legacy");
            db.execSQL("DROP TABLE legacy");
        }
    }
    @Override public void onOpen(SQLiteDatabase db) {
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
        long begin=SystemClock.elapsedRealtime();
        long now = System.currentTimeMillis();
        SharedPreferences p = app.getSharedPreferences("user",0);
        long floor = p.getLong("floor",0);
        long start = Math.max(floor, Math.max(now-5*DAY, p.getLong("synced",0)-900000));
        if (start>now) start = Math.max(floor,now-5*DAY);
        SQLiteDatabase db = getWritableDatabase();
        boolean access = allowed(app);
        boolean setup=p.contains("state");
        boolean available = false;
        UsageStatsManager usage = app.getSystemService(UsageStatsManager.class);
        db.beginTransaction();
        try (SQLiteStatement q = db.compileStatement("INSERT OR IGNORE INTO signals VALUES(?,?)")) {
            db.delete("signals","t<?", new String[]{String.valueOf(now-33*DAY)});
            if(access && setup && start<=now) {
                UsageEvents list = usage.queryEvents(start, now+1);
                if(list!=null) {
                    available = true;
                    UsageEvents.Event e = new UsageEvents.Event();
                    while(list.hasNextEvent()) {
                        list.getNextEvent(e);
                        int k=e.getEventType();
                        switch(k) {
                            case ACTIVITY_RESUMED: case USER_INTERACTION: case KEYGUARD_HIDDEN:
                            case SCREEN_NON_INTERACTIVE: case KEYGUARD_SHOWN: case SHORTCUT_INVOCATION:
                            case SCREEN_INTERACTIVE: case DEVICE_SHUTDOWN: case DEVICE_STARTUP:
                                insert(q,e.getTimeStamp(),k); break;
                            default: break;
                        }
                    }
                    // A real foreground entry can close a gap before Android flushes its event log.
                    if(foreground && opened>=floor) insert(q,opened,7);
                }
            }
            db.setTransactionSuccessful();
        } finally { db.endTransaction(); }
        successful=available;
        readAt=now;
        if (available) p.edit().putLong("synced",now)
            .putLong("lastReadMs",SystemClock.elapsedRealtime()-begin)
            .putString("lastOrigin",foreground?"foreground":"background").apply();
        if (!foreground) return null;
        // Delta-coded seconds, followed by the event kind. No intermediate object per event.
        StringBuilder result=new StringBuilder(8192);
        result.append("{now:").append(now).append(",access:").append(access)
              .append(",ready:").append(available).append(",ticks:[");
        long prev=0;
        try(Cursor c = db.rawQuery("SELECT t,kind FROM signals WHERE t<=? ORDER BY t,kind",
                new String[]{Long.toString(now)})) {
            while(c.moveToNext()) {
                long second=c.getLong(0)/1000;
                if(prev!=0) result.append(',');
                result.append(second-prev).append(',').append(c.getInt(1));
                prev=second;
            }
        }
        return result.append("]}").toString();
    }

    // Write all retained data, including events that have no inferred record.
    void exportAll(Writer out, String summary) throws Exception {
        SharedPreferences p=app.getSharedPreferences("user",0);
        JSONObject header=new JSONObject()
          .put("format","yeji/1").put("version","0.4.0")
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
        try(Cursor c=getReadableDatabase().rawQuery("SELECT t,kind FROM signals ORDER BY t,kind",null)){
            while(c.moveToNext()){
                if(!c.isFirst())out.write(',');
                out.write("["+c.getLong(0)+","+c.getInt(1)+"]");
            }
        }
        out.write("]}");
    }

    private void insert(SQLiteStatement q,long t,int k) {
        q.bindLong(1,t/1000*1000);
        q.bindLong(2,k);
        q.executeInsert();
    }
    void erase() {
        SQLiteDatabase db=getWritableDatabase();
        db.delete("signals",null,null);
        try {db.execSQL("VACUUM");} catch(SQLiteException ignored) {}
        if(!app.getSharedPreferences("user",0).edit().clear()
            .putLong("floor",System.currentTimeMillis()).commit())throw new IllegalStateException();
    }
}
