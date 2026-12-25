// A reload on any screen starts the app again from the load screen
(function () {
  if (performance.getEntriesByType("navigation")[0]?.type !== "reload") return;
  try { sessionStorage.clear(); } catch {}
  if (!location.pathname.endsWith("onboarding.html")) location.replace("onboarding.html");
})();
