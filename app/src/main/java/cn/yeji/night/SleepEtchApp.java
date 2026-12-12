package cn.yeji.night;

import android.app.Application;
import android.content.Context;
import android.content.res.Configuration;
import org.json.JSONObject;
import org.json.JSONException;

public final class SleepEtchApp extends Application {
    static boolean systemLight(Context context) {
        int mode=context.getResources().getConfiguration().uiMode;
        return (mode & Configuration.UI_MODE_NIGHT_MASK) != Configuration.UI_MODE_NIGHT_YES;
    }
    static boolean isLight(Context context) {
        String raw=context.getSharedPreferences("user",0).getString("look","{}");
        try {
            String theme=new JSONObject(raw).optString("theme","auto");
            if("day".equals(theme))return true;
            if("night".equals(theme))return false;
        } catch(JSONException ignored) { }
        return systemLight(context);
    }
    private boolean light;
    @Override public void onCreate(){
        super.onCreate();
        light=systemLight(this);
    }
    @Override public void onConfigurationChanged(Configuration config){
        super.onConfigurationChanged(config);
        boolean next=systemLight(this);
        if(next!=light){
            light=next;
            Widgets.refresh(this);
        }
    }
}
