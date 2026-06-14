# 🏗️ ArchitectAI — Requirements-to-Architecture Converter

> **Project 6** from Prof. Satyajit Chakrabarti's Engineering AI Projects Series

Paste a software/system requirements document and get an AI-generated **architecture diagram (Mermaid)**, **recommended tech stack**, **component breakdown**, and **design conflict / risk analysis** — all powered by Claude.

---

## 🚀 Features

- **Mermaid Architecture Diagrams** — Auto-generated, rendered live, zoomable, with copyable source code
- **Tech Stack Recommendations** — Category-by-category choices with reasoning (Frontend, Backend, DB, Infra, etc.)
- **Component Breakdown** — Each system component with responsibility and interactions
- **Design Conflict Detection** — Flags risks (scalability, security, cost, connectivity, privacy) with severity levels and recommendations
- **6 Project Type Presets** — Web App, Mobile+Backend, IoT, Enterprise, AI/ML Pipeline, Microservices
- **Example Requirements Doc** — Pre-loaded "Campus Smart Attendance System" spec to test instantly
- **Export Full Report** — Download everything as a Markdown file (includes Mermaid code block, ready for GitHub READMEs)

---

## 🛠️ Tech Stack

- React 18 + Vite
- Claude claude-sonnet-4-20250514 API (returns structured JSON)
- **Mermaid.js** for live diagram rendering
- Lucide React icons
- CSS Modules — indigo/blueprint design theme

---

## ⚙️ Setup

```bash
git clone https://github.com/YOUR_USERNAME/architect-ai.git
cd architect-ai
npm install
npm run dev
```

Open `http://localhost:5173`

---

## 🌐 Deploy

**Vercel (recommended):**
1. Push to GitHub
2. Import at vercel.com → Deploy (no env vars needed)

**Netlify:**
```bash
npm run build
# Drop /dist folder at netlify.com/drop
```

---

## 📖 How to Use

1. Enter your Claude API key (stored in browser localStorage)
2. Select your **Project Type**
3. Paste your requirements document (functional + non-functional requirements, constraints, scale)
4. Optionally add extra constraints (e.g. "must use open-source")
5. Click **Generate Architecture**
6. Browse the 4 result tabs:
   - **Architecture Diagram** — live Mermaid render + source code
   - **Tech Stack** — recommended technologies with reasoning
   - **Design Conflicts** — risks flagged by severity with fixes
   - **Component Breakdown** — each module's role and connections
7. **Export** the full report as Markdown

---

## How It Works

The app sends your requirements to Claude with a system prompt instructing it to return structured JSON containing a Mermaid diagram definition, tech stack array, component array, and conflicts array. The JSON is parsed client-side and rendered into four interactive tabs. The Mermaid code is rendered live using the `mermaid` npm package.

---

## 📁 Project Structure

```
architect-ai/
├── index.html
├── vite.config.js
├── package.json
├── README.md
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── App.module.css
    └── index.css
```

---

## 🎓 Academic Context

Part of a 10-project AI engineering tools series.
**Built with:** Claude API · React · Vite · Mermaid.js

## 📄 License
MIT — Free for educational use.
