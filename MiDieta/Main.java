package es.franoo.midieta;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import java.io.IOException;

public class Main extends Activity {
    static final String HOME = "https://appassets.androidplatform.net/";
    WebView web;
    Updates updates;
    Backup backup;
    protected void onActivityResult(int request,int status,android.content.Intent data){
        super.onActivityResult(request,status,data);
        backup.result(request,status,data);
    }
    protected void onResume(){super.onResume();if(updates!=null)updates.resume();}
    PermissionRequest pending;
    public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(0xff873f29);
        web = new WebView(this);
        setContentView(web);
        WebSettings settings = web.getSettings();
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setUserAgentString(settings.getUserAgentString()+" MiDieta/2.0.1 (github.com/FranOO1/misApps)");
        web.setWebViewClient(new WebViewClient(){
            public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r){ return true; }
            public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest r){
                String url=r.getUrl().toString();
                if(!url.startsWith(HOME)) return null;
                String path=url.substring(HOME.length());
                String mime=path.endsWith(".js")?"application/javascript":path.endsWith(".css")?"text/css":path.endsWith(".jpg")?"image/jpeg":"text/html";
                try {return new WebResourceResponse(mime,"UTF-8",getAssets().open(path));}
                catch(IOException ex){return new WebResourceResponse(mime,"UTF-8",null);}
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            public void onPermissionRequest(PermissionRequest p){
                if(!HOME.equals(p.getOrigin().toString()) || pending!=null){p.deny();return;}
                pending=p;
                requestPermissions(new String[]{"android.permission.CAMERA"},1);
            }
            public void onPermissionRequestCanceled(PermissionRequest p){if(p==pending)pending=null;}
        });
        backup=new Backup(this);
        web.addJavascriptInterface(backup,"Files");
        updates = new Updates(this);
        web.addJavascriptInterface(updates,"AppUpdates");
        updates.check(false);
        web.loadUrl(HOME+"index.html");
    }
    public void onRequestPermissionsResult(int code,String[] names,int[] results){
        if(pending==null)return;
        if(results.length>0 && results[0]==0)pending.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
        else pending.deny();
        pending=null;
    }
    public void onBackPressed(){web.evaluateJavascript("back()",v->{if(!"true".equals(v))finish();});}
    protected void onPause(){web.evaluateJavascript("stopCamera()",null);super.onPause();}
}
