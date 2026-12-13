package cn.yeji.night;

import android.content.Context;
import android.database.DatabaseUtils;
import android.system.Os;
import android.system.OsConstants;
import java.io.File;
import org.json.JSONObject;

final class Storage {
    // File lengths, not allocated blocks. Never follow symlinks or expose filenames to the page.
    private static long size(File f){
        try{
            int mode=Os.lstat(f.getPath()).st_mode;
            if(OsConstants.S_ISLNK(mode))return 0;
            if(!OsConstants.S_ISDIR(mode))return f.length();
            long total=0;
            File[] children=f.listFiles();
            if(children!=null)for(File child:children)total+=size(child);
            return total;
        }catch(android.system.ErrnoException e){return 0;}
    }
    static String report(Context c,Signals s)throws Exception{
        long count=DatabaseUtils.longForQuery(s.getReadableDatabase(),
            "SELECT COALESCE(sum(length(data)),0)/2 FROM hours",null);
        File root=c.getDataDir();
        return new JSONObject().put("events",count)
            .put("db",size(c.getDatabasePath("night.db").getParentFile()))
            .put("prefs",size(new File(root,"shared_prefs")))
            .put("web",size(new File(root,"app_webview")))
            .put("cache",size(c.getCacheDir())+size(c.getCodeCacheDir())).toString();
    }
}
