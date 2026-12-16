const root = document.documentElement;
const appearance = document.querySelector(".appearance");
const themeColor = document.querySelector('meta[name="theme-color"]');
const colorPreference = matchMedia("(prefers-color-scheme: light)");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const themeKey = "shanmukh-portfolio-theme";
let theme = "system";

try {
  const saved = localStorage.getItem(themeKey);
  if (["light", "system", "dark"].includes(saved)) theme = saved;
} catch {
  // The controls still work if this browser blocks persistent storage.
}

function applyTheme() {
  const isLight = theme === "light" || (theme === "system" && colorPreference.matches);
  root.dataset.theme = isLight ? "light" : "dark";
  appearance.querySelector(`[value="${theme}"]`).checked = true;
  themeColor.content = isLight ? "#f4f1e8" : "#101419";
}

applyTheme();
appearance.hidden = false;
appearance.addEventListener("change", (event) => {
  theme = event.target.value;
  applyTheme();
  try {
    localStorage.setItem(themeKey, theme);
  } catch {
    // The current theme still applies for this visit.
  }
});
colorPreference.addEventListener("change", applyTheme);

const track = document.querySelector(".showcase-track");
const controls = document.querySelector(".showcase-controls");
const previous = controls.querySelector('[data-direction="-1"]');
const next = controls.querySelector('[data-direction="1"]');

function updateShowcase() {
  previous.disabled = track.scrollLeft <= 1;
  next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  controls.hidden = track.scrollWidth <= track.clientWidth + 2;
}

for (const button of [previous, next]) {
  button.addEventListener("click", () => {
    const card = track.querySelector(".showcase-card");
    const distance = card.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
    track.scrollBy({ left: Number(button.dataset.direction) * distance, behavior: reducedMotion.matches ? "instant" : "smooth" });
  });
}
track.addEventListener("scroll", updateShowcase, { passive: true });
window.addEventListener("resize", updateShowcase);
updateShowcase();

const dialog = document.querySelector("#resume-dialog");
const openResume = document.querySelector("#open-resume");
if (dialog && typeof dialog.showModal === "function") {
  openResume.hidden = false;
  openResume.addEventListener("click", () => dialog.showModal());
}

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("arrived");
      reveal.unobserve(entry.target);
    }
  }, { threshold: 0.1 });
  for (const section of document.querySelectorAll(".story, .more-work article, .timeline article, .showcase-card, .resume-section")) {
    reveal.observe(section);
  }
}

if ("IntersectionObserver" in window) {
  const navLinks = [...document.querySelectorAll("header nav a")];
  const sections = navLinks.map((link) => document.querySelector(link.hash));
  const navigation = new IntersectionObserver((entries) => {
    const active = entries.find((entry) => entry.isIntersecting);
    if (!active) return;
    for (const link of navLinks) {
      if (link.hash === "#" + active.target.id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }, { rootMargin: "-25% 0px -50% 0px" });
  sections.forEach((section) => navigation.observe(section));
}
