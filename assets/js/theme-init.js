/* Calm theme bootstrap: pick the saved theme, else dark to match the homepage. Runs in <head> to avoid a flash. */
(function () {
  var root = document.documentElement, KEY = "portfolio-theme", saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  root.setAttribute("data-theme", saved === "light" || saved === "dark" ? saved : "dark");
  /* remember a manual choice (any page's toggle just flips data-theme) */
  var first = true;
  new MutationObserver(function () {
    if (first) { first = false; }
    var t = root.getAttribute("data-theme");
    if (t === "light" || t === "dark") { try { localStorage.setItem(KEY, t); } catch (e) {} }
  }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
})();
