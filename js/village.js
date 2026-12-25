startSnow(document.getElementById("snow"), 90);
startSnow(document.getElementById("red-snow"), 45, { color: "#a80205" });

// gift categories, placed ahead of the "More" button
const more = document.getElementById("more");
const toys = [
  ["Toy cars", "toy-car"],
  ["Gingerbread", "gingerbread"],
  ["Candy", "candy"],
].map(([name, file]) => {
  const toy = document.createElement("button");
  toy.type = "button";
  toy.className = "toy";
  toy.dataset.name = name;
  toy.innerHTML = `<span class="art"><img class="${file}" src="assets/images/categories/${file}.webp" alt=""></span><span>${name}</span>`;
  more.before(toy);
  return toy;
});

// the entrance plays once; later changes appear without its delays
setTimeout(() => document.querySelector(".village").classList.remove("intro"), 5500);

// countdown to Boxing Day, 26 December, on the phone's own clock
(() => {
  const count = document.getElementById("count");
  function tick() {
    const now = new Date();
    if (now.getMonth() === 11 && now.getDate() === 26) {
      count.innerHTML = "<b>It’s today!</b>";
      return;
    }
    let day = new Date(now.getFullYear(), 11, 26);
    if (now > day) day = new Date(now.getFullYear() + 1, 11, 26);
    const left = Math.ceil((day - now) / 1000);
    const days = Math.floor(left / 86400);
    const parts = [[Math.floor(left / 3600) % 24, "h"], [Math.floor(left / 60) % 60, "m"], [left % 60, "s"]];
    if (days) parts.unshift([days, "d"]);
    count.innerHTML = parts.map(([n, unit]) => `<b>${String(n).padStart(2, "0")}${unit}</b>`).join("");
  }
  tick();
  setInterval(tick, 1000);
})();
