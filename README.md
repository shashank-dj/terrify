# TERRIFY 🌍
### Your Money's Carbon Story

A GenZ-first sustainable finance tracker that reveals the environmental cost of every purchase — and shows you exactly how to spend greener.

---

## 🚀 Deploy to Netlify

1. Push this folder to a GitHub repo
2. Go to [netlify.com](https://netlify.com) → New site from Git
3. Select your repo, leave build settings blank (static site)
4. Deploy!

**That's it.** No build step required.

---

## ✦ Killer Feature: AI Scanner

The **ECO SCANNER** page uses Claude (Anthropic API) to analyze any purchase in natural language and returns:

- 🌡️ **CO₂ footprint** in kg with breakdown
- 📊 **Eco Score** (0–100 sustainability rating)
- ♻️ **3 greener swap suggestions** with specific savings
- 🌍 **Impact context** (e.g. "equivalent to driving 712km")

### Important: API Key Setup

The Anthropic API key is handled by the Claude.ai artifact environment. If you're running this **outside** Claude.ai (on Netlify/GitHub), you need to add your own API key.

**Option A: Add it directly (quick demo)**
In `js/scanner.js`, find the fetch call and add a header:
```js
headers: {
  'Content-Type': 'application/json',
  'x-api-key': 'YOUR_ANTHROPIC_KEY',  // add this
  'anthropic-version': '2023-06-01',
},
```

**Option B: Use a Netlify Function (production)**
Move the API call to a serverless function to keep the key secure:
1. Create `netlify/functions/scan.js`
2. Move the fetch call there
3. Call `/api/scan` from the frontend

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Primary | `#4aff8c` (acid green) |
| Accent | `#38d4e8` (sky) |
| Danger | `#ff6b35` (ember) |
| Background | `#050807` (void) |
| Font Display | Bebas Neue |
| Font Body | Space Grotesk |
| Font Mono | DM Mono |

---

## 📁 Structure

```
terrify/
├── index.html          # Single-page app
├── netlify.toml        # Headers & security
├── css/
│   └── main.css        # Full design system + animations
└── js/
    ├── data.js         # Mock transaction data
    ├── app.js          # Navigation, rendering, UI
    ├── scanner.js      # AI Scanner feature (Claude API)
    └── particles.js    # Ambient particle system
```

---

## 🌱 Features

- **Dashboard** — Carbon overview, spending biome chart, streak & badges
- **Footprint Ledger** — All transactions with CO₂ badges + swap suggestions
- **AI ECO Scanner** ⭐ — Type any purchase → instant AI carbon analysis
- **My Planet** — Visual planet health affected by your spending
- **Live CO₂ Ticker** — Real-time atmospheric CO₂ simulation

---

## 🔮 Future Roadmap

- [ ] Plaid/TrueLayer bank integration
- [ ] Push notifications for high-impact purchases
- [ ] Community challenges & leaderboards
- [ ] Carbon offset marketplace integration
- [ ] Monthly wrapped report (like Spotify Wrapped but for CO₂)

---

Built with 💚 for the planet.
