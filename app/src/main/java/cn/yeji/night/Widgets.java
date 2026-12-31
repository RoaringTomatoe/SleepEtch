package cn.yeji.night;

import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.graphics.*;
import android.os.Bundle;
import android.widget.RemoteViews;
import org.json.*;
import java.io.*;
import java.time.LocalDate;
import java.util.Locale;

/** Standard launcher widgets. Render only the last computed summary, never app names. */
public class Widgets extends AppWidgetProvider {
    public static final class Week extends Widgets {}
    private static final Class<?>[] TYPES={Widgets.class,Week.class};

    public static void refresh(Context context) {
        Context app=context.getApplicationContext();
        Signals.IO.execute(()->refreshNow(app));
    }
    static boolean present(Context c){
        AppWidgetManager m=AppWidgetManager.getInstance(c);
        for(Class<?> cl:TYPES)if(m.getAppWidgetIds(new ComponentName(c,cl)).length>0)return true;
        return false;
    }
    static void refreshNow(Context app){
            AppWidgetManager m=AppWidgetManager.getInstance(app);
            for(Class<?> type:TYPES){
                int[] ids=m.getAppWidgetIds(new ComponentName(app,type));
                for(int id:ids)update(app,m,id,type==Week.class);
            }
    }
    @Override public void onDisabled(Context c){
        SyncJob.schedule(c);
    }
    @Override public void onUpdate(Context c,AppWidgetManager m,int[] ids) {
        SyncJob.schedule(c);
        renderAsync(c,m,ids);
    }
    @Override public void onAppWidgetOptionsChanged(Context c,AppWidgetManager m,int id,Bundle b){
        renderAsync(c,m,new int[]{id});
    }
    private void renderAsync(Context c,AppWidgetManager m,int[] ids){
        PendingResult token=goAsync();
        boolean wide=this instanceof Week;
        Signals.IO.execute(()->{
            try { for(int id:ids)update(c,m,id,wide); }
            finally { if(token!=null)token.finish(); }
        });
    }
    static void update(Context c,AppWidgetManager m,int id,boolean wide){
        try {
            Bundle opts=m.getAppWidgetOptions(id);
            boolean land=c.getResources().getConfiguration().orientation==2;
            int width=opts.getInt(land?AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH:AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH);
            int height=opts.getInt(land?AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT:AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
            if(width<60)width=wide?310:150;
            if(height<50)height=150;
            JSONObject data=new JSONObject(c.getSharedPreferences("user",0).getString("widget","{}"));
            // Re-evaluate the color scheme even if this is a cached widget summary.
            data.put("light",SleepEtchApp.isLight(c));
            RemoteViews rv=new RemoteViews(c.getPackageName(),R.layout.widget);
            Bitmap picture=paint(c,wide,Math.min(530,width),Math.min(280,height),data);
            rv.setImageViewBitmap(R.id.face,picture);
            rv.setContentDescription(R.id.face,data.optString("description",c.getString(R.string.app_name)));
            Intent i=new Intent(c,MainActivity.class).setAction("cn.yeji.night.OPEN")
              .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
            rv.setOnClickPendingIntent(R.id.face,PendingIntent.getActivity(c,id,i,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT));
            m.updateAppWidget(id,rv);
        }catch(Exception e){android.util.Log.w("SleepEtch","Widget could not be rendered",e);}
    }
    private static Bitmap scene(Context c,boolean light)throws IOException{
        ByteArrayOutputStream bytes=new ByteArrayOutputStream();
        try(InputStream in=c.getAssets().open(light?"day.js":"sky.js")){
            byte[] buf=new byte[8192];int n;
            while((n=in.read(buf))>0)bytes.write(buf,0,n);
        }
        String src=bytes.toString("US-ASCII");
        byte[] raw=android.util.Base64.decode(src.substring(src.indexOf("base64,")+7,src.lastIndexOf("'")),android.util.Base64.DEFAULT);
        BitmapFactory.Options opt=new BitmapFactory.Options();opt.inSampleSize=2;
        return BitmapFactory.decodeByteArray(raw,0,raw.length,opt);
    }
    private static void label(Canvas g,Paint p,String s,float x,float y,float size,int color,float limit){
        p.setShader(null); p.setColor(color);p.setTextSize(size);
        float measured=p.measureText(s);
        if(measured>limit)p.setTextSize(size*limit/measured);
        g.drawText(s,x,y,p);
    }
    static Bitmap paint(Context c,boolean wide,int w,int h,JSONObject d)throws Exception{
        boolean light=d.optBoolean("light",false);
        float scale=Math.min(2.2f,Math.min(920f/w,540f/h));
        Bitmap dest=Bitmap.createBitmap(Math.round(w*scale),Math.round(h*scale),Bitmap.Config.ARGB_8888);
        Canvas g=new Canvas(dest); g.scale(scale,scale);
        Paint p=new Paint(Paint.ANTI_ALIAS_FLAG|Paint.FILTER_BITMAP_FLAG);
        Path clip=new Path();clip.addRoundRect(new RectF(0,0,w,h),21,21,Path.Direction.CW);g.clipPath(clip);
        int fg=light?0xff102e44:0xfff4faff;
        int base=light?0xffeaf8fd:0xff0a1428;
        int accent=light?0xff0e7976:0xff9aefd7;
        g.drawColor(base);
        Bitmap bg=scene(c,light);
        float skyWidth=Math.max(w,1.5f*h);
        RectF box=new RectF(w-skyWidth,0,w,h*1.16f);
        g.drawBitmap(bg,null,box,p);
        p.setShader(new LinearGradient(0,0,w,0,light?0xe4eaf9ff:0xe40b162b,light?0x20eaf9ff:0x100b162b,Shader.TileMode.CLAMP));
        g.drawRect(0,0,w,h,p);
        p.setShader(new LinearGradient(0,h*.46f,0,h,base&0xffffff,base,Shader.TileMode.CLAMP));
        g.drawRect(0,h*.46f,w,h,p);
        float u=Math.min(1.4f,Math.min(h/140f,w/(wide?260f:128f)));
        float pad=14*u;
        String brand=d.optString("title","夜迹");
        String stamp=d.optString("date","");
        String value=d.optString("value","—");
        String note=d.optString("note","");
        boolean pending=d.optBoolean("pending");
        float end=wide?w*.49f:w-pad;
        p.setTypeface(Typeface.create("sans-serif-medium",Typeface.NORMAL));
        label(g,p,brand+"  ·  "+stamp,pad,24*u,13*u,fg,w-2*pad);
        p.setTypeface(Typeface.create("sans-serif",Typeface.NORMAL));
        label(g,p,value,pad,h*.49f,33*u,fg,end-pad);
        // Thin local sleep-target track. No implied zero on days without data.
        JSONArray series=d.optJSONArray("week");
        JSONArray today=series==null?null:series.optJSONArray(6);
        if(today!=null && today.optInt(0,-1)>0){
            int goal=480;
            try{goal=new JSONObject(c.getSharedPreferences("user",0).getString("state","{}")).optInt("goal",480);}catch(Exception ignored){}
            float track=(end-pad)*.88f,y=h*.56f;
            p.setColor(light?0x22123948:0x28ffffff);
            g.drawRoundRect(pad,y,pad+track,y+3*u,2*u,2*u,p);
            p.setColor(accent);
            g.drawRoundRect(pad,y,pad+track*Math.min(1f,today.optInt(0)/Math.max(1f,goal)),y+3*u,2*u,2*u,p);
        }
        if(pending){
            p.setColor(light?0xffb06714:0xffffca91);g.drawCircle(w-15*u,17*u,4*u,p);
        }
        if(!note.isEmpty()){
            p.setColor(light?0xd9ffffff:0xc91a2943);
            g.drawRoundRect(pad-4*u,h-34*u,end,h-9*u,9*u,9*u,p);
            label(g,p,note,pad+2*u,h-17*u,12*u,fg,end-pad-6*u);
        }
        if(wide){
            float left=w*.52f, top=h*.32f, bottom=h-27*u;
            float cell=(w-left-pad)/7;
            p.setColor(light?0xeaf6fcfd:0xda14233e);
            g.drawRoundRect(left-6*u,top-7*u,w-8*u,h-8*u,13*u,13*u,p);
            JSONArray week=d.optJSONArray("week");
            int peak=540;
            if(week!=null)for(int i=0;i<week.length();i++)peak=Math.max(peak,week.optJSONArray(i).optInt(0,0));
            for(int i=0;i<7;i++){
                JSONArray a=week==null?null:week.optJSONArray(i);
                int min=a==null?-1:a.optInt(0,-1);
                float x=left+(i+.5f)*cell;
                float bar=Math.max(2*u,(bottom-top)*min/peak);
                p.setColor(min<0?(light?0xffaec4cb:0xff5a6982):i==6?accent:light?0xff71abc9:0xff94bee9);
                g.drawRoundRect(x-cell*.27f,bottom-bar,x+cell*.27f,bottom,3*u,3*u,p);
                p.setTextAlign(Paint.Align.CENTER);
                label(g,p,a==null?"·":a.optString(1),x,bottom+13*u,9*u,fg,cell*.95f);
                p.setTextAlign(Paint.Align.LEFT);
            }
        }
        return dest;
    }
}
