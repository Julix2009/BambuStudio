// Hyprland fork: keep the left menu dark while the start page plays its animation.
// The start page is another web view; it signals the end through localStorage.
(function () {
    try { if (sessionStorage.getItem('hyprSplashLeft')) return; sessionStorage.setItem('hyprSplashLeft', '1'); } catch (e) {}
    var cover = document.createElement('div');
    cover.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000';
    var lifted = false;
    var lift = function () {
        if (lifted) return; lifted = true;
        cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' }).onfinish = function () { cover.remove(); };
    };
    window.addEventListener('storage', function (e) { if (e.key === 'hyprSplashDone') lift(); });
    setTimeout(lift, 14000); // fallback if the start page never signals
    var add = function () { document.body.appendChild(cover); };
    if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
