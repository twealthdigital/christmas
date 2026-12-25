/* bottom navigation: the pill follows taps and scrolling */
(() => {
  const row = document.querySelector(".nav-row");
  const tabs = [...row.querySelectorAll("button[data-tab]")];
  const stage = document.querySelector(".stage");
  const gifts = document.querySelector(".gifts");
  // while a tap is scrolling the page, keep the tapped tab lit
  let busy = false, timer;
  const settle = () => { clearTimeout(timer); timer = setTimeout(() => { busy = false; }, 150); };

  // header: slides away going down, slides back going up
  const app = document.querySelector(".village");
  const bar = document.querySelector(".topbar");
  const header = (hide) => app.classList.toggle("bar-hidden", hide && !bar.contains(document.activeElement));
  let last = 0;
  stage.addEventListener("scroll", () => {
    const y = Math.max(0, stage.scrollTop);
    app.classList.toggle("scrolled", y > 8);
    const moved = y - last;
    if (y > 8 && Math.abs(moved) < 6) return; // ignore tiny jitters
    last = y;
    if (!busy) header(moved > 0 && y > bar.offsetHeight);
  }, { passive: true });
  bar.addEventListener("focusin", () => app.classList.remove("bar-hidden"));

  function select(i) {
    tabs.forEach((tab, n) => tab.toggleAttribute("aria-current", n === i));
    tabs[i].setAttribute("aria-current", "page");
    row.dataset.at = i;
  }

  // how far down the gift section starts, inside the scrolling page
  const giftsTop = () => stage.scrollTop + gifts.getBoundingClientRect().top - stage.getBoundingClientRect().top;

  stage.addEventListener("scroll", () => {
    if (busy) return settle();
    // Gifts takes over once its section fills the upper half of the screen
    const reached = stage.scrollTop > 0 && giftsTop() - stage.scrollTop < stage.clientHeight / 2;
    select(reached ? 1 : 0);
  }, { passive: true });
  // a finger or mouse wheel on the page hands control back to scrolling
  ["pointerdown", "wheel"].forEach((type) => stage.addEventListener(type, () => { busy = false; }, { passive: true }));

  tabs.forEach((tab, i) => tab.addEventListener("click", (e) => {
    const before = Number(row.dataset.at);
    select(i);
    const name = tab.dataset.tab;
    // Gifts scrolls the page to the gift section, Home back to the top
    if (name === "gifts" || name === "home") {
      busy = true;
      settle();
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      header(name === "gifts");
      // stop just under the phone's status bar
      const under = parseFloat(getComputedStyle(bar).paddingTop) + 36;
      stage.scrollTo({ top: name === "home" ? 0 : giftsTop() - under, behavior: calm ? "auto" : "smooth" });
    }
    // Requests opens its own sheet; the pill goes back when it closes
    if (name === "requests") {
      const sheet = document.getElementById("requests");
      sheet.addEventListener("close", () => select(before), { once: true });
      openRequests();
    }
    if (name === "me") {
      document.getElementById("profile").addEventListener("close", () => select(before), { once: true });
      openProfile();
    }
  }));
})();
