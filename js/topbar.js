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

  function render() {
    try { sessionStorage.setItem("sack", JSON.stringify(sack)); } catch {}
    $("bag-count").textContent = sack.length;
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
      item.append(name, remove);
      return item;
    }));
    if (!sack.length) {
      const empty = document.createElement("li");
      empty.textContent = "Your sack is empty. Tap a gift to add it.";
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

  $("shelf").addEventListener("click", (e) => {
    const picked = e.target.closest(".toy[data-name], .gift button");
    if (!picked) return;
    const name = picked.dataset.name || picked.closest(".gift").dataset.gift;
    if (!sack.includes(name)) sack.push(name);
    render();
    if (picked.matches(".gift button")) animate(picked);
  });

  $("grab").addEventListener("click", () => {
    if (!sack.includes(PRESENT)) sack.push(PRESENT);
    render();
  });

  render();
})();
