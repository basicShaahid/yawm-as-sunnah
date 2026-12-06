import { createRoot, type Root } from "react-dom/client";
import { flushSync } from "react-dom";
import { House, Compass, BookOpen, Bookmark, Sun } from "lucide-react";
import { create } from "zustand";
import type { ReactNode } from "react";
type PageName = "Today" | "Explore" | "Duas" | "Saved" | "Settings" | "Salah" | "Calendar";
const tabs = [
    { key: "Today", label: "Home", Icon: House },
    { key: "Explore", label: "Explore", Icon: Compass },
    { key: "Duas", label: "Duas", Icon: BookOpen },
    { key: "Saved", label: "Saved", Icon: Bookmark },
    { key: "Settings", label: "Settings", Icon: Sun },
] as const;
const useDock = create<{ page: PageName }>(() => ({ page: "Today" }));
function Dock() {
    const page = useDock((s) => s.page);
    return (
        <>
            {tabs.map(({ key, label, Icon }) => (
                <button
                    key={key}
                    type="button"
                    data-nav={key}
                    aria-label={label}
                    aria-current={page === key ? "page" : undefined}
                >
                    <Icon aria-hidden="true" strokeWidth={1.6} />
                    <span className="nav-label">{label}</span>
                </button>
            ))}
        </>
    );
}
let navRoot: Root | null = null,
    pageRoot: Root | null = null;
export function renderDock(target: HTMLElement, page: PageName) {
    flushSync(() => {
        useDock.setState({ page });
        if (!navRoot) {
            navRoot = createRoot(target);
            navRoot.render(<Dock />);
        }
    });
}
// The legacy event system and reader own their existing DOM. React owns only its
// isolated roots; never replace React-controlled markup before unmounting.
export function renderPage(target: HTMLElement, content: ReactNode | string) {
    if (pageRoot) {
        flushSync(() => pageRoot!.unmount());
        pageRoot = null;
    }
    if (typeof content === "string") {
        target.innerHTML = content;
        return;
    }
    target.replaceChildren();
    const mount = document.createElement("div");
    mount.style.display = "contents";
    target.append(mount);
    pageRoot = createRoot(mount);
    flushSync(() => pageRoot!.render(content));
}
