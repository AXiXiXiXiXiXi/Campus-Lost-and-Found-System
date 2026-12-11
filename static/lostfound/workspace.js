
(() => {
    const toggle = document.querySelector("[data-workspace-toggle]");
    if (!toggle) return;

    const shell = toggle.closest(".workspace-shell");
    const nav = document.getElementById(toggle.getAttribute("aria-controls"));
    const desktop = matchMedia("(min-width: 64rem)");
    const currentLink = () => nav.querySelector("[aria-current]") || nav.querySelector("a");

    function setExpanded(expanded) {
        toggle.setAttribute("aria-expanded", String(expanded));
        nav.hidden = !expanded;
        nav.classList.toggle("frosted", !desktop.matches && expanded);
    }

    function syncViewport() {
        const active = document.activeElement;
        toggle.hidden = desktop.matches;
        setExpanded(desktop.matches);
        if (desktop.matches && active === toggle) currentLink()?.focus();
        if (!desktop.matches && nav.contains(active)) toggle.focus();
    }

    toggle.addEventListener("click", () => {
        const open = nav.hidden;
        setExpanded(open);
        if (open) currentLink()?.focus();
    });

    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || desktop.matches || nav.hidden) return;
        if (!nav.contains(event.target) && event.target !== toggle) return;
        event.preventDefault();
        setExpanded(false);
        toggle.focus();
    });

    function closeWhenLeaving(event) {
        if (desktop.matches || nav.hidden || toggle.contains(event.target) || nav.contains(event.target)) return;
        setExpanded(false);
    }
    document.addEventListener("click", closeWhenLeaving);
    document.addEventListener("focusin", closeWhenLeaving);

    desktop.addEventListener("change", syncViewport);
    shell.dataset.navReady = "";
    syncViewport();
})();
