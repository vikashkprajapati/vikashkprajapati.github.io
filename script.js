const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Theme toggle (dark by default, remembers choice)
let saved = null;
try { saved = localStorage.getItem("theme"); } catch (e) {}
if (saved === "light") root.setAttribute("data-theme", "light");
document.querySelector(".theme-toggle").addEventListener("click", () => {
  const light = root.getAttribute("data-theme") === "light";
  if (light) root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", "light");
  try { localStorage.setItem("theme", light ? "dark" : "light"); } catch (e) {}
});

// Mobile menu
const toggle = document.querySelector(".nav-toggle");
const links = document.querySelector(".nav-links");
toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
});
links.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  })
);

// Scroll: nav background, progress bar, back-to-top
const nav = document.querySelector(".nav");
const progress = document.querySelector(".progress");
const toTop = document.querySelector(".to-top");
function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  nav.classList.toggle("scrolled", y > 20);
  progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
  toTop.classList.toggle("show", y > 600);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Active nav link
const navAnchors = [...document.querySelectorAll(".nav-links a[href^='#']")];
const sectionObs = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    navAnchors.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
  }),
  { rootMargin: "-45% 0px -50% 0px" }
);
document.querySelectorAll("main section[id]").forEach((s) => sectionObs.observe(s));

// Typing effect
const typed = document.querySelector(".typed");
const words = JSON.parse(typed.dataset.words);
let w = 0, c = 0, deleting = false;
function type() {
  const word = words[w];
  c += deleting ? -1 : 1;
  typed.textContent = word.slice(0, c);
  let delay = deleting ? 35 : 75;
  if (!deleting && c === word.length) { deleting = true; delay = 1800; }
  else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 300; }
  setTimeout(type, delay);
}
if (!reduceMotion) type();

// Duplicate marquee items for a seamless loop
const track = document.querySelector(".marquee-track");
track.innerHTML += track.innerHTML;
track.querySelectorAll("span").forEach((s, i) => { if (i >= track.children.length / 2) s.setAttribute("aria-hidden", "true"); });

// Reveal on scroll (staggered)
const revealObs = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const siblings = [...e.target.parentElement.children].filter((el) => el.classList.contains("reveal"));
    e.target.style.transitionDelay = Math.max(0, siblings.indexOf(e.target)) * 90 + "ms";
    e.target.classList.add("visible");
    revealObs.unobserve(e.target);
  }),
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

// Animated counters
const counterObs = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target, target = +el.dataset.count, start = performance.now(), dur = 1400;
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    counterObs.unobserve(el);
  }),
  { threshold: 0.5 }
);
document.querySelectorAll("[data-count]").forEach((el) => counterObs.observe(el));

// Card mouse spotlight
document.querySelectorAll(".card").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", e.clientX - r.left + "px");
    card.style.setProperty("--my", e.clientY - r.top + "px");
  });
});
