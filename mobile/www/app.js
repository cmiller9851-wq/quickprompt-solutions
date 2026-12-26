'use strict';

/*
 * Bundled shell logic. Runs inside Capacitor (native plugins injected as
 * window.Capacitor.Plugins) and degrades gracefully in a plain browser:
 * every native call is guarded, with web fallbacks where one exists.
 */

var SITE_HOST = 'quickprompt.solutions';
var SITE_ORIGIN = 'https://' + SITE_HOST;

/* --- Native plugin access (undefined on the web) --------------------- */

function plugin(name) {
  try {
    var cap = typeof window !== 'undefined' ? window.Capacitor : undefined;
    return (cap && cap.Plugins && cap.Plugins[name]) || null;
  } catch (e) {
    return null;
  }
}

function isNative() {
  try {
    var cap = typeof window !== 'undefined' ? window.Capacitor : undefined;
    return !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
  } catch (e) {
    return false;
  }
}

/* --- Deep-link routing -------------------------------------------------
 * https://quickprompt.solutions/<path>?<query>  ->  #/<path>?<query>
 * Returns null for anything that is not an https URL on the site host
 * (www. alias accepted), so foreign URLs are never routed in-app.
 */
function routeFromUrl(urlString) {
  var url;
  try {
    url = new URL(urlString);
  } catch (e) {
    return null;
  }
  if (url.protocol !== 'https:') return null;
  if (url.hostname !== SITE_HOST && url.hostname !== 'www.' + SITE_HOST) return null;
  var path = url.pathname || '/';
  return '#' + path + (url.search || '');
}

function currentPath() {
  var hash = (typeof window !== 'undefined' && window.location.hash) || '#/';
  var path = hash.charAt(0) === '#' ? hash.slice(1) : hash;
  return path || '/';
}

function navigateToHash(hash) {
  if (!hash) return;
  if (window.location.hash === hash) {
    render();
  } else {
    window.location.hash = hash; // triggers hashchange -> render()
  }
}

function publicPath() {
  var path=currentPath().split(/[?#]/)[0];
  return /^\/(explore|communities|creators|join|(?:u|p|tag)\/[A-Za-z0-9_-]+)$/.test(path) ? path : '/';
}
function render() {
  var el = document.getElementById('route');
  if (el) {
    var path=publicPath();
    el.href=SITE_ORIGIN+(path==='/'?'/explore':path);
    el.textContent=path==='/'?'Explore on the web':'Open '+path+' on the web';
  }
}

/* --- Light haptics (native, vibrate fallback) ------------------------- */

function lightHaptic() {
  var haptics = plugin('Haptics');
  if (haptics && typeof haptics.impact === 'function') {
    try {
      var p = haptics.impact({ style: 'LIGHT' });
      if (p && typeof p.catch === 'function') p.catch(function () {});
      return;
    } catch (e) { /* fall through */ }
  }
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(10);
    }
  } catch (e) { /* no-op */ }
}

/* --- Offline notice ---------------------------------------------------- */

function updateOfflineNotice() {
  var el = document.getElementById('offline');
  if (!el) return;
  var offline = typeof navigator !== 'undefined' && navigator.onLine === false;
  el.classList.toggle('visible', offline);
}

/* --- Share sheet (native -> Web Share -> clipboard) -------------------- */

function setStatus(text) {
  var el = document.getElementById('status');
  if (el) el.textContent = text || '';
}

function shareCurrent() {
  var url = SITE_ORIGIN + publicPath();
  var payload = { title: 'QuickPrompt Solutions', url: url };
  lightHaptic();

  var share = plugin('Share');
  if (share && typeof share.share === 'function') {
    return Promise.resolve(share.share(payload)).catch(function () {
      setStatus(url);
    });
  }
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    return navigator.share(payload).catch(function () { /* user dismissed */ });
  }
  if (typeof navigator !== 'undefined' && navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function') {
    return navigator.clipboard.writeText(url).then(
      function () { setStatus('Link copied.'); },
      function () { setStatus(url); }
    );
  }
  setStatus(url);
  return Promise.resolve();
}

/* --- Android hardware back button ---------------------------------------
 * Step back through hash history when possible; exit at the root route.
 */
function handleBackButton(event) {
  var canGoBack = !!(event && event.canGoBack);
  if (canGoBack && currentPath() !== '/') {
    window.history.back();
    return;
  }
  var app = plugin('App');
  if (app && typeof app.exitApp === 'function') {
    try { app.exitApp(); } catch (e) { /* no-op */ }
  }
}

/* --- Init ---------------------------------------------------------------- */

function init() {
  render();
  updateOfflineNotice();

  window.addEventListener('hashchange', render);
  window.addEventListener('online', updateOfflineNotice);
  window.addEventListener('offline', updateOfflineNotice);

  var shareBtn = document.getElementById('share');
  if (shareBtn) shareBtn.addEventListener('click', shareCurrent);

  var app = plugin('App');
  if (app && typeof app.addListener === 'function') {
    try {
      app.addListener('appUrlOpen', function (event) {
        var hash = routeFromUrl(event && event.url);
        if (hash) navigateToHash(hash);
      });
    } catch (e) { /* web fallback: no deep links */ }
    try {
      app.addListener('backButton', handleBackButton);
    } catch (e) { /* web fallback: browser back */ }

    // Cold start from a deep link: route to the launch URL if present.
    if (typeof app.getLaunchUrl === 'function') {
      Promise.resolve(app.getLaunchUrl()).then(function (result) {
        var hash = routeFromUrl(result && result.url);
        if (hash && hash !== '#/') navigateToHash(hash);
      }).catch(function () { /* no launch URL */ });
    }
  }

  var statusBar = plugin('StatusBar');
  if (statusBar && typeof statusBar.setStyle === 'function') {
    try {
      var sp = statusBar.setStyle({ style: 'DARK' });
      if (sp && typeof sp.catch === 'function') sp.catch(function () {});
    } catch (e) { /* no-op */ }
  }

  var splash = plugin('SplashScreen');
  if (splash && typeof splash.hide === 'function') {
    try {
      var hp = splash.hide();
      if (hp && typeof hp.catch === 'function') hp.catch(function () {});
    } catch (e) { /* no-op */ }
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}

// Exposed for tests / debugging; harmless in the shell.
if (typeof window !== 'undefined') {
  window.QPApp = {
    routeFromUrl: routeFromUrl,
    currentPath: currentPath,
    isNative: isNative,
  };
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { routeFromUrl: routeFromUrl };
}
