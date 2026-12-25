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
    return toys.some((toy) => !toy.hidden);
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
    $("grab").textContent = sack.includes(PRESENT) ? "It’s in your sack ✓" : "Grab a present";
  }

  $("shelf").addEventListener("click", (e) => {
    const toy = e.target.closest(".toy[data-name]");
    if (!toy) return;
    const name = toy.dataset.name;
    if (!sack.includes(name)) sack.push(name);
    render();
  });

  $("grab").addEventListener("click", () => {
    if (!sack.includes(PRESENT)) sack.push(PRESENT);
    render();
  });

  render();
})();
