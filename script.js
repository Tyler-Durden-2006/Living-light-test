/* =========================================================
   LIVING LIGHT — script.js
   1. Plankton cursor trail (canvas particles)
   2. Scroll-reveal for sections
   ========================================================= */

/* ---------- 1. Plankton trail ---------- */
const canvas = document.getElementById("plankton");
const ctx = canvas.getContext("2d");

let particles = [];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

// each particle = one glowing plankton spark
function spawn(x, y) {
  particles.push({
    x,
    y,
    // gentle drift, like floating in water
    vx: (Math.random() - 0.5) * 0.8,
    vy: (Math.random() - 0.5) * 0.8 - 0.2,
    radius: Math.random() * 2.2 + 0.6,
    life: 1, // fades from 1 to 0
    hue: Math.random() > 0.5 ? "75, 227, 224" : "126, 249, 210" // cyan or sea-green
  });
}

// disturb the water: mouse + touch both glow
window.addEventListener("mousemove", (e) => {
  if (reduceMotion) return;
  for (let i = 0; i < 3; i++) spawn(e.clientX, e.clientY);
});

window.addEventListener("touchmove", (e) => {
  if (reduceMotion) return;
  const t = e.touches[0];
  for (let i = 0; i < 3; i++) spawn(t.clientX, t.clientY);
});

// ambient plankton: a few sparks drift on their own,
// so the page glows softly even before anyone moves
function ambient() {
  if (!reduceMotion && particles.length < 60 && Math.random() < 0.3) {
    spawn(Math.random() * canvas.width, Math.random() * canvas.height);
  }
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ambient();

  particles = particles.filter((p) => p.life > 0.02);

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.life *= 0.96; // fade like a real flash dimming

    const r = p.radius * (0.5 + p.life);

    // soft glow
    const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 6);
    glow.addColorStop(0, `rgba(${p.hue}, ${0.5 * p.life})`);
    glow.addColorStop(1, `rgba(${p.hue}, 0)`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * 6, 0, Math.PI * 2);
    ctx.fill();

    // bright core
    ctx.fillStyle = `rgba(${p.hue}, ${p.life})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  requestAnimationFrame(animate);
}
animate();

/* ---------- 2. Scroll reveal ---------- */
// every section + creature card fades up as it enters the viewport
const revealTargets = document.querySelectorAll(".section, .creature, .reason");
revealTargets.forEach((el) => el.classList.add("reveal"));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

revealTargets.forEach((el) => observer.observe(el));
