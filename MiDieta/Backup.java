package es.franoo.midieta;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.webkit.JavascriptInterface;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

/** Android Storage Access Framework. No broad file access or fixed external paths. */
public final class Backup {
    private final Main host;
    private static final int EXPORT=41, IMPORT=42;
    private String pending;
    Backup(Main activity){ host=activity; }

    @JavascriptInterface public void exportData(String json){
        host.runOnUiThread(()->{
            pending=json;
            launch(new Intent(Intent.ACTION_CREATE_DOCUMENT)
                .putExtra(Intent.EXTRA_TITLE,"MiDieta.json"), EXPORT);
        });
    }
    @JavascriptInterface public void importData(){
        host.runOnUiThread(()->launch(new Intent(Intent.ACTION_OPEN_DOCUMENT), IMPORT));
    }
    private void launch(Intent i,int code){
        try {
            host.startActivityForResult(i.setType("application/json")
                .addCategory(Intent.CATEGORY_OPENABLE),code);
        }catch(RuntimeException e){ message("No se pudo abrir el selector de archivos."); }
    }
    private void message(String s){
        host.runOnUiThread(()->Toast.makeText(host,s,Toast.LENGTH_LONG).show());
    }
    void result(int request,int status,Intent data){
        if(request!=EXPORT && request!=IMPORT)return;
        String snapshot=pending;
        pending=null;
        if(status!=Activity.RESULT_OK || data==null || data.getData()==null)return;
        Uri uri=data.getData();
        if(!"content".equals(uri.getScheme()))return;
        new Thread(()->{
            try{
                if(request==EXPORT){
                    if(snapshot==null)throw new IOException();
                    try(OutputStream out=host.getContentResolver().openOutputStream(uri,"wt")){
                        out.write(snapshot.getBytes(StandardCharsets.UTF_8));
                    }
                    message("Copia guardada");
                }else{
                    ByteArrayOutputStream bytes=new ByteArrayOutputStream();
                    try(InputStream in=host.getContentResolver().openInputStream(uri)){
                        byte[] buffer=new byte[8192];
                        int n;
                        while((n=in.read(buffer))!=-1){
                            if(bytes.size()+n>16*1024*1024)throw new IOException();
                            bytes.write(buffer,0,n);
                        }
                    }
                    String text=JSONObject.quote(bytes.toString("UTF-8"));
                    host.runOnUiThread(()->host.web.evaluateJavascript("restoreBackup("+text+")",null));
                }
            }catch(Exception e){ message("No se pudo procesar la copia. Comprueba el archivo y el espacio disponible."); }
        }).start();
    }
}
