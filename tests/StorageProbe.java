package cn.yeji.night;

import android.app.Activity;
import android.os.Bundle;
import android.database.sqlite.SQLiteDatabase;
import android.database.DatabaseUtils;
import org.json.*;
import java.io.*;
import java.nio.charset.StandardCharsets;

// Only include in a disposable test application with this package id.
public final class StorageProbe extends Activity {
    static void check(boolean b){ if(!b)throw new AssertionError(); }
    static ByteArrayInputStream json(JSONObject x){return new ByteArrayInputStream(x.toString().getBytes(StandardCharsets.UTF_8));}
    @Override public void onCreate(Bundle b){
        super.onCreate(b);
        if(!"cn.yeji.storageprobe".equals(getPackageName()))throw new AssertionError();
        Signals.IO.execute(()->{
            try{runTest();android.util.Log.i("StorageProbe","PASS");}
            catch(Throwable e){android.util.Log.e("StorageProbe","FAIL",e);}
            finally{runOnUiThread(this::finish);}
        });
    }
    void runTest()throws Exception{
        long t=System.currentTimeMillis()/1000*1000-3600000L;
        deleteDatabase("night.db");
        getSharedPreferences("user",0).edit().clear().commit();
        try(SQLiteDatabase old=openOrCreateDatabase("night.db",0,null)){
            old.execSQL("CREATE TABLE signals(t INTEGER NOT NULL, kind INTEGER NOT NULL, PRIMARY KEY(t,kind)) WITHOUT ROWID");
            old.execSQL("INSERT INTO signals VALUES(?,7),(?,16),(?,18)",new Object[]{t,t,t+5000});
            old.setVersion(2);
        }
        try(Signals store=new Signals(this)){
            SQLiteDatabase db=store.getWritableDatabase();
            check(db.getVersion()==3);
            check(new JSONObject(Storage.report(this,store)).getInt("events")==3);
            store.erase();
            JSONObject p=new JSONObject().put("from","23:00").put("to","08:00").put("done",true).put("min",45)
                .put("dayMode","nap").put("workFrom","09:00").put("workTo","18:00").put("nights",new JSONObject())
                .put("edits",new JSONArray().put(new JSONObject().put("a",t-3600000).put("b",t).put("kind","sleep").put("fixed",true)));
            JSONArray events=new JSONArray();
            for(int i=0;i<30000;i++)events.put(new JSONArray().put(t-(30000-i)*12000L).put(i%2==0?7:16));
            events.put(new JSONArray().put(t).put(1)).put(new JSONArray().put(t).put(18));
            JSONObject input=new JSONObject().put("format","yeji/1").put("version","0.4.0").put("preferences",p)
                .put("appearance",new JSONObject().put("lang","zh-Hans").put("theme","night")).put("events",events);
            JSONObject invalid=new JSONObject().put("format","yeji/1").put("events",new JSONArray().put(events.get(0)).put(new JSONArray().put(t).put(99)));
            try{Transfer.restore(this,store,json(invalid));throw new AssertionError();}catch(IllegalArgumentException expected){}
            check(DatabaseUtils.queryNumEntries(db,"hours")==0);
            Transfer.restore(this,store,json(input));
            check(store.scan(t,true).contains(",0,18]"));
            WidgetSnapshot.rebuild(this,store,System.currentTimeMillis());
            StringWriter writer=new StringWriter();
            store.exportAll(writer,"{}");
            JSONObject out=new JSONObject(writer.toString());
            check(out.getJSONArray("events").toString().equals(events.toString()));
            check(out.getJSONObject("preferences").getJSONArray("edits").length()==1);
            check(out.getJSONObject("appearance").getString("theme").equals("night"));
            android.util.Log.i("StorageProbe",Storage.report(this,store));
            try{Transfer.restore(this,store,json(input));throw new AssertionError();}catch(IOException expected){}
            store.erase();
            check(DatabaseUtils.queryNumEntries(db,"hours")==0);
        }
    }
}
