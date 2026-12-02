const THEME_STORAGE_KEY = "cdl-theme";

function currentTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}

function applyToggle(button) {
  const theme = currentTheme();
  const next = theme === "dark" ? "light" : "dark";
  button.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
  button.setAttribute("aria-label", `Switch to ${next} theme`);
  button.textContent = theme === "dark" ? "Light" : "Dark";
}

const toggle = document.querySelector(".theme-toggle");
if (toggle) {
  applyToggle(toggle);
  toggle.addEventListener("click", () => {
    const next = currentTheme() === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      /* private mode */
    }
    applyToggle(toggle);
  });
}
