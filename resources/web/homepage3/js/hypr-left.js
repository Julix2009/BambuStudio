// Hyprland fork: keep the left menu dark while the start page plays its animation.
(function () {
    try { if (sessionStorage.getItem('hyprSplashLeft')) return; sessionStorage.setItem('hyprSplashLeft', '1'); } catch (e) {}
    var cover = document.createElement('div');
    cover.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000';
    var add = function () {
        document.body.appendChild(cover);
        setTimeout(function () {
            cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' }).onfinish = function () { cover.remove(); };
        }, 3500);
    };
    if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
