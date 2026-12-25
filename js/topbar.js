/* search, notifications and Santa's sack (uses toys from village.js) */
(() => {
  const $ = (id) => document.getElementById(id);
  const panels = [[$("bell"), $("notes")], [$("sack"), $("bag")]];

  function show(panel) {
    panels.forEach(([button, el]) => {
      el.hidden = el !== panel;
      button.setAttribute("aria-expanded", String(el === panel));
    });
  }
  panels.forEach(([button, el]) => button.addEventListener("click", () => {
    show(el.hidden ? el : null);
    if (el.id === "notes") $("note-count").hidden = true;
  }));
  document.addEventListener("pointerdown", (e) => { if (!e.target.closest(".topbar, .drop")) show(null); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") show(null); });

  // search: show only the matching categories
  function find() {
    const text = $("query").value.trim().toLowerCase();
    toys.forEach((toy) => { toy.hidden = !toy.dataset.name.toLowerCase().includes(text); });
    const gifts = [...document.querySelectorAll(".gift")];
    gifts.forEach((gift) => { gift.hidden = !gift.dataset.gift.toLowerCase().includes(text); });
    return [...toys, ...gifts].some((el) => !el.hidden);
  }
  $("query").addEventListener("input", find);
  $("search").addEventListener("submit", (e) => {
    e.preventDefault();
    find();
    $("query").blur();
  });

  // sack: holds the gifts picked from the categories
  const PRESENT = "Boxing Day present";
  let sack = [];
  try { sack = JSON.parse(sessionStorage.getItem("sack")) || []; } catch {}

  // the picture of a gift, taken from where it was picked
  function art(name) {
    const gift = [...document.querySelectorAll(".gift")].find((el) => el.dataset.gift === name);
    const found = gift || toys.find((toy) => toy.dataset.name === name);
    return found?.querySelector("img")?.src || "assets/images/gift-sack.webp";
  }

  function render() {
    try { sessionStorage.setItem("sack", JSON.stringify(sack)); } catch {}
    $("bag-count").textContent = sack.length;
    $("bag-total").textContent = sack.length || "";
    $("bag-count").hidden = !sack.length;
    $("bag-list").replaceChildren(...sack.map((name) => {
      const item = document.createElement("li");
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", `Remove ${name}`);
      remove.addEventListener("click", (e) => {
        e.stopPropagation();
        sack = sack.filter((n) => n !== name);
        render();
      });
      const picture = document.createElement("img");
      picture.src = art(name);
      picture.alt = "";
      const label = document.createElement("span");
      label.textContent = name;
      item.append(picture, label, remove);
      return item;
    }));
    if (!sack.length) {
      const empty = document.createElement("li");
      empty.className = "empty";
      empty.innerHTML = '<img src="assets/images/gift-sack.webp" alt=""><span>Your sack is empty<small>Tap a gift to add it</small></span>';
      $("bag-list").append(empty);
    }
    document.querySelectorAll(".gift").forEach((gift) => {
      const added = sack.includes(gift.dataset.gift);
      const button = gift.querySelector("button");
      button.setAttribute("aria-label", `${added ? "Added" : "Add"} ${gift.dataset.gift}`);
    });
    $("grab").textContent = sack.includes(PRESENT) ? "It’s in your sack ✓" : "Grab a present";
  }

  // add buttons: load, roll, widen to say "Added", then back to the plus
  document.querySelectorAll(".gift button").forEach((button) => {
    button.innerHTML = '<i class="plus" aria-hidden="true">+</i><i class="spin" aria-hidden="true"></i><b aria-hidden="true">Added</b>';
  });
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  async function animate(button) {
    if (button.dataset.state) return;
    for (const [state, ms] of [["loading", 900], ["rolling", 600], ["added", 1400], ["closing", 350]]) {
      button.dataset.state = state;
      await wait(ms);
    }
    delete button.dataset.state;
  }

  // a copy of the product swings out along a "C" and drops into the sack
  async function fly(image) {
    if (!image || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const app = document.querySelector(".village");
    const bar = app.querySelector(".topbar");
    // where the sack will be once the header is back, if it had slid away
    const slid = bar.getBoundingClientRect().top - app.getBoundingClientRect().top;
    app.classList.remove("bar-hidden");
    const from = image.getBoundingClientRect();
    const to = $("sack").getBoundingClientRect();
    const start = [from.left + from.width / 2, from.top + from.height / 2];
    const end = [to.left + to.width / 2, to.top - slid + to.height / 2];
    // both control points sit to the left, which bends the path into a C
    const left = Math.max(app.getBoundingClientRect().left - 30, Math.min(start[0], end[0]) - 190);
    const points = [start, [left, start[1] - 10], [left, end[1] + 10], end];
    const frames = Array.from({ length: 31 }, (_, i) => {
      const t = i / 30, u = 1 - t;
      const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      const [x, y] = [0, 1].map((axis) => points.reduce((sum, p, n) => sum + p[axis] * w[n], 0));
      return { translate: `${x - start[0]}px ${y - start[1]}px`, scale: 1 - 0.75 * t * t, rotate: `${-25 * Math.sin(Math.PI * t)}deg` };
    });
    const copy = image.cloneNode();
    copy.removeAttribute("class");
    copy.alt = "";
    copy.style.cssText = `position:fixed;left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px;max-width:none;margin:0;translate:none;object-fit:contain;z-index:50;pointer-events:none;filter:drop-shadow(0 10px 8px rgba(20,0,4,.45))`;
    document.body.append(copy);
    await copy.animate(frames, { duration: 950, easing: "cubic-bezier(.45, .05, .35, 1)", fill: "forwards" }).finished;
    copy.remove();
    // the sack gives a little gulp
    $("sack").animate([{ scale: 1 }, { scale: "1.3 .8" }, { scale: ".9 1.15" }, { scale: 1 }], { duration: 420 });
  }

  $("shelf").addEventListener("click", (e) => {
    const picked = e.target.closest(".toy[data-name], .gift button");
    if (!picked) return;
    const name = picked.dataset.name || picked.closest(".gift").dataset.gift;
    if (!sack.includes(name)) sack.push(name);
    const image = (picked.closest(".gift") || picked).querySelector("img");
    if (picked.matches(".gift button")) animate(picked);
    fly(image).then(render); // the number changes as the product lands
  });

  $("grab").addEventListener("click", () => {
    if (!sack.includes(PRESENT)) sack.push(PRESENT);
    render();
  });

  // requests are kept on this device, apart from the sack
  let requests = [];
  try { requests = JSON.parse(localStorage.getItem("requests")) || []; } catch {}
  const saveRequests = () => { try { localStorage.setItem("requests", JSON.stringify(requests)); } catch {} };
  function listRequests() {
    $("request-list").replaceChildren(...requests.map((value) => {
      const item = document.createElement("li");
      const label = document.createElement("span");
      label.textContent = value;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", `Remove ${value}`);
      remove.addEventListener("click", () => {
        requests = requests.filter((r) => r !== value);
        saveRequests();
        listRequests();
      });
      item.append(label, remove);
      return item;
    }));
    if (!requests.length) {
      const empty = document.createElement("li");
      empty.className = "empty";
      empty.textContent = "No requests yet";
      $("request-list").append(empty);
    }
  }
  window.openRequests = () => {
    show(null);
    listRequests();
    $("requests").showModal();
  };
  $("request-new").addEventListener("click", () => {
    $("requests").close();
    document.querySelector(".request").click();
  });

  // profile: who is here, and what they have picked and asked for
  window.openProfile = () => {
    show(null);
    let name = "";
    try { name = sessionStorage.getItem("kid") || ""; } catch {}
    name = name.trim() || "Friend";
    $("profile-name").textContent = name;
    $("profile-initial").textContent = [...name][0].toUpperCase();
    $("profile-sack-count").textContent = sack.length;
    $("profile-request-count").textContent = requests.length;
    $("profile").showModal();
  };
  $("profile-sack").addEventListener("click", () => {
    $("profile").close();
    document.querySelector(".village").classList.remove("bar-hidden");
    $("sack").click();
  });
  $("profile-requests").addEventListener("click", () => {
    $("profile").close();
    openRequests();
  });
  $("profile-switch").addEventListener("click", () => {
    try { sessionStorage.removeItem("kid"); } catch {}
    location.href = "home.html";
  });

  // request: the big plus lets a child ask Santa for something (kept apart from the sack)
  const wish = $("wish"), text = $("wish-text"), send = $("wish-send");
  function ready() {
    send.textContent = "Make request";
    send.classList.remove("done");
    send.disabled = false;
  }
  document.querySelector(".request").addEventListener("click", () => {
    show(null);
    text.value = "";
    ready();
    full = viewHeight(); // measured before any keyboard shows
    wish.showModal();
  });
  document.querySelectorAll(".wish").forEach((sheet) => {
    sheet.querySelector(".wish-close").addEventListener("click", () => sheet.close());
    sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); }); // tap outside
  });
  // an on-screen keyboard may cover the page without resizing it, so lift the sheet
  let lower, full;
  const viewHeight = () => window.visualViewport?.height ?? innerHeight;
  const lift = (space) => {
    wish.style.setProperty("--kb", `${space}px`);
    wish.classList.add("typing");
  };
  text.addEventListener("focus", () => {
    clearTimeout(lower);
    if (!matchMedia("(pointer: coarse)").matches && innerWidth > 600) return; // desktop keyboard
    lift(300);
    lower = setTimeout(() => {
      const covered = full - viewHeight(); // real phones report their keyboard
      if (covered > 120) lift(full - innerHeight > 120 ? 0 : covered);
    }, 450);
  });
  // wait a moment before dropping, so a tap on the button still lands
  text.addEventListener("blur", () => {
    clearTimeout(lower);
    lower = setTimeout(() => wish.classList.remove("typing"), 250);
  });
  text.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("wish-form").requestSubmit(); }
  });
  wish.addEventListener("close", () => { clearTimeout(lower); wish.classList.remove("typing"); });
  text.addEventListener("input", ready);
  $("wish-form").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!text.value.trim()) { text.value = ""; $("wish-form").reportValidity(); return; }
    const value = text.value.trim();
    if (!requests.includes(value)) requests.push(value);
    saveRequests();
    send.textContent = "Requested";
    send.classList.add("done");
    send.disabled = true;
  });

  render();
})();
