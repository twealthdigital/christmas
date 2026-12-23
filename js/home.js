// for testing: reload goes back to the load screen (delete these 3 lines later)
if (performance.getEntriesByType("navigation")[0]?.type === "reload") {
  location.replace("onboarding.html");
}

App.lights(document.getElementById("lights"));
startSnow(document.getElementById("snow"), 130);

const form = document.getElementById("ask");
const input = document.getElementById("kid");
const button = document.getElementById("enter");

// lift the sheet above the phone keyboard
const sheet = document.querySelector(".sheet");
const fullHeight = window.innerHeight;
const setKeyboard = (px) => sheet.style.setProperty("--kb", px + "px");

function fitKeyboard() {
  if (document.activeElement !== input) return setKeyboard(0);
  // some phones already shrink the page for the keyboard
  if (fullHeight - window.innerHeight > 120) return setKeyboard(0);
  const view = window.visualViewport;
  let height = view ? window.innerHeight - view.height - view.offsetTop : 0;
  // keyboard drawn on top of the page without telling us: assume its size
  if (height < 120) height = window.innerWidth <= 500 ? Math.round(window.innerHeight * 0.42) : 0;
  setKeyboard(height);
}

input.addEventListener("focus", fitKeyboard);
input.addEventListener("blur", () => setKeyboard(0));
window.visualViewport?.addEventListener("resize", fitKeyboard);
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
    document.getElementById("greeting").textContent = `Good news, ${name}!`;
    document.getElementById("result").hidden = false;
  }, 1800);
});
