// Fit the complete guided recitation first; paginate only at the readable font floor.
// All text comes from the already-rendered source DOM. No religious wording is modified.
let current = null;
let frame = 0;

export function releaseRecitationFit() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    current?.observer?.disconnect();
    current?.root.classList.remove("v17-fit");
    current?.root.style.removeProperty("--fit-arab");
    current?.root.style.removeProperty("--fit-body");
    current = null;
}

export function fitRecitation(root, preferredSize) {
    releaseRecitationFit();
    const scroll = root?.querySelector(".gr-scroll");
    const article = scroll?.querySelector(".gr-reading");
    const header = root?.querySelector(".gr-top");
    if (!article || !header) return;

    const title = article.querySelector("h2")?.cloneNode(true);
    const blocks = [...article.children].filter((el) => el.tagName !== "H2")
        .map((el) => el.cloneNode(true));
    const control = document.createElement("div");
    control.className = "v17-reading-pages";
    control.hidden = true;
    control.innerHTML = '<button type="button" aria-label="Previous reading page">‹</button>' +
        '<span role="status" aria-live="polite"></span>' +
        '<button type="button" aria-label="Next reading page">›</button>';
    header.append(control);
    const [previous, status, next] = control.children;
    const session = { root, scroll, article, observer: null, page: 0, pages: [], lastSize: "" };
    current = session;
    root.classList.add("v17-fit");

    function render(nodes) {
        article.replaceChildren(...(title ? [title.cloneNode(true)] : []), ...nodes.map((el) => el.cloneNode(true)));
        scroll.scrollTop = 0;
    }
    function size(factor) {
        root.style.setProperty("--fit-arab", Math.max(20, preferredSize * factor) + "px");
        root.style.setProperty("--fit-body", Math.max(12, 17 * factor) + "px");
    }
    function fits() {
        const style = getComputedStyle(scroll);
        const available = scroll.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
        return article.getBoundingClientRect().height <= available + 0.5 &&
            article.scrollWidth <= scroll.clientWidth;
    }
    function show(index) {
        session.page = Math.max(0, Math.min(index, session.pages.length - 1));
        render(session.pages[session.page] || blocks);
        previous.disabled = session.page === 0;
        next.disabled = session.page >= session.pages.length - 1;
        status.textContent = "Reading page " + (session.page + 1) + " of " + session.pages.length;
        scroll.scrollTop = 0;
    }
    previous.addEventListener("click", () => show(session.page - 1));
    next.addEventListener("click", () => show(session.page + 1));

    function layout() {
        if (current !== session || !root.isConnected || scroll.clientHeight === 0) return;
        const oldPage = session.page;
        control.hidden = true;
        root.classList.remove("v17-fit-overflow");
        render(blocks);
        size(1);
        if (!fits()) {
            let lo = 0, hi = 1;
            size(lo);
            if (fits()) {
                for (let i = 0; i < 10; i++) {
                    const mid = (lo + hi) / 2;
                    size(mid);
                    if (fits()) lo = mid;
                    else hi = mid;
                }
                size(lo);
            } else {
                control.hidden = false;
                size(0);
                const pages = [];
                let page = [];
                const flush = () => {
                    if (page.length) pages.push(page);
                    page = [];
                };
                for (const block of blocks) {
                    render([...page, block]);
                    if (fits()) {
                        page.push(block);
                        continue;
                    }
                    flush();
                    render([block]);
                    if (fits()) {
                        page.push(block);
                        continue;
                    }
                    // Preserve link elements intact; in extreme zoom or tiny viewports,
                    // retain an accessible scroll fallback rather than clip any content.
                    if (block.childElementCount) {
                        page.push(block);
                        flush();
                        continue;
                    }
                    const words = block.textContent.match(/\S+\s*|\s+/gu) || [];
                    let offset = 0;
                    while (offset < words.length) {
                        let left = 1, right = words.length - offset, best = 0;
                        while (left <= right) {
                            const middle = Math.floor((left + right) / 2);
                            const part = block.cloneNode(false);
                            part.textContent = words.slice(offset, offset + middle).join("");
                            render([part]);
                            if (fits()) {
                                best = middle;
                                left = middle + 1;
                            } else right = middle - 1;
                        }
                        // Guarantee forward progress even with an exceptionally long token.
                        const length = Math.max(1, best);
                        const part = block.cloneNode(false);
                        part.textContent = words.slice(offset, offset + length).join("");
                        page.push(part);
                        offset += length;
                        if (offset < words.length) flush();
                    }
                }
                flush();
                session.pages = pages.length ? pages : [blocks];
                show(oldPage);
                if (!fits()) root.classList.add("v17-fit-overflow");
                session.lastSize = root.clientWidth + "x" + root.clientHeight;
                return;
            }
        }
        session.pages = [blocks];
        session.page = 0;
        scroll.scrollTop = 0;
        if (!fits()) root.classList.add("v17-fit-overflow");
        session.lastSize = root.clientWidth + "x" + root.clientHeight;
    }
    function schedule() {
        if (current !== session) return;
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
            frame = 0;
            layout();
        });
    }
    if (typeof ResizeObserver !== "undefined") {
        session.observer = new ResizeObserver(() => {
            if (current !== session) return;
            const nextSize = root.clientWidth + "x" + root.clientHeight;
            if (nextSize !== session.lastSize) schedule();
        });
        session.observer.observe(root);
    }
    // Initial synchronous measurement, then remeasure after fonts/reader lock settle.
    layout();
    schedule();
    document.fonts?.ready.then(() => {
        if (current === session) schedule();
    });
}
