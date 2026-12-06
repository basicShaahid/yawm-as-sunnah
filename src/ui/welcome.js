// Start the three-second welcome only once the document is visible and has painted.
// This avoids a CSS animation finishing while a mobile browser is still loading or hidden.
const splash = document.querySelector(".welcome-splash");
if (splash) {
    let remaining = 2700,
        started = 0,
        timer = 0,
        finished = false,
        scheduled = false;
    function finish() {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        splash.classList.add("welcome-exit");
        splash.inert = true;
        setTimeout(() => splash.remove(), 300);
    }
    function run() {
        if (finished || document.hidden || started) return;
        started = performance.now();
        timer = setTimeout(finish, remaining);
    }
    function visible() {
        if (finished) return;
        if (document.hidden) {
            if (started) {
                remaining = Math.max(0, remaining - (performance.now() - started));
                clearTimeout(timer);
                started = 0;
            }
            return;
        }
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(() =>
            requestAnimationFrame(() => {
                scheduled = false;
                run();
            }),
        );
    }
    document.addEventListener("visibilitychange", visible);
    if (document.readyState === "loading")
        document.addEventListener("DOMContentLoaded", visible, { once: true });
    else visible();
}
