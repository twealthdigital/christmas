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
