// Loaded after React has hydrated the complete application shell.
// The compatibility runtime retains the existing reader and content workflow.
import "../../src/ui/welcome.js";
void import("../../src/app.js").catch((error) => {
    console.error("Worship application failed to start", error);
    document.querySelector(".welcome-splash")?.remove();
    document.getElementById("yas-runtime-error")?.removeAttribute("hidden");
});
