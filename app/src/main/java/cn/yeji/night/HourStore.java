package cn.yeji.night;

import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import java.util.Arrays;

/** One-hour write buffer. Call inside a transaction. Late or repeated events merge with existing rows. */
final class HourStore implements AutoCloseable {
    private final SQLiteDatabase db;
    private long current=-1;
    private Hour pending;
    private byte[] old;
    private long cutoff;
    HourStore(SQLiteDatabase db){this.db=db;}
    void expire(long floor){
        cutoff=floor;
        db.delete("hours","h<?",new String[]{Long.toString(floor/Hour.MS)});
        load(floor/Hour.MS);
        pending.trim(floor);
    }
    void insert(long t,int k){
        if(t<cutoff)return;
        load(t/Hour.MS);
        pending.add(t,k);
    }
    private void load(long h){
        if(current==h)return;
        close();
        pending=new Hour();
        try(Cursor c=db.rawQuery("SELECT data FROM hours WHERE h=?",new String[]{Long.toString(h)})){
            old=c.moveToFirst()?c.getBlob(0):null;
            if(old!=null)pending.merge(old);
        }
        current=h;
    }
    @Override public void close(){
        if(current<0)return;
        byte[] value=pending.pack();
        if(value.length==0){
            if(old!=null)db.delete("hours","h=?",new String[]{Long.toString(current)});
        }else if(!Arrays.equals(old,value)){
            db.execSQL("INSERT OR REPLACE INTO hours(h,data) VALUES(?,?)",new Object[]{current,value});
        }
        current=-1;
    }
    static void read(SQLiteDatabase db,long until,Hour.Sink sink) throws java.io.IOException{
        try(Cursor c=db.rawQuery("SELECT h,data FROM hours WHERE h<=? ORDER BY h",
                new String[]{Long.toString(until/Hour.MS)})){
            while(c.moveToNext())Hour.read(c.getLong(0),c.getBlob(1),until,sink);
        }
    }
}
