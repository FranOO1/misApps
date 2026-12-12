package es.franoo.midieta;

import android.app.*;
import android.content.Intent;
import android.content.pm.*;
import android.net.Uri;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.widget.Toast;
import java.io.*;
import java.net.*;
import java.security.MessageDigest;
import java.util.Arrays;
import org.json.JSONObject;

public final class Updates {
    private static final String BASE="https://raw.githubusercontent.com/FranOO1/misApps/midieta-stable/";
    private final Activity host;
    private boolean busy,waiting,showResult;
    private long checkedAt;

    @JavascriptInterface public String version(){
        try{
            PackageInfo p=host.getPackageManager().getPackageInfo(host.getPackageName(),0);
            return p.versionName+" ("+p.versionCode+")";
        }catch(PackageManager.NameNotFoundException e){return "—";}
    }

    Updates(Activity host){this.host=host;}
    private void notice(String text){Toast.makeText(host,text,Toast.LENGTH_LONG).show();}
    private boolean alive(){return !host.isFinishing()&&!host.isDestroyed();}

    private static void fetch(String name,OutputStream out,int limit) throws IOException {
        HttpURLConnection conn=(HttpURLConnection)URI.create(BASE+name+"?v="+System.currentTimeMillis()).toURL().openConnection();
        conn.setConnectTimeout(10000);
        conn.setReadTimeout(20000);
        conn.setUseCaches(false);
        try(InputStream in=conn.getInputStream()){
            byte[] buf=new byte[16384];
            int n;
            while((n=in.read(buf))!=-1){
                if((limit-=n)<0)throw new IOException();
                out.write(buf,0,n);
            }
        }finally{conn.disconnect();}
    }

    @JavascriptInterface public void check(boolean manual){
        host.runOnUiThread(()->{
            if(!alive())return;
            if(busy){
                if(manual){
                    showResult=true;
                    notice("Actualización en curso…");
                }
                return;
            }
            checkedAt=android.os.SystemClock.elapsedRealtime();
            showResult=manual;
            busy=true;
            if(manual)notice("Buscando actualizaciones…");
            new Thread(()->{
                try{
                    ByteArrayOutputStream data=new ByteArrayOutputStream();
                    fetch("version.json",data,4096);
                    JSONObject info=new JSONObject(data.toString("UTF-8"));
                    int code=info.getInt("code");
                    String hash=info.getString("sha256");
                    int installed=host.getPackageManager().getPackageInfo(host.getPackageName(),0).versionCode;
                    host.runOnUiThread(()->{
                        busy=false;
                        if(!alive())return;
                        if(code<=installed){
                            if(showResult)notice("Mi Dieta "+version()+" está al día");
                            return;
                        }
                        new AlertDialog.Builder(host).setTitle("Nueva versión de Mi Dieta")
                            .setMessage("Se descargará la actualización. Android te pedirá confirmar la instalación. Tus registros se conservan.")
                            .setPositiveButton("Actualizar ahora",(d,i)->download(code,hash))
                            .setNegativeButton("Más tarde",null).show();
                    });
                }catch(Exception e){
                    host.runOnUiThread(()->{
                        busy=false;
                        if(showResult&&alive())notice("No se pudo consultar GitHub. Comprueba la conexión e inténtalo de nuevo.");
                    });
                }
            }).start();
        });
    }

    private void download(int code,String hash){
        if(busy)return;
        busy=true;
        notice("Descargando Mi Dieta…");
        new Thread(()->{
            File partial=new File(host.getCacheDir(),"pending-update.apk");
            try{
                MessageDigest digest=MessageDigest.getInstance("SHA-256");
                try(OutputStream out=new java.security.DigestOutputStream(new FileOutputStream(partial),digest)){
                    fetch("MiDieta.apk",out,64*1024*1024);
                }
                String actual=String.format("%064x",new java.math.BigInteger(1,digest.digest()));
                if(!actual.equals(hash))throw new SecurityException();
                PackageManager pm=host.getPackageManager();
                PackageInfo current=pm.getPackageInfo(host.getPackageName(),PackageManager.GET_SIGNATURES);
                PackageInfo next=pm.getPackageArchiveInfo(partial.getPath(),PackageManager.GET_SIGNATURES);
                if(next==null||!current.packageName.equals(next.packageName)||next.versionCode!=code||
                   code<=current.versionCode||next.signatures==null||next.signatures.length!=1||
                   !Arrays.equals(current.signatures,next.signatures))throw new SecurityException();
                if(!partial.renameTo(new File(host.getCacheDir(),"MiDieta.apk")))throw new IOException();
                host.runOnUiThread(()->{busy=false;if(alive())install();});
            }catch(Exception e){
                partial.delete();
                host.runOnUiThread(()->{
                    busy=false;
                    if(alive())notice("No se pudo descargar o verificar la actualización. Vuelve a intentarlo en Ajustes.");
                });
            }
        }).start();
    }

    void resume(){
        if(!waiting){
            if(android.os.SystemClock.elapsedRealtime()-checkedAt>=900000)check(false);
            return;
        }
        waiting=false;
        if(host.getPackageManager().canRequestPackageInstalls())install();
        else notice("Instalación cancelada. Puedes repetirla en Ajustes.");
    }
    private void install(){
        try{
            if(!host.getPackageManager().canRequestPackageInstalls()){
                waiting=true;
                notice("Permite instalar desde Mi Dieta y vuelve a la app.");
                host.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:"+host.getPackageName())));
                return;
            }
            host.startActivity(new Intent(Intent.ACTION_VIEW)
                .setDataAndType(ApkProvider.URI,"application/vnd.android.package-archive")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
        }catch(RuntimeException e){
            waiting=false;
            notice("No se pudo abrir el instalador de Android.");
        }
    }
}
