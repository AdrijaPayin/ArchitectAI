import { useState, useRef, useEffect } from 'react'
import mermaid from 'mermaid'
import {
  Boxes, Send, Loader, Download, RotateCcw, Eye, EyeOff,
  Sparkles, Layers, Code2, AlertTriangle, FileText,
  Copy, Check, ChevronRight, ZoomIn, ZoomOut, Maximize2,
  GitBranch, Server, Database, ShieldAlert
} from 'lucide-react'
import styles from './App.module.css'

mermaid.initialize({
  startOnLoad: false,
  theme: 'base',
  themeVariables: {
    primaryColor: '#ebe8ff',
    primaryTextColor: '#1f1c33',
    primaryBorderColor: '#5b4cff',
    lineColor: '#9893b5',
    secondaryColor: '#eeecf7',
    tertiaryColor: '#ffffff',
    fontFamily: 'JetBrains Mono, monospace',
    fontSize: '13px',
  },
  flowchart: { curve: 'basis', padding: 16 },
})

const EXAMPLE_REQUIREMENTS = `Project: Campus Smart Attendance System

We need a system for our engineering college to automate student attendance using face recognition.

Functional Requirements:
1. Students should be able to check in via a camera at classroom entrances using face recognition.
2. The system must mark attendance in real-time and notify faculty if a student is absent for 3+ consecutive classes.
3. Faculty should have a dashboard to view attendance reports per class, per student, and export to Excel/PDF.
4. Admin should be able to add/remove students, faculty, courses, and classrooms.
5. Students should receive notifications (SMS/email/app) about their attendance percentage weekly.
6. The system should integrate with the existing student database (MySQL) used by the college ERP.
7. Support for ~5000 students across 50 classrooms, with cameras capturing images every 30 seconds during class hours.

Non-Functional Requirements:
- Face recognition response time should be under 2 seconds.
- System must be available 99% of the time during college hours (8 AM - 5 PM).
- Data privacy: facial data must be stored securely and comply with data protection norms.
- The system should be deployable on-premise (college server room) due to budget constraints, with possible cloud backup.
- Mobile app for students (Android, iOS) and a web dashboard for faculty/admin.

Constraints:
- Limited IT budget — prefer open-source technologies.
- Existing infrastructure: college has a local server with 32GB RAM, runs on Ubuntu.
- Internet connectivity is intermittent in some classroom blocks.`

const PROJECT_TYPES = [
  'Web Application', 'Mobile + Backend', 'IoT / Embedded System',
  'Enterprise System', 'AI/ML Pipeline', 'Microservices Platform', 'General / Other'
]

const OUTPUT_TABS = [
  { id: 'diagram', label: 'Architecture Diagram', icon: GitBranch },
  { id: 'stack', label: 'Tech Stack', icon: Layers },
  { id: 'conflicts', label: 'Design Conflicts', icon: ShieldAlert },
  { id: 'components', label: 'Component Breakdown', icon: Boxes },
]

function MermaidDiagram({ code }) {
  const ref = useRef(null)
  const [error, setError] = useState('')
  const [svg, setSvg] = useState('')
  const [zoom, setZoom] = useState(1)

  useEffect(() => {
    if (!code) return
    let cancelled = false
    const id = 'mermaid-' + Math.random().toString(36).slice(2)
    mermaid.render(id, code).then(({ svg }) => {
      if (!cancelled) { setSvg(svg); setError('') }
    }).catch(err => {
      if (!cancelled) setError(err.message)
    })
    return () => { cancelled = true }
  }, [code])

  if (error) {
    return (
      <div className={styles.diagramError}>
        <AlertTriangle size={16} />
        <span>Could not render diagram: {error}</span>
        <pre className={styles.rawMermaid}>{code}</pre>
      </div>
    )
  }

  return (
    <div className={styles.diagramWrap}>
      <div className={styles.zoomControls}>
        <button onClick={() => setZoom(z => Math.max(0.4, z - 0.15))}><ZoomOut size={14} /></button>
        <span>{Math.round(zoom * 100)}%</span>
        <button onClick={() => setZoom(z => Math.min(2.5, z + 0.15))}><ZoomIn size={14} /></button>
        <button onClick={() => setZoom(1)}><Maximize2 size={14} /></button>
      </div>
      <div className={styles.diagramScroll}>
        <div className={styles.diagramSvg} style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}
          dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
    </div>
  )
}

function CopyButton({ text, label = 'Copy' }) {
  const [copied, setCopied] = useState(false)
  return (
    <button className={styles.copyBtn} onClick={() => {
      navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }}>
      {copied ? <Check size={12} /> : <Copy size={12} />}
      {copied ? 'Copied' : label}
    </button>
  )
}

export default function App() {
  const [apiKey, setApiKey] = useState(localStorage.getItem('arch_key') || '')
  const [showKey, setShowKey] = useState(false)
  const [requirements, setRequirements] = useState('')
  const [projectType, setProjectType] = useState('Web Application')
  const [constraints, setConstraints] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('diagram')
  const [results, setResults] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  const saveKey = k => { setApiKey(k); localStorage.setItem('arch_key', k) }
  const loadExample = () => setRequirements(EXAMPLE_REQUIREMENTS)

  const generate = async () => {
    if (!apiKey) { setErrorMsg('Please enter your Claude API key.'); return }
    if (!requirements.trim()) { setErrorMsg('Please enter a requirements description.'); return }
    setErrorMsg('')
    setLoading(true)
    setResults(null)

    const systemPrompt = `You are ArchitectAI, an expert software/systems architect. Given a requirements document, you produce a structured architectural analysis.

Project type: ${projectType}
${constraints ? `Additional constraints: ${constraints}` : ''}

You MUST respond with ONLY valid JSON (no markdown fences, no preamble, no explanation outside the JSON) matching exactly this schema:

{
  "summary": "2-3 sentence summary of the system being architected",
  "mermaid": "a valid mermaid flowchart or graph definition string, using graph TD or flowchart TD syntax, representing the system architecture with components, data flow, and external systems. Use short node IDs (A, B, C...) and descriptive labels in brackets. Keep it readable — 8-16 nodes max. Escape special characters properly for mermaid syntax.",
  "techStack": [
    {"category": "Frontend", "choice": "...", "reason": "..."},
    {"category": "Backend", "choice": "...", "reason": "..."},
    {"category": "Database", "choice": "...", "reason": "..."},
    {"category": "...", "choice": "...", "reason": "..."}
  ],
  "components": [
    {"name": "Component Name", "responsibility": "what it does", "interactions": "what it talks to"}
  ],
  "conflicts": [
    {"severity": "high|medium|low", "issue": "description of the design conflict or risk", "recommendation": "how to resolve it"}
  ]
}

Include at least 5 tech stack entries, 5-8 components, and 3-6 design conflicts/risks (covering scalability, security, cost, connectivity, data privacy, integration issues as relevant to the requirements). The mermaid diagram must be syntactically valid mermaid code.`

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 4000,
          system: systemPrompt,
          messages: [{ role: 'user', content: `Requirements Document:\n\n${requirements}` }],
        }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error.message)
      let text = data.content[0].text.trim()
      // Strip markdown fences if present
      text = text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '')
      const parsed = JSON.parse(text)
      setResults(parsed)
      setActiveTab('diagram')
    } catch (err) {
      setErrorMsg('Error: ' + err.message + ' — try regenerating, the AI response may not have been valid JSON.')
    }
    setLoading(false)
  }

  const reset = () => {
    setRequirements('')
    setConstraints('')
    setResults(null)
    setErrorMsg('')
  }

  const exportAll = () => {
    if (!results) return
    let md = `# Architecture Report\n\n## Summary\n${results.summary}\n\n`
    md += `## Architecture Diagram (Mermaid)\n\n\`\`\`mermaid\n${results.mermaid}\n\`\`\`\n\n`
    md += `## Recommended Tech Stack\n\n`
    results.techStack.forEach(t => { md += `- **${t.category}**: ${t.choice} — ${t.reason}\n` })
    md += `\n## Component Breakdown\n\n`
    results.components.forEach(c => { md += `### ${c.name}\n- **Responsibility**: ${c.responsibility}\n- **Interacts with**: ${c.interactions}\n\n` })
    md += `## Design Conflicts & Risks\n\n`
    results.conflicts.forEach(c => { md += `- **[${c.severity.toUpperCase()}]** ${c.issue}\n  - *Recommendation*: ${c.recommendation}\n` })

    const blob = new Blob([md], { type: 'text/markdown' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `architecture-report-${Date.now()}.md`
    a.click()
  }

  const severityClass = (sev) => {
    if (sev === 'high') return styles.sevHigh
    if (sev === 'medium') return styles.sevMedium
    return styles.sevLow
  }

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.logoArea}>
          <div className={styles.logoIcon}><Boxes size={18} /></div>
          <span className={styles.logoText}>Architect<span className={styles.logoAccent}>AI</span></span>
          <span className={styles.logoSub}>Requirements → Architecture</span>
        </div>
        <div className={styles.keyArea}>
          <span className={styles.keyLabel}>API KEY</span>
          <input
            type={showKey ? 'text' : 'password'}
            className={styles.keyInput}
            placeholder="sk-ant-..."
            value={apiKey}
            onChange={e => saveKey(e.target.value)}
          />
          <button className={styles.eyeBtn} onClick={() => setShowKey(v => !v)}>
            {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
      </header>

      <div className={styles.layout}>
        {/* Input Panel */}
        <aside className={styles.inputPanel}>
          <div className={styles.panelHeader}>
            <h2><FileText size={16} /> Requirements Input</h2>
            <button className={styles.exampleBtn} onClick={loadExample}>
              <Sparkles size={12} /> Load Example
            </button>
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>Project Type</label>
            <select className={styles.select} value={projectType} onChange={e => setProjectType(e.target.value)}>
              {PROJECT_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>Requirements Document</label>
            <textarea
              className={styles.textarea}
              placeholder="Paste your functional & non-functional requirements here. Include features, constraints, scale, integrations, deployment preferences..."
              rows={16}
              value={requirements}
              onChange={e => setRequirements(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>Additional Constraints (optional)</label>
            <input
              className={styles.input}
              placeholder="e.g. must use open-source, team knows Python..."
              value={constraints}
              onChange={e => setConstraints(e.target.value)}
            />
          </div>

          {errorMsg && <div className={styles.errorBox}><AlertTriangle size={13} /> {errorMsg}</div>}

          <div className={styles.btnRow}>
            <button className={styles.generateBtn} onClick={generate} disabled={loading}>
              {loading ? <Loader size={15} className={styles.spin} /> : <Sparkles size={15} />}
              {loading ? 'Analyzing Requirements...' : 'Generate Architecture'}
            </button>
            <button className={styles.iconBtn} onClick={reset} title="Reset"><RotateCcw size={15} /></button>
          </div>
        </aside>

        {/* Results Panel */}
        <main className={styles.resultsPanel}>
          {!results && !loading && (
            <div className={styles.emptyState}>
              <Boxes size={48} color="var(--border2)" />
              <h3>No architecture generated yet</h3>
              <p>Paste your requirements document on the left, set your project type, and click <strong>Generate Architecture</strong> to get:</p>
              <ul>
                <li><GitBranch size={13} /> A Mermaid architecture diagram</li>
                <li><Layers size={13} /> Recommended tech stack with reasoning</li>
                <li><Boxes size={13} /> Component breakdown</li>
                <li><ShieldAlert size={13} /> Design conflicts & risk analysis</li>
              </ul>
            </div>
          )}

          {loading && (
            <div className={styles.emptyState}>
              <Loader size={40} className={styles.spin} color="var(--indigo)" />
              <h3>Analyzing your requirements...</h3>
              <p>Claude is identifying components, data flows, tech choices, and potential design risks.</p>
            </div>
          )}

          {results && (
            <>
              <div className={styles.summaryBar}>
                <p>{results.summary}</p>
                <button className={styles.exportBtn} onClick={exportAll}>
                  <Download size={14} /> Export Report (.md)
                </button>
              </div>

              <div className={styles.tabs}>
                {OUTPUT_TABS.map(t => {
                  const Icon = t.icon
                  return (
                    <button key={t.id}
                      className={`${styles.tab} ${activeTab === t.id ? styles.tabActive : ''}`}
                      onClick={() => setActiveTab(t.id)}>
                      <Icon size={14} /> {t.label}
                    </button>
                  )
                })}
              </div>

              <div className={styles.tabContent}>
                {activeTab === 'diagram' && (
                  <div>
                    <MermaidDiagram code={results.mermaid} />
                    <div className={styles.codeSection}>
                      <div className={styles.codeSectionHeader}>
                        <span><Code2 size={13} /> Mermaid Source</span>
                        <CopyButton text={results.mermaid} />
                      </div>
                      <pre className={styles.mermaidCode}>{results.mermaid}</pre>
                    </div>
                  </div>
                )}

                {activeTab === 'stack' && (
                  <div className={styles.stackGrid}>
                    {results.techStack.map((t, i) => (
                      <div key={i} className={styles.stackCard}>
                        <div className={styles.stackCategory}>{t.category}</div>
                        <div className={styles.stackChoice}>{t.choice}</div>
                        <p className={styles.stackReason}>{t.reason}</p>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'components' && (
                  <div className={styles.componentList}>
                    {results.components.map((c, i) => (
                      <div key={i} className={styles.componentCard}>
                        <div className={styles.componentHeader}>
                          <Server size={14} />
                          <h4>{c.name}</h4>
                        </div>
                        <div className={styles.componentRow}>
                          <span className={styles.componentLabel}>Responsibility</span>
                          <p>{c.responsibility}</p>
                        </div>
                        <div className={styles.componentRow}>
                          <span className={styles.componentLabel}>Interacts With</span>
                          <p>{c.interactions}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'conflicts' && (
                  <div className={styles.conflictList}>
                    {results.conflicts.map((c, i) => (
                      <div key={i} className={`${styles.conflictCard} ${severityClass(c.severity)}`}>
                        <div className={styles.conflictHeader}>
                          <AlertTriangle size={14} />
                          <span className={styles.sevBadge}>{c.severity.toUpperCase()}</span>
                        </div>
                        <p className={styles.conflictIssue}>{c.issue}</p>
                        <div className={styles.conflictRec}>
                          <ChevronRight size={12} />
                          <span>{c.recommendation}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
