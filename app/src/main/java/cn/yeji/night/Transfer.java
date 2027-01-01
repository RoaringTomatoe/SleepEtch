package cn.yeji.night;

import android.content.*;
import android.database.DatabaseUtils;
import android.database.sqlite.SQLiteDatabase;
import android.util.JsonReader;
import android.util.JsonToken;
import org.json.*;
import java.io.*;
import java.util.*;

/** Accept only a local, user-selected export on a new installation. Never trust derived history. */
final class Transfer {
    private static void require(boolean ok) throws IOException {
        if(!ok)throw new IOException("Invalid SleepEtch export");
    }
    private static Object read(JsonReader r,int depth,int[] left)throws Exception{
        require(depth<6 && --left[0]>=0);
        switch(r.peek()){
            case BEGIN_OBJECT:
                JSONObject o=new JSONObject();
                r.beginObject();
                while(r.hasNext())o.put(r.nextName(),read(r,depth+1,left));
                r.endObject();return o;
            case BEGIN_ARRAY:
                JSONArray a=new JSONArray();
                r.beginArray();
                while(r.hasNext())a.put(read(r,depth+1,left));
                r.endArray();return a;
            case NUMBER:return r.nextLong();
            case BOOLEAN:return r.nextBoolean();
            case STRING:return r.nextString();
            default:throw new IOException();
        }
    }
    private static String one(String value,String... allowed)throws IOException{
        require(Arrays.asList(allowed).contains(value));return value;
    }
    private static JSONObject clean(JSONObject raw)throws Exception{
        require(raw.getBoolean("done"));
        JSONObject p=new JSONObject().put("done",true);
        for(String key:new String[]{"from","to","workFrom","workTo"}){
            String t=raw.getString(key);
            require(t.matches("(?:[01][0-9]|2[0-3]):[0-5][0-9]"));p.put(key,t);
        }
        require(!p.getString("from").equals(p.getString("to")));
        p.put("dayMode",one(raw.getString("dayMode"),"ask","work","nap"));
        int min=raw.getInt("min");require(Arrays.asList(20,30,45,60,90).contains(min));p.put("min",min);
        JSONObject nights=raw.getJSONObject("nights"),out=new JSONObject();
        for(Iterator<String> it=nights.keys();it.hasNext();){
            String key=it.next();require(key.matches("[0-9]{4}-[0-9]{2}-[0-9]{2}"));
            out.put(key,one(nights.getString(key),"asked","awake","fixed"));
        }
        p.put("nights",out);
        int goal=raw.optInt("goal",480);
        if (goal>=360 && goal<=540 && goal%60==0) p.put("goal",goal);
        p.put("quiet",raw.optBoolean("quiet")).put("classic",raw.optBoolean("classic"));
        p.put("haptics",raw.optBoolean("haptics",true)).put("solar",raw.optBoolean("solar",true));
        if(raw.optBoolean("keepYear")){
            JSONObject days=raw.optJSONObject("diary"),cleaned=new JSONObject();
            if(days!=null){
                require(days.length()<=900);
                for(Iterator<String> it=days.keys();it.hasNext();){
                    String k=it.next();
                    require(java.time.LocalDate.parse(k).toString().equals(k));
                    JSONArray d=days.getJSONArray(k);
                    require(d.length()==4 && d.getInt(0)>0 && d.getInt(0)<=3000);
                    for(int a=1;a<=3;a++)require(d.getInt(a)>=0 && d.getInt(a)<1440);
                    cleaned.put(k,new JSONArray().put(d.getInt(0)).put(d.getInt(1)).put(d.getInt(2)).put(d.getInt(3)));
                }
            }
            p.put("keepYear",true).put("diary",cleaned);
        }
        JSONArray edits=raw.getJSONArray("edits"),list=new JSONArray();
        for(int i=0;i<edits.length();i++){
            JSONObject x=edits.getJSONObject(i),y=new JSONObject();
            long a=x.getLong("a"),b=x.getLong("b");
            require(a>0 && b>a && b-a<=86400000L && b<10000000000000L);
            y.put("a",a).put("b",b).put("fixed",true).put("manual",x.optBoolean("manual"));
            y.put("kind",one(x.getString("kind"),"sleep","standby","ask","active"));
            y.put("reason",one(x.optString("reason","manual"),"manual","workHint","napHint","light","outside","weak","short","long","usual","restart"));
            for(String k:new String[]{"origA","origB","checks","later","block"})if(x.has(k))y.put(k,x.getLong(k));
            for(String k:new String[]{"strong","dark","inRange","explicit"})if(x.has(k))y.put(k,x.getBoolean(k));
            list.put(y);
        }
        return p.put("edits",list);
    }
    static void restore(Context context,Signals store,InputStream in)throws Exception{
        SharedPreferences prefs=context.getSharedPreferences("user",0);
        SQLiteDatabase db=store.getWritableDatabase();
        require(!prefs.contains("state") && DatabaseUtils.queryNumEntries(db,"hours")==0);
        long now=System.currentTimeMillis(),floor=0,prev=0;
        String format="",version="";
        boolean seen=false;
        JSONObject state=null,style=null;
        db.beginTransaction();
        try{
            try(JsonReader r=new JsonReader(new InputStreamReader(in,"UTF-8"));HourStore dst=new HourStore(db)){
                r.beginObject();
                while(r.hasNext()){
                    switch(r.nextName()){
                        case "format":format=r.nextString();break;
                        case "version":version=r.nextString();break;
                        case "readFrom":floor=r.nextLong();break;
                        case "preferences":state=clean((JSONObject)read(r,0,new int[]{180000}));break;
                        case "appearance":style=(JSONObject)read(r,0,new int[]{20});break;
                        case "events":
                            require(!seen);seen=true;r.beginArray();
                            while(r.hasNext()){
                                r.beginArray();long t=r.nextLong();int k=r.nextInt();r.endArray();
                                require(t>=prev && t>0 && t<=now+Signals.DAY);
                                prev=t;Hour.key(t,k);
                                if(t>=now-33*Signals.DAY)dst.insert(t,k);
                            }
                            r.endArray();break;
                        default:r.skipValue();
                    }
                }
                r.endObject();require(r.peek()==JsonToken.END_DOCUMENT);
            }
            require("yeji/1".equals(format) && seen && state!=null && style!=null && floor>=0 && floor<=now);
            one(version,"0.4.0","0.5.0","0.5.1","0.5.2","0.5.3","0.6.0","1.0.0-rc1","1.0.0-rc2");
            String theme=one(style.optString("theme","auto"),"auto","night","day");
            String lang=one(style.optString("lang","auto"),"auto","zh-Hans","zh-Hant","en","ja","ko","fr","de","it","es-ES","pt-BR","pl","ru");
            String look=new JSONObject().put("theme",theme).put("lang",lang).put("languageConfirmed",true).toString();
            require(state.toString().length()<2000000 && !prefs.contains("state"));
            // Keep settings with the imported events until SharedPreferences has committed.
            db.execSQL("CREATE TABLE pending_import(state TEXT, look TEXT, floor INTEGER)");
            db.execSQL("INSERT INTO pending_import VALUES(?,?,?)",new Object[]{state.toString(),look,floor});
            db.setTransactionSuccessful();
        }finally{db.endTransaction();}
        finish(context,db);
    }
    static void finish(Context context,SQLiteDatabase db){
        if(DatabaseUtils.longForQuery(db,"SELECT count(*) FROM sqlite_master WHERE name='pending_import'",null)==0)return;
        try(android.database.Cursor c=db.rawQuery("SELECT state,look,floor FROM pending_import",null)){
            if(!c.moveToFirst() || !context.getSharedPreferences("user",0).edit()
                .putString("state",c.getString(0)).putString("look",c.getString(1)).putLong("floor",c.getLong(2)).commit())
                throw new IllegalStateException();
        }
        db.execSQL("DROP TABLE pending_import");
    }
}
