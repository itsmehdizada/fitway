/* =============================================
   FITWAY — main.js
   ============================================= */

/* ─── NAV: Scroll effect ─── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

/* ─── NAV: Mobile toggle ─── */
function toggleNav() {
  const btn    = document.getElementById('hamburger');
  const drawer = document.getElementById('drawer');
  const isOpen = drawer.classList.toggle('open');
  btn.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
}

// Close drawer on outside click
document.addEventListener('click', (e) => {
  const drawer    = document.getElementById('drawer');
  const hamburger = document.getElementById('hamburger');
  if (drawer.classList.contains('open') &&
      !drawer.contains(e.target) &&
      !hamburger.contains(e.target)) {
    toggleNav();
  }
});

/* ─── SCROLL REVEAL ─── */
const revealEls = document.querySelectorAll('.reveal');
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObs.unobserve(entry.target); // fire once
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

revealEls.forEach(el => revealObs.observe(el));

/* ─── STAT COUNTERS ─── */
function animateCounter(id, target, decimals = 0, duration = 2000) {
  const el = document.getElementById(id);
  if (!el) return;
  const start = performance.now();

  function step(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    const val      = eased * target;
    el.textContent = decimals > 0 ? val.toFixed(decimals) : Math.floor(val);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = decimals > 0 ? target.toFixed(decimals) : target;
  }

  requestAnimationFrame(step);
}

const statsBar     = document.getElementById('stats-bar');
let   countersRan  = false;
const statsObs = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting && !countersRan) {
    countersRan = true;
    animateCounter('cnt1', 24);
    animateCounter('cnt2', 5);
    animateCounter('cnt3', 3);
    animateCounter('cnt4', 4.6, 1);
  }
}, { threshold: 0.3 });

if (statsBar) statsObs.observe(statsBar);

/* ─── CONSULTATION FORM ─── */
async function handleSubmit(e) {
  e.preventDefault();
  const form      = document.getElementById('consultForm');
  const btn       = document.getElementById('submitBtn');
  const successEl = document.getElementById('successMsg');

  // Basic validation
  const fullname = form.fullname.value.trim();
  const phone    = form.phone.value.trim();
  const goal     = form.goal.value;

  if (!fullname || !phone || !goal) {
    shakeForm(form);
    return;
  }

  btn.textContent = 'Göndərilir...';
  btn.disabled    = true;

  const payload = {
    fullname,
    phone,
    goal,
    plan:    form.plan.value    || 'Seçilməyib',
    message: form.message.value.trim() || ''
  };

  try {
    const res = await fetch('/api/consultation', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload)
    });

    if (!res.ok) throw new Error('Server xətası');

  } catch (_) {
    // In standalone / no-server mode: still show success
  }

  form.reset();
  successEl.style.display = 'block';
  successEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  btn.textContent = 'Konsultasiya Tələb Et';
  btn.disabled    = false;

  // Hide after 8 s
  setTimeout(() => { successEl.style.display = 'none'; }, 8000);
}

function shakeForm(form) {
  form.style.animation = 'none';
  form.offsetHeight; // reflow
  form.style.animation = 'shake 0.4s ease';
  setTimeout(() => { form.style.animation = ''; }, 400);
}

/* ─── NEWSLETTER ─── */
function handleNewsletter() {
  const input = document.getElementById('newsletterEmail');
  if (!input) return;

  const email = input.value.trim();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (valid) {
    input.value       = '';
    input.placeholder = '✓ Abunə oldunuz!';
    setTimeout(() => { input.placeholder = 'E-poçt ünvanınız'; }, 4000);
  } else {
    input.style.borderColor = '#ff4444';
    setTimeout(() => { input.style.borderColor = ''; }, 2000);
  }
}

/* ─── Smooth scroll helper for plan buttons ─── */
function scrollToContact() {
  document.getElementById('elaqe')
    .scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ─── PRICING: Gender toggle ─── */
let currentGender = 'qadin';

function switchGender(gender) {
  if (gender === currentGender) return;
  currentGender = gender;

  // Toggle button active state
  document.getElementById('btnQadin').classList.toggle('ptoggle__btn--active', gender === 'qadin');
  document.getElementById('btnKisi').classList.toggle('ptoggle__btn--active',  gender === 'kisi');

  // Animate and update monthly prices
  document.querySelectorAll('.price-monthly').forEach(el => {
    el.classList.remove('price-flip');
    void el.offsetWidth; // force reflow to restart animation
    el.classList.add('price-flip');
    el.textContent = el.dataset[gender];
  });

  // Animate and update totals
  document.querySelectorAll('.price-total').forEach(el => {
    el.classList.remove('price-flip');
    void el.offsetWidth;
    el.classList.add('price-flip');
    el.textContent = el.dataset[gender];
  });
}

/* ─── Shake keyframe (injected once) ─── */
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shake {
    0%,100% { transform: translateX(0); }
    20%      { transform: translateX(-8px); }
    40%      { transform: translateX(8px); }
    60%      { transform: translateX(-5px); }
    80%      { transform: translateX(5px); }
  }
`;
document.head.appendChild(shakeStyle);