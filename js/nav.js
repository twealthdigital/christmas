/* bottom navigation: slide the pill to the tapped tab */
(() => {
  const row = document.querySelector(".nav-row");
  const tabs = [...row.querySelectorAll("button[data-tab]")];

  tabs.forEach((tab, i) => tab.addEventListener("click", (e) => {
    tabs.forEach((t) => t.removeAttribute("aria-current"));
    tab.setAttribute("aria-current", "page");
    row.dataset.at = i;

    const name = tab.dataset.tab;

    // Gifts scrolls the page to the gift section, Home back to the top
    if (name === "gifts" || name === "home") {
      const stage = document.querySelector(".stage");
      const gifts = document.querySelector(".gifts");
      const top = name === "home" ? 0 : stage.scrollTop + gifts.getBoundingClientRect().top - stage.getBoundingClientRect().top;
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      stage.scrollTo({ top, behavior: calm ? "auto" : "smooth" });
    }
    if (name === "wishlist") {
      e.stopPropagation();
      document.getElementById("sack").click();
    }
  }));
})();
