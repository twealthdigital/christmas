/* bottom navigation: slide the pill to the tapped tab (uses say from village.js) */
(() => {
  const row = document.querySelector(".nav-row");
  const tabs = [...row.querySelectorAll("button[data-tab]")];

  tabs.forEach((tab, i) => tab.addEventListener("click", (e) => {
    tabs.forEach((t) => t.removeAttribute("aria-current"));
    tab.setAttribute("aria-current", "page");
    row.dataset.at = i;

    const name = tab.dataset.tab;
    if (name === "wishlist") {
      e.stopPropagation();
      document.getElementById("sack").click();
    }
    if (name === "gifts") say("Pick a gift category 🎁");
    if (name === "me") {
      let kid = "";
      try { kid = sessionStorage.getItem("kid") || ""; } catch {}
      say(`Hi ${kid || "there"}, you're on the nice list 🎄`);
    }
  }));

  document.getElementById("request").addEventListener("click", () => say("Requests are coming soon 🎁"));
})();
