startSnow(document.getElementById("snow"), 90);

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
// toys drift sideways; a second copy follows the first so the loop has no gap
const track = document.getElementById("track");
const toys = [0, 1].map((copy) => {
  const group = document.createElement("div");
  group.className = "group";
  if (copy) group.setAttribute("aria-hidden", "true");
  wishes.forEach(([name, file]) => {
    const toy = document.createElement("button");
    toy.type = "button";
    toy.className = "toy";
    toy.dataset.name = name;
    toy.tabIndex = copy ? -1 : 0;
    toy.setAttribute("aria-label", name);
    toy.innerHTML = `<img src="assets/images/village/${file}.webp" alt="">`;
    group.append(toy);
  });
  track.append(group);
  return [...group.children];
}).flat();

// the entrance plays once; later changes appear without its delays
setTimeout(() => document.querySelector(".village").classList.remove("intro"), 5500);
