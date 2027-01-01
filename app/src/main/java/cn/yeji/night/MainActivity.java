package cn.yeji.night;

import android.app.Activity;
import android.content.*;
import android.content.pm.PackageManager;
import android.content.pm.ShortcutInfo;
import android.content.pm.ShortcutManager;
import android.graphics.drawable.Icon;
import java.util.Collections;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.webkit.*;
import android.view.*;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;

public final class MainActivity extends Activity {
    private WebView web;
    private boolean loaded, active, exporting, restoring;
    private String notification;
    private long opened;
    private int generation;
    private SharedPreferences prefs;

    private String asset(String name) throws IOException {
        try(InputStream s=getAssets().open(name); ByteArrayOutputStream b=new ByteArrayOutputStream()) {
            byte[] bytes = new byte[8192];
            int n;
            while ((n=s.read(bytes))>0) b.write(bytes,0,n);
            return b.toString(StandardCharsets.UTF_8.name());
        }
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        prefs=getSharedPreferences("user",MODE_PRIVATE);
        reconcileLauncher();
        if(state==null)pendingFile().delete();
        android.widget.FrameLayout frame=new android.widget.FrameLayout(this);
        web=new WebView(this);
        getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(SleepEtchApp.isLight(this)?0xffeff7f8:0xff0a1325));
        frame.addView(web);
        web.setBackgroundColor(SleepEtchApp.isLight(this)?Color.rgb(239,247,248):Color.rgb(10,19,37));
        if(android.os.Build.VERSION.SDK_INT>=35) {
            frame.setOnApplyWindowInsetsListener((v,w)->{
                android.graphics.Insets i=w.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(i.left,i.top,i.right,i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        WebSettings s=web.getSettings();
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setBlockNetworkLoads(true);
        s.setJavaScriptEnabled(true);
        web.addJavascriptInterface(new Bridge(),"Night");
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
            @Override public void onPageFinished(WebView v,String url) {
                loaded=true;
                if(active) refresh();
                if(notification!=null) notifyResult(notification);
            }
        });
        setContentView(frame);
        try {
            String page=asset("index.html");
            for(String name:new String[]{"style.css","engine.js","sky.js","day.js","messages.js","locale.js","motion.js","app.js"})
                page=page.replace("/*"+name+"*/",asset(name));
            web.loadDataWithBaseURL("https://yeji.invalid/",page,"text/html","UTF-8",null);
        } catch(IOException e) {
            Toast.makeText(this,"夜迹 · Load error",Toast.LENGTH_LONG).show();
        }
    }
    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if(loaded && "cn.yeji.night.OPEN".equals(intent.getAction())){
            web.evaluateJavascript("if(!stage && !modal){if(demo)run('leave'); run('tab:home')}",null);
        }
    }
    @Override public void onConfigurationChanged(android.content.res.Configuration config) {
        super.onConfigurationChanged(config);
        if(loaded)web.evaluateJavascript("syncSystem()",null);
    }
    @Override protected void onResume() {
        super.onResume();
        active=true;
        opened=System.currentTimeMillis();
        if(loaded && !restoring) { web.evaluateJavascript("syncSystem()",null); refresh(); }
    }
    @Override protected void onPause() { active=false; super.onPause(); }
    @Override protected void onDestroy() {
        generation++;
        web.removeJavascriptInterface("Night");
        web.destroy();
        super.onDestroy();
    }
    @Override public void onBackPressed() {
        web.evaluateJavascript("window.goBack && goBack()",r->{
            if(!"true".equals(r)) moveTaskToBack(true);
        });
    }
    private void refresh() {refresh(false);}
    private void refresh(boolean manual) {
        int ticket=++generation;
        long time=opened;
        Signals.IO.execute(()->{
            try(Signals store=new Signals(this)) {
                if(prefs.contains("state"))try{SyncJob.schedule(this);}catch(RuntimeException ignored){}
                String json=store.scan(time,true,manual);
                runOnUiThread(()->{
                    if(generation==ticket && active) web.evaluateJavascript("receive("+json+")",null);
                });
            } catch(Exception e) {
                runOnUiThread(()->{
                    if(generation==ticket && active) web.evaluateJavascript("readFailed()",null);
                });
            }
        });
    }
    private File pendingFile() {return new File(getCacheDir(),"pending-yeji.json");}
    private void notifyResult(String key) {
        exporting=false;
        if(!loaded){ notification=key;return; }
        if(!isDestroyed()) web.evaluateJavascript("tell(tr('"+key+"'))",null);
        notification=null;
    }
    private void startExport(String summary) {
        if(exporting||isDestroyed())return;
        exporting=true;
        Signals.IO.execute(()->{
            try(Signals s=new Signals(this);
                Writer writer=new BufferedWriter(new OutputStreamWriter(new FileOutputStream(pendingFile()),StandardCharsets.UTF_8))){
                s.exportAll(writer,summary);
            }catch(Exception e){
                pendingFile().delete();
                runOnUiThread(()->notifyResult("exportFail"));
                return;
            }
            runOnUiThread(()->{
                if(isDestroyed()){pendingFile().delete();return;}
                try{
                    Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT)
                      .addCategory(Intent.CATEGORY_OPENABLE).setType("application/json")
                      .putExtra(Intent.EXTRA_TITLE,"SleepEtch-"+java.time.LocalDate.now()+".json");
                    startActivityForResult(intent,341);
                }catch(Exception e){pendingFile().delete();notifyResult("exportFail");}
            });
        });
    }
    @Override protected void onActivityResult(int code,int result,Intent data){
        super.onActivityResult(code,result,data);
        if(code==342){
            if(result!=RESULT_OK || data==null || data.getData()==null)return;
            Uri uri=data.getData();
            if(!"content".equals(uri.getScheme()) || prefs.contains("state")){notifyResult("badImport");return;}
            restoring=true;
            generation++;
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE);
            web.evaluateJavascript("tell(tr('reading'))",null);
            Signals.IO.execute(()->{
                try(Signals s=new Signals(this); InputStream in=getContentResolver().openInputStream(uri)){
                    Transfer.restore(this,s,in);
                }catch(Exception e){
                    runOnUiThread(()->{
                        restoring=false;
                        if(isDestroyed())return;
                        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE);
                        notifyResult("badImport");
                    });return;
                }
                runOnUiThread(()->{ if(!isDestroyed()) recreate(); });
            });
            return;
        }
        if(code!=341)return;
        if(result!=RESULT_OK || data==null || data.getData()==null) {
            pendingFile().delete(); exporting=false; return;
        }
        Signals.IO.execute(()->{
            boolean done=false;
            try(InputStream in=new FileInputStream(pendingFile());
                OutputStream out=getContentResolver().openOutputStream(data.getData(),"wt")){
                if(out==null)throw new IOException();
                byte[] b=new byte[16384];
                int n;
                while((n=in.read(b))!=-1)out.write(b,0,n);
                out.flush();
                done=true;
            }catch(Exception e){done=false;}
            finally {pendingFile().delete();}
            String status=done?"exportOK":"exportFail";
            runOnUiThread(()->notifyResult(status));
        });
    }

    private ComponentName launcher(int i){
        return new ComponentName(this,"cn.yeji.night.Launch"+i);
    }
    private static final int[] ICONS={R.drawable.moon,R.mipmap.tide,R.mipmap.dawn,R.mipmap.fox,R.mipmap.orbit};
    private static final String PIN_ID="sleepetch.home";
    private int edition(){
        int icon=getApplicationInfo().icon;
        for(int i=1;i<ICONS.length;i++)if(ICONS[i]==icon)return i;
        return 0;
    }
    private int currentIcon(){
        for(int i=0;i<ICONS.length;i++)
            if(getPackageManager().getComponentEnabledSetting(launcher(i))==PackageManager.COMPONENT_ENABLED_STATE_ENABLED)return i;
        return edition();
    }
    private boolean resolvesOnly(int i){
        Intent query=new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).setPackage(getPackageName());
        java.util.List<android.content.pm.ResolveInfo> entries=getPackageManager().queryIntentActivities(query,0);
        return entries.size()==1 && launcher(i).getClassName().equals(entries.get(0).activityInfo.name);
    }
    private void reconcileLauncher(){
        // Explicit component states survive APK upgrades. Keep the RC1 choice on a
        // standard upgrade, but apply an explicitly installed edition once.
        try{
            SharedPreferences state=getSharedPreferences("launcher",MODE_PRIVATE);
            int style=edition();
            int wanted=state.getInt("edition",0)!=style ? style : currentIcon();
            if(!resolvesOnly(wanted))switchIcon(wanted);
            if(resolvesOnly(wanted))state.edit().putInt("edition",style).apply();
        }catch(RuntimeException ignored){}
    }
    private void switchIcon(int index){
        android.content.pm.PackageManager manager=getPackageManager();
        int flag=android.content.pm.PackageManager.DONT_KILL_APP;
        if(android.os.Build.VERSION.SDK_INT>=33){
            java.util.List<android.content.pm.PackageManager.ComponentEnabledSetting> changes=new java.util.ArrayList<>();
            for(int i=0;i<ICONS.length;i++)changes.add(new android.content.pm.PackageManager.ComponentEnabledSetting(launcher(i),i==index?1:2,flag));
            manager.setComponentEnabledSettings(changes);
        }else{
            // Never leave the user without a launcher, even after interruption.
            manager.setComponentEnabledSetting(launcher(index),1,flag);
            for(int i=0;i<ICONS.length;i++)if(i!=index)manager.setComponentEnabledSetting(launcher(i),2,flag);
        }
    }
    private ShortcutInfo homeShortcut(int i){
        Intent open=new Intent(this,MainActivity.class).setAction(Intent.ACTION_VIEW)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return new ShortcutInfo.Builder(this,PIN_ID).setActivity(launcher(i))
            .setShortLabel(getString(R.string.app_name).replace(" 1.0 RC2",""))
            .setIcon(Icon.createWithResource(this,ICONS[i])).setIntent(open).build();
    }
    // Never ask for a pin on startup or when the user just changes an icon.
    private String syncShortcut(int i,boolean request){
        try{
            ShortcutManager sm=getSystemService(ShortcutManager.class);
            if(sm==null)return "pinUnavailable";
            for(ShortcutInfo item:sm.getPinnedShortcuts()){
                if(!PIN_ID.equals(item.getId()))continue;
                if(!item.isEnabled())sm.enableShortcuts(Collections.singletonList(PIN_ID));
                return sm.updateShortcuts(Collections.singletonList(homeShortcut(i)))?"pinUpdated":"tryAgain";
            }
            if(request && sm.isRequestPinShortcutSupported() && sm.requestPinShortcut(homeShortcut(i),null))
                return "pinRequested";
            return "pinUnavailable";
        }catch(RuntimeException e){return "tryAgain";}
    }
    private void writePoster(String image,int year){
        android.content.ContentResolver resolver=getContentResolver();
        Uri uri=null;
        boolean ok=false;
        try{
            byte[] bytes=android.util.Base64.decode(image,android.util.Base64.DEFAULT);
            if(bytes.length<30||bytes[0]!=(byte)137||bytes[1]!=80||bytes[2]!=78||bytes[3]!=71)throw new IOException();
            ContentValues v=new ContentValues();
            v.put("_display_name","SleepEtch-"+year+".png");
            v.put("mime_type","image/png");
            v.put("relative_path","Pictures/SleepEtch");
            v.put("is_pending",1);
            uri=resolver.insert(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI,v);
            if(uri==null)throw new IOException();
            try(OutputStream out=resolver.openOutputStream(uri)){out.write(bytes);}
            v.clear();v.put("is_pending",0);
            ok=resolver.update(uri,v,null,null)==1;
        }catch(Exception ignored){}
        if(!ok && uri!=null)try{resolver.delete(uri,null,null);}catch(Exception ignored){}
        String key=ok?"posterSaved":"exportFail";
        runOnUiThread(()->{if(!isDestroyed())web.evaluateJavascript("tell(tr('"+key+"'))",null);});
    }
    private final class Bridge {
        @JavascriptInterface public int appIcon(){return currentIcon();}
        @JavascriptInterface public boolean chooseIcon(int i){
            if(i<0||i>4)return false;
            try{
                switchIcon(i);
                if(!resolvesOnly(i))return false;
                syncShortcut(i,false);
                return true;
            }catch(RuntimeException e){return false;}
        }
        @JavascriptInterface public String pinIcon(){
            try{
                int i=currentIcon();
                return resolvesOnly(i)?syncShortcut(i,true):"tryAgain";
            }catch(RuntimeException e){return "tryAgain";}
        }
        @JavascriptInterface public void tick(){
            runOnUiThread(()->{if(active&&!isDestroyed())web.performHapticFeedback(
                android.os.Build.VERSION.SDK_INT>=34?HapticFeedbackConstants.SEGMENT_TICK:HapticFeedbackConstants.CLOCK_TICK);});
        }
        @JavascriptInterface public void poster(String png,int year){
            if(png.length()<12000000 && year>1900 && year<10000)Signals.IO.execute(()->writePoster(png,year));
        }
        @JavascriptInterface public void restore(){
            runOnUiThread(()->{
                if(restoring || isDestroyed() || prefs.contains("state"))return;
                try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),342);}
                catch(ActivityNotFoundException e){notifyResult("badImport");}
            });
        }
        @JavascriptInterface public void storage(){
            Signals.IO.execute(()->{
                String result="null";
                try(Signals s=new Signals(MainActivity.this)){
                    result=Storage.report(MainActivity.this,s);
                }catch(Exception ignored){}
                String json=result;
                runOnUiThread(()->{if(!isDestroyed())web.evaluateJavascript("showStorage("+json+")",null);});
            });
        }
        @JavascriptInterface public boolean systemLight() {
            return SleepEtchApp.systemLight(MainActivity.this);
        }
        @JavascriptInterface public String locales(){
            return android.os.LocaleList.getDefault().toLanguageTags();
        }
        @JavascriptInterface public void exportAll(String summary) {
            runOnUiThread(()->startExport(summary));
        }
        @JavascriptInterface public void widget(String data){
            if(data.length()>16384 || data.equals(prefs.getString("widget","")))return;
            prefs.edit().putString("widget",data).apply();
            Widgets.refresh(MainActivity.this);
        }

        @JavascriptInterface public String appearance() { return prefs.getString("look",""); }
        @JavascriptInterface public void look(boolean day,String json) {
            if(!json.isEmpty() && json.length()<256) prefs.edit().putString("look",json).apply();
            runOnUiThread(()->{
                if(isDestroyed()) return;
                int color=day ? Color.rgb(239,247,248) : Color.rgb(10,19,37);
                View decor=getWindow().getDecorView();
                int mask=View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                decor.setSystemUiVisibility((decor.getSystemUiVisibility() & ~mask) | (day ? mask:0));
                getWindow().setStatusBarColor(day ? Color.rgb(199,236,252):color);
                getWindow().setNavigationBarColor(color);
                decor.setBackgroundColor(color);
                web.setBackgroundColor(color);
            });
        }

        @JavascriptInterface public String state() { return prefs.getString("state",""); }
        @JavascriptInterface public void save(String state) {
            if(state.length()<2000000) prefs.edit().putString("state",state).apply();
        }
        @JavascriptInterface public void rescan() {
            runOnUiThread(()->{opened=System.currentTimeMillis(); refresh(true);});
        }
        @JavascriptInterface public void permission() {
            runOnUiThread(()->{
                try { startActivity(new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS,
                    Uri.parse("package:"+getPackageName()))); }
                catch(ActivityNotFoundException e) {
                    try { startActivity(new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)); }
                    catch(ActivityNotFoundException ex) {
                        web.evaluateJavascript("tell(tr('access'))",null);
                    }
                }
            });
        }
        @JavascriptInterface public void clear() {
            runOnUiThread(()->{
                generation++;
                getSystemService(android.app.job.JobScheduler.class).cancel(701);
                Signals.IO.execute(()->{
                    try(Signals s=new Signals(MainActivity.this)) {
                        pendingFile().delete();
                        s.erase();
                        try{switchIcon(edition());syncShortcut(edition(),false);}catch(RuntimeException ignored){}
                        Widgets.refresh(MainActivity.this);
                    }catch(Exception err){
                        runOnUiThread(()->web.evaluateJavascript("resetting=false;tell(tr('clearFail'))",null));
                        return;
                    }
                    runOnUiThread(()->{ if(!isDestroyed()) recreate(); });
                });
            });
        }
    }
}
