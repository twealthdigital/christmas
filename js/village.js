startSnow(document.getElementById("snow"), 90);

let kid = "";
try { kid = sessionStorage.getItem("kid") || ""; } catch {}
if (kid) document.getElementById("hello").textContent = `Welcome, ${kid}!`;

const toast = document.getElementById("toast");
let timer;
function say(text) {
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => toast.classList.remove("show"), 2200);
}
document.querySelectorAll("[data-say]").forEach((el) => el.addEventListener("click", () => say(el.dataset.say)));

const wishes = [
  ["Bicycle", "bicycle", "#0f7b8a"],
  ["Teddy bear", "teddy_bear", "#8a4b9e"],
  ["Surprise gift", "wrapped_gift", "#14803c"],
  ["Toy train", "locomotive", "#c4661f"],
  ["Football", "soccer_ball", "#2456b8"],
  ["Snowman", "snowman", "#3f7fa8"],
];
const carousel = document.getElementById("carousel");
const cards = wishes.map(([name, file, color]) => {
  const card = document.createElement("button");
  card.style.setProperty("--bg", color);
  card.setAttribute("aria-label", name);
  card.innerHTML = `<img src="assets/images/village/${file}.webp" alt=""><span>${name}</span>`;
  carousel.append(card);
  return card;
});
let centre = 2;
function place() {
  cards.forEach((card, i) => {
    const slot = (i - centre + 2 + cards.length) % cards.length;
    // the sixth card waits hidden
    card.className = slot < 5 ? `card s${slot}` : "card s4";
    card.hidden = slot === 5;
  });
}
function turn(step) { centre = (centre + step + cards.length) % cards.length; place(); }
place();

let startX = null, swiped = false;
carousel.addEventListener("pointerdown", (e) => { startX = e.clientX; swiped = false; });
window.addEventListener("pointerup", (e) => {
  if (startX !== null && Math.abs(e.clientX - startX) > 40) { swiped = true; turn(e.clientX < startX ? 1 : -1); }
  startX = null;
});
cards.forEach((card, i) => card.addEventListener("click", () => {
  if (swiped) return;
  if (i === centre) say(`${wishes[i][0]} added to your wish list 🎁`);
  else { centre = i; place(); }
}));

const count = document.getElementById("count");
function tick() {
  const now = new Date();
  if (now.getMonth() === 11 && now.getDate() === 25) { count.textContent = "Merry Christmas!"; return; }
  let day = new Date(now.getFullYear(), 11, 25);
  if (now > day) day = new Date(now.getFullYear() + 1, 11, 25);
  const s = Math.floor((day - now) / 1000);
  const d = Math.floor(s / 86400);
  const hms = [Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, "0")).join(":");
  count.textContent = d ? `${d}d ${hms}` : hms;
}
tick();
setInterval(tick, 1000);
