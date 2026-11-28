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


    var PARTS = [['M35.0999 73.4637V26.7924H61.6615V63.0147Z', 0, -34], ['M65.7826 26.7924V50.1337L92.3441 60.5939V26.7924Z', 34, 0],
                 ['M65.7826 54.5925V101.264H92.3441V65.0528Z', 0, 34], ['M35.0999 101.264V77.9339L61.6615 67.4736V101.264Z', -34, 0]];

    // Startup animation: once per app start, fades into the start page.
    function splash() {
        try { if (sessionStorage.getItem('hyprSplash')) return; sessionStorage.setItem('hyprSplash', '1'); } catch (e) {}
        if (!document.body.animate) return;
        var parts = PARTS;
        var box = el('div'); box.id = 'HyprSplash';
        box.innerHTML = '<div class="aura"></div><div class="bed"></div><div class="horizon"></div><div class="stage">' +
            '<svg viewBox="0 0 128 128"><rect class="tile" width="128" height="128" rx="28" fill="#00ae42"/>' +
            '<rect class="line" x=".6" y=".6" width="126.8" height="126.8" rx="28" fill="none" stroke="#00ae42" pathLength="1" stroke-dasharray="1"/>' +
            parts.map(function (p) { return '<path class="part" d="' + p[0] + '" fill="#fff"/>'; }).join('') + '</svg>' +
            '<div class="word">' + 'BAMBU LAB'.split('').map(function (c) { return '<span>' + (c === ' ' ? '&nbsp;' : c) + '</span>'; }).join('') + '</div>' +
            '<div class="sub">STUDIO</div></div><div class="load"><i></i></div>';
        document.body.appendChild(box);
        // Bambu loads its profiles on the GUI thread for a few seconds after the
        // window appears. Until that is done no frame reaches the screen, so wait
        // for smooth frames before starting, otherwise only the end is visible.
        whenSmooth(function () { play(box); });
    }

    function whenSmooth(start) {
        var last = 0, good = 0, begun = Date.now(), started = false;
        var go = function () { if (!started) { started = true; start(); } };
        var tick = function (now) {
            good = last && now - last < 34 ? good + 1 : 0;
            last = now;
            if (good >= 12 || Date.now() - begun > 9000) go();
            else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }

    function play(box) {
        var EXPO = 'cubic-bezier(.16,1,.3,1)', INOUT = 'cubic-bezier(.76,0,.24,1)';
        var parts = PARTS;
        box.classList.add('on');
        var q = function (s) { return box.querySelectorAll(s); };
        var go = function (node, frames, delay, duration, easing) { return node.animate(frames, { delay: delay, duration: duration, easing: easing || EXPO, fill: 'both' }); };
        go(q('.horizon')[0], [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 0, 1100);
        go(q('.bed')[0], [{ transform: 'perspective(520px) rotateX(64deg) translateY(-64px)', opacity: 0 }, { transform: 'perspective(520px) rotateX(64deg)', opacity: 1 }], 100, 2600);
        go(q('.line')[0], [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 150, 900, INOUT);
        Array.prototype.forEach.call(q('.part'), function (p, i) {
            go(p, [{ transform: 'translate(' + parts[i][1] + 'px,' + parts[i][2] + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 650 + i * 110, 900);
        });
        go(q('.tile')[0], [{ opacity: 0 }, { opacity: 1 }], 1250, 600);
        go(q('.aura')[0], [{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 1150, 1600);
        Array.prototype.forEach.call(q('.word span'), function (c, i) {
            go(c, [{ transform: 'translateX(' + (i - 4) * 14 + 'px)', opacity: 0, filter: 'blur(8px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }], 1450 + Math.abs(i - 4) * 55, 1100);
        });
        go(q('.sub')[0], [{ opacity: 0 }, { opacity: 1 }], 2150, 700);
        var done = false;
        var finish = function () {
            if (done) return; done = true;
            q('.stage')[0].animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }], { duration: 650, easing: INOUT, fill: 'forwards' });
            box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: INOUT, fill: 'forwards' }).onfinish = function () { box.remove(); };
            // the left menu is another web view, it lifts its cover on this signal
            try { localStorage.setItem('hyprSplashDone', String(Date.now())); } catch (e) {}
            Array.prototype.forEach.call(document.querySelectorAll('#HyprHero, #HomeFullArea > div'), function (n, i) {
                n.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 150 + i * 90, easing: EXPO, fill: 'backwards' });
            });
        };
        box.onclick = finish;
        setTimeout(finish, 3500);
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

    window.addEventListener('message', function (e) {
        var data = e.data;
        if (data && data.command === 'hypr_status') show(data);
    });
    var start = function () { build(); splash(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();
