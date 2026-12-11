
(() => {
    const storageKey = "campus-appearance";
    const root = document.documentElement;
    const systemTheme = matchMedia("(prefers-color-scheme: dark)");
    const systemReduction = matchMedia("(prefers-reduced-transparency: reduce)");
    const hasBlur = CSS.supports("backdrop-filter", "blur(1px)") || CSS.supports("-webkit-backdrop-filter", "blur(1px)");
    let previous;
    try {
        previous = JSON.parse(localStorage.getItem(storageKey));
    } catch {
        // The current page can still apply preferences when storage is unavailable.
    }

    const preferences = {
        theme: ["light", "dark", "system"].includes(previous?.theme) ? previous.theme : "light",
        opacity: Number.isFinite(previous?.opacity) ? Math.min(88, Math.max(60, previous.opacity)) : 72,
        reduced: previous?.reduced === true,
    };

    function applyAppearance() {
        const theme = preferences.theme === "system" ? (systemTheme.matches ? "dark" : "light") : preferences.theme;
        root.dataset.theme = theme;
        root.dataset.reduceTransparency = String(preferences.reduced);
        root.style.setProperty("--glass-opacity", String(preferences.opacity / 100));
        document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#111c26" : "#edf3f6");
    }

    applyAppearance();
    systemTheme.addEventListener("change", applyAppearance);

    document.addEventListener("DOMContentLoaded", () => {
        const settings = document.querySelector("[data-appearance]");
        if (!settings) return;

        const opacity = settings.querySelector("[data-glass-opacity]");
        const reduced = settings.querySelector("[data-transparency-toggle]");
        const themes = Array.from(settings.querySelectorAll('input[name="site-theme"]'));

        function syncControls() {
            for (const theme of themes) theme.checked = theme.value === preferences.theme;
            reduced.checked = preferences.reduced || systemReduction.matches;
            reduced.disabled = systemReduction.matches;
            opacity.value = preferences.opacity;
            opacity.disabled = !hasBlur || reduced.checked;
        }

        function save() {
            applyAppearance();
            syncControls();
            try {
                localStorage.setItem(storageKey, JSON.stringify(preferences));
            } catch {
                // Appearance has already been applied to the current page.
            }
        }

        syncControls();
        settings.hidden = false;
        settings.addEventListener("input", (event) => {
            const control = event.target;
            if (control === opacity) preferences.opacity = opacity.valueAsNumber;
            else if (control === reduced) preferences.reduced = reduced.checked;
            else if (themes.includes(control)) preferences.theme = control.value;
            save();
        });
        systemReduction.addEventListener("change", syncControls);
    });
})();
