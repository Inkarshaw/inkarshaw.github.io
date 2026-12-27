package ink.pocketdraw.share;

import android.app.Activity;
import android.content.*;
import android.graphics.*;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.util.Size;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.*;
import java.util.concurrent.*;

public final class Main extends Activity {
    private WebView web;
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout frame = new FrameLayout(this);
        frame.setFitsSystemWindows(true);
        web = new WebView(this);
        frame.addView(web);
        setContentView(frame);
        WebSettings settings = web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req){return true;}
        });
        web.addJavascriptInterface(new Gallery(), "Gallery");
        web.loadUrl("file:///android_asset/index.html");
    }
    public final class Gallery {
        @JavascriptInterface public boolean save(String data,String name){return export(data,false,false);}
        @JavascriptInterface public boolean shareImage(String data,String name){return export(data,false,true);}
        @JavascriptInterface public boolean sharePdf(String data,String name){return export(data,true,true);}
        @JavascriptInterface public boolean photo(){
            Intent pick = new Intent(Intent.ACTION_GET_CONTENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE);
            runOnUiThread(()->{try{startActivityForResult(pick,91);}catch(ActivityNotFoundException e){web.evaluateJavascript("acceptPhoto('')",null);}});
            return true;
        }
    }
    private boolean export(String data, boolean pdf, boolean share){
        ContentResolver cr = getContentResolver();
        Uri dest = null;
        String mime = pdf ? "application/pdf" : "image/png";
        try {
            ContentValues values = new ContentValues();
            values.put(MediaStore.MediaColumns.DISPLAY_NAME,"Drawing-"+System.currentTimeMillis()+(pdf?".pdf":".png"));
            values.put(MediaStore.MediaColumns.MIME_TYPE,mime);
            values.put(MediaStore.MediaColumns.RELATIVE_PATH,(pdf?"Download":"Pictures")+"/Pocket Draw");
            values.put(MediaStore.MediaColumns.IS_PENDING,1);
            dest=cr.insert(pdf?MediaStore.Downloads.EXTERNAL_CONTENT_URI:MediaStore.Images.Media.EXTERNAL_CONTENT_URI,values);
            if(dest==null)return false;
            try(OutputStream out=cr.openOutputStream(dest)){out.write(Base64.decode(data,Base64.DEFAULT));}
            values.clear();
            values.put(MediaStore.MediaColumns.IS_PENDING,0);
            cr.update(dest,values,null,null);
        }catch(Exception e){
            if(dest!=null)try{cr.delete(dest,null,null);}catch(Exception ignored){}
            return false;
        }
        if(share){
            Intent send=new Intent(Intent.ACTION_SEND).setType(mime)
                .putExtra(Intent.EXTRA_STREAM,dest).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            runOnUiThread(()->startActivity(Intent.createChooser(send,"Share drawing")));
        }
        return true;
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request!=91||result!=RESULT_OK||data==null||data.getData()==null)return;
        Uri uri=data.getData();
        io.execute(()->{
            String encoded="";
            try(ByteArrayOutputStream out=new ByteArrayOutputStream()){
                Bitmap b=getContentResolver().loadThumbnail(uri,new Size(1600,1600),null);
                b.compress(Bitmap.CompressFormat.JPEG,89,out);
                encoded=Base64.encodeToString(out.toByteArray(),Base64.NO_WRAP);
            }catch(Exception ignored){}
            String js="acceptPhoto('"+encoded+"')";
            runOnUiThread(()->{if(!isDestroyed())web.evaluateJavascript(js,null);});
        });
    }
    @Override protected void onDestroy(){
        io.shutdownNow();
        web.destroy();
        super.onDestroy();
    }
}
