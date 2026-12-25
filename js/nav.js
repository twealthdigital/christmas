/* bottom navigation: slide the pill to the tapped tab */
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
  }));
})();
