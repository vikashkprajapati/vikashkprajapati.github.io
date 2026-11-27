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

// ===== v4 =====
// Loader -> hero entrance
function finishLoading() {
  document.querySelector(".loader")?.classList.add("done");
  document.body.classList.add("loaded");
}
window.addEventListener("load", () => setTimeout(finishLoading, 350));
setTimeout(finishLoading, 2500); // fallback if a resource is slow

// Cursor glow (desktop only)
const glow = document.querySelector(".cursor-glow");
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduceMotion) {
  window.addEventListener("pointermove", (e) => {
    document.body.classList.add("has-cursor");
    glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  }, { passive: true });
  document.addEventListener("pointerleave", () => document.body.classList.remove("has-cursor"));
}

// 3D tilt on project & skill cards
if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
  document.querySelectorAll(".project-card, .skill-card, .principle").forEach((card) => {
    card.classList.add("tilt");
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-6px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });
}

// Magnetic buttons
if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
  document.querySelectorAll(".btn").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
    btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
  });
}

// Hero particle network
(function particles() {
  const canvas = document.querySelector(".hero-canvas");
  if (!canvas || reduceMotion) return;
  const ctx = canvas.getContext("2d");
  const hero = canvas.parentElement;
  let w, h, dpr, pts = [], mouse = { x: -9999, y: -9999 }, running = true;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(90, Math.floor((w * h) / 16000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
    }));
  }
  function color(name) { return getComputedStyle(root).getPropertyValue(name).trim(); }

  function draw() {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    const a1 = color("--accent"), a2 = color("--accent-2");
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 120) { p.x += dx / d; p.y += dy / d; }
    }
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) {
          ctx.strokeStyle = a1; ctx.globalAlpha = (1 - d / 130) * 0.35; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 0.9; ctx.fillStyle = a2;
    for (const p of pts) { ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  hero.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
  new IntersectionObserver(([e]) => {
    const was = running; running = e.isIntersecting;
    if (running && !was) requestAnimationFrame(draw);
  }).observe(hero);
  let t; window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(resize, 150); });
  resize(); requestAnimationFrame(draw);
})();

// Clear stagger delay after reveal so hover/tilt effects respond instantly
document.querySelectorAll(".reveal").forEach((el) =>
  el.addEventListener("transitionend", () => { el.style.transitionDelay = ""; }, { once: true })
);
