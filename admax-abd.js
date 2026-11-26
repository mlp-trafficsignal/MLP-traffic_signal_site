(function () {
  "use strict";
  try {
    if (window.__ninjaAdMaxAbdLoaded) return;
    window.__ninjaAdMaxAbdLoaded = true;

    var CONFIG = {
      messages: {
        forBlockerDetected: {
          title: "広告ブロック解除のお願い",
          body: "当サイトは広告収入により無料で運営されています。\n閲覧の邪魔や誤タップにならないよう、小さく控えめな配置を心がけております。\nお手数ですが、広告ブロッカーの設定でこのサイトを許可リストに追加したうえで、再読み込みボタンを押してください。"
        },
        forNetworkBlocked: {
          title: "広告ブロック解除のお願い",
          body: "当サイトは広告収入により無料で運営されています。\n閲覧の邪魔や誤タップにならないよう、小さく控えめな配置を心がけております。\nブラウザやアプリの広告ブロッカーをご利用の場合は、このサイトを許可または一時オフにしたうえで再読み込みボタンを押してください。"
        }
      },
      buttonText: "再読み込み",
      overlayColor: "rgba(0, 0, 0, 0.92)",
      buttonColor: "#1a73e8"
    };

    var INTERNAL = {
      admaxProbe: "https://adm.shinobi.jp/abd.js",
      baitClasses: "adsbox text-ad textAd ad-placement banner_ad",
      baitId: "adsbox",
      refClass: "content-ref-01"
    };
    var axes = { bait: false, network: false };
    var overlayEl = null;
    var messageShown = false;
    var baitSettled = false;
    var networkAbandoned = false;
    var signals = { admaxFetch: null, admaxScript: null };

    function ready(fn) {
      if (document.readyState === "interactive" || document.readyState === "complete") fn();
      else document.addEventListener("DOMContentLoaded", fn, { once: true });
    }

    function afterPaint(fn) {
      var guarded = function () { try { fn(); } catch (e) {} };
      if (typeof requestAnimationFrame !== "function") {
        setTimeout(guarded, 32);
        return;
      }
      requestAnimationFrame(function () { requestAnimationFrame(guarded); });
    }

    function removeEl(el) {
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }

    function escalate() {
      if (!axes.bait && !axes.network) return;
      showScrim();
      showMessage();
    }

    function deactivateBackground(overlay) {
      try {
        if (!document.body || !("inert" in HTMLElement.prototype)) return;
        var nodes = document.body.children;
        for (var i = 0; i < nodes.length; i++) {
          if (nodes[i] !== overlay) nodes[i].inert = true;
        }
      } catch (e) {}
    }

    function showScrim() {
      if (overlayEl) return;
      var overlay = document.createElement("div");
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");
      overlay.style.cssText = "position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;z-index:2147483647;overflow:auto;display:flex;align-items:flex-start;justify-content:center;padding:24px;box-sizing:border-box;";
      overlay.style.background = CONFIG.overlayColor;
      try {
        (document.body || document.documentElement).appendChild(overlay);
      } catch (e) {
        return;
      }
      overlayEl = overlay;
      deactivateBackground(overlay);
      document.documentElement.style.overflow = "hidden";
      if (document.body) document.body.style.overflow = "hidden";
      setTimeout(function () {
        baitSettled = true;
        showMessage();
      }, 1500);
    }

    function showMessage() {
      if (!overlayEl || messageShown || !baitSettled) return;
      var msg = axes.bait ? CONFIG.messages.forBlockerDetected : CONFIG.messages.forNetworkBlocked;
      var titleId = "admax-abd-title";
      var bodyId = "admax-abd-body";
      var box = document.createElement("div");
      box.style.cssText = "max-width:480px;margin:auto;background:#fff;border-radius:8px;padding:32px 28px;text-align:center;font-family:-apple-system,BlinkMacSystemFont,'Hiragino Sans','Noto Sans JP',Meiryo,sans-serif;color:#202124;";
      var title = document.createElement("div");
      title.id = titleId;
      title.textContent = msg.title;
      title.style.cssText = "font-size:18px;font-weight:700;margin-bottom:14px;line-height:1.5;";
      var body = document.createElement("div");
      body.id = bodyId;
      body.textContent = msg.body;
      body.style.cssText = "font-size:14px;line-height:1.8;margin-bottom:24px;text-align:left;white-space:pre-wrap;";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = CONFIG.buttonText;
      btn.style.cssText = "display:inline-block;border:none;cursor:pointer;color:#fff;font-size:15px;font-weight:600;padding:12px 32px;border-radius:6px;";
      btn.style.background = CONFIG.buttonColor;
      btn.addEventListener("click", function () { try { location.reload(); } catch (e) {} });
      box.appendChild(title);
      box.appendChild(body);
      box.appendChild(btn);
      try {
        overlayEl.appendChild(box);
      } catch (e) {
        return;
      }
      messageShown = true;
      overlayEl.setAttribute("aria-labelledby", titleId);
      overlayEl.setAttribute("aria-describedby", bodyId);
      try { btn.focus(); } catch (e) {}
    }

    var PROBE_STYLE = "position:absolute!important;left:-9999px!important;top:-9999px!important;width:1px!important;height:1px!important;display:block!important;visibility:visible!important;";
    function makeProbeEl(className) {
      var el = document.createElement("div");
      el.className = className;
      el.style.cssText = PROBE_STYLE;
      el.appendChild(document.createTextNode("\u00a0"));
      return el;
    }

    function isHidden(el) {
      var st = window.getComputedStyle(el);
      return el.offsetParent === null || el.offsetHeight === 0 || el.offsetWidth === 0 || st.display === "none" || st.visibility === "hidden";
    }

    function checkBait(recheck) {
      try {
        var host = document.body || document.documentElement;
        var bait = makeProbeEl(INTERNAL.baitClasses);
        var ref = makeProbeEl(INTERNAL.refClass);
        if (!document.getElementById(INTERNAL.baitId)) bait.id = INTERNAL.baitId;
        host.appendChild(bait);
        host.appendChild(ref);
        afterPaint(function () {
          var baitHidden;
          var refHidden;
          try {
            baitHidden = isHidden(bait);
            refHidden = isHidden(ref);
          } finally {
            removeEl(bait);
            removeEl(ref);
          }
          if (baitHidden && !refHidden) axes.bait = true;
          else if (!recheck) {
            setTimeout(function () { checkBait(true); }, 1000);
            return;
          }
          baitSettled = true;
          escalate();
        });
      } catch (e) {}
    }

    function decideNetwork() {
      try {
        if (networkAbandoned || axes.network) return;
        if (signals.admaxFetch !== true || signals.admaxScript !== true) return;
        axes.network = true;
        escalate();
      } catch (e) {}
    }

    function probeFetch(url) {
      return fetch(url, { method: "GET", mode: "no-cors", cache: "no-store", credentials: "omit" });
    }

    function checkNetwork() {
      if (typeof fetch !== "function") {
        networkAbandoned = true;
        return;
      }
      probeFetch(INTERNAL.admaxProbe).then(
        function () { signals.admaxFetch = false; decideNetwork(); },
        function () { signals.admaxFetch = true; decideNetwork(); }
      );
    }

    function checkScript() {
      try {
        var s = document.createElement("script");
        s.src = INTERNAL.admaxProbe;
        s.async = true;
        s.referrerPolicy = "no-referrer";
        var settle = function (blocked) {
          signals.admaxScript = blocked;
          removeEl(s);
          decideNetwork();
        };
        s.onerror = function () { settle(true); };
        s.onload = function () { settle(false); };
        (document.head || document.documentElement).appendChild(s);
      } catch (e) {}
    }

    ready(function () {
      afterPaint(function () {
        checkBait(false);
        checkScript();
        checkNetwork();
      });
    });
  } catch (e) {}
})();
