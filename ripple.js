/* Material-style ripple + focus ring for [data-ripple] elements. Delegated, framework-agnostic. */
(function () {
  if (window.__trstdRipple) return;
  window.__trstdRipple = true;

  var s = document.createElement("style");
  s.textContent =
    "@keyframes trstd-ripple{to{transform:scale(2.5);opacity:0}}" +
    ".trstd-ink{position:absolute;border-radius:50%;pointer-events:none;background:var(--ripple-ink,currentColor);opacity:.3;transform:scale(0);animation:trstd-ripple 520ms cubic-bezier(.2,0,0,1) forwards}" +
    "[data-ripple]{position:relative;overflow:hidden;-webkit-tap-highlight-color:transparent;transition:background-color 140ms ease,border-color 140ms ease,color 140ms ease,border-radius 220ms cubic-bezier(.3,1.4,.4,1)}" +
    "[data-ripple]:active{border-radius:14px}" +
    "[data-ripple]:focus-visible{outline:var(--focus-ring-width) solid var(--focus-ring-color);outline-offset:var(--focus-ring-offset)}" +
    "";
  document.head.appendChild(s);

  document.addEventListener("pointerdown", function (e) {
    var el = e.target && e.target.closest && e.target.closest("[data-ripple]");
    if (!el || e.button === 2) return;
    var r = el.getBoundingClientRect();
    var d = Math.max(r.width, r.height) * 1.05;
    var ink = document.createElement("span");
    ink.className = "trstd-ink";
    ink.style.width = ink.style.height = d + "px";
    ink.style.left = e.clientX - r.left - d / 2 + "px";
    ink.style.top = e.clientY - r.top - d / 2 + "px";
    el.appendChild(ink);
    setTimeout(function () { if (ink.parentNode) ink.parentNode.removeChild(ink); }, 560);
  }, true);
})();
