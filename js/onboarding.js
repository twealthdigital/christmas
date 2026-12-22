(function () {
  const SHEET_AT = 1.9; // seconds into the video when the bottom sheet slides up

  const app = document.getElementById("app");
  const card = document.getElementById("card");
  const video = document.getElementById("intro");
  const sheet = document.getElementById("sheet");
  const sound = document.getElementById("sound");
  const text = window.ONBOARDING_CONTENT;

  sheet.innerHTML = `
    <span class="badge" style="--i:0">${text.badge}</span>
    <h1 class="title" style="--i:1">${text.title}</h1>
    <p class="lead" style="--i:2">${text.lead}</p>
    <button class="cta" id="cta" type="button" style="--i:3">${text.button}</button>
    <button class="link" id="how" type="button" style="--i:4">${text.link}</button>`;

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
    sound.hidden = true;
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

  sound.addEventListener("click", () => {
    video.muted = !video.muted;
    sound.setAttribute("aria-pressed", String(!video.muted));
    sound.setAttribute("aria-label", video.muted ? "Turn sound on" : "Turn sound off");
  });

  card.addEventListener("click", () => { if (finished) bounce(); });
  document.getElementById("cta").addEventListener("click", () => App.toast(text.buttonMessage));
  document.getElementById("how").addEventListener("click", () => App.toast(text.linkMessage));
})();
