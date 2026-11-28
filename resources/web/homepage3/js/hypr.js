// Hyprland fork: hero block on the start page with live printer values.
// The values arrive as {command: "hypr_status"} messages from HyprStatus.cpp.
(function () {
    var de = (navigator.language || '').toLowerCase().indexOf('de') === 0;
    var t = function (d, e) { return de ? d : e; };

    function el(tag, text, parent) {
        var n = document.createElement(tag);
        if (text) n.textContent = text;
        if (parent) parent.appendChild(n);
        return n;
    }

    function build() {
        var area = document.getElementById('HomeFullArea');
        if (!area || document.getElementById('HyprHero')) return;
        var hero = el('div');
        hero.id = 'HyprHero';
        el('h2', 'Servus.', hero);
        el('p', t('Bereit zum Drucken?', 'Ready to print?'), hero).id = 'HyprState';
        el('div', '', hero).id = 'HyprStats';
        var actions = el('div', '', hero);
        actions.id = 'HyprActions';
        var fresh = el('button', t('Neues Projekt', 'New project'), actions);
        fresh.className = 'primary';
        fresh.onclick = function () { OnClickNewProject(); };
        el('button', t('Projekt öffnen', 'Open project'), actions).onclick = function () { OnClickOpenProject(); };
        area.insertBefore(hero, area.firstChild);

        // the stock buttons stay on the sub pages, but are doubled on the start view
        var sync = function () { document.body.classList.toggle('hypr-home', area.style.display !== 'none'); };
        new MutationObserver(sync).observe(area, { attributes: true, attributeFilter: ['style'] });
        sync();
    }


    // the four parts of the Bambu Lab mark (resources/images/BambuStudio.svg)
    var PARTS = ['M35.0999 73.4637V26.7924H61.6615V63.0147Z', 'M65.7826 26.7924V50.1337L92.3441 60.5939V26.7924Z',
                 'M65.7826 54.5925V101.264H92.3441V65.0528Z', 'M35.0999 101.264V77.9339L61.6615 67.4736V101.264Z'];

    // tells the app to show its bars again (hidden during the animation)
    function barsBack() {
        try { SendWXMessage(JSON.stringify({ command: 'hypr_splash_done' })); } catch (e) {}
    }

    // Startup animation, in the spirit of the Claude Code app and WidgetDeck:
    // the logo spins in and unfolds, the name pops in letter by letter, then
    // everything collapses into a short greeting and zooms away.
    function splash() {
        try { if (sessionStorage.getItem('hyprSplash')) return barsBack(); sessionStorage.setItem('hyprSplash', '1'); } catch (e) {}
        if (!document.body.animate) return barsBack();
        var box = el('div');
        box.id = 'HyprSplash';
        document.documentElement.classList.add('hypr-splashing'); // no scrollbar over the animation
        // while the app still loads: the logo at rest and a progress bar; both
        // tolerate the GUI thread stalling, unlike the animation itself
        box.innerHTML = '<div class="wait"><svg viewBox="0 0 128 128"><rect width="128" height="128" rx="30"/>' +
            PARTS.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</svg><div class="bar"><i></i></div></div>';
        document.body.appendChild(box);
        requestAnimationFrame(function () { box.classList.add('loading'); });
        // Heavy startup work still runs on the GUI thread after the window
        // appears (GL resources, attaching the network plugin). Every frame of
        // the animation would stall there, so it starts once the app reports
        // ready and frames come smoothly.
        whenReady(function () { whenSmooth(function () { play(box); }); });
    }

    var appReady = false, readyWaiters = [];
    function setReady() {
        if (appReady) return;
        appReady = true;
        readyWaiters.splice(0).forEach(function (f) { f(); });
    }
    function whenReady(f) {
        if (appReady) return f();
        readyWaiters.push(f);
        setTimeout(setReady, 12000); // the app never reported (e.g. started without hypr/run.sh)
    }

    // MakerWorld models load from the network; hold the last frame of the
    // animation until they are there, so the start page appears complete.
    function whenContent(f) {
        var begun = Date.now();
        var check = function () {
            var list = document.getElementById('HotModelList');
            var imgs = list ? list.querySelectorAll('img') : [];
            var loaded = imgs.length > 0 && Array.prototype.every.call(imgs, function (i) { return i.complete; });
            var hidden = !list || list.offsetParent === null; // no online models shown at all
            if (loaded || hidden || Date.now() - begun > 5000) f();
            else setTimeout(check, 100);
        };
        check();
    }

    function whenSmooth(start) {
        var last = 0, good = 0, begun = Date.now(), started = false;
        var tick = function (now) {
            good = last && now - last < 34 ? good + 1 : 0;
            last = now;
            if (!started && (good >= 20 || Date.now() - begun > 4000)) { started = true; start(); }
            else if (!started) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }

    function play(box) {
        var wait = box.querySelector('.wait');
        wait.classList.add('full');                       // the bar completes ...
        setTimeout(function () { wait.remove(); play2(box); }, 260); // ... then the show starts
    }

    function play2(box) {
        var T = 3300;
        var POP = 'cubic-bezier(.34,1.56,.64,1)', GLIDE = 'cubic-bezier(.7,0,.2,1)', OUT = 'cubic-bezier(.16,1,.3,1)';
        var letters = function (text, cls) {
            return text.split('').map(function (c) { return '<span class="' + (cls || '') + '">' + (c === ' ' ? '&nbsp;' : c) + '</span>'; }).join('');
        };
        box.insertAdjacentHTML('beforeend',
            '<div class="glow g1"></div><div class="glow g2"></div><div class="glow g3"></div>' +
            '<div class="stage"><div class="halo"></div><div class="ring"></div><div class="ring"></div>' +
            '<svg class="logo" viewBox="0 0 128 128"><rect class="tile" width="128" height="128" rx="30"/>' +
            PARTS.map(function (d) { return '<path class="part" d="' + d + '"/>'; }).join('') + '</svg>' +
            '<div class="line title">' + letters('Bambu Studio') + '</div>' +
            '<div class="line greet">' + letters('Bereit zum ') + letters('Drucken', 'accent') + letters('.') + '</div>' +
            '<div class="underline"></div><div class="shine"></div></div>');
        box.classList.add('on');
        var q = function (s) { return box.querySelectorAll(s); }, one = function (s) { return box.querySelector(s); };
        var anims = [];
        // frames: [time in ms, properties, easing until the next frame]
        var track = function (node, frames) {
            var keys = frames.map(function (f) { var k = {}; for (var p in f[1]) k[p] = f[1][p]; k.offset = f[0] / T; k.easing = f[2] || 'linear'; return k; });
            if (frames[0][0] > 0) { var first = {}; for (var p in frames[0][1]) first[p] = frames[0][1][p]; first.offset = 0; keys.unshift(first); }
            if (frames[frames.length - 1][0] < T) { var lastk = {}; var lf = frames[frames.length - 1][1]; for (var p2 in lf) lastk[p2] = lf[p2]; lastk.offset = 1; keys.push(lastk); }
            anims.push(node.animate(keys, { duration: T, fill: 'both' }));
        };
        var at = function (x, y, scale, rot) { return 'translate(-50%,-50%) translate(' + x + 'px,' + y + 'px) rotate(' + (rot || 0) + 'deg) scale(' + (scale == null ? 1 : scale) + ')'; };

        var title = one('.title'), greet = one('.greet'), size = 112;
        var bigX = -(title.offsetWidth + 28) / 2, small = 0.42, smallX = -(greet.offsetWidth + 16) / 2;
        title.style.left = (bigX + size / 2 + 28) + 'px';
        greet.style.left = (smallX + size * small / 2 + 16) + 'px';
        var line = one('.underline');
        line.style.left = (smallX + size * small / 2 + 16) + 'px';
        line.style.width = greet.offsetWidth + 'px';

        // 1) the logo spins in, the four parts pop open one after another
        track(one('.logo'), [
            [0, { transform: at(0, 0, 1, 0), opacity: 1 }, POP],
            [700, { transform: at(0, 0, 1.25, 360), opacity: 1 }, GLIDE],
            [1250, { transform: at(bigX, 0, 1, 0) }],
            [1900, { transform: at(bigX, 0, 1, 8) }, GLIDE],
            [2450, { transform: at(smallX, 0, small, 360) }]]);
        Array.prototype.forEach.call(q('.part'), function (part, i) {
            var t = 260 + i * 90;
            // the parts are already there from the resting logo: each one bumps once
            track(part, [[t, { transform: 'scale(1)' }, 'ease-out'], [t + 160, { transform: 'scale(1.22)' }, POP], [t + 520, { transform: 'scale(1)' }]]);
        });
        track(one('.halo'), [
            [0, { transform: at(0, 0, 0.2), opacity: 0 }, OUT], [650, { transform: at(0, 0, 1.15), opacity: 1 }, GLIDE],
            [1250, { transform: at(bigX, 0, 0.9), opacity: 0.7 }], [1900, { transform: at(bigX, 0, 0.9) }, GLIDE],
            [2450, { transform: at(smallX, 0, 0.5), opacity: 0.85 }]]);
        Array.prototype.forEach.call(q('.ring'), function (ring, i) {
            var t = 420 + i * 170;
            track(ring, [[t, { transform: at(0, 0, 0.3), opacity: 0 }], [t + 1, { transform: at(0, 0, 0.3), opacity: 0.55 - i * 0.2 }, OUT],
                         [t + 900, { transform: at(0, 0, 3.2), opacity: 0 }]]);
        });

        // 2) the name pops in letter by letter, a shine runs over it, then it flies off
        Array.prototype.forEach.call(q('.title span'), function (c, i) {
            var enter = 800 + i * 38, leave = 1830 + i * 20;
            track(c, [[enter, { transform: 'translateY(.55em) rotate(8deg)', opacity: 0 }, POP],
                      [enter + 440, { transform: 'none', opacity: 1 }],
                      [leave, { transform: 'none', opacity: 1 }, 'cubic-bezier(.5,0,1,.5)'],
                      [leave + 250, { transform: 'translateY(-.6em) rotate(-4deg)', opacity: 0 }]]);
        });
        track(one('.shine'), [[1350, { transform: at(bigX, 0), opacity: 0 }, 'ease-in'],
                              [1500, { transform: at(bigX + 120, 0), opacity: 0.7 }],
                              [1850, { transform: at(-bigX + 60, 0), opacity: 0 }]]);

        // 3) the greeting, then a line draws itself underneath (WidgetDeck)
        Array.prototype.forEach.call(q('.greet span'), function (c, i) {
            var enter = 2200 + i * 26;
            track(c, [[enter, { transform: 'translateY(.7em)', opacity: 0 }, POP], [enter + 400, { transform: 'none', opacity: 1 }]]);
        });
        track(line, [[2700, { transform: 'scaleX(0)' }, 'cubic-bezier(.65,0,.35,1)'], [3150, { transform: 'scaleX(1)' }]]);

        // slowly drifting glow in the background
        Array.prototype.forEach.call(q('.glow'), function (g, i) {
            anims.push(g.animate([{ transform: 'translate(0,0) scale(.9)', opacity: 0 }, { opacity: 1, offset: 0.2 },
                                  { transform: 'translate(' + [60, -70, 20][i] + 'px,' + [-30, 25, -50][i] + 'px) scale(1.15)', opacity: 0.9 }],
                                 { duration: T + 600, fill: 'both', easing: 'ease-out' }));
        });

        var done = false;
        var finish = function () {
            if (done) return;
            done = true;
            barsBack();
            document.documentElement.classList.remove('hypr-splashing');
            var out = { duration: 520, fill: 'forwards', easing: 'cubic-bezier(.6,0,.2,1)' };
            one('.stage').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }], out);
            box.style.pointerEvents = 'none';
            box.animate([{ opacity: 1 }, { opacity: 0 }], out).onfinish = function () {
                box.remove();
                document.removeEventListener('keydown', finish, true);
            };
            // the left menu is another web view, it lifts its cover on this signal
            try { localStorage.setItem('hyprSplashDone', String(Date.now())); } catch (e) {}
            Array.prototype.forEach.call(document.querySelectorAll('#HyprHero, #HomeFullArea > div'), function (n, i) {
                n.animate([{ opacity: 0, transform: 'translateY(30px) scale(.97)' }, { opacity: 1, transform: 'none' }],
                          { duration: 620, delay: 90 + i * 55, easing: POP, fill: 'backwards' });
            });
        };
        box.onclick = finish;
        document.addEventListener('keydown', finish, true);
        anims[0].finished.then(function () { whenContent(finish); }, function () {});
    }

    function show(s) {
        var stats = document.getElementById('HyprStats');
        var state = document.getElementById('HyprState');
        if (!stats) return;
        stats.textContent = '';
        if (!s.connected) {
            state.textContent = s.name ? s.name + t(' ist nicht verbunden.', ' is not connected.') : t('Bereit zum Drucken?', 'Ready to print?');
            return;
        }
        state.textContent = s.name + (s.printing ? t(' druckt.', ' is printing.') : t(' ist bereit.', ' is ready.'));
        var add = function (value, label) {
            var box = el('div', '', stats);
            el('b', value, box);
            el('span', label, box);
        };
        add(s.nozzles.map(function (n) { return n + '°'; }).join(' / '), t('Düsen', 'Nozzles'));
        add(s.bed + '°', t('Druckbett', 'Bed'));
        if (s.humidity >= 0) add(s.humidity + ' %', t('AMS Feuchte', 'AMS humidity'));
        if (s.printing) add(s.percent + ' %', t('Fortschritt', 'Progress'));
    }

    // home.js replaces window.postMessage with HandleStudio, so the app's
    // messages never become 'message' events; take ours out before it.
    function onHypr(data) {
        if (data.command === 'hypr_ready') setReady();
        if (data.command === 'hypr_status') {
            if (data.ready) setReady();
            show(data);
        }
    }
    var studio = window.postMessage;
    window.postMessage = function (data) {
        if (data && typeof data.command === 'string' && data.command.indexOf('hypr_') === 0) return onHypr(data);
        return studio.apply(window, arguments);
    };

    var start = function () { build(); splash(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();
