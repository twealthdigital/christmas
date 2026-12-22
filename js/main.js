/* Shared helpers used by every page */
window.App = {
  lights(el, count = 14) {
    const colors = ["#ff2d46", "#ffffff", "#2fd46b"];
    for (let i = 0; i < count; i++) {
      const bulb = document.createElement("i");
      bulb.style.setProperty("--c", colors[i % colors.length]);
      bulb.style.setProperty("--d", (i % 3) * 0.45 + "s");
      el.appendChild(bulb);
    }
  },

  toast(message) {
    const el = document.getElementById("toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }
};
