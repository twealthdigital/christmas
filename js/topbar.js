/* search, notifications and Santa's sack (uses wishes, cards, centre from village.js) */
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

  // search: bring the matching toy to the middle of the carousel
  function find() {
    const text = $("query").value.trim().toLowerCase();
    if (!text) return true;
    const i = wishes.findIndex(([name]) => name.toLowerCase().includes(text));
    if (i < 0) return false;
    centre = i;
    place();
    return true;
  }
  $("query").addEventListener("input", find);
  $("search").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!find()) say("No toy with that name yet");
    $("query").blur();
  });

  // sack: holds the toys added from the carousel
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
      empty.textContent = "Your sack is empty. Tap the middle toy to add it.";
      $("bag-list").append(empty);
    }
  }

  // capture phase: read the centre before village.js moves it
  $("carousel").addEventListener("click", (e) => {
    const i = cards.indexOf(e.target.closest("button"));
    if (swiped || i < 0 || i !== centre) return;
    const name = wishes[i][0];
    if (!sack.includes(name)) sack.push(name);
    render();
  }, true);

  render();
})();
