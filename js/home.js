// for testing: reload goes back to the load screen (delete these 3 lines later)
if (performance.getEntriesByType("navigation")[0]?.type === "reload") {
  location.replace("onboarding.html");
}

App.lights(document.getElementById("lights"));
startSnow(document.getElementById("snow"), 130);

const form = document.getElementById("ask");
const input = document.getElementById("kid");
const button = document.getElementById("enter");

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
