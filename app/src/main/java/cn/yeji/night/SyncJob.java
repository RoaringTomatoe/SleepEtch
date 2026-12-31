package cn.yeji.night;

import android.app.job.*;
import android.content.*;

public final class SyncJob extends JobService {
    static synchronized void schedule(Context c) {
        JobScheduler js=c.getSystemService(JobScheduler.class);
        if(!Signals.allowed(c) || !c.getSharedPreferences("user",0).contains("state")) { js.cancel(701); return; }
        long interval=Widgets.present(c)?30*60000L:6*3600000L;
        JobInfo prev=js.getPendingJob(701);
        if(prev==null||prev.getIntervalMillis()!=interval||!prev.isPersisted()) {
            js.schedule(new JobInfo.Builder(701,new ComponentName(c,SyncJob.class))
                .setPersisted(true).setPeriodic(interval).build());
        }
    }
    @Override public boolean onStartJob(JobParameters params) {
        Signals.IO.execute(()->{
            try(Signals s=new Signals(this)) { if(Signals.allowed(this)) {
                s.scan(0,false);
                if(s.successful && Widgets.present(this))WidgetSnapshot.rebuild(this,s,s.readAt);
            } }
            catch(Exception e) { android.util.Log.w("SleepEtch","Background refresh failed: "+e.getClass().getSimpleName()); }
            finally { jobFinished(params,false); }
        });
        return true;
    }
    @Override public boolean onStopJob(JobParameters params) { return false; }
}
