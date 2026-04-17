// ===== SCROLL REVEAL (IntersectionObserver) =====
(function() {
  const revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;
  
  // If IntersectionObserver not supported, just show everything
  if (!window.IntersectionObserver) {
    revealEls.forEach(el => el.classList.add('visible'));
    return;
  }
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // Only reveal once
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });
  
  revealEls.forEach(el => observer.observe(el));
})();

// ===== THEME TOGGLE =====
(function () {
  const t = document.querySelector('[data-theme-toggle]');
  const r = document.documentElement;
  let d = matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light';
  r.setAttribute('data-theme', d);
  const sunIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>';
  const moonIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  if (t) {
    t.innerHTML = d === 'dark' ? sunIcon : moonIcon;
    t.addEventListener('click', () => {
      d = d === 'dark' ? 'light' : 'dark';
      r.setAttribute('data-theme', d);
      t.setAttribute('aria-label', 'Switch to ' + (d === 'dark' ? 'light' : 'dark') + ' mode');
      t.innerHTML = d === 'dark' ? sunIcon : moonIcon;
    });
  }
})();

// ===== NAV SCROLL EFFECT =====
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  if (window.scrollY > 30) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }
}, { passive: true });

// ===== HAMBURGER / MOBILE NAV =====
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobile-nav');

function closeMobileNav() {
  mobileNav.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  // Reset hamburger icon
  hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
}

hamburger.addEventListener('click', () => {
  const isOpen = mobileNav.classList.toggle('open');
  hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  // Animate hamburger
  const spans = hamburger.querySelectorAll('span');
  if (isOpen) {
    spans[0].style.transform = 'translateY(7px) rotate(45deg)';
    spans[1].style.opacity = '0';
    spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
  } else {
    spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  }
});

// ===== PAYMENT CALCULATOR =====
function formatCurrency(val, short = false) {
  if (short) {
    if (val >= 1000) return '$' + (val / 1000).toFixed(val % 1000 === 0 ? 0 : 1) + 'K';
  }
  return '$' + val.toLocaleString('en-CA');
}

function calculateDSI(principal, annualRate, months) {
  // Canadian Daily Simple Interest (DSI) — bi-weekly payments
  const dailyRate = annualRate / 365;
  const biweeklyPeriods = months * (365 / 12) / 14; // approx periods
  const biweeklyRate = dailyRate * 14;
  const n = Math.round(biweeklyPeriods);
  if (biweeklyRate === 0) return principal / n;
  return principal * biweeklyRate / (1 - Math.pow(1 + biweeklyRate, -n));
}

function getEstimatedRate(amount) {
  // Risk-based: larger loans get slightly better rates (assumed better credit)
  if (amount >= 20000) return 0.109;
  if (amount >= 10000) return 0.139;
  if (amount >= 5000)  return 0.169;
  return 0.199;
}

function updateCalc() {
  const amount = parseInt(document.getElementById('amount-slider').value);
  const months = parseInt(document.getElementById('term-slider').value);
  const rate = getEstimatedRate(amount);
  const biweeklyPayment = calculateDSI(amount, rate, months);
  const totalPayments = biweeklyPayment * Math.round(months * 365 / 12 / 14);
  const totalInterest = totalPayments - amount;

  document.getElementById('amount-display').textContent = formatCurrency(amount);
  document.getElementById('term-display').textContent = months + ' months';
  document.getElementById('payment-display').textContent = formatCurrency(Math.round(biweeklyPayment));
  document.getElementById('bd-principal').textContent = formatCurrency(amount);
  document.getElementById('bd-interest').textContent = formatCurrency(Math.round(totalInterest));
  document.getElementById('bd-total').textContent = formatCurrency(Math.round(totalPayments));

  // Animate the slider fill
  const amtSlider = document.getElementById('amount-slider');
  const termSlider = document.getElementById('term-slider');
  [
    [amtSlider, 500, 35000, amount],
    [termSlider, 12, 60, months]
  ].forEach(([el, min, max, val]) => {
    const pct = ((val - min) / (max - min)) * 100;
    el.style.background = `linear-gradient(to right, var(--color-primary) ${pct}%, var(--color-border) ${pct}%)`;
  });
}

// Initialize sliders
document.getElementById('amount-slider').addEventListener('input', updateCalc);
document.getElementById('term-slider').addEventListener('input', updateCalc);
updateCalc();

// ===== FAQ ACCORDION =====
function toggleFaq(btn) {
  const item = btn.closest('.faq-item');
  if (!item) return;
  const isOpen = item.classList.contains('open');
  // Close all other open items
  document.querySelectorAll('.faq-item.open').forEach(openItem => {
    if (openItem !== item) openItem.classList.remove('open');
  });
  // Toggle this one
  item.classList.toggle('open', !isOpen);
}

// ===== MODAL SYSTEM =====

// ── Tiered Lead Funnel State ──────────────────────────────────────────────────
const leadState = {
  // Tier 1 data
  t1_amount: 15000,
  t1_amountLabel: '$10K–$20K',
  t1_treatment: '',
  t1_down: 0,
  t1_downLabel: '$0',
  t1_insurance: '',
  // Tier 2 data
  t2_firstname: '',
  t2_city: '',
  t2_income: 62500,
  t2_housing: 1500,
  t2_debts: 300,
  // Tier 3 data
  bankConnected: false,
  connectedBankName: '',
  // Computed
  netFinancing: 15000,
};

let currentTier = 1; // 1, 2, or 3

// ── Open / Close ──────────────────────────────────────────────────────────────
function openModal() {
  currentTier = 1;
  leadState.bankConnected = false;
  leadState.connectedBankName = '';
  showStep('t1');
  updateTierProgress(1);
  document.getElementById('prequal-modal').classList.add('active');
  document.body.style.overflow = 'hidden';
  closeMobileNav();

  // ── Tracking: Tier 1 started ──────────────────────────────────────────────
  if (typeof gtag === 'function') gtag('event', 'tier1_started', { event_category: 'application' });
  if (typeof fbq === 'function') fbq('track', 'InitiateCheckout');
}

function closeModal() {
  document.getElementById('prequal-modal').classList.remove('active');
  document.body.style.overflow = '';
}

function openVendorModal() {
  document.getElementById('vendor-modal').classList.add('active');
  document.body.style.overflow = 'hidden';
  closeMobileNav();
}

function closeVendorModal() {
  document.getElementById('vendor-modal').classList.remove('active');
  document.body.style.overflow = '';
}

// Close on overlay click
document.getElementById('prequal-modal').addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});
document.getElementById('vendor-modal').addEventListener('click', function(e) {
  if (e.target === this) closeVendorModal();
});

// Close on Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); closeVendorModal(); }
});

// ── Step Navigation ───────────────────────────────────────────────────────────
function showStep(name) {
  document.querySelectorAll('.modal__step').forEach(s => s.classList.remove('active'));
  const step = document.getElementById('step-' + name);
  if (step) step.classList.add('active');
  const modal = document.querySelector('.modal');
  if (modal) modal.scrollTop = 0;
}

// ── Tier Progress Bar ─────────────────────────────────────────────────────────
function updateTierProgress(tier) {
  currentTier = tier;
  const tabs = [
    document.getElementById('tier-tab-1'),
    document.getElementById('tier-tab-2'),
    document.getElementById('tier-tab-3'),
  ];

  tabs.forEach((tab, i) => {
    tab.classList.remove('tier-progress__item--active', 'tier-progress__item--done', 'tier-progress__item--locked');
    if (i + 1 < tier) {
      tab.classList.add('tier-progress__item--done');
    } else if (i + 1 === tier) {
      tab.classList.add('tier-progress__item--active');
    } else {
      tab.classList.add('tier-progress__item--locked');
    }
  });

  // Connectors
  const conn1 = document.getElementById('tier-conn-1');
  if (conn1) conn1.classList.toggle('tier-progress__connector--done', tier > 1);
  const conn2 = document.getElementById('tier-conn-2');
  if (conn2) conn2.classList.toggle('tier-progress__connector--done', tier > 2);
}

// ── Option Button Selection ───────────────────────────────────────────────────
function selectOption(btn) {
  const group = btn.dataset.group;
  document.querySelectorAll(`.option-btn[data-group="${group}"]`).forEach(b => {
    b.classList.remove('option-btn--selected');
  });
  btn.classList.add('option-btn--selected');

  // Store in leadState
  const val = btn.dataset.val;
  if (group === 't1-amount') {
    leadState.t1_amount = parseInt(val) || 10000;
    leadState.t1_amountLabel = btn.textContent.trim();
  } else if (group === 't1-treatment') {
    leadState.t1_treatment = val;
  } else if (group === 't1-down') {
    leadState.t1_down = parseInt(val) || 0;
    leadState.t1_downLabel = btn.textContent.trim();
  } else if (group === 't1-insurance') {
    leadState.t1_insurance = val;
  }
}

// ── Tier 1: Show Snapshot ─────────────────────────────────────────────────────
function showTier1Result() {
  const amount = leadState.t1_amount;
  const down = leadState.t1_down;
  const net = Math.max(amount - down, 0);
  leadState.netFinancing = net;

  // Compute payment estimate at 14.9%
  const payment = calculateDSI(net > 0 ? net : amount, 0.149, 24);

  // Update snapshot card
  const amountLabel = leadState.t1_amountLabel || formatCurrency(amount);
  document.getElementById('snapshot-summary').textContent =
    `You're looking for approximately ${amountLabel.indexOf('$') === 0 ? amountLabel : formatCurrency(amount)} with ${formatCurrency(down)} down. That means you'd be financing roughly ${formatCurrency(net > 0 ? net : amount)}.`;

  document.getElementById('snap-amount').textContent = amountLabel.indexOf('$') === 0 ? amountLabel : formatCurrency(amount);
  document.getElementById('snap-down').textContent = formatCurrency(down);
  document.getElementById('snap-net').textContent = formatCurrency(net > 0 ? net : amount);
  document.getElementById('snap-payment').textContent = formatCurrency(Math.round(payment)) + '/bi-wk';

  updateTierProgress(1);
  showStep('t1r');

  // ── Tracking: Tier 1 completed (snapshot shown) ──────────────────────────
  const selectedAmount = net > 0 ? net : amount;
  if (typeof gtag === 'function') gtag('event', 'tier1_completed', { event_category: 'application', value: selectedAmount });
}

// ── Tier 1: Save Later (Unqualified Lead Capture) ─────────────────────────────
function showSaveLater() {
  showStep('t1s');
}

function saveUnqualifiedLead() {
  const fn = document.getElementById('save-firstname').value.trim();
  const em = document.getElementById('save-email').value.trim();
  // In production: POST lead data to backend
  // Lead type: UNQUALIFIED
  // Data: t1_amount, t1_treatment, t1_down, t1_insurance, name, email
  showStep('t1c');

  // ── Tracking: Lead captured ("Save and come back later") ─────────────────
  if (typeof gtag === 'function') gtag('event', 'lead_captured', { event_category: 'application' });
  if (typeof fbq === 'function') fbq('track', 'Lead');
}

// ── Tier 1 → 2 Bridge ─────────────────────────────────────────────────────────
function goToTier2() {
  updateTierProgress(2);
  showStep('bridge-12');
}

// ── Tier 2: Run Prequalification ──────────────────────────────────────────────
function runPrequalCheck() {
  // Validate consent
  const c1 = document.getElementById('t2-consent-1');
  const c2 = document.getElementById('t2-consent-2');
  const err = document.getElementById('t2-consent-error');
  const l1 = document.getElementById('t2-consent-label-1');
  const l2 = document.getElementById('t2-consent-label-2');

  if (!c1.checked || !c2.checked) {
    err.style.display = 'block';
    if (!c1.checked) l1.classList.add('consent-item--error');
    if (!c2.checked) l2.classList.add('consent-item--error');
    err.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return;
  }
  err.style.display = 'none';
  l1.classList.remove('consent-item--error');
  l2.classList.remove('consent-item--error');

  // Capture Tier 2 data
  leadState.t2_firstname = document.getElementById('t2-firstname').value.trim();
  leadState.t2_city = document.getElementById('t2-city').value;
  const incomeEl = document.getElementById('t2-income');
  leadState.t2_income = parseInt(incomeEl.value) || 62500;
  const housingVal = document.getElementById('t2-housing').value.replace(/[$,]/g, '');
  leadState.t2_housing = parseInt(housingVal) || 1500;
  const debtsVal = document.getElementById('t2-debts').value.replace(/[$,]/g, '');
  leadState.t2_debts = parseInt(debtsVal) || 0;

  // Show loading
  showStep('t2l');
  updateTierProgress(2);

  const fill = document.getElementById('t2-loading-fill');
  const status = document.getElementById('t2-loading-status');

  const steps = [
    { pct: 20, delay: 400, msg: 'Reviewing your financial snapshot...' },
    { pct: 55, delay: 900, msg: 'Calculating prequalification amount...' },
    { pct: 85, delay: 1500, msg: 'Determining rate range...' },
    { pct: 100, delay: 2000, msg: 'Almost done...' },
  ];
  steps.forEach(({ pct, delay, msg }) => {
    setTimeout(() => {
      fill.style.width = pct + '%';
      status.textContent = msg;
    }, delay);
  });

  setTimeout(() => {
    showPrequalResult();
    showStep('t2r');
  }, 2400);
}

function showPrequalResult() {
  const amount = leadState.t1_amount;
  const down = leadState.t1_down;
  const net = Math.max(amount - down, 0);
  leadState.netFinancing = net;

  // Simple debt-to-income check: (housing + debts + new payment) / (income/12)
  const monthlyIncome = leadState.t2_income / 12;
  const dti = (leadState.t2_housing + leadState.t2_debts) / monthlyIncome;
  let qualAmount = net > 0 ? net : amount;
  if (dti > 0.4) qualAmount = Math.round(qualAmount * 0.85);

  const qualAmountFormatted = formatCurrency(Math.round(qualAmount / 500) * 500);

  // Rate range based on amount
  const rateRange = qualAmount >= 20000 ? '10.9%–16.9%' :
                    qualAmount >= 10000 ? '12.9%–18.9%' :
                    qualAmount >= 5000  ? '14.9%–21.9%' : '16.9%–24.9%';

  const estPaymentLow = calculateDSI(qualAmount, 0.129, 24);
  const estPaymentHigh = calculateDSI(qualAmount, 0.199, 24);
  const paymentRange = `$${Math.round(estPaymentLow)}–$${Math.round(estPaymentHigh)}/bi-wk`;

  document.getElementById('t2r-amount').textContent = qualAmountFormatted;
  document.getElementById('t2r-rate').textContent = rateRange;
  document.getElementById('t2r-payment').textContent = paymentRange;
}

function savePrequalified() {
  // In production: POST as PREQUALIFIED lead
  showStep('t2c');

  // ── Tracking: Tier 2 completed (prequalified) ──────────────────────────────
  const prequalAmount = leadState.netFinancing || leadState.t1_amount;
  if (typeof gtag === 'function') gtag('event', 'prequalified', { event_category: 'application', value: prequalAmount });
  if (typeof fbq === 'function') fbq('track', 'CompleteRegistration');
}

// ── Tier 2 → 3 Bridge ─────────────────────────────────────────────────────────
function goToTier3() {
  updateTierProgress(3);
  flinksResetWidget();
  showStep('bridge-23');
}

// ── Tier 3: Toggle employer fields ────────────────────────────────────────────
function toggleEmployerFields() {
  const status = document.getElementById('t2-employment').value;
  const fields = document.getElementById('employer-fields');
  const showEmployer = ['fulltime', 'parttime', 'selfemployed'].includes(status);
  fields.style.display = showEmployer ? 'block' : 'none';
}

// ── Tier 3: Co-signer toggle ──────────────────────────────────────────────────
function toggleCosigner() {
  const checked = document.getElementById('t3-cosigner-check').checked;
  document.getElementById('t3-cosigner-fields').style.display = checked ? 'block' : 'none';
}

// ── Tier 3: Consent + Submit ──────────────────────────────────────────────────
function submitFullApplication() {
  const c1 = document.getElementById('t3-consent-1');
  const c2 = document.getElementById('t3-consent-2');
  const err = document.getElementById('t3-consent-error');
  const l1 = document.getElementById('t3-consent-label-1');
  const l2 = document.getElementById('t3-consent-label-2');

  if (!c1.checked || !c2.checked) {
    err.style.display = 'block';
    if (!c1.checked) l1.classList.add('consent-item--error');
    if (!c2.checked) l2.classList.add('consent-item--error');
    err.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return;
  }
  err.style.display = 'none';
  l1.classList.remove('consent-item--error');
  l2.classList.remove('consent-item--error');

  showStep('t3l');

  const fill = document.getElementById('t3-loading-fill');
  const status = document.getElementById('t3-loading-status');
  const title = document.getElementById('t3-loading-title');

  const steps = [
    { pct: 20, delay: 400,  msg: 'Verifying your identity...' },
    { pct: 50, delay: 1000, msg: 'Analyzing your financial profile...' },
    { pct: 80, delay: 1800, msg: 'Calculating your best rate...' },
    { pct: 100,delay: 2500, msg: 'Finalizing your pre-approval...' },
  ];
  steps.forEach(({ pct, delay, msg }) => {
    setTimeout(() => {
      fill.style.width = pct + '%';
      status.textContent = msg;
    }, delay);
  });

  setTimeout(() => {
    showPreApprovedResult();
    showStep('t3r');
    updateTierProgress(3);

    // ── Tracking: Tier 3 completed (pre-approved) ───────────────────────────
    const approvedAmount = leadState.netFinancing || leadState.t1_amount;
    if (typeof gtag === 'function') {
      gtag('event', 'conversion', {
        send_to: 'AW-XXXXXXXXXX/LABEL', // REPLACE AW-XXXXXXXXXX/LABEL with your Google Ads conversion label before launch
        value: approvedAmount,
        currency: 'CAD'
      });
      gtag('event', 'pre_approved', { event_category: 'application', value: approvedAmount });
    }
    if (typeof fbq === 'function') fbq('track', 'Purchase', { value: approvedAmount, currency: 'CAD' });
  }, 3000);
}

function showPreApprovedResult() {
  const amount = leadState.t1_amount;
  const down = leadState.t1_down;
  const net = Math.max(amount - down, 0);
  const financeAmount = net > 0 ? net : amount;

  // Better rate if bank connected
  const baseRate = leadState.bankConnected ? 0.119 : 0.139;
  const adjustedRate = getEstimatedRate(financeAmount, baseRate);
  const payment = calculateDSI(financeAmount, adjustedRate, 24);
  const rateDisplay = (adjustedRate * 100).toFixed(1) + '%';

  document.getElementById('t3r-amount').textContent = formatCurrency(financeAmount);
  document.getElementById('t3r-payment').textContent = formatCurrency(Math.round(payment)) + '/bi-wk';
  document.getElementById('t3r-rate').textContent = rateDisplay;

  // Down payment display
  if (down > 0) {
    document.getElementById('t3r-down-display').textContent = formatCurrency(down);
    document.getElementById('t3-down-note').style.display = 'flex';
    document.getElementById('t3-down-note-text').textContent =
      `Financing ${formatCurrency(financeAmount)} after your ${formatCurrency(down)} down payment`;
  } else {
    document.getElementById('t3r-down-display').textContent = '—';
    document.getElementById('t3-down-note').style.display = 'none';
  }

  // Bank verified badge
  const verifiedBadge = document.getElementById('t3r-bank-verified');
  verifiedBadge.style.display = leadState.bankConnected ? 'flex' : 'none';

  // City label
  const cityEl = document.getElementById('t3-city');
  const cityVal = document.getElementById('t2-city');
  const cityMap = { kelowna: 'Kelowna', westkelowna: 'West Kelowna', vernon: 'Vernon', other: 'your area' };
  const cityLabel = cityVal ? (cityMap[cityVal.value] || 'your area') : 'your area';
  document.getElementById('t3r-city').textContent = cityLabel;

  // Amount label
  document.getElementById('t3r-amount-label').textContent =
    leadState.bankConnected ? 'Verified financing amount' : 'Financing amount';
}

function getEstimatedRate(amount, defaultRate) {
  if (defaultRate !== undefined) {
    // Adjust based on amount for bank-connected path
    if (amount >= 20000) return Math.max(defaultRate - 0.01, 0.099);
    if (amount >= 10000) return defaultRate;
    return defaultRate + 0.02;
  }
  // Original rate logic
  if (amount >= 20000) return 0.109;
  if (amount >= 10000) return 0.139;
  if (amount >= 5000)  return 0.169;
  return 0.199;
}

// Review summary populate
function populateT3Review() {
  const amount = leadState.t1_amount;
  const down = leadState.t1_down;
  const net = Math.max(amount - down, 0);
  const amtEl = document.getElementById('t3c-amount');
  const downEl = document.getElementById('t3c-down');
  const netEl = document.getElementById('t3c-net');
  const bankEl = document.getElementById('t3c-bank');
  if (amtEl) amtEl.textContent = formatCurrency(amount);
  if (downEl) downEl.textContent = formatCurrency(down);
  if (netEl) netEl.textContent = formatCurrency(net > 0 ? net : amount);
  if (bankEl) {
    bankEl.textContent = leadState.bankConnected ? '\u2705 Connected' : '\u26a0 Not connected';
    bankEl.className = leadState.bankConnected ? 't3r-bank-verified' : 't3r-bank-unverified';
  }
}

// ── Flinks Simulation (Tier 3) ────────────────────────────────────────────────
let selectedBankName = '';
let selectedBankCode = '';

const BANK_COLORS = {
  td:         { bg: '#1A5336', color: '#fff' },
  rbc:        { bg: '#005DAA', color: '#fff' },
  bmo:        { bg: '#0073CF', color: '#fff' },
  scotia:     { bg: '#EC111A', color: '#fff' },
  cibc:       { bg: '#A8002C', color: '#fff' },
  nbc:        { bg: '#FF0000', color: '#fff' },
  desjardins: { bg: '#006639', color: '#fff' },
  atb:        { bg: '#00508F', color: '#fff' },
  coast:      { bg: '#0069B4', color: '#fff' },
};

function flinksShowState(n) {
  for (let i = 0; i <= 4; i++) {
    const s = document.getElementById('flinks-state-' + i);
    if (s) s.style.display = (i === n) ? 'block' : 'none';
  }
}

function flinksResetWidget() {
  leadState.bankConnected = false;
  selectedBankName = '';
  selectedBankCode = '';
  flinksShowState(0);
  const skipWrap = document.getElementById('flinks-skip-wrap');
  const skipConfirm = document.getElementById('flinks-skip-confirm');
  if (skipWrap) skipWrap.style.display = 'block';
  if (skipConfirm) skipConfirm.style.display = 'none';
  const search = document.querySelector('.flinks-search');
  if (search) search.value = '';
  filterBanks('');
}

function flinksShowBankSelect() {
  flinksShowState(1);
}

function flinksBack(toState) {
  flinksShowState(toState);
}

function filterBanks(query) {
  const q = query.toLowerCase().trim();
  const cards = document.querySelectorAll('.flinks-bank-card');
  cards.forEach(card => {
    const name = card.querySelector('.flinks-bank-name').textContent.toLowerCase();
    card.style.display = (!q || name.includes(q)) ? 'flex' : 'none';
  });
}

function flinksSelectBank(bankName, bankCode) {
  selectedBankName = bankName;
  selectedBankCode = bankCode;
  document.getElementById('flinks-login-bank-name').textContent = bankName;
  document.getElementById('flinks-login-label').textContent = bankName;
  const logoEl = document.getElementById('flinks-login-logo');
  const card = document.querySelector(`.flinks-bank-logo--${bankCode}`);
  logoEl.textContent = card ? card.textContent : bankCode.toUpperCase();
  logoEl.className = `flinks-bank-logo flinks-bank-logo--lg flinks-bank-logo--${bankCode}`;
  document.getElementById('flinks-username').value = '';
  document.getElementById('flinks-password').value = '';
  flinksShowState(2);
}

function flinksConnect() {
  const username = document.getElementById('flinks-username').value.trim();
  const password = document.getElementById('flinks-password').value.trim();
  if (!username || !password) {
    if (!username) document.getElementById('flinks-username').classList.add('flinks-field-error');
    if (!password) document.getElementById('flinks-password').classList.add('flinks-field-error');
    setTimeout(() => {
      document.getElementById('flinks-username').classList.remove('flinks-field-error');
      document.getElementById('flinks-password').classList.remove('flinks-field-error');
    }, 600);
    return;
  }

  document.getElementById('flinks-loading-title').textContent = `Connecting to ${selectedBankName}...`;
  document.getElementById('flinks-loading-status').textContent = 'Establishing secure connection...';
  document.getElementById('flinks-progress-fill').style.width = '0%';
  flinksShowState(3);

  const fill = document.getElementById('flinks-progress-fill');
  const statusEl = document.getElementById('flinks-loading-status');
  const steps = [
    { pct: 25,  delay: 400,  msg: 'Authenticating your credentials...' },
    { pct: 55,  delay: 1000, msg: 'Retrieving your account information...' },
    { pct: 80,  delay: 1800, msg: 'Analyzing your transactions...' },
    { pct: 100, delay: 2600, msg: 'Finalizing your verification...' },
  ];
  steps.forEach(({ pct, delay, msg }) => {
    setTimeout(() => { fill.style.width = pct + '%'; statusEl.textContent = msg; }, delay);
  });

  setTimeout(() => {
    document.getElementById('flinks-success-sub').textContent = `We found 2 accounts at ${selectedBankName}`;
    flinksShowState(4);
    const skipWrap = document.getElementById('flinks-skip-wrap');
    if (skipWrap) skipWrap.style.display = 'none';
  }, 3200);
}

function flinksCompleteT3() {
  leadState.bankConnected = true;
  leadState.connectedBankName = selectedBankName;
  showStep('t3b');

  // ── Tracking: Bank connected (Flinks) ─────────────────────────────────────
  if (typeof gtag === 'function') gtag('event', 'bank_connected', { event_category: 'application' });
}

function flinksSkip() {
  const skipWrap = document.getElementById('flinks-skip-wrap');
  const skipConfirm = document.getElementById('flinks-skip-confirm');
  if (skipWrap) skipWrap.style.display = 'none';
  if (skipConfirm) skipConfirm.style.display = 'block';
}

function flinksSkipToT3B() {
  leadState.bankConnected = false;
  leadState.connectedBankName = '';
  showStep('t3b');
}

function flinksSkipCancel() {
  const skipWrap = document.getElementById('flinks-skip-wrap');
  const skipConfirm = document.getElementById('flinks-skip-confirm');
  if (skipWrap) skipWrap.style.display = 'block';
  if (skipConfirm) skipConfirm.style.display = 'none';
}

// ── Vendor App ────────────────────────────────────────────────────────────────
function submitVendorApp() {
  // ── Tracking: Clinic signup form submitted ───────────────────────────────
  if (typeof gtag === 'function') gtag('event', 'clinic_signup', { event_category: 'vendor' });
  if (typeof fbq === 'function') fbq('track', 'Lead', { content_name: 'clinic_signup' });

  const modal = document.querySelector('#vendor-modal .modal');
  modal.innerHTML = `
    <div style="text-align:center; padding: var(--space-12) var(--space-6);">
      <div style="width:72px; height:72px; border-radius:50%; background:var(--color-success-soft); border:2px solid var(--color-success); display:flex; align-items:center; justify-content:center; margin:0 auto var(--space-6); color:var(--color-success);">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
      <div style="font-family:var(--font-display); font-size:var(--text-xl); font-weight:600; color:var(--color-text); margin-bottom:var(--space-3);">Application received!</div>
      <p style="color:var(--color-text-muted); font-size:var(--text-base); line-height:1.6; margin-bottom:var(--space-8);">Our team will review your application and reach out within 48 hours. Welcome to the PaySpyre network.</p>
      <button class="btn btn--primary btn--lg" onclick="closeVendorModal()" style="width:100%;">Done</button>
    </div>
  `;
}

// ===== SAGE CHAT WIDGET =====
(function () {
  'use strict';

  // -------------------------------------------------------------------------
  // State
  // -------------------------------------------------------------------------
  const sage = {
    isOpen: false,
    isTyping: false,
    started: false,            // Has the greeting been shown?
    demoPhase: 'greeting',     // Tracks where we are in the scripted flow
    userName: '',              // Captured during the flow
    loanAmount: 0,             // Captured amount
    badgeHidden: false,        // Whether badge has been dismissed
    typingTimer: null,
  };

  // -------------------------------------------------------------------------
  // DOM helpers
  // -------------------------------------------------------------------------
  const el = (id) => document.getElementById(id);
  const sageToggle    = el('sageToggle');
  const sagePanel     = el('sagePanel');
  const sageMessages  = el('sageMessages');
  const sageInput     = el('sageInput');
  const sageSendBtn   = el('sageSendBtn');
  const sageQR        = el('sageQuickReplies');
  const sageBadge     = el('sageBadge');
  const sageMinimize  = el('sageMinimize');
  const sageClose     = el('sageClose');
  const sageAttachBtn = el('sageAttachBtn');

  // -------------------------------------------------------------------------
  // Utility helpers
  // -------------------------------------------------------------------------
  function delay(ms) {
    return new Promise(r => setTimeout(r, ms));
  }

  function now() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function renderMarkdown(text) {
    if (!text) return '';
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br>')
      .replace(/^(.+)/s, '<p>$1</p>');
  }

  // -------------------------------------------------------------------------
  // Toggle open / close
  // -------------------------------------------------------------------------
  function openSage() {
    sage.isOpen = true;
    sagePanel.setAttribute('aria-hidden', 'false');
    sageToggle.classList.add('is-open');
    sageToggle.setAttribute('aria-expanded', 'true');
    hideBadge();
    sageInput.focus();

    // ── Tracking: Sage chat opened ───────────────────────────────────────
    if (typeof gtag === 'function') gtag('event', 'sage_opened', { event_category: 'engagement' });

    if (!sage.started) {
      sage.started = true;
      startDemoFlow();
    }
  }

  function closeSage() {
    sage.isOpen = false;
    sagePanel.setAttribute('aria-hidden', 'true');
    sageToggle.classList.remove('is-open');
    sageToggle.setAttribute('aria-expanded', 'false');
  }

  function hideBadge() {
    if (!sage.badgeHidden) {
      sage.badgeHidden = true;
      sageBadge.classList.add('hidden');
    }
  }

  sageToggle.addEventListener('click', () => {
    sage.isOpen ? closeSage() : openSage();
  });

  sageMinimize.addEventListener('click', closeSage);
  sageClose.addEventListener('click', closeSage);

  // Attachment button — placeholder toast
  sageAttachBtn.addEventListener('click', () => {
    addBotMessage("Document upload is available during the full application. Once you're ready to submit, I'll guide you through uploading your ID and income proof. 📎");
  });

  // Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sage.isOpen) closeSage();
  });

  // -------------------------------------------------------------------------
  // Input handling
  // -------------------------------------------------------------------------
  sageInput.addEventListener('input', () => {
    const hasText = sageInput.value.trim().length > 0;
    sageSendBtn.disabled = !hasText;
    // Auto-resize
    sageInput.style.height = 'auto';
    sageInput.style.height = Math.min(sageInput.scrollHeight, 110) + 'px';
  });

  sageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!sageSendBtn.disabled) handleUserSend();
    }
  });

  sageSendBtn.addEventListener('click', handleUserSend);

  function handleUserSend() {
    const text = sageInput.value.trim();
    if (!text) return;
    sageInput.value = '';
    sageInput.style.height = 'auto';
    sageSendBtn.disabled = true;
    processUserMessage(text);
  }

  // -------------------------------------------------------------------------
  // Process a user message — route to FAQ or demo flow
  // -------------------------------------------------------------------------
  async function processUserMessage(text) {
    if (!text || !text.trim()) return;
    clearQuickReplies();
    addUserMessage(text);
    const lower = text.toLowerCase();
    
    // Try FAQ matches first
    const matched = tryFaqResponse(lower);
    if (!matched) {
      await handleDemoPhase(lower, text);
    }
  }

  // -------------------------------------------------------------------------
  // Message rendering
  // -------------------------------------------------------------------------
  function addUserMessage(text) {
    const wrap = document.createElement('div');
    wrap.className = 'sage-msg sage-msg--user';

    const bubble = document.createElement('div');
    bubble.className = 'sage-msg-bubble';
    bubble.innerHTML = renderMarkdown(text);

    const time = document.createElement('div');
    time.className = 'sage-msg-time';
    time.textContent = now();

    wrap.appendChild(bubble);
    wrap.appendChild(time);
    sageMessages.appendChild(wrap);
    scrollBottom();
  }

  function addBotMessage(text) {
    const row = document.createElement('div');
    row.className = 'sage-msg sage-msg--bot';

    const avatar = document.createElement('div');
    avatar.className = 'sage-msg-avatar';
    avatar.textContent = 'S';

    const content = document.createElement('div');
    content.style.display = 'flex';
    content.style.flexDirection = 'column';

    const bubble = document.createElement('div');
    bubble.className = 'sage-msg-bubble';
    bubble.innerHTML = renderMarkdown(text);

    const time = document.createElement('div');
    time.className = 'sage-msg-time';
    time.textContent = now();

    content.appendChild(bubble);
    content.appendChild(time);
    row.appendChild(avatar);
    row.appendChild(content);
    sageMessages.appendChild(row);
    scrollBottom();
  }

  function showTyping() {
    sage.isTyping = true;
    const row = document.createElement('div');
    row.className = 'sage-typing';
    row.id = 'sageTyping';

    const avatar = document.createElement('div');
    avatar.className = 'sage-msg-avatar';
    avatar.textContent = 'S';

    const dots = document.createElement('div');
    dots.className = 'sage-typing-dots';
    dots.innerHTML = '<div class="sage-typing-dot"></div><div class="sage-typing-dot"></div><div class="sage-typing-dot"></div>';

    row.appendChild(avatar);
    row.appendChild(dots);
    sageMessages.appendChild(row);
    scrollBottom();
  }

  function hideTyping() {
    sage.isTyping = false;
    const ind = el('sageTyping');
    if (ind) ind.remove();
  }

  function scrollBottom() {
    sageMessages.scrollTop = sageMessages.scrollHeight;
  }

  // -------------------------------------------------------------------------
  // Quick replies
  // -------------------------------------------------------------------------
  function setQuickReplies(replies) {
    sageQR.innerHTML = '';
    if (!replies || replies.length === 0) return;
    replies.forEach(label => {
      const btn = document.createElement('button');
      btn.className = 'sage-qr-btn';
      btn.textContent = label;
      btn.addEventListener('click', () => {
        clearQuickReplies();
        processUserMessage(label);
      });
      sageQR.appendChild(btn);
    });
  }

  function clearQuickReplies() {
    sageQR.innerHTML = '';
  }

  // -------------------------------------------------------------------------
  // Bot "speak" helper — show typing then message
  // -------------------------------------------------------------------------
  async function botSay(text, typingMs = 1200) {
    showTyping();
    await delay(typingMs);
    hideTyping();
    addBotMessage(text);
  }

  // -------------------------------------------------------------------------
  // Demo flow — tiered lead funnel conversation
  // -------------------------------------------------------------------------

  async function startDemoFlow() {
    await delay(700);
    await botSay(
      "Hi there! I'm Sage, your PaySpyre financing guide. I can walk you through dental financing in 3 tiers — start simple and go deeper for better terms.\n\nWhat brings you here today?",
      1000
    );
    sage.demoPhase = 'greeting';
    setQuickReplies(["I need dental work", "Just exploring", "I have questions"]);
  }

    // -------------------------------------------------------------------------
  // FAQ free-form responses
  // -------------------------------------------------------------------------
  function tryFaqResponse(lower) {
    const faqs = [
      {
        triggers: ['interest rate', 'apr', 'rate'],
        response: "Great question! PaySpyre uses **Daily Simple Interest (DSI)** — the same method Canadian banks use. Your APR depends on your application, but typically ranges from **9.9% to 29.9%**.\n\nThe good news: larger loan amounts tend to get better rates, and a pre-qualification check won't touch your credit score."
      },
      {
        triggers: ['affect my credit', 'credit score', 'hard check', 'hard inquiry', 'credit check'],
        response: "Pre-qualification uses a **soft credit inquiry** — zero impact to your score. You'll only see a hard inquiry if you formally accept a loan offer, and we'll always tell you clearly before that happens.\n\nFeel free to check your options with absolutely no risk."
      },
      {
        triggers: ['what documents', 'documents', 'what do i need', 'paperwork'],
        response: "For a full application you'll typically need:\n\n**📋 Documents required:**\n- Government-issued photo ID (passport or driver's license)\n- Proof of income (recent pay stub, T4, or NOA)\n- 90-day bank statement\n- Void cheque or PAD form for payments\n\n**Tip:** Having these handy speeds things up dramatically — most approvals take under 2 minutes once documents are in."
      },
      {
        triggers: ['co-signer', 'cosigner', 'co signer', 'guarantor'],
        response: "A co-signer isn't required, but it can help if:\n\n- Your credit score is under 620\n- You have limited income history\n- You're self-employed with irregular income\n\nA co-signer with strong credit can unlock better rates and higher approval amounts. They share responsibility for the loan, so it's usually a family member or partner."
      },
      {
        triggers: ['how long', 'approval time', 'how fast', 'how quickly', 'instant'],
        response: "**Under 2 minutes** for most automatic approvals — seriously. Our automated underwriting engine reviews your application in real-time.\n\nIn a small number of cases, a manual review may be needed (typically within 24 hours). You'll always know exactly where your application stands."
      },
      {
        triggers: ['declined', 'denied', 'rejected', 'not approved', 'what if i\'m'],
        response: "If you're not approved, I know that's disappointing — but it's not the end of the road.\n\nHere's what typically helps:\n- **Adding a co-signer** with good credit\n- **Reducing the loan amount** you're requesting\n- **Waiting 3–6 months** and applying again after improving your credit\n\nI'd also recommend checking your credit report for errors — they happen more often than people realize. Would you like some tips on improving your score?"
      },
      {
        triggers: ['who sees', 'who will see', 'share my info', 'share my data', 'my information', 'who gets my'],
        response: "We only share your details with participating dental clinics, and only **after you give us your explicit consent**. Your information is never sold or shared with anyone else. Only licensed dental professionals at our partner clinics will see your application — and only for the purpose of confirming your financing and planning your treatment."
      },
      {
        triggers: ['is this final', 'final approval', 'is it final', 'binding', 'is it confirmed', 'guaranteed approval'],
        response: "This is a **preliminary pre-qualification** — think of it as a strong estimate based on what you've shared. Your final rate and exact terms are confirmed once a participating dental clinic reviews your case.\n\nMost patients see similar or better terms in the final approval. The clinic will contact you to walk through everything before anything is finalized."
      },
      {
        triggers: ['why do you need my bank', 'why bank info', 'why bank', 'why connect', 'why link my bank'],
        response: "We use your bank data to verify your income and understand your spending patterns. This helps us find the best rate for you — patients who connect their bank typically get **better terms**.\n\nYour login credentials are never stored by PaySpyre. The connection is handled by **Flinks**, Canada's leading bank verification provider, and gives us read-only access."
      },
      {
        triggers: ['is it safe to connect', 'safe to connect', 'bank safe', 'flinks safe', 'secure bank'],
        response: "Absolutely. The connection is powered by **Flinks**, which uses the same encryption as your bank. PaySpyre never sees your banking password.\n\nWe get read-only access to verify income and expenses — we can't move money or make changes to your accounts."
      },
      {
        triggers: ['do i have to connect', 'have to connect', 'required to connect', 'optional bank', 'skip bank'],
        response: "It's not required, but it helps! Patients who connect their bank typically get **better rates** because we can verify their actual income rather than relying on estimates.\n\nYou can still get a preliminary pre-qualification without connecting your bank — just choose to skip that step."
      },
    ];

    for (const faq of faqs) {
      if (faq.triggers.some(t => lower.includes(t))) {
        (async () => {
          await botSay(faq.response, 1000);
          // Offer to continue the flow after FAQ
          if (sage.demoPhase !== 'done') {
            await delay(400);
            setQuickReplies(["Continue the application", "I have another question", "Start over"]);
          }
        })();
        return true;
      }
    }

    // "Continue" and "Start over" meta-actions
    if (lower.includes('continue') && lower.includes('application')) {
      (async () => {
        await resumeFlow();
      })();
      return true;
    }

    if (lower.includes('start over') || lower.includes('restart')) {
      sageMessages.innerHTML = '';
      sage.demoPhase = 'greeting';
      sage.userName = '';
      sage.loanAmount = 0;
      sage.started = false;
      sage.started = true;
      startDemoFlow();
      return true;
    }

    return false;
  }

  // Resume flow after a FAQ tangent
  async function resumeFlow() {
    const phase = sage.demoPhase;
    if (phase === 'greeting') {
      await botSay("Of course! What brings you here today?", 700);
      setQuickReplies(["I need dental work", "Just exploring options", "I have questions"]);
    } else if (phase === 'treatment_type') {
      await botSay("Sure — what kind of treatment are you looking at?", 700);
      setQuickReplies(["Dental implants", "Invisalign/braces", "Crowns or bridges", "Not sure yet"]);
    } else if (phase === 'quote_or_not') {
      await botSay("No worries! Do you have a quote from your dentist, or are you still figuring out the cost?", 700);
      setQuickReplies(["I have a quote", "Still figuring it out"]);
    } else {
      await botSay("Let's keep going! Where were we?", 700);
    }
  }

  // -------------------------------------------------------------------------
  // Scripted demo phases — Tiered Lead Funnel model
  // -------------------------------------------------------------------------
  async function handleDemoPhase(lower, raw) {
    switch (sage.demoPhase) {

      // ---- Greeting ----
      case 'greeting': {
        if (includes(lower, ['need dental', 'dental work', 'treatment', 'i need', 'need financing'])) {
          sage.demoPhase = 'tier1_amount';
          await botSay("You're in the right place. Let me ask you a few quick questions and we'll get you a snapshot in 30 seconds.\n\n**How much financing do you think you need?**", 1000);
          setQuickReplies(["$1K–$5K", "$5K–$10K", "$10K–$20K", "$20K–$30K", "$30K+", "Not sure"]);
        } else if (includes(lower, ['exploring', 'just looking', 'options'])) {
          sage.demoPhase = 'tier1_amount';
          await botSay("No pressure! PaySpyre makes it easy to explore your options — you can stop at any point and still be matched with a clinic.\n\nLet's start simple: **roughly how much financing do you think you'd need?**", 1000);
          setQuickReplies(["$1K–$5K", "$5K–$10K", "$10K–$20K", "$20K+", "Not sure"]);
        } else if (includes(lower, ['question', 'questions', 'how does'])) {
          await botSay("Happy to help! You can ask me anything — rates, credit checks, how it works. Or I can walk you through a quick 30-second snapshot.\n\nWhat's on your mind?", 900);
          setQuickReplies(["How does it work?", "What's the interest rate?", "Let's just do the snapshot"]);
        } else {
          await genericFallback();
        }
        break;
      }

      // ---- Tier 1: Amount ----
      case 'tier1_amount': {
        const amtMap = {
          '$1k–$5k': 3000, '$1k-$5k': 3000, 'under 5': 3000,
          '$5k–$10k': 7500, '$5k-$10k': 7500,
          '$10k–$20k': 15000, '$10k-$20k': 15000,
          '$20k–$30k': 25000, '$20k-$30k': 25000, '$20k+': 25000,
          '$30k+': 32000, 'over 30': 32000,
          'not sure': 10000,
        };
        let amount = 0;
        for (const [key, val] of Object.entries(amtMap)) {
          if (lower.includes(key.toLowerCase())) { amount = val; break; }
        }
        if (!amount) amount = extractAmount(raw) || 10000;
        sage.loanAmount = amount;
        sage.demoPhase = 'tier1_down';
        await botSay("Got it! **How much can you put toward a down payment?**", 800);
        setQuickReplies(["$0", "Up to $500", "$500–$2K", "$2K–$5K", "$5K+"]);
        break;
      }

      // ---- Tier 1: Down payment ----
      case 'tier1_down': {
        const downMap = { '$0': 0, 'nothing': 0, 'no down': 0, 'up to $500': 250, '$500': 250, '$500–$2k': 1250, '$2k–$5k': 3500, '$5k+': 6000 };
        let down = 0;
        for (const [key, val] of Object.entries(downMap)) {
          if (lower.includes(key.toLowerCase())) { down = val; break; }
        }
        if (!lower.includes('$0') && !lower.includes('nothing')) {
          const extracted = extractAmount(raw);
          if (extracted > 0) down = extracted;
        }
        sage.downPayment = down;
        sage.demoPhase = 'tier1_result';
        const net = Math.max(sage.loanAmount - down, 500);
        const payment = calcBiweekly(net, 0.149, 24);
        const fmt = (n) => '$' + Math.round(n).toLocaleString('en-CA');
        await botSay(`Here's your quick snapshot:\n\n💰 **Financing needed:** ~${fmt(sage.loanAmount)}\n⬇️ **Down payment:** ${fmt(down)}\n📊 **Amount financed:** ~${fmt(net)}\n💳 **Rough payment:** ~${fmt(Math.round(payment))}/bi-weekly (at 14.9% APR, 24 months)\n\nWant a more accurate assessment? **Get prequalified in 2 more minutes** for a real rate range.`, 1400);
        setQuickReplies(["Get prequalified", "Save and come back later", "That's enough for now"]);
        break;
      }

      // ---- Tier 1 result actions ----
      case 'tier1_result': {
        if (includes(lower, ['prequalif', 'get prequal', 'continue', 'yes', "let's"])) {
          sage.demoPhase = 'tier2_prompt';
          await botSay("Let's do it! For prequalification I'll need a bit more info — your name, city, employment status, and income range.\n\n**You can stop at any point and you'll still be matched with a clinic.** Want to open the full application form?", 1100);
          addActionButton("Open prequalification form →", () => { openModal(); goToTier2(); });
          setQuickReplies(["Open the form", "I have questions first"]);
        } else if (includes(lower, ['save', 'come back', 'later', 'not now'])) {
          sage.demoPhase = 'done';
          await botSay("No problem! You can click **Get pre-qualified** anytime to come back.\n\nTip: Even just saving your name and email at Tier 1 means a clinic can reach out to you. You'd still be a lead.", 1000);
          addActionButton("Start quick application →", () => { openModal(); });
        } else if (includes(lower, ['enough', 'that\'s it', 'done for now', 'stop here'])) {
          sage.demoPhase = 'done';
          await botSay("Got it! Even with just this info, we can match you with a dental clinic.\n\nClick below to save your info and we'll have a clinic contact you within 24 hours.", 1000);
          addActionButton("Save my info →", () => { openModal(); });
        } else {
          await genericFallback();
        }
        break;
      }

      // ---- Tier 2 prompt ----
      case 'tier2_prompt': {
        if (includes(lower, ['open the form', 'open form', 'yes', 'sure', 'let\'s go', 'go ahead'])) {
          sage.demoPhase = 'done';
          await botSay("Opening the prequalification form for you now! I'll be here if you have questions.", 700);
          openModal();
          goToTier2();
        } else if (includes(lower, ['question', 'first', 'wait'])) {
          await botSay("Of course! What would you like to know?", 700);
          setQuickReplies(["What's the interest rate?", "Will this affect my credit?", "What's the difference between tiers?", "Open the form"]);
        } else {
          await genericFallback();
        }
        break;
      }

      // ---- Post-result actions ----
      case 'pre_result': {
        if (includes(lower, ['find me a clinic', 'connect me', 'full application', 'apply now', 'yes'])) {
          sage.demoPhase = 'done';
          await botSay(`Let's connect you with a clinic! Click below to complete your full application — it only takes 3–5 minutes.`, 900);
          addActionButton("Complete full application →", () => { openModal(); goToTier3(); });
        } else if (includes(lower, ['save for later', 'later', 'not now', 'come back'])) {
          sage.demoPhase = 'done';
          await botSay("No problem! Your prequalification is saved. A clinic rep will reach out within 24 hours.", 900);
        } else {
          await genericFallback();
        }
        break;
      }

      case 'done': {
        if (includes(lower, ['nothing', 'no thanks', 'thank', 'bye', 'that\'s all'])) {
          await botSay("You're welcome! Best of luck with your treatment — you deserve to smile. Feel free to come back anytime.", 900);
        } else {
          await genericFallback();
        }
        break;
      }

      default: {
        await genericFallback();
      }
    }
  }

  function calcBiweekly(principal, annualRate, months) {
    const dailyRate = annualRate / 365;
    const bwRate = dailyRate * 14;
    const n = Math.round(months * 365 / 12 / 14);
    if (bwRate === 0) return principal / n;
    return principal * bwRate / (1 - Math.pow(1 + bwRate, -n));
  }

    // -------------------------------------------------------------------------
  // Show payment estimate block
  // -------------------------------------------------------------------------
  async function showPaymentEstimate() {
    const amt = sage.loanAmount;
    const fmt = (n) => '$' + Math.round(n).toLocaleString('en-CA');

    // Simple biweekly estimate (DSI approximation)
    function biweekly(principal, annualRate, months) {
      const dailyRate = annualRate / 365;
      const bwRate = dailyRate * 14;
      const n = Math.round(months * 365 / 12 / 14);
      if (bwRate === 0) return principal / n;
      return principal * bwRate / (1 - Math.pow(1 + bwRate, -n));
    }

    const rate = 0.145;
    const p24 = biweekly(amt, rate, 24);
    const p36 = biweekly(amt, rate, 36);
    const p48 = biweekly(amt, rate, 48);

    const msg = `Got it — **${fmt(amt)}** for your treatment. Let me show you what that could look like:\n\n📊 At 24 months: ~${fmt(p24)}/bi-weekly\n📊 At 36 months: ~${fmt(p36)}/bi-weekly\n📊 At 48 months: ~${fmt(p48)}/bi-weekly\n\nThese are estimates — your actual rate depends on your application. Want to see if you pre-qualify? It takes about 60 seconds and won't affect your credit score.`;

    await botSay(msg, 1400);
    setQuickReplies(["Yes, let's do it!", "I have more questions first"]);
  }

  // -------------------------------------------------------------------------
  // Show pre-qual result
  // -------------------------------------------------------------------------
  async function showPreQualResult() {
    const name = sage.userName || 'there';
    const approvedAmt = Math.round((sage.loanAmount || 12000) * 1.2 / 100) * 100 + 500;

    function biweekly(principal, annualRate, months) {
      const dailyRate = annualRate / 365;
      const bwRate = dailyRate * 14;
      const n = Math.round(months * 365 / 12 / 14);
      if (bwRate === 0) return principal / n;
      return principal * bwRate / (1 - Math.pow(1 + bwRate, -n));
    }

    const estPayment = biweekly(approvedAmt, 0.145, 24);
    const fmt = (n) => '$' + Math.round(n).toLocaleString('en-CA');

    const msg = `Great news, **${name}**! 🎉\n\nBased on what you've shared, you're **preliminarily pre-qualified** for up to **${fmt(approvedAmt)}** in dental financing. This is an estimate — your final terms will be confirmed once we match you with a dental clinic near you.\n\n**Estimated rate:** ~14.5% APR\n**Estimated payment:** ~${fmt(estPayment)}/bi-weekly (24 months)\n\nThis is a soft check — no impact to your credit. Want me to find you a clinic?`;

    sage.demoPhase = 'pre_result';
    await botSay(msg, 1100);
    setQuickReplies(["Find me a clinic", "Tell me more about rates", "Save for later"]);
  }

  // -------------------------------------------------------------------------
  // Action button in chat (for CTA links)
  // -------------------------------------------------------------------------
  function addActionButton(label, onClick) {
    const row = document.createElement('div');
    row.className = 'sage-msg sage-msg--bot';
    row.style.maxWidth = '100%';

    const avatar = document.createElement('div');
    avatar.className = 'sage-msg-avatar';
    avatar.textContent = 'S';

    const btn = document.createElement('button');
    btn.textContent = label;
    btn.style.cssText = `
      padding: 11px 20px;
      background: linear-gradient(135deg, #1B9E96, #0D7570);
      color: white;
      border: none;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      font-family: inherit;
      transition: opacity 150ms;
      margin-top: 4px;
    `;
    btn.addEventListener('click', onClick);
    btn.addEventListener('mouseenter', () => btn.style.opacity = '0.9');
    btn.addEventListener('mouseleave', () => btn.style.opacity = '1');

    const content = document.createElement('div');
    content.appendChild(btn);

    row.appendChild(avatar);
    row.appendChild(content);
    sageMessages.appendChild(row);
    scrollBottom();
  }

  // -------------------------------------------------------------------------
  // Generic fallback response
  // -------------------------------------------------------------------------
  async function genericFallback() {
    await botSay("That's a great question! For specifics about your situation, I'd want to look at your application. Want to get started? It only takes about 60 seconds and won't affect your credit score.", 1000);
    setQuickReplies(["Yes, let's do it!", "I have more questions first"]);
  }

  // -------------------------------------------------------------------------
  // Helper: check if any trigger appears in text
  // -------------------------------------------------------------------------
  function includes(text, triggers) {
    return triggers.some(t => text.includes(t));
  }

  // -------------------------------------------------------------------------
  // Helper: extract dollar amount from text
  // -------------------------------------------------------------------------
  function extractAmount(text) {
    // Match patterns like $12,000 / 12000 / 12k / 12,500
    const patterns = [
      /\$([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{1,2})?)/,  // $12,000
      /([0-9]{1,3}(?:,[0-9]{3})+)/,                       // 12,000
      /([0-9]+)k\b/i,                                      // 12k
      /([0-9]{4,6})\b/,                                    // 12000
    ];
    for (const p of patterns) {
      const m = text.match(p);
      if (m) {
        let raw = m[1].replace(/,/g, '');
        let val = parseFloat(raw);
        if (p.source.includes('k')) val *= 1000;
        if (val >= 500 && val <= 100000) return val;
      }
    }
    return 0;
  }

  // -------------------------------------------------------------------------
  // Init — show badge on page load to draw attention
  // -------------------------------------------------------------------------
  // Badge is visible by default (in HTML), nothing to do on load.
  // The badge hides when the widget is opened.

})();

// ===== COOKIE CONSENT BANNER (PIPEDA) =====
(function () {
  'use strict';

  var COOKIE_NAME = 'payspyre_cookie_consent';
  var COOKIE_DAYS = 365;

  function getCookie(name) {
    var match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
    return match ? match[2] : null;
  }

  function setCookie(name, value, days) {
    var expires = '';
    if (days) {
      var d = new Date();
      d.setTime(d.getTime() + (days * 24 * 60 * 60 * 1000));
      expires = '; expires=' + d.toUTCString();
    }
    document.cookie = name + '=' + value + expires + '; path=/; SameSite=Lax';
  }

  function showBanner() {
    var banner = document.getElementById('cookieBanner');
    if (banner) banner.style.display = 'block';
  }

  function hideBanner() {
    var banner = document.getElementById('cookieBanner');
    if (banner) {
      banner.style.animation = 'none';
      banner.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      banner.style.opacity = '0';
      banner.style.transform = 'translateY(100%)';
      setTimeout(function () { banner.style.display = 'none'; }, 280);
    }
  }

  // Show banner only if consent has not been given yet
  if (!getCookie(COOKIE_NAME)) {
    // Small delay so the page settles before the banner appears
    setTimeout(showBanner, 1200);
  }

  // Accept handler (also bound via onclick in HTML for robustness)
  window.acceptCookies = function () {
    setCookie(COOKIE_NAME, 'accepted', COOKIE_DAYS);
    hideBanner();
  };
})();
