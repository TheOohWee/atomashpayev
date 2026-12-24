/* Snow for every page, shown from December 1 until March 1.
   A <button data-snow> starts and stops it, and the choice is remembered.
   An element with data-snow-hint gets the text that explains the button. */
(function () {
    var month = new Date().getMonth();
    if (month !== 11 && month > 1) return; // December, January, February

    var canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
    document.body.appendChild(canvas);

    var button = document.querySelector('[data-snow]'), hint = document.querySelector('[data-snow-hint]');
    var flakes = [], W, H, frame = 0, last = 0;
    var on = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try { if (localStorage.getItem('snow')) on = localStorage.getItem('snow') === 'on'; } catch (e) {}

    function flake(y) {
        var depth = Math.random();
        return { x: Math.random() * W, y: y, r: 1.2 + depth * 2.6, v: 18 + depth * 34, a: 0.3 + depth * 0.45, p: Math.random() * 6.28 };
    }
    function size() {
        var d = window.devicePixelRatio || 1;
        W = window.innerWidth; H = window.innerHeight;
        canvas.width = W * d; canvas.height = H * d;
        ctx.setTransform(d, 0, 0, d, 0, 0);
        var count = Math.min(90, Math.round(W * H / 12000));
        flakes = [];
        for (var i = 0; i < count; i++) flakes.push(flake(Math.random() * H));
    }
    function tick(t) {
        var dt = Math.min(0.05, (t - (last || t)) / 1000);
        last = t;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#9dc1e6';
        for (var i = 0; i < flakes.length; i++) {
            var f = flakes[i];
            f.y += f.v * dt;
            f.x += Math.sin(t / 1600 + f.p) * 12 * dt;
            if (f.y > H + 5) f = flakes[i] = flake(-5);
            ctx.globalAlpha = f.a;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, 6.2832);
            ctx.fill();
        }
        frame = requestAnimationFrame(tick);
    }
    function setSnow(state) {
        on = state;
        cancelAnimationFrame(frame);
        last = 0;
        if (on) frame = requestAnimationFrame(tick);
        else ctx.clearRect(0, 0, W, H);
        button.setAttribute('aria-label', on ? 'Stop the snow' : 'Start the snow');
        button.title = on ? 'Stop the snow' : 'Start the snow';
        hint.textContent = hint.getAttribute(on ? 'data-stop' : 'data-start');
    }

    button.addEventListener('click', function () {
        setSnow(!on);
        try { localStorage.setItem('snow', on ? 'on' : 'off'); } catch (e) {}
    });
    window.addEventListener('resize', size);
    button.hidden = false;
    hint.hidden = false;
    size();
    setSnow(on);
})();
