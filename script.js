/* =========================================================
   J-TECH SOFTWARE TECHNOLOGIES — script.js
   Edit the CONFIG section below to change contact details.
   ========================================================= */

/* ---------- CONFIG (edit these) ---------- */
const CONFIG = {
  whatsappNumber: "254115430100",          // International format, no + or spaces
  email: "jeffwaithaka802@gmail.com",
  // Social links: leave "" to hide a link, or paste your full page URL
  social: {
    github: "https://github.com/jeffmkuu",
    facebook: "",
    instagram: "",
    tiktok: "",
    x: ""
  },
  typingWords: [
    "Website Development",
    "Software Development",
    "IT Support & Cybersecurity",
    "Database Management",
    "Graphic Design",
    "Video Editing",
    "Computer Training"
  ]
};

const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* ---------- Loader ---------- */
window.addEventListener("load", () => setTimeout(() => $("#loader").classList.add("done"), 600));

/* ---------- Footer year ---------- */
$("#year").textContent = new Date().getFullYear();

/* ---------- Mobile navigation ---------- */
const navToggle = $("#navToggle"), navLinks = $("#navLinks");
navToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  navToggle.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", open);
});
$$("#navLinks a").forEach(a => a.addEventListener("click", () => {
  navLinks.classList.remove("open"); navToggle.classList.remove("open");
}));

/* ---------- Navbar style, active link, back-to-top ---------- */
const navbar = $("#navbar"), toTop = $("#toTop");
const sections = $$("main section[id]");
function onScroll() {
  navbar.classList.toggle("scrolled", window.scrollY > 40);
  toTop.classList.toggle("show", window.scrollY > 600);
  let current = "home";
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 140) current = s.id; });
  $$("#navLinks a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + current && !a.classList.contains("btn")));
}
window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

/* ---------- Typing effect ---------- */
(function typing() {
  const el = $("#typing"); let w = 0, c = 0, del = false;
  function tick() {
    const word = CONFIG.typingWords[w];
    el.textContent = word.slice(0, c);
    if (!del && c === word.length) { del = true; return setTimeout(tick, 1400); }
    if (del && c === 0) { del = false; w = (w + 1) % CONFIG.typingWords.length; }
    c += del ? -1 : 1;
    setTimeout(tick, del ? 45 : 90);
  }
  tick();
})();

/* ---------- Scroll reveal ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } });
}, { threshold: .12 });
$$(".reveal").forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + "ms"; io.observe(el); });

/* ---------- Online image fallback ---------- */
// If an online image fails to load, hide it so the blue gradient behind it shows instead of a broken icon.
$$("img[src^='http']").forEach(img => img.addEventListener("error", () => img.classList.add("img-failed")));

/* ---------- Contact links ---------- */
const waBase = "https://wa.me/" + CONFIG.whatsappNumber;
$("#waBtn").href = waBase + "?text=" + encodeURIComponent("Hello J-Tech Software Technologies, I would like to enquire about your services.");
// mailto: only works if the computer has a mail app set up (many Windows PCs do not).
// So on computers we open Gmail in the browser instead; on phones mailto: works fine.
const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
const mailSubject = "Enquiry - J-Tech Software Technologies";
const emailLink = isMobile
  ? "mailto:" + CONFIG.email + "?subject=" + encodeURIComponent(mailSubject)
  : "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(CONFIG.email) + "&su=" + encodeURIComponent(mailSubject);
$("#mailBtn").href = emailLink;
$("#mailBtn").target = "_blank";
$("#mailBtn").rel = "noopener";
$("#emailText").textContent = CONFIG.email;

/* ---------- Social links ---------- */
const socialHref = {
  whatsapp: waBase,
  email: emailLink,
  ...CONFIG.social
};
$$("#socials a").forEach(a => {
  const url = socialHref[a.dataset.social];
  if (url) a.href = url; else a.style.display = "none";
});

/* ---------- Service "Learn More" popup ---------- */
const modal = $("#modal"), serviceSelect = $("#service");
function selectService(name) {
  [...serviceSelect.options].forEach(o => { if (o.text === name) serviceSelect.value = name; });
}
$$(".service .learn").forEach(btn => btn.addEventListener("click", () => {
  const card = btn.closest(".service");
  $("#modalTitle").textContent = card.dataset.service;
  $("#modalDesc").textContent = $("p", card).textContent;
  $("#modalList").innerHTML = $(".svc-list", card).innerHTML;
  $("#modalRequest").onclick = () => { selectService(card.dataset.service); closeModal(); };
  modal.hidden = false; document.body.style.overflow = "hidden";
}));
function closeModal() { modal.hidden = true; document.body.style.overflow = ""; }
$("#modalClose").addEventListener("click", closeModal);
modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

/* "Request something similar" on project cards pre-fills the form */
$$(".project .req").forEach(a => a.addEventListener("click", () => {
  const demo = a.closest(".project").dataset.demo;
  const msg = $("#message");
  if (!msg.value) msg.value = "Hello, I would like something similar to your " + demo + ".";
  selectService(/System/.test(demo) ? "Software Development" : "Website Development");
}));

/* ---------- Contact form validation + WhatsApp send ---------- */
const form = $("#contactForm");
const rules = {
  name:    v => v.trim().length >= 3 || "Please enter your full name.",
  email:   v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Please enter a valid email address.",
  phone:   v => /^[+\d][\d\s-]{8,15}$/.test(v.trim()) || "Please enter a valid phone number.",
  service: v => v !== "" || "Please choose a service.",
  message: v => v.trim().length >= 10 || "Please write at least 10 characters."
};
function validateField(id) {
  const input = $("#" + id), res = rules[id](input.value);
  const ok = res === true;
  input.classList.toggle("invalid", !ok);
  input.parentElement.querySelector(".err").textContent = ok ? "" : res;
  return ok;
}
Object.keys(rules).forEach(id => $("#" + id).addEventListener("blur", () => validateField(id)));
form.addEventListener("submit", e => {
  e.preventDefault();
  const allOk = Object.keys(rules).map(validateField).every(Boolean);
  if (!allOk) return;
  const text =
    "Hello J-Tech Software Technologies,%0A%0A" +
    "*Name:* " + encodeURIComponent($("#name").value.trim()) + "%0A" +
    "*Email:* " + encodeURIComponent($("#email").value.trim()) + "%0A" +
    "*Phone:* " + encodeURIComponent($("#phone").value.trim()) + "%0A" +
    "*Service:* " + encodeURIComponent($("#service").value) + "%0A%0A" +
    "*Message:* " + encodeURIComponent($("#message").value.trim());
  window.open(waBase + "?text=" + text, "_blank", "noopener");
  $("#formNote").textContent = "Thank you! Your message is ready in WhatsApp. Just press send.";
  form.reset();
});

/* "Get a Quote" hero button */
$$("[data-quote]").forEach(b => b.addEventListener("click", () => {
  const msg = $("#message"); if (!msg.value) msg.value = "Hello, I would like a quote for ";
}));
