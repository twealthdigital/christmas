/* Slide to open button: the present opens as you drag it to the end */
window.createGiftSlider = function (root, { label, onComplete }) {
  root.innerHTML = `
    <div class="slider">
      <span class="slider-fill"></span>
      <span class="slider-label">${label}</span>
      <button class="knob" type="button" role="slider" aria-label="${label}"
        aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <g class="burst" fill="#ffd34d">
            <ellipse cx="32" cy="29" rx="20" ry="7" fill="#ffe27a"/>
            <path d="M14 10l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>
            <path d="M50 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>
            <path d="M33 0l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>
          </g>
          <rect x="12" y="29" width="40" height="28" rx="4" fill="#d3122f"/>
          <rect x="28" y="29" width="8" height="28" fill="#14803c"/>
          <g class="lid">
            <rect x="8" y="20" width="48" height="11" rx="3" fill="#f5283f"/>
            <rect x="28" y="20" width="8" height="11" fill="#35b866"/>
            <path d="M32 20C27 7 13 9 18 16c3 4 8 4 14 4zm0 0c5-13 19-11 14-4-3 4-8 4-14 4z" fill="#14803c"/>
          </g>
        </svg>
      </button>
    </div>`;

  const track = root.querySelector(".slider");
  const knob = root.querySelector(".knob");
  let progress = 0, startX = 0, startProgress = 0, dragging = false, done = false;

  const travel = () => track.clientWidth - knob.offsetWidth - 10; // 10 = 5px gap each side

  function set(value) {
    progress = Math.min(1, Math.max(0, value));
    track.style.setProperty("--p", progress);
    track.style.setProperty("--x", progress * travel() + "px");
    knob.setAttribute("aria-valuenow", Math.round(progress * 100));
  }

  function complete() {
    if (done) return;
    done = true;
    dragging = false;
    track.classList.remove("dragging");
    set(1);
    onComplete(knob);
  }

  knob.addEventListener("pointerdown", (e) => {
    if (done) return;
    dragging = true;
    startX = e.clientX;
    startProgress = progress;
    track.classList.add("dragging");
    knob.setPointerCapture(e.pointerId);
  });

  knob.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    set(startProgress + (e.clientX - startX) / travel());
    if (progress >= 0.98) complete();
  });

  function release() {
    if (!dragging) return;
    dragging = false;
    track.classList.remove("dragging");
    if (progress > 0.88) complete();
    else set(0); // spring back and close the box
  }
  knob.addEventListener("pointerup", release);
  knob.addEventListener("pointercancel", release);

  knob.addEventListener("keydown", (e) => {
    if (done) return;
    if (e.key === "ArrowRight") set(progress + 0.2);
    else if (e.key === "ArrowLeft") set(progress - 0.2);
    else if (e.key === "Enter" || e.key === " ") set(1);
    else return;
    e.preventDefault();
    if (progress >= 0.98) complete();
  });

  return {
    reset() { done = false; set(0); }
  };
};
