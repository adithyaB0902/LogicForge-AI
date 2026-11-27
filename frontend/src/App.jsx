import { useEffect, useRef, useState } from 'react'
import Editor from '@monaco-editor/react'
import { Activity, BookOpen, Bug, ChevronLeft, ChevronRight, Code2, Gauge, History, Lightbulb, LogIn, MessageCircle, Pause, Play, RefreshCw, RotateCcw, Send, Sparkles, Terminal, WandSparkles } from 'lucide-react'
import { algorithms, buildAlgorithmSteps } from './dsa.js'

const API = 'http://localhost:8000'
const starter = `def find_largest(numbers):
    largest = numbers[0]
    for number in numbers:
        if number > largest:
            largest = number
    return largest

values = [12, 4, 27, 9, 18]
print(find_largest(values))`

const tasks = [
  { id: 'explain', label: 'Explain code', icon: BookOpen, desc: 'Understand the flow' },
  { id: 'debug', label: 'Debug code', icon: Bug, desc: 'Find likely issues' },
  { id: 'complexity', label: 'Complexity', icon: Gauge, desc: 'Time and space analysis' },
  { id: 'optimize', label: 'Optimize', icon: WandSparkles, desc: 'Improve your approach' },
  { id: 'hints', label: 'Get hints', icon: Lightbulb, desc: 'Learn without spoilers' },
]

const languages = [
  'Python','JavaScript','TypeScript','React/JSX','HTML','CSS','SQL','JSON',
  'Java','C++','C','C#','PHP','Ruby','Go','Rust','Plain Text'
]

function detectLanguage(code) {
  const value = code.trim()
  const lower = value.toLowerCase()
  if (/^(<!doctype html|<html\b|<head\b|<body\b|<main\b|<section\b|<div\b)/i.test(value)) return 'HTML'
  if (/^\s*(create|alter|drop|select|insert|update|delete|with|show|use)\b/i.test(value)) return 'SQL'
  if (/([A-Z]\w*)\s*=>|:\s*(string|number|boolean|unknown|void)\b|interface\s+\w+|type\s+\w+\s*=/.test(value)) return 'TypeScript'
  if (/\b(def\s+\w+\s*\(|from\s+\w+\s+import|import\s+\w+|print\s*\(|self\.)/.test(value)) return 'Python'
  if (/using\s+System|namespace\s+\w+|public\s+(sealed\s+)?class|Console\.Write(Line)?\s*/.test(value)) return 'C#'
  if (/(@media\b|:root\b|(?:color|display|margin|padding|position|font-size)\s*:)/i.test(value)) return 'CSS'
  if (/^import\s+react|<\/?[A-Z][\w.]*[\s>]|className=|jsx|tsx/.test(value)) return 'React/JSX'
  if (/package\s+\w+|public\s+class|System\.out\.print|import\s+java\./.test(value)) return 'Java'
  if (/^package\s+\w+/m.test(value) || /\bfunc\s+\w+\s*\(/.test(value)) return 'Go'
  if (/^fn\s+\w+|^use\s+\w+::|^impl\s+\w+|let\s+mut\s+/.test(value)) return 'Rust'
  if (/^<\?php|\bnamespace\s+\w+|echo\s+/i.test(value)) return 'PHP'
  if (/^puts\b|^require\s+['"]|^def\s+\w+/m.test(value)) return 'Ruby'
  if (/^#include\s*[<"]|std::|int\s+main\s*\(|cout\s*<</m.test(value)) return 'C++'
  if (/^#include\s*<\w+\.h>|printf\s*\(/m.test(value)) return 'C'
  if (/\b(def\s+\w+\s*\(|from\s+\w+\s+import|import\s+\w+|print\s*\(|self\.)/.test(value)) return 'Python'
  if (/^(const|let|var)\s+\w+\s*=|=>|console\.(log|warn)|function\s+\w+\s*\(/m.test(value)) return 'JavaScript'
  if (/^\s*[{[][\s\S]*[}\]]\s*$/.test(value)) {
    try { JSON.parse(value); return 'JSON' } catch {}
  }
  return 'Plain Text'
}

function configureMonaco(monaco) {
  monaco.editor.defineTheme('logicforge-oled', {
    base: 'vs-dark',
    inherit: true,
    rules: [],
    colors: {
      'editor.background': '#121212',
      'editor.foreground': '#D1D5DB',
      'editorLineNumber.foreground': '#6B7280',
      'editorLineNumber.activeForeground': '#FFD700',
      'editorCursor.foreground': '#39FF14',
      'editor.lineHighlightBackground': '#0A0E27',
      'editor.selectionBackground': '#263238',
      'editorGutter.background': '#121212',
    },
  })
}

function DsaFrame({ step }) {
  if (!step) return null
  if (step.kind === 'array') {
    const max = Math.max(1, ...step.values.map(value => Math.abs(value)))
    return <div className="dsa-array" role="img" aria-label={`Array state: ${step.values.join(', ')}`}>
      {step.values.map((value, index) => <div className="dsa-array-item" key={`${index}-${value}`}>
        <span>{value}</span><div className={`dsa-array-bar ${step.highlights?.includes(index) ? 'active' : ''}`} style={{ height: `${Math.max(14, Math.abs(value) / max * 138)}px` }} />
        <small>{index}</small>
      </div>)}
    </div>
  }
  if (step.kind === 'graph') {
    const positions = { A: [320, 38], B: [160, 112], C: [480, 112], D: [80, 212], E: [240, 212], F: [480, 212] }
    return <div className="dsa-graph" role="img" aria-label="Graph traversal and node distances">
      <svg viewBox="0 0 640 260" aria-hidden="true">
        {step.edges.map(([from, to]) => <line key={`${from}-${to}`} x1={positions[from][0]} y1={positions[from][1]} x2={positions[to][0]} y2={positions[to][1]} />)}
        {step.edgeWeights?.map(([from, to, weight]) => <text className="edge-weight" key={`${from}-${to}-weight`} x={(positions[from][0] + positions[to][0]) / 2} y={(positions[from][1] + positions[to][1]) / 2 - 5}>{weight}</text>)}
        {step.nodes.map(node => {
          const [x, y] = positions[node]
          const distance = step.distances?.[node]
          const label = distance === undefined ? '' : Number.isFinite(distance) ? distance : '∞'
          return <g key={node} className={`${step.visited?.includes(node) ? 'visited' : ''} ${step.active === node ? 'active' : ''}`}>
            <circle cx={x} cy={y} r="23" />
            <text x={x} y={y + 5}>{node}</text>
            {label !== '' && <text className="distance-label" x={x} y={y + 39}>{label}</text>}
          </g>
        })}
      </svg>
    </div>
  }
  if (step.kind === 'tree') {
    const positions = [[320, 36], [170, 112], [470, 112], [90, 196], [250, 196], [390, 196], [550, 196]]
    const visited = new Set(step.traversal || [])
    return <div className="dsa-tree" role="img" aria-label={`Binary tree traversal: ${step.traversal?.join(', ') || 'not started'}`}>
      <svg viewBox="0 0 640 236" aria-hidden="true">
        {[1, 2, 3, 4, 5, 6].map(index => <line key={index} x1={positions[Math.floor((index - 1) / 2)][0]} y1={positions[Math.floor((index - 1) / 2)][1]} x2={positions[index][0]} y2={positions[index][1]} />)}
        {step.nodes.map((node, index) => {
          const [x, y] = positions[index]
          return <g key={node} className={`${visited.has(node) ? 'visited' : ''} ${step.active?.[0] === node ? 'active' : ''}`}>
            <circle cx={x} cy={y} r="21" /><text x={x} y={y + 5}>{node}</text>
          </g>
        })}
      </svg>
    </div>
  }
  if (step.kind === 'table') {
    const isSingleRow = step.table.length === 1
    return <div className="dsa-table-wrap"><table className="dsa-table">
      <thead><tr>{!isSingleRow && <th></th>}{step.labels.map((label, index) => <th key={`${label}-${index}`}>{label}</th>)}</tr></thead>
      <tbody>{step.table.map((row, rowIndex) => <tr key={rowIndex}>
        {!isSingleRow && <th>{step.rowLabels?.[rowIndex] ?? `Item ${rowIndex}`}</th>}
        {row.map((value, columnIndex) => {
          const active = isSingleRow
            ? step.active?.includes(columnIndex)
            : step.active?.[0] === rowIndex && step.active?.[1] === columnIndex
          return <td className={active ? 'active' : ''} key={columnIndex}>{value ?? '·'}</td>
        })}
      </tr>)}</tbody>
    </table></div>
  }
  if (step.kind === 'structure') {
    return <div className="dsa-structure" aria-label={`Structure state: ${step.values?.join(', ') || 'empty'}`}>
      {step.values?.length ? step.values.map((value, index) => <div className={step.active?.includes(index) ? 'active' : ''} key={`${index}-${value}`}>{value}</div>) : <span>Empty</span>}
    </div>
  }
  return null
}

export default function App() {
  const [code, setCode] = useState(starter)
  const [language, setLanguage] = useState('Python')
  const [task, setTask] = useState('explain')
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [sources, setSources] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [health, setHealth] = useState(null)
  const [chatQuestion, setChatQuestion] = useState('')
  const [chatAnswer, setChatAnswer] = useState('Ask a follow-up question about your code or a programming concept.')
  const [rebuilding, setRebuilding] = useState(false)
  const [visualSteps, setVisualSteps] = useState([])
  const [visualStep, setVisualStep] = useState(0)
  const [visualizing, setVisualizing] = useState(false)
  const [user, setUser] = useState(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState('login')
  const [authName, setAuthName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [historyItems, setHistoryItems] = useState([])
  const [historyOpen, setHistoryOpen] = useState(false)
  const [algorithm, setAlgorithm] = useState('bubble')
  const [dsaValues, setDsaValues] = useState('32, 11, 48, 24, 39, 17')
  const [dsaTarget, setDsaTarget] = useState('24')
  const [sequenceA, setSequenceA] = useState('ABCBDAB')
  const [sequenceB, setSequenceB] = useState('BDCABA')
  const [dsaSteps, setDsaSteps] = useState([])
  const [dsaStep, setDsaStep] = useState(0)
  const [dsaPlaying, setDsaPlaying] = useState(false)
  const [dsaSpeed, setDsaSpeed] = useState('700')
  const [dsaError, setDsaError] = useState('')
  const [dsaQuestion, setDsaQuestion] = useState('')
  const [dsaInput, setDsaInput] = useState('')
  const [dsaWalkthrough, setDsaWalkthrough] = useState(null)
  const [dsaLoading, setDsaLoading] = useState(false)
  const [detectionLocked, setDetectionLocked] = useState(false)
  const [detectedLanguage, setDetectedLanguage] = useState('')
  const editorRef = useRef(null)
  const monacoRef = useRef(null)
  const decorationIdsRef = useRef([])
  const activeVisualStep = visualSteps[visualStep]
  const activeLine = activeVisualStep?.line
  const selectedAlgorithm = algorithms.find(item => item.id === algorithm) || algorithms[0]
  const activeDsaStep = dsaSteps[dsaStep]
  const token = localStorage.getItem('logicforge_token')
  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {}

  async function checkHealth() {
    try { const r = await fetch(`${API}/api/health`); setHealth(await r.json()) }
    catch { setHealth({ api: 'offline', knowledge_base: 'unknown' }) }
  }
  async function loadSession() {
    if (!token) { setUser(null); return }
    try {
      const r = await fetch(`${API}/api/auth/me`, { headers: authHeaders })
      if (!r.ok) throw new Error()
      setUser((await r.json()).user)
    } catch {
      localStorage.removeItem('logicforge_token')
      setUser(null)
    }
  }
  async function loadHistory() {
    if (!token) { setAuthOpen(true); return }
    try {
      const r = await fetch(`${API}/api/history`, { headers: authHeaders })
      if (!r.ok) throw new Error()
      setHistoryItems((await r.json()).items)
      setHistoryOpen(true)
    } catch (e) { setError(e.message || 'Could not load history.') }
  }
  useEffect(() => { checkHealth(); loadSession() }, [])
  useEffect(() => {
    if (!code.trim()) { setDetectedLanguage(''); return }
    const timer = setTimeout(() => {
      if (detectionLocked) return
      const detected = detectLanguage(code)
      setDetectedLanguage(detected)
      setLanguage(detected)
    }, 350)
    return () => clearTimeout(timer)
  }, [code, detectionLocked])
  useEffect(() => {
    const editor = editorRef.current
    const monaco = monacoRef.current
    if (!editor || !monaco) return
    if (activeLine && activeLine <= editor.getModel()?.getLineCount()) {
      decorationIdsRef.current = editor.deltaDecorations(decorationIdsRef.current, [{
        range: new monaco.Range(activeLine, 1, activeLine, 1),
        options: {
          isWholeLine: true,
          className: 'logicforge-active-line',
          overviewRuler: { color: '#8580ef', position: monaco.editor.OverviewRulerLane.Full },
        },
      }])
      editor.revealLineInCenter(activeLine)
    } else {
      decorationIdsRef.current = editor.deltaDecorations(decorationIdsRef.current, [])
    }
    document.querySelector('.step-code .source-line.current')?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [activeLine, visualSteps.length])
  useEffect(() => {
    if (!dsaPlaying || !dsaSteps.length) return
    if (dsaStep >= dsaSteps.length - 1) {
      setDsaPlaying(false)
      return
    }
    const timer = setTimeout(() => {
      setDsaStep(index => Math.min(index + 1, dsaSteps.length - 1))
    }, Number(dsaSpeed))
    return () => clearTimeout(timer)
  }, [dsaPlaying, dsaStep, dsaSpeed, dsaSteps.length])

  async function submitAuth(e) {
    e.preventDefault()
    setError('')
    try {
      const endpoint = authMode === 'register' ? '/api/auth/register' : '/api/auth/login'
      const body = authMode === 'register'
        ? { name: authName, email: authEmail, password: authPassword }
        : { email: authEmail, password: authPassword }
      const r = await fetch(`${API}${endpoint}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      })
      const data = await r.json()
      if (!r.ok) throw new Error(data.detail || 'Authentication failed')
      localStorage.setItem('logicforge_token', data.token)
      setUser(data.user)
      setAuthOpen(false)
      setAuthPassword('')
    } catch (e) { setError(e.message) }
  }

  async function logout() {
    await fetch(`${API}/api/auth/logout`, { method: 'POST', headers: authHeaders }).catch(() => {})
    localStorage.removeItem('logicforge_token')
    setUser(null)
    setHistoryItems([])
  }

  async function analyze() {
    if (!code.trim()) return setError('Paste some code before starting an analysis.')
    setLoading(true); setError(''); setAnswer(''); setSources([])
    try {
      const r = await fetch(`${API}/api/analyze`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ code, language, task, question })
      })
      const data = await r.json()
      if (!r.ok) throw new Error(data.detail || 'Analysis request failed')
      setAnswer(data.answer); setSources(data.retrieved_sources || [])
    } catch (e) { setError(e.message || 'Unable to connect to LogicForge AI.') }
    finally { setLoading(false) }
  }

  async function askTutor(e) {
    e.preventDefault()
    if (!chatQuestion.trim()) return
    setLoading(true); setError('')
    try {
      const r = await fetch(`${API}/api/chat`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ question: chatQuestion, context: `Language: ${language}\nCode:\n${code}` })
      })
      const data = await r.json()
      if (!r.ok) throw new Error(data.detail || 'Tutor request failed')
      setChatAnswer(data.answer); setChatQuestion('')
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  async function rebuild() {
    setRebuilding(true); setError('')
    try {
      const r = await fetch(`${API}/api/knowledge/rebuild`, { method: 'POST' })
      const data = await r.json()
      if (!r.ok) throw new Error(data.detail || 'Could not rebuild knowledge base')
      setAnswer(`Knowledge base rebuilt successfully. ${data.chunks_indexed} text chunks indexed.`)
      await checkHealth()
    } catch (e) { setError(e.message) }
    finally { setRebuilding(false) }
  }

  async function visualizeCode() {
    if (!code.trim()) return setError('Paste some code before visualizing it.')
    setVisualizing(true); setError('')
    try {
      const r = await fetch(`${API}/api/visualize`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ code, language })
      })
      const data = await r.json()
      if (!r.ok) throw new Error(data.detail || 'Could not generate a logic trace')
      setVisualSteps(data.steps || [])
      setVisualStep(0)
    } catch (e) { setError(e.message || 'Unable to visualize the code.') }
    finally { setVisualizing(false) }
  }

  function shuffleArray() {
    try {
      const values = dsaValues.split(',').map(value => Number(value.trim()))
      if (!dsaValues.trim() || values.some(value => !Number.isFinite(value))) {
        throw new Error('Enter comma-separated numbers before shuffling.')
      }
      for (let index = values.length - 1; index > 0; index--) {
        const other = Math.floor(Math.random() * (index + 1))
        ;[values[index], values[other]] = [values[other], values[index]]
      }
      setDsaValues(values.join(', '))
      setDsaError('')
    } catch (e) {
      setDsaError(e.message)
    }
  }

  function runAlgorithm() {
    try {
      const steps = buildAlgorithmSteps(algorithm, {
        values: dsaValues,
        target: dsaTarget,
        sequenceA,
        sequenceB,
      })
      setDsaSteps(steps)
      setDsaStep(0)
      setDsaPlaying(false)
      setDsaWalkthrough(null)
      setDsaError('')
    } catch (e) {
      setDsaError(e.message || 'Could not build this algorithm trace.')
    }
  }

  async function askDsaTutor(e) {
    e.preventDefault()
    if (!dsaQuestion.trim()) {
      setDsaError('Enter a DSA question to create a walkthrough.')
      return
    }
    setDsaLoading(true)
    setDsaError('')
    try {
      const response = await fetch(`${API}/api/dsa/visualize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ question: dsaQuestion, input_data: dsaInput }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || 'Could not create a DSA walkthrough.')
      if (!Array.isArray(data.steps) || !data.steps.length) {
        throw new Error('The tutor returned no walkthrough steps.')
      }
      setDsaWalkthrough(data)
      setDsaSteps(data.steps.map(step => ({ ...step, kind: 'text' })))
      setDsaStep(0)
      setDsaPlaying(false)
    } catch (e) {
      setDsaError(e.message || 'Unable to connect to the DSA tutor.')
    } finally {
      setDsaLoading(false)
    }
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Code2 size={22}/></div><div><strong>LogicForge</strong><span>AI LEARNING STUDIO</span></div></div>
      <div className="side-label">WORKSPACE</div>
      <button className="nav-item active" onClick={() => {setHistoryOpen(false);window.scrollTo({top:0,behavior:'smooth'})}}><Terminal size={17}/> Code Lab</button>
      <button className="nav-item" onClick={() => document.querySelector('.tutor-panel')?.scrollIntoView({behavior:'smooth'})}><MessageCircle size={17}/> AI Tutor</button>
      <button className="nav-item" onClick={loadHistory}><History size={17}/> Learning history</button>
      <div className="sidebar-bottom">
        <div className="local-card"><div className="local-title"><span className={`status-dot ${health?.api === 'ok' ? 'online' : ''}`}></span> Local AI status</div><p>API: {health?.api || 'checking'}</p><p>Knowledge: {health?.knowledge_base || 'checking'}</p><p className="model-name">Model: {health?.ollama_model || 'Qwen2.5-Coder'}</p></div>
        <div className="profile"><div className="avatar">{user?.name?.[0]?.toUpperCase() || 'LF'}</div><div><b>{user?.name || 'Learning workspace'}</b><span>{user ? user.email : 'Local session'}</span></div>{user?<button className="profile-action" onClick={logout}>Sign out</button>:<button className="profile-action" onClick={()=>setAuthOpen(true)}>Sign in</button>}</div>
      </div>
    </aside>

    <main className="main">
      <header className="topbar"><div><span className="breadcrumb">Workspace</span><span className="crumb-sep">/</span><b>Code Lab</b></div><div className="top-actions"><span className="local-badge"><span className="status-dot online"></span> Local-first AI</span>{user?<button className="user-button" onClick={loadHistory}>{user.name}</button>:<button className="user-button" onClick={()=>setAuthOpen(true)}><LogIn size={14}/> Sign in</button>}<button className="icon-button" onClick={checkHealth} title="Refresh status" aria-label="Refresh service status"><RefreshCw size={16}/></button></div></header>
      <section className="welcome"><div><div className="eyebrow"><Sparkles size={14}/> YOUR PERSONAL PROGRAMMING MENTOR</div><h1>Build understanding.<br/><em>Not just code.</em></h1><p>Explore your code, understand the logic, and become a better problem solver with guided AI feedback.</p></div><div className="welcome-art"><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="art-core"><Code2 size={42}/></div><span className="float-chip chip-a">RAG</span><span className="float-chip chip-b">AI</span><span className="float-chip chip-c">Logic</span></div></section>

      <div className="section-heading"><div><h2>Code workspace</h2><p>Choose a learning action and submit your code for analysis.</p></div><button className="subtle-button" onClick={() => {setCode('');setAnswer('');setVisualSteps([]);setVisualStep(0);setDetectedLanguage('');setDetectionLocked(false);setError('')}}>Clear editor</button></div>
      <div className="workspace-grid">
        <section className="panel editor-panel">
          <div className="panel-head"><div className="panel-title"><span className="panel-icon"><Code2 size={16}/></span><b>Code editor</b><span className="muted-tag">{detectedLanguage&&!detectionLocked?`AUTO: ${detectedLanguage}`:'INPUT'}</span></div><select value={language} onChange={e=>{setLanguage(e.target.value);setDetectionLocked(true);setDetectedLanguage(e.target.value);setVisualSteps([]);setVisualStep(0)}}>{languages.map(option=><option key={option}>{option}</option>)}</select></div>
          <div className="monaco-wrap"><Editor
            height="320px"
            language={{Python:'python',Java:'java',JavaScript:'javascript',TypeScript:'typescript','React/JSX':'javascriptreact',HTML:'html',CSS:'css',SQL:'sql',JSON:'json','C++':'cpp',C:'c','C#':'csharp',PHP:'php',Ruby:'ruby',Go:'go',Rust:'rust','Plain Text':'plaintext'}[language] || 'plaintext'}
            value={code}
            onChange={value=>{setCode(value || '');setVisualSteps([]);setVisualStep(0)}}
            beforeMount={configureMonaco}
            onMount={(editor,monaco)=>{editorRef.current=editor;monacoRef.current=monaco}}
            theme="logicforge-oled"
            options={{fontSize:13,minimap:{enabled:false},scrollBeyondLastLine:false,automaticLayout:true,padding:{top:14},lineNumbers:'on',wordWrap:'on',renderLineHighlight:'all'}}
          /></div>
          <div className="editor-footer"><span><span className="status-dot online"></span> Ready for analysis</span><span>{code.split('\n').length} lines · {code.length} chars</span></div>
        </section>
        <section className="panel action-panel">
          <div className="panel-head"><div className="panel-title"><span className="panel-icon purple"><Sparkles size={16}/></span><b>Learning actions</b></div></div>
          <div className="task-list">{tasks.map(t=>{const Icon=t.icon;return <button key={t.id} className={`task-option ${task===t.id?'selected':''}`} onClick={()=>setTask(t.id)}><span className="task-icon"><Icon size={17}/></span><span className="task-copy"><b>{t.label}</b><small>{t.desc}</small></span><span className="radio">{task===t.id?'✓':''}</span></button>})}</div>
          <label className="field-label" htmlFor="question">What should LogicForge focus on? <span>OPTIONAL</span></label>
          <textarea id="question" className="question-input" rows="3" value={question} onChange={e=>setQuestion(e.target.value)} placeholder="e.g. Explain why this loop starts at index 0..." />
          <button className="primary-button" onClick={analyze} disabled={loading}>{loading?<span className="spinner"/>:<Sparkles size={17}/>} {loading?'Thinking...':'Analyze my code'} <span>→</span></button>
          <button className="visualize-button" onClick={visualizeCode} disabled={visualizing}><Play size={15}/> {visualizing?'Building trace...':'Visualize logic step-by-step'} </button>
        </section>
      </div>

      {visualSteps.length>0 && <section className="panel visualizer-panel">
        <div className="panel-head"><div className="panel-title"><span className="panel-icon purple"><Play size={16}/></span><b>Logic visualizer</b></div><span className="muted-tag">STEP {visualStep+1} OF {visualSteps.length}</span></div>
        <div className="visualizer-body">
          <div className="step-code">
            {code.split('\n').map((line,index)=><div key={index} className={activeLine===index+1?'source-line current':'source-line'}><span>{index+1}</span><code>{line || ' '}</code></div>)}
          </div>
          <div className="step-detail">
            <div className="step-progress">{visualSteps.map((_,index)=><span key={index} className={index<=visualStep?'complete':''}/>)}</div>
            <span className="step-kicker">STEP {visualStep+1}</span>
            <h3>{activeVisualStep.title}</h3>
            <p>{activeVisualStep.description}</p>
            {activeVisualStep.state&&<div className="state-card"><span>State</span><code>{activeVisualStep.state}</code></div>}
            <div className="step-controls">
              <button onClick={()=>setVisualStep(s=>Math.max(0,s-1))} disabled={visualStep===0}><ChevronLeft size={16}/> Previous</button>
              <button onClick={()=>setVisualStep(s=>Math.min(visualSteps.length-1,s+1))} disabled={visualStep===visualSteps.length-1}>Next <ChevronRight size={16}/></button>
            </div>
          </div>
        </div>
      </section>}

      <section className="panel algorithm-panel">
        <div className="panel-head"><div className="panel-title"><span className="panel-icon green"><Activity size={16}/></span><b>DSA algorithm studio</b></div><span className="muted-tag">{algorithms.length} GUIDED TRACES</span></div>
        <div className="algorithm-toolbar">
          <label className="dsa-select-label">Algorithm
            <select value={algorithm} onChange={e=>{setAlgorithm(e.target.value);setDsaSteps([]);setDsaStep(0);setDsaPlaying(false);setDsaWalkthrough(null);setDsaError('')}}>
              {[...new Set(algorithms.map(item=>item.group))].map(group=><optgroup key={group} label={group}>{algorithms.filter(item=>item.group===group).map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</optgroup>)}
            </select>
          </label>
          {['Sorting','Searching','Data structures'].includes(selectedAlgorithm.group) && <label className="dsa-input-label">Values
            <input aria-label="Comma-separated input values" value={dsaValues} onChange={e=>setDsaValues(e.target.value)} placeholder="e.g. 8, 3, 5, 1" />
          </label>}
          {['linear','binary'].includes(algorithm) && <label className="target-control">Target <input type="number" value={dsaTarget} onChange={e=>setDsaTarget(e.target.value)} /></label>}
          {['fibonacci','knapsack'].includes(algorithm) && <label className="target-control">{algorithm==='fibonacci'?'n':'Capacity'} <input type="number" min="0" max={algorithm==='fibonacci'?'20':'12'} value={dsaTarget} onChange={e=>setDsaTarget(e.target.value)} /></label>}
          {algorithm==='lcs' && <div className="dsa-sequences"><label>Sequence A<input maxLength="10" value={sequenceA} onChange={e=>setSequenceA(e.target.value)} /></label><label>Sequence B<input maxLength="10" value={sequenceB} onChange={e=>setSequenceB(e.target.value)} /></label></div>}
          <label className="dsa-speed">Speed<select value={dsaSpeed} onChange={e=>setDsaSpeed(e.target.value)}><option value="1000">Slow</option><option value="700">Normal</option><option value="300">Fast</option></select></label>
          {['Sorting','Searching','Data structures'].includes(selectedAlgorithm.group) && <button onClick={shuffleArray}>Shuffle</button>}
          <button className="run-algorithm" onClick={runAlgorithm}><Play size={14}/> Build trace</button>
          <button className="dsa-play-button" onClick={()=>setDsaPlaying(value=>!value)} disabled={!dsaSteps.length} aria-label={dsaPlaying?'Pause trace':'Play trace'}>{dsaPlaying?<Pause size={15}/>:<Play size={15}/>}</button>
          <button className="dsa-reset-button" onClick={()=>{setDsaPlaying(false);setDsaStep(0)}} disabled={!dsaSteps.length} aria-label="Reset trace"><RotateCcw size={15}/></button>
        </div>
        {algorithm==='knapsack'&&<p className="dsa-hint">Sample items: weights [2, 3, 4], values [4, 5, 6].</p>}
        {['bfs','dfs','dijkstra'].includes(algorithm)&&<p className="dsa-hint">Fixed six-node sample graph; traversal starts at node A.</p>}
        {['inorder','preorder','postorder'].includes(algorithm)&&<p className="dsa-hint">Sample balanced binary search tree with values 1 through 7.</p>}
        <div className="dsa-meta"><p>{dsaWalkthrough?.summary || selectedAlgorithm.summary}</p>{dsaWalkthrough?<><p>{dsaWalkthrough.approach}</p><div className="dsa-complexities"><span>Time <b>{dsaWalkthrough.time_complexity}</b></span><span>Space <b>{dsaWalkthrough.space_complexity}</b></span></div>{dsaWalkthrough.data_structures?.length>0&&<p>Structures: {dsaWalkthrough.data_structures.join(', ')}</p>}</>:<div className="dsa-complexities"><span>Time <b>{selectedAlgorithm.time}</b></span><span>Space <b>{selectedAlgorithm.space}</b></span><span>Uses <b>{selectedAlgorithm.structure}</b></span></div>}</div>
        {dsaError&&<div className="dsa-error" role="alert">{dsaError}</div>}
        {activeDsaStep&&<div className="dsa-trace">
          <div className="dsa-frame-wrap"><DsaFrame step={activeDsaStep}/></div>
          <div className="dsa-step-detail">
            <div className="dsa-step-heading"><span>STEP {dsaStep+1} OF {dsaSteps.length}</span><span className="dsa-progress-track"><i style={{width:`${((dsaStep+1)/dsaSteps.length)*100}%`}}/></span></div>
            <h3>{activeDsaStep.title}</h3><p>{activeDsaStep.description}</p>
            {activeDsaStep.state&&<div className="state-card"><span>Current state</span><code>{activeDsaStep.state}</code></div>}
            <div className="step-controls">
              <button onClick={()=>{setDsaPlaying(false);setDsaStep(index=>Math.max(0,index-1))}} disabled={dsaStep===0}><ChevronLeft size={16}/> Previous</button>
              <button onClick={()=>{setDsaPlaying(false);setDsaStep(index=>Math.min(dsaSteps.length-1,index+1))}} disabled={dsaStep===dsaSteps.length-1}>Next <ChevronRight size={16}/></button>
            </div>
          </div>
        </div>}
        <form className="dsa-question-form" onSubmit={askDsaTutor}>
          <div><b>Have a different DSA problem?</b><span>Ask the local AI tutor for a custom step-by-step explanation.</span></div>
          <textarea aria-label="DSA question" rows="2" maxLength="4000" value={dsaQuestion} onChange={e=>setDsaQuestion(e.target.value)} placeholder="e.g. Explain how to find the shortest path with negative edges..." />
          <textarea aria-label="Example input and constraints" rows="2" maxLength="4000" value={dsaInput} onChange={e=>setDsaInput(e.target.value)} placeholder="Optional: example input, constraints, or code" />
          <button className="run-algorithm" type="submit" disabled={dsaLoading}>{dsaLoading?<span className="spinner"/>:<Sparkles size={14}/>} {dsaLoading?'Generating walkthrough...':'Generate AI walkthrough'}</button>
        </form>
      </section>

      {historyOpen && <section className="panel history-panel">
        <div className="panel-head"><div className="panel-title"><span className="panel-icon purple"><History size={16}/></span><b>Learning history</b></div><button className="subtle-button" onClick={()=>setHistoryOpen(false)}>Close</button></div>
        {historyItems.length===0?<div className="empty-history">Your analyzed code, chat questions, and visualizations will appear here.</div>:<div className="history-list">{historyItems.map(item=><button className="history-item" key={item.id} onClick={()=>{if(item.code&&item.kind!=='chat'){setCode(item.code);setLanguage(item.language==='Text'?'Python':item.language)}setHistoryOpen(false);window.scrollTo({top:0,behavior:'smooth'})}}><span className={`history-kind ${item.kind}`}>{item.kind}</span><div><b>{item.title}</b><small>{item.language} · {new Date(item.created_at).toLocaleString()}</small></div></button>)}</div>}
      </section>}

      {(answer || error || loading) && <section className="panel result-panel"><div className="panel-head"><div className="panel-title"><span className="panel-icon green"><Activity size={16}/></span><b>Learning insights</b></div><span className="muted-tag">AI RESPONSE</span></div>{error&&<div className="error-box">{error}<small>Check that the backend and Ollama are running. See README for setup.</small></div>}{loading&&<div className="loading-state"><span className="spinner"/> LogicForge is reviewing your code and retrieving relevant learning notes...</div>}{answer&&<><div className="answer-content">{answer}</div>{sources.length>0&&<div className="sources"><b>Retrieved knowledge:</b> {sources.join(', ')}</div>}</>}</section>}

      <section className="panel tutor-panel"><div className="panel-head"><div className="panel-title"><span className="panel-icon purple"><MessageCircle size={16}/></span><b>Ask your AI tutor</b></div><span className="muted-tag">FOLLOW-UP</span></div><div className="tutor-answer">{chatAnswer}</div><form className="chat-form" onSubmit={askTutor}><input value={chatQuestion} onChange={e=>setChatQuestion(e.target.value)} placeholder="Ask why, how, or what-if..." /><button type="submit" aria-label="Send message" disabled={loading||!chatQuestion.trim()}><Send size={16}/></button></form></section>

      <footer><span>LogicForge AI · Learn by understanding</span><button onClick={rebuild} disabled={rebuilding}><RefreshCw size={13}/> {rebuilding?'Indexing...':'Rebuild knowledge base'}</button></footer>
    </main>
    {authOpen && <div className="auth-overlay" role="dialog" aria-modal="true">
      <form className="auth-modal" onSubmit={submitAuth}>
        <button type="button" className="auth-close" aria-label="Close sign-in dialog" onClick={()=>setAuthOpen(false)}>×</button>
        <div className="brand-mark auth-mark"><Code2 size={22}/></div>
        <span className="auth-kicker">LOGICFORGE ACCOUNT</span>
        <h2>{authMode==='login'?'Welcome back':'Create your account'}</h2>
        <p>{authMode==='login'?'Sign in to save and revisit your learning history.':'Start a personal learning history with LogicForge.'}</p>
        {authMode==='register'&&<label>Name<input value={authName} onChange={e=>setAuthName(e.target.value)} required /></label>}
        <label>Email<input type="email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} required /></label>
        <label>Password<input type="password" value={authPassword} onChange={e=>setAuthPassword(e.target.value)} required minLength={6} /></label>
        <button className="auth-submit" type="submit">{authMode==='login'?'Sign in':'Create account'}</button>
        <button type="button" className="auth-switch" onClick={()=>setAuthMode(authMode==='login'?'register':'login')}>{authMode==='login'?"New here? Create an account":"Already have an account? Sign in"}</button>
      </form>
    </div>}
  </div>
}
