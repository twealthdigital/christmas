// for testing: reload goes back to the load screen (delete these 3 lines later)
if (performance.getEntriesByType("navigation")[0]?.type === "reload") {
  location.replace("onboarding.html");
}

const snow = startSnow(document.getElementById("snow"), 320, { speed: 1.9, size: 1.15 });
const home = document.querySelector(".home");

try { sessionStorage.removeItem("kid"); } catch {}

const form = document.getElementById("ask");
const input = document.getElementById("kid");
const button = document.getElementById("enter");

// lift the sheet to the keyboard level
const sheet = document.querySelector(".sheet");
const fullHeight = window.innerHeight;

function openSheet() {
  const view = window.visualViewport;
  let keyboard = view ? window.innerHeight - view.height - view.offsetTop : 0;
  // some phones shrink the page themselves, so no extra lift is needed
  if (fullHeight - window.innerHeight > 120) keyboard = 0;
  else if (keyboard < 120) keyboard = Math.round(window.innerHeight * 0.29);
  sheet.style.setProperty("--kb", keyboard + "px");
  sheet.classList.add("typing");
  home.classList.add("typing");
  snow?.setAmount(0.25); // only a little snow while typing
}
function closeSheet() {
  sheet.classList.remove("typing");
  home.classList.remove("typing");
  snow?.setAmount(1);
}

// open on click, not focus: moving the input mid tap stops the keyboard from showing
input.addEventListener("click", openSheet);
const refit = () => sheet.classList.contains("typing") && openSheet();
window.visualViewport?.addEventListener("resize", refit);
window.addEventListener("resize", refit);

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

  const naughty = name.toLowerCase().split(/\s+/).includes("james");
  input.classList.remove("shake", "bad", "good");
  void input.offsetWidth;

  if (naughty) {
    input.classList.add("shake", "bad");
    navigator.vibrate?.([90, 50, 90, 50, 90]);
    setTimeout(() => {
      form.hidden = true;
      closeSheet();
      document.getElementById("naughty").hidden = false;
    }, 1100);
    return;
  }

  input.classList.add("good");
  button.classList.add("checking"); // shrinks into a spinner

  setTimeout(() => {
    form.hidden = true;
    closeSheet();
    document.getElementById("greeting").textContent = `Good news, ${name}!`;
    document.getElementById("result").hidden = false;
    try { sessionStorage.setItem("kid", name); } catch {}
    setTimeout(() => location.assign("village.html"), 1800);
  }, 1500);
});

document.getElementById("again").addEventListener("click", () => {
  document.getElementById("naughty").hidden = true;
  form.hidden = false;
  form.reset();
  input.classList.remove("shake", "bad");
  input.readOnly = false;
  button.disabled = false;
});
