package cn.yeji.night;

import android.app.Activity;
import android.content.*;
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
        if(state==null)pendingFile().delete();
        android.widget.FrameLayout frame=new android.widget.FrameLayout(this);
        web=new WebView(this);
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
                if(prefs.contains("state")) SyncJob.schedule(this);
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

    private final class Bridge {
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
