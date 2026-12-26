/* The homepage's top menu, added to every other page. */
(function () {
  function build() {
    if (document.querySelector(".hnm-nav")) return;
    var nav = document.createElement("nav");
    nav.className = "hnm-nav";
    nav.setAttribute("aria-label", "Main");
    nav.innerHTML =
      '<div class="hnm-nav-in"><a class="hnm-brand" href="/">HN<span>·</span>Masiya</a>' +
      '<div class="hnm-links"><a href="/#work">Work</a><a href="/#labs">Labs</a>' +
      '<a href="/#credentials">Credentials</a><a href="/#contact">Contact</a>' +
      '<a href="/portfolio.html">Full portfolio</a>' +
      '<a class="hnm-cv" href="/resumes.html?download=1">Download Resume</a></div></div>';
    document.body.insertBefore(nav, document.body.firstChild);
    document.documentElement.classList.add("has-hnm-nav");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
