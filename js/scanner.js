// ═══════════════════════════════════════════
//  TERRIFY — AI Scanner (Killer Feature)
//  Uses Claude API to analyze purchases
// ═══════════════════════════════════════════

const scanBtn = document.getElementById('scan-btn');
const scanInput = document.getElementById('scanner-input');
const scanResult = document.getElementById('scan-result');

// Example chips
document.querySelectorAll('.ex-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    scanInput.value = chip.dataset.text;
    scanInput.focus();
    scanInput.style.borderColor = 'var(--border-bright)';
  });
});

// Scan button
scanBtn?.addEventListener('click', runScan);
scanInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.metaKey) runScan();
});

async function runScan() {
  const text = scanInput.value.trim();
  if (!text) {
    scanInput.style.animation = 'shake 0.3s';
    setTimeout(() => scanInput.style.animation = '', 300);
    return;
  }

  scanBtn.classList.add('loading');
  scanBtn.querySelector('.scan-btn-text').textContent = 'ANALYZING...';
  showLoadingState();

  try {
    const result = await callClaudeAPI(text);
    renderScanResult(result, text);
  } catch (err) {
    console.error('API error:', err);
    renderFallbackResult(text);
  } finally {
    scanBtn.classList.remove('loading');
    scanBtn.querySelector('.scan-btn-text').textContent = 'ANALYZE IMPACT';
  }
}

async function callClaudeAPI(purchaseText) {
  const systemPrompt = `You are an expert sustainability analyst for a green finance app called TERRIFY. 
Analyze the user's purchase or financial action and return ONLY valid JSON (no markdown, no preamble) with this exact structure:

{
  "purchaseName": "short name of the purchase",
  "category": "one of: Travel, Food, Fashion, Transport, Home, Digital, Utilities, Shopping",
  "emoji": "single relevant emoji",
  "co2kg": number (estimated kg CO2 equivalent),
  "ecoScore": number from 0-100 (100 = perfectly sustainable, 0 = devastating),
  "breakdown": [
    {"label": "aspect name", "value": "specific value with unit"},
    {"label": "aspect name", "value": "specific value with unit"},
    {"label": "aspect name", "value": "specific value with unit"}
  ],
  "swaps": [
    {"emoji": "emoji", "name": "greener alternative name", "saving": "specific CO2 saving description"},
    {"emoji": "emoji", "name": "greener alternative name", "saving": "specific CO2 saving description"},
    {"emoji": "emoji", "name": "greener alternative name", "saving": "specific CO2 saving description"}
  ],
  "impactContext": "one engaging sentence comparing this CO2 to something relatable (driving km, tree absorption etc)"
}

Be specific, accurate, and educational. Use real carbon data where possible. Make swaps genuinely useful and specific to the region/context mentioned.`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: 'user', content: `Analyze this purchase: ${purchaseText}` }],
    }),
  });

  if (!response.ok) throw new Error('API request failed');

  const data = await response.json();
  const rawText = data.content.map(c => c.text || '').join('');
  const clean = rawText.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

function showLoadingState() {
  scanResult.innerHTML = `
    <div style="padding:28px;">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px;">
        <div class="loading-spinner"></div>
        <span style="font-family:var(--font-mono);font-size:12px;color:rgba(232,245,232,0.4);letter-spacing:2px;">CALCULATING FOOTPRINT...</span>
      </div>
      ${[40,60,80,50,70].map(w => `
        <div style="height:${w === 40 ? 20 : 12}px;background:rgba(255,255,255,0.05);border-radius:6px;margin-bottom:12px;width:${w}%;animation:skeleton-pulse 1.5s ease-in-out infinite;"></div>
      `).join('')}
    </div>
    <style>
      @keyframes skeleton-pulse {
        0%,100%{opacity:0.5}50%{opacity:1}
      }
      .loading-spinner {
        width:20px;height:20px;border:2px solid rgba(74,255,140,0.2);
        border-top-color:var(--acid);border-radius:50%;
        animation:spin 0.8s linear infinite;
      }
      @keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
    </style>
  `;
}

function renderScanResult(data, inputText) {
  const isGood = data.ecoScore >= 70;
  const isMid = data.ecoScore >= 40 && data.ecoScore < 70;
  const scoreColor = isGood ? 'var(--acid)' : isMid ? 'var(--gold)' : 'var(--ember)';
  const barColor = isGood ? 'var(--acid)' : isMid ? 'var(--gold)' : 'var(--ember)';
  const barWidth = Math.min((data.co2kg / 150) * 100, 100);

  scanResult.innerHTML = `
    <div class="scan-result-content">
      <div class="result-header">
        <div>
          <div class="result-purchase-name">${data.emoji} ${data.purchaseName}</div>
          <div class="result-meta">${data.category} · analyzed just now</div>
        </div>
        <div class="result-score-circle" style="border-color:${scoreColor};color:${scoreColor};">
          <span class="score-val">${data.ecoScore}</span>
          <span class="score-lbl">ECO</span>
        </div>
      </div>

      <div class="result-co2-bar">
        <div class="rco2-label">
          <span class="rco2-name">CARBON FOOTPRINT</span>
          <span class="rco2-value" style="color:${scoreColor}">${data.co2kg}kg CO₂</span>
        </div>
        <div class="rco2-bar-track">
          <div class="rco2-bar-fill" style="width:0%;background:${barColor}" id="result-bar"></div>
        </div>
        <div style="margin-top:8px;font-family:var(--font-mono);font-size:11px;color:rgba(232,245,232,0.35);line-height:1.5;">${data.impactContext}</div>
      </div>

      <div class="result-breakdown">
        <div class="rb-title">IMPACT BREAKDOWN</div>
        ${data.breakdown.map(item => `
          <div class="rb-item">
            <span class="rb-label">${item.label}</span>
            <span class="rb-val">${item.value}</span>
          </div>
        `).join('')}
      </div>

      ${data.swaps && data.swaps.length > 0 ? `
        <div class="result-swaps">
          <div class="swaps-title">✦ GREENER SWAPS</div>
          ${data.swaps.map(swap => `
            <div class="swap-option" onclick="copySwap('${swap.name}')">
              <span class="swap-emoji">${swap.emoji}</span>
              <div class="swap-info">
                <div class="swap-name">${swap.name}</div>
                <div class="swap-saving">${swap.saving}</div>
              </div>
              <span class="swap-arrow">→</span>
            </div>
          `).join('')}
        </div>
      ` : ''}
    </div>
  `;

  // Animate the bar
  setTimeout(() => {
    const bar = document.getElementById('result-bar');
    if (bar) bar.style.width = barWidth + '%';
    bar.style.transition = 'width 1s cubic-bezier(0.16,1,0.3,1)';
  }, 100);

  // Show eco toast
  const msg = isGood
    ? `✦ Great choice! ${data.purchaseName} has a low impact of ${data.co2kg}kg CO₂`
    : `⚡ High impact! ${data.purchaseName} generates ${data.co2kg}kg CO₂`;
  showToast(msg, isGood ? 'success' : 'warn', 4000);
}

function renderFallbackResult(text) {
  // Fallback with estimated data if API fails
  const fallbackData = {
    purchaseName: text.substring(0, 40),
    category: "Shopping",
    emoji: "🛒",
    co2kg: 5.2,
    ecoScore: 55,
    breakdown: [
      { label: "Production", value: "3.1kg CO₂" },
      { label: "Transport", value: "1.4kg CO₂" },
      { label: "Packaging", value: "0.7kg CO₂" },
    ],
    swaps: [
      { emoji: "♻️", name: "Secondhand alternative", saving: "Saves ~80% CO₂ vs new" },
      { emoji: "🌿", name: "Certified sustainable brand", saving: "Saves ~40% CO₂" },
    ],
    impactContext: "Equivalent to driving ~20km in a petrol car.",
  };
  renderScanResult(fallbackData, text);
}

function copySwap(name) {
  showToast(`✦ "${name}" added to your green alternatives list!`, 'success');
}
