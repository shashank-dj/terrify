// ═══════════════════════════════════════════
//  TERRIFY — Main App
// ═══════════════════════════════════════════

// ─── CURSOR ───
const cursorDot = document.querySelector('.cursor-dot');
const cursorRing = document.querySelector('.cursor-ring');
let mouseX = 0, mouseY = 0;
let ringX = 0, ringY = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top = mouseY + 'px';
});

function animateCursor() {
  ringX += (mouseX - ringX) * 0.12;
  ringY += (mouseY - ringY) * 0.12;
  cursorRing.style.left = ringX + 'px';
  cursorRing.style.top = ringY + 'px';
  requestAnimationFrame(animateCursor);
}
animateCursor();

// ─── NAVIGATION ───
const navBtns = document.querySelectorAll('[data-view]');
const views = document.querySelectorAll('.view');

function switchView(viewName) {
  navBtns.forEach(b => b.classList.toggle('active', b.dataset.view === viewName));
  views.forEach(v => {
    v.classList.toggle('active', v.id === `view-${viewName}`);
  });
  if (viewName === 'planet') initPlanet();
  if (viewName === 'transactions') renderFullTransactions();
  if (viewName === 'dashboard') animateDashboard();
}

navBtns.forEach(btn => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});

// ─── DASHBOARD RENDER ───
function renderBiomeChart() {
  const container = document.getElementById('biome-chart');
  container.innerHTML = BIOME_CATEGORIES.map(cat => `
    <div class="biome-row">
      <span class="biome-icon">${cat.icon}</span>
      <div class="biome-bar-wrap">
        <div class="biome-bar" style="width:${cat.pct}%; background: ${cat.color};" data-width="${cat.pct}"></div>
      </div>
      <span class="biome-co2">${cat.co2}kg</span>
    </div>
  `).join('');
}

function renderRecentTransactions() {
  const container = document.getElementById('recent-txns');
  const recent = TRANSACTIONS.slice(0, 5);
  container.innerHTML = recent.map(txn => `
    <div class="txn-item">
      <div class="txn-emoji">${txn.emoji}</div>
      <div class="txn-info">
        <div class="txn-name">${txn.name}</div>
        <div class="txn-cat">${txn.category} · ${txn.date}</div>
      </div>
      <div class="txn-amount">€${txn.amount}</div>
      <div class="txn-co2-badge badge-${txn.impact}">${txn.co2}kg</div>
    </div>
  `).join('');
}

function animateDashboard() {
  // Budget ring animation
  setTimeout(() => {
    const ring = document.getElementById('budget-ring-progress');
    if (ring) {
      const pct = Math.min(142 / 120, 1.5);
      const circumference = 314;
      const offset = circumference - (Math.min(pct, 1) * circumference);
      ring.style.strokeDashoffset = offset;
    }
  }, 200);

  // CO2 counter animation
  const co2El = document.getElementById('hero-co2');
  if (co2El) {
    let count = 0;
    const target = 142;
    const step = target / 40;
    const timer = setInterval(() => {
      count = Math.min(count + step, target);
      co2El.textContent = Math.round(count);
      if (count >= target) clearInterval(timer);
    }, 30);
  }
}

function renderFullTransactions() {
  const container = document.getElementById('txn-full-list');
  if (!container) return;
  container.innerHTML = TRANSACTIONS.map(txn => `
    <div class="txn-full-item" data-id="${txn.id}">
      <div class="txn-full-emoji">${txn.emoji}</div>
      <div>
        <div class="txn-full-name">${txn.name}</div>
        <div class="txn-full-cat">${txn.category}</div>
      </div>
      <div class="txn-full-date">${txn.date}</div>
      <div class="txn-full-amount">€${txn.amount}</div>
      <div style="display:flex;align-items:center;gap:8px;">
        <div class="txn-co2-badge badge-${txn.impact}">${txn.co2}kg CO₂</div>
        ${txn.hasSwap ? `<button class="swap-btn" data-txn="${txn.id}">♻ SWAP</button>` : ''}
      </div>
    </div>
  `).join('');

  // Swap button actions
  container.querySelectorAll('.swap-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const txn = TRANSACTIONS.find(t => t.id === parseInt(btn.dataset.txn));
      if (txn) showSwapModal(txn);
    });
  });
}

// ─── SWAP MODAL / TOAST ───
function showSwapModal(txn) {
  const msg = `♻ Greener swaps for "${txn.name}": ${txn.swaps.join(', ')}`;
  showToast(msg, 'success', 5000);
}

function showToast(msg, type = 'success', duration = 3000) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${type === 'success' ? '✦' : '⚡'}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(20px)';
    toast.style.transition = 'all 0.3s';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ─── PLANET ───
function initPlanet() {
  const health = 74;
  const smogOpacity = (100 - health) / 100 * 0.6;
  const forestOpacity = health / 100 * 0.9;

  const smog = document.getElementById('planet-smog');
  const forest = document.getElementById('planet-forest');

  if (smog) {
    smog.style.background = `radial-gradient(circle at 50% 50%, rgba(120,80,40,${smogOpacity}), transparent)`;
    smog.style.opacity = smogOpacity;
  }
  if (forest) forest.style.opacity = forestOpacity;

  // Render timeline
  const ptList = document.getElementById('pt-list');
  if (ptList) {
    ptList.innerHTML = PLANET_TIMELINE.map(item => `
      <div class="pt-item">
        <div class="pt-dot ${item.type}">${item.icon}</div>
        <div class="pt-content">
          <div class="pt-title">${item.title}</div>
          <div class="pt-detail">${item.detail}</div>
        </div>
      </div>
    `).join('');
  }
}

// ─── CARBON TICKER SIMULATION ───
let co2Base = 421.3;
function updateTicker() {
  co2Base += (Math.random() - 0.3) * 0.015;
  co2Base = Math.max(420.5, Math.min(422.0, co2Base));
  const el = document.getElementById('ticker-value');
  if (el) el.textContent = co2Base.toFixed(1) + ' ppm';
}
setInterval(updateTicker, 3000);

// ─── FILTER CHIPS ───
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('filter-chip')) {
    e.target.closest('.filter-row').querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    e.target.classList.add('active');

    const filter = e.target.textContent.trim();
    filterTransactions(filter);
  }
});

function filterTransactions(filter) {
  const container = document.getElementById('txn-full-list');
  if (!container) return;

  let filtered = TRANSACTIONS;
  if (filter.includes('High')) filtered = TRANSACTIONS.filter(t => t.impact === 'high');
  else if (filter.includes('Mid')) filtered = TRANSACTIONS.filter(t => t.impact === 'mid');
  else if (filter.includes('Low')) filtered = TRANSACTIONS.filter(t => t.impact === 'low');
  else if (filter.includes('Swap')) filtered = TRANSACTIONS.filter(t => t.hasSwap);

  container.style.opacity = '0';
  container.style.transform = 'translateY(8px)';
  container.style.transition = 'all 0.2s';

  setTimeout(() => {
    container.innerHTML = filtered.map(txn => `
      <div class="txn-full-item">
        <div class="txn-full-emoji">${txn.emoji}</div>
        <div>
          <div class="txn-full-name">${txn.name}</div>
          <div class="txn-full-cat">${txn.category}</div>
        </div>
        <div class="txn-full-date">${txn.date}</div>
        <div class="txn-full-amount">€${txn.amount}</div>
        <div style="display:flex;align-items:center;gap:8px;">
          <div class="txn-co2-badge badge-${txn.impact}">${txn.co2}kg CO₂</div>
          ${txn.hasSwap ? `<button class="swap-btn" data-txn="${txn.id}">♻ SWAP</button>` : ''}
        </div>
      </div>
    `).join('');

    container.style.opacity = '1';
    container.style.transform = 'translateY(0)';

    container.querySelectorAll('.swap-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const txn = TRANSACTIONS.find(t => t.id === parseInt(btn.dataset.txn));
        if (txn) showSwapModal(txn);
      });
    });
  }, 150);
}

// ─── TIP ACTION ───
document.querySelector('.tip-action')?.addEventListener('click', () => {
  switchView('scanner');
  document.getElementById('scanner-input').value = 'Bought Uber Eats delivery';
  showToast('✦ Opened AI Scanner with your top spend!', 'success');
});

// ─── SEE ALL ───
document.querySelectorAll('[data-view]').forEach(el => {
  el.addEventListener('click', () => switchView(el.dataset.view));
});

// ─── INIT ───
renderBiomeChart();
renderRecentTransactions();
animateDashboard();

// Welcome toast
setTimeout(() => {
  showToast('🌍 Your spending generated 142kg CO₂ this month — 23% better than April!', 'success', 5000);
}, 1200);
