package br.bnf.app2027;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.JsResult;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Casca do app 2027: abre a página publicada. Quem atualiza é a página, não o APK. */
public class Principal extends Activity {
    static final String SITE = "https://goncalvesj081-bit.github.io/bnfgames/2027/";
    static final int ABRIR = 1, SALVAR = 2;
    WebView web;
    ValueCallback<Uri[]> escolha;
    String conteudo;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (b != null) conteudo = b.getString("conteudo");
        web = new WebView(this);
        web.setBackgroundColor(0xFFFAFAF7);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Ponte(), "Android2027");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                /* Só a página do app roda aqui dentro; qualquer outro endereço é ignorado. */
                return !r.getUrl().toString().startsWith(SITE);
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) semRede();
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (escolha != null) escolha.onReceiveValue(null);
                escolha = cb;
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try { startActivityForResult(i, ABRIR); }
                catch (Exception e) { escolha = null; return false; }
                return true;
            }
            @Override public boolean onJsConfirm(WebView v, String url, String msg, JsResult r) {
                new AlertDialog.Builder(Principal.this).setMessage(msg)
                    .setPositiveButton("Sim", (d, w) -> r.confirm())
                    .setNegativeButton("Cancelar", (d, w) -> r.cancel())
                    .setOnCancelListener(d -> r.cancel()).show();
                return true;
            }
        });
        if (b == null || web.restoreState(b) == null) web.loadUrl(SITE);
    }

    void semRede() {
        web.loadUrl("about:blank");
        new AlertDialog.Builder(this).setMessage("Sem internet. Na primeira vez, o app precisa de conexão para abrir.")
            .setCancelable(false)
            .setPositiveButton("Tentar de novo", (d, w) -> { web.loadUrl(SITE); web.clearHistory(); })
            .setNegativeButton("Fechar", (d, w) -> finish()).show();
    }

    class Ponte {
        @JavascriptInterface public void salvar(String nome, String json) {
            runOnUiThread(() -> {
                conteudo = json;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json").putExtra(Intent.EXTRA_TITLE, nome);
                try { startActivityForResult(i, SALVAR); } catch (Exception e) { avisa(false); }
            });
        }
    }

    void avisa(boolean ok) { web.evaluateJavascript("window.backupSalvo&&backupSalvo(" + ok + ")", null); }

    @Override protected void onActivityResult(int req, int res, Intent d) {
        Uri u = res == RESULT_OK && d != null ? d.getData() : null;
        if (req == ABRIR && escolha != null) {
            escolha.onReceiveValue(u == null ? null : new Uri[]{u});
            escolha = null;
        } else if (req == SALVAR) {
            boolean ok = false;
            if (u != null && conteudo != null) {
                try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) {
                    o.write(conteudo.getBytes(StandardCharsets.UTF_8));
                    ok = true;
                } catch (Exception e) { ok = false; }
            }
            conteudo = null;
            avisa(ok);
        }
    }

    @Override protected void onSaveInstanceState(Bundle b) {
        super.onSaveInstanceState(b);
        web.saveState(b);
        if (conteudo != null) b.putString("conteudo", conteudo);
    }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
}
