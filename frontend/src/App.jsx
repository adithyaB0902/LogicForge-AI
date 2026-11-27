import { useEffect, useRef, useState } from 'react'
import Editor from '@monaco-editor/react'
import { Activity, BookOpen, Bug, ChevronLeft, ChevronRight, Code2, Gauge, History, Lightbulb, LogIn, MessageCircle, Play, RefreshCw, Send, Sparkles, Terminal, WandSparkles } from 'lucide-react'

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
  const [arrayValues, setArrayValues] = useState([32, 11, 48, 24, 39, 17])
  const [activeIndexes, setActiveIndexes] = useState([])
  const [algorithmRunning, setAlgorithmRunning] = useState(false)
  const [searchTarget, setSearchTarget] = useState(24)
  const [algorithmMessage, setAlgorithmMessage] = useState('')
  const [detectionLocked, setDetectionLocked] = useState(false)
  const [detectedLanguage, setDetectedLanguage] = useState('')
  const editorRef = useRef(null)
  const monacoRef = useRef(null)
  const decorationIdsRef = useRef([])
  const activeVisualStep = visualSteps[visualStep]
  const activeLine = activeVisualStep?.line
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
    setArrayValues(values => {
      const shuffled = [...values]
      for (let index = shuffled.length - 1; index > 0; index--) {
        const other = Math.floor(Math.random() * (index + 1))
        ;[shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]]
      }
      return shuffled
    })
    setActiveIndexes([])
    setAlgorithmMessage('')
  }

  async function runAlgorithm() {
    setAlgorithmRunning(true)
    setActiveIndexes([])
    setAlgorithmMessage('')
    try {
      if (algorithm === 'bubble') {
        const values = [...arrayValues]
        for (let i = 0; i < values.length; i++) {
          for (let j = 0; j < values.length - i - 1; j++) {
            setActiveIndexes([j, j + 1])
            await new Promise(resolve => setTimeout(resolve, 350))
            if (values[j] > values[j + 1]) {
              ;[values[j], values[j + 1]] = [values[j + 1], values[j]]
              setArrayValues([...values])
            }
          }
        }
        setActiveIndexes([])
        setAlgorithmMessage('Sorted. Each green pair shows a comparison.')
      } else {
        const values = [...arrayValues].sort((a, b) => a - b)
        setArrayValues(values)
        let low = 0
        let high = values.length - 1
        let found = false
        while (low <= high) {
          const mid = Math.floor((low + high) / 2)
          setActiveIndexes([low, mid, high])
          setAlgorithmMessage(`Checking ${values[mid]} against target ${searchTarget}.`)
          await new Promise(resolve => setTimeout(resolve, 650))
          if (values[mid] === searchTarget) {
            setActiveIndexes([mid])
            found = true
            break
          }
          if (values[mid] < searchTarget) low = mid + 1
          else high = mid - 1
        }
        if (found) setAlgorithmMessage(`Found ${searchTarget} at index ${values.indexOf(searchTarget)}.`)
        else {
          setActiveIndexes([])
          setAlgorithmMessage(`${searchTarget} is not in this array.`)
        }
      }
    } finally {
      setAlgorithmRunning(false)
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
        <div className="panel-head"><div className="panel-title"><span className="panel-icon green"><Activity size={16}/></span><b>Algorithm visualization</b></div><span className="muted-tag">ANIMATED PLAYGROUND</span></div>
        <div className="algorithm-toolbar">
          <select value={algorithm} onChange={e=>{setAlgorithm(e.target.value);setActiveIndexes([])}}><option value="bubble">Bubble sort</option><option value="binary">Binary search</option></select>
          {algorithm==='binary'&&<label className="target-control">Target <input type="number" value={searchTarget} onChange={e=>setSearchTarget(Number(e.target.value))} disabled={algorithmRunning}/></label>}
          <button onClick={shuffleArray} disabled={algorithmRunning}>Shuffle</button>
          <button className="run-algorithm" onClick={runAlgorithm} disabled={algorithmRunning}>{algorithmRunning?<span className="spinner"/>:<Play size={14}/>} {algorithmRunning?'Running...':'Run algorithm'}</button>
        </div>
        <div className="bar-stage" aria-label="Algorithm array visualization">
          {arrayValues.map((value,index)=><div className="array-column" key={`${index}-${value}`}><span>{value}</span><div className={activeIndexes.includes(index)?'array-bar active':'array-bar'} style={{height:`${value*2}px`}}/></div>)}
        </div>
        <p className="algorithm-note">{algorithmMessage || (algorithm==='bubble'?'Bubble sort compares adjacent values and moves larger values toward the end.':'Binary search sorts the array, then narrows the search range for your target.')}</p>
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
