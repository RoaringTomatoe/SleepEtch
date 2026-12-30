package cn.yeji.night;

import android.content.*;

import org.json.*;
import java.io.*;
import java.time.ZoneId;
import java.time.LocalTime;
import java.time.Instant;
import java.time.format.*;
import java.util.*;
import static cn.yeji.night.WeekEstimator.*;

/** Generates the same seven-day widget data without starting an Activity or WebView. */
final class WidgetSnapshot {
    private static final String[] LANG={"zh-Hans","zh-Hant","en","ja","ko","fr","de","it","es-ES","pt-BR","pl","ru"};
    static int language(String tag) {
        Locale l=Locale.forLanguageTag(tag);
        if("zh".equals(l.getLanguage())){
            if("Hans".equals(l.getScript()))return 0;
            return "Hant".equals(l.getScript()) || Arrays.asList("TW","MO","HK").contains(l.getCountry())?1:0;
        }
        for(int i=2;i<LANG.length;i++)if(Locale.forLanguageTag(LANG[i]).getLanguage().equals(l.getLanguage()))return i;
        return -1;
    }
    static int resolve(String pref){
        int v=language(pref); if(v>=0)return v;
        android.os.LocaleList list=android.os.LocaleList.getDefault();
        for(int i=0;i<list.size();i++){
            v=language(list.get(i).toLanguageTag());if(v>=0)return v;
        }
        return 2;
    }
    static void rebuild(Context context,Signals db,long now)throws Exception{
        SharedPreferences prefs=context.getSharedPreferences("user",0);
        String raw=prefs.getString("state","{}"), style=prefs.getString("look","{}");
        JSONObject p=new JSONObject(raw),appearance=new JSONObject(style);
        if(!p.optBoolean("done",false))return;
        ZoneId z=ZoneId.systemDefault();
        WeekEstimator w=new WeekEstimator(now,z,p.getString("from"),p.getString("to"),p.optInt("min",45));
        w.daytime(p.optString("dayMode","ask"),p.optString("workFrom","09:00"),p.optString("workTo","18:00"));
        JSONArray edits=p.optJSONArray("edits");
        for(int i=0;edits!=null&&i<edits.length();i++){
            JSONObject o=edits.getJSONObject(i);
            String type=o.optString("kind");
            Period e=new Period(o.getLong("a"),o.getLong("b"),"sleep".equals(type)?SLEEP:"ask".equals(type)?REVIEW:IDLE);
            if(e.b>now || e.b<w.epoch(w.today.minusDays(29),LocalTime.MIDNIGHT))continue;
            e.originalA=o.optLong("origA",e.a);e.originalB=o.optLong("origB",e.b);
            e.legacy=!o.optBoolean("explicit") && !o.optBoolean("manual") && e.kind!=SLEEP &&
                o.has("origA") && o.has("origB") && e.originalA==e.a && e.originalB==e.b &&
                !o.optString("reason").isEmpty() && !"manual".equals(o.optString("reason"));
            w.edits.add(e);
        }
        HourStore.read(db.getReadableDatabase(),now,w::event);
        w.finish();
        int lang=resolve(appearance.optString("lang","auto"));
        Locale loc=Locale.forLanguageTag(LANG[lang]);
        JSONObject text;
        try(BufferedReader r=new BufferedReader(new InputStreamReader(context.getAssets().open("widget.json"),"UTF-8"))){
            text=new JSONArray(r.readLine()).getJSONObject(lang);
        }
        String title=text.getString("brand");
        String mask=android.text.format.DateFormat.getBestDateTimePattern(loc,"MMMd");
        String stamp=DateTimeFormatter.ofPattern(mask,loc).format(w.today);
        DateTimeFormatter time=DateTimeFormatter.ofPattern("HH:mm",Locale.ROOT).withZone(z);
        int n=w.minutes[6];
        String value=n<0?"—":(n>=60?n/60+text.getString("hr"):"")+(n%60>0?n%60+text.getString("min"):"");
        JSONObject nights=p.optJSONObject("nights");
        boolean awake=nights!=null&&"awake".equals(nights.optString(w.today.toString()));
        String note=w.pending>0?text.getString("reviewCount").replace("#",String.valueOf(w.pending)):
              w.main!=null?time.format(Instant.ofEpochMilli(w.main.a))+" – "+time.format(Instant.ofEpochMilli(w.main.b)):
              text.getString(awake?"up":"none");
        JSONArray week=new JSONArray();
        for(int i=0;i<7;i++){
            JSONArray a=new JSONArray();
            if(w.minutes[i]<0)a.put(JSONObject.NULL);else a.put(w.minutes[i]);
            a.put(w.today.plusDays(i-6).getDayOfWeek().getDisplayName(TextStyle.NARROW,loc));
            week.put(a);
        }
        String description=title+" "+stamp+" "+value+" "+note;
        String output=new JSONObject().put("title",title).put("light",SleepEtchApp.isLight(context))
          .put("value",value).put("note",note).put("week",week).put("date",stamp)
          .put("pending",w.pending>0).put("description",description).toString();
        // A simultaneous manual correction always wins.
        if(!raw.equals(prefs.getString("state","{}"))||!style.equals(prefs.getString("look","{}")))return;
        if(!output.equals(prefs.getString("widget",""))){
            prefs.edit().putString("widget",output).apply();
            Widgets.refreshNow(context);
        }
    }
}
