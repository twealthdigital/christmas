(function () {
  const SHEET_AT = 1.9; // seconds into the video when the bottom sheet slides up

  const app = document.getElementById("app");
  const card = document.getElementById("card");
  const video = document.getElementById("intro");
  const sheet = document.getElementById("sheet");
  const wipe = document.getElementById("wipe");
  const text = window.ONBOARDING_CONTENT;

  sheet.innerHTML = `
    <h1 class="title" style="--i:0">${text.title}</h1>
    <p class="lead" style="--i:1">${text.lead}</p>
    <div id="gift" style="--i:2"></div>`;

  App.lights(document.getElementById("lights"));
  startSnow(document.getElementById("snow"));

  const showSheet = () => app.classList.add("sheet-in");

  function bounce() {
    card.classList.remove("bounce");
    void card.offsetWidth; // restart the animation
    card.classList.add("bounce");
  }

  let finished = false;
  function finish() {
    if (finished) return;
    finished = true;
    card.classList.add("still");
    showSheet();
    bounce();
  }

  video.addEventListener("timeupdate", () => {
    if (video.currentTime >= SHEET_AT) showSheet();
  });
  video.addEventListener("ended", finish);
  video.addEventListener("error", finish);

  // if autoplay is blocked (low power mode etc) go straight to the final image
  video.play().catch(finish);

  // safety net when the video stalls on a slow connection
  let watchdog = setTimeout(finish, 6000);
  video.addEventListener("ended", () => clearTimeout(watchdog));

  card.addEventListener("click", () => { if (finished) bounce(); });

  const slider = createGiftSlider(document.getElementById("gift"), {
    label: text.button,
    onComplete(knob) {
      // let the box finish opening, then spread red from it
      setTimeout(() => {
        const box = knob.getBoundingClientRect();
        const frame = app.getBoundingClientRect();
        wipe.style.setProperty("--x", box.left - frame.left + box.width / 2 + "px");
        wipe.style.setProperty("--y", box.top - frame.top + box.height / 2 + "px");
        wipe.classList.add("open");
        setTimeout(() => { location.href = "home.html"; }, 850);
      }, 250);
    }
  });

  // reset when the user comes back with the back button
  addEventListener("pageshow", () => {
    wipe.classList.remove("open");
    slider.reset();
  });
})();
