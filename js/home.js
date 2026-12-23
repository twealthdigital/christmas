// for testing: reload goes back to the load screen (delete these 3 lines later)
if (performance.getEntriesByType("navigation")[0]?.type === "reload") {
  location.replace("onboarding.html");
}

App.lights(document.getElementById("lights"));
startSnow(document.getElementById("snow"), 130);

const form = document.getElementById("ask");
const input = document.getElementById("kid");
const button = document.getElementById("enter");

// make the sheet tall as soon as the input is tapped
const sheet = document.querySelector(".sheet");
const openSheet = () => sheet.classList.add("typing");
const closeSheet = () => sheet.classList.remove("typing");

input.addEventListener("focus", openSheet);
input.addEventListener("click", openSheet);
// only tapping the background or Santa brings it back down
document.addEventListener("pointerdown", (e) => {
  if (!e.target.matches(".home, .santa")) return;
  input.blur();
  closeSheet();
});
button.addEventListener("pointerdown", (e) => e.preventDefault()); // keep the keyboard up while tapping Enter

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = input.value.trim();

  if (!name) {
    input.classList.remove("shake");
    void input.offsetWidth; // restart the shake
    input.classList.add("shake");
    input.focus();
    return;
  }

  input.blur();
  input.readOnly = true;
  button.disabled = true;
  button.classList.add("checking"); // shrinks into a spinner

  setTimeout(() => {
    form.hidden = true;
    closeSheet();
    document.getElementById("greeting").textContent = `Good news, ${name}!`;
    document.getElementById("result").hidden = false;
  }, 1800);
});
