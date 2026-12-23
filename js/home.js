// for testing: reload goes back to the load screen (delete these 3 lines later)
if (performance.getEntriesByType("navigation")[0]?.type === "reload") {
  location.replace("onboarding.html");
}

App.lights(document.getElementById("lights"));
startSnow(document.getElementById("snow"));
