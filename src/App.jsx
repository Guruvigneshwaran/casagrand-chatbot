import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import demoData from './data/demo-data.json';

const STORAGE_KEY = 'casagrand-casa-chat-v2';
const LEGACY_KEY = 'casagrand-casa-chat-v1';
const SUGGESTIONS = [
  ['Find a home', 'Find homes in Chennai'],
  ['Compare prices', 'Compare project prices'],
  ['View availability', 'Show unit availability'],
  ['Market trends', 'Show market trends']
];

const { priceComparison, availability, priceTrend, projects } = demoData;

const icons = {
  history: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  trash: <path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/>,
  expand: <path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>,
  restore: <path d="M9 4H4v5M15 20h5v-5M4 15v5h5M20 9V4h-5"/>,
  minus: <path d="M5 12h14"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  send: <><path d="m4 12 16-8-5 16-3-6-8-2Z"/><path d="m12 14 8-10"/></>,
  chat: <><path d="M5 5.7h14v9.7H9.1L5 19V5.7Z"/><path d="M8.2 9.2h7.6M8.2 12h5.3"/></>,
  lock: <><path d="M7 10V8a5 5 0 0 1 10 0v2"/><path d="M6 10h12v10H6z"/></>
};

function Icon({ name, className = '' }) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true">{icons[name]}</svg>;
}

function now() {
  return new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' }).format(new Date());
}

function welcome() {
  return { role: 'bot', kind: 'welcome', time: now() };
}

function newSession() {
  const created = Date.now();
  return { id: `CG-${Math.floor(1000 + Math.random() * 9000)}`, startedAt: created, updatedAt: created, messages: [welcome()] };
}

function loadStore() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.sessions?.length) return saved;
    const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY));
    if (legacy?.messages) return { activeId: legacy.id, sessions: [{ ...legacy, updatedAt: Date.now() }] };
  } catch { /* Start fresh if browser storage is unavailable or invalid. */ }
  const session = newSession();
  return { activeId: session.id, sessions: [session] };
}

function responseKind(text) {
  const query = text.toLowerCase();
  if (/trend|line|growth|month/.test(query)) return 'trends';
  if (/compare|price|bar/.test(query)) return 'prices';
  if (/availability|available|unit/.test(query)) return 'availability';
  if (/chennai|find|home|project/.test(query)) return 'projects';
  if (/visit|book/.test(query)) return 'visit';
  if (/hello|hi/.test(query)) return 'hello';
  return 'fallback';
}

function customerFacingText(text = '') {
  if (text.toLowerCase() === 'show the project price trend line chart') return 'Show market trends';
  return text;
}

function PriceComparison() {
  return (
    <div className="chart-card">
      <div className="chart-heading"><b>Starting prices by project</b><small>₹ lakh · indicative</small></div>
      <ResponsiveContainer width="100%" height={190}>
        <BarChart data={priceComparison} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}>
          <CartesianGrid stroke="#f0e9ea" vertical={false} />
          <XAxis dataKey="project" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
          <Tooltip formatter={value => [`₹${value} L`, '']} cursor={{ fill: '#f8f3f4' }} />
          <Legend wrapperStyle={{ fontSize: 9 }} />
          <Bar dataKey="starting" name="Starting price" fill="#651423" radius={[4, 4, 0, 0]} />
          <Bar dataKey="typical" name="Typical 3 BHK" fill="#d6a24a" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function AvailabilityChart() {
  return (
    <div className="chart-card availability-chart">
      <div className="donut-wrap">
        <ResponsiveContainer width="100%" height={130}>
          <PieChart>
            <Pie data={availability} dataKey="value" nameKey="name" innerRadius={38} outerRadius={57} paddingAngle={2}>
              {availability.map(item => <Cell key={item.name} fill={item.color} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
        <span><b>47</b>homes</span>
      </div>
      <div className="availability-list">
        {availability.map(item => <div key={item.name}><span><i style={{ background: item.color }} />{item.name}</span><b>{item.value}</b></div>)}
      </div>
    </div>
  );
}

function PriceTrendChart() {
  return (
    <div className="chart-card trend-chart">
      <div className="chart-heading"><b>Six-month price movement</b><small>₹ lakh · demo data</small></div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={priceTrend} margin={{ top: 12, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid stroke="#f0e9ea" strokeDasharray="4 4" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
          <YAxis domain={['dataMin - 5', 'dataMax + 5']} tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
          <Tooltip
            formatter={(value, name) => [`₹${value} L`, name]}
            labelFormatter={label => `${label} 2026`}
            cursor={{ stroke: '#b8aaad', strokeDasharray: '4 4' }}
          />
          <Legend wrapperStyle={{ fontSize: 9 }} />
          <Line type="monotone" dataKey="Flagship" stroke="#651423" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 6 }} />
          <Line type="monotone" dataKey="Suncity" stroke="#d6a24a" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 6 }} />
          <Line type="monotone" dataKey="Elysium" stroke="#8d6570" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 6 }} />
        </LineChart>
      </ResponsiveContainer>
      <p className="chart-help">Move your cursor over a month to see exact prices.</p>
    </div>
  );
}

function BotContent({ message }) {
  if (message.html) return <div dangerouslySetInnerHTML={{ __html: message.html }} />;
  if (message.kind === 'welcome') return <><p>Hi! I’m <strong>Casa</strong>, your home-finding assistant.</p><p>I can help you explore projects, compare prices and preview availability. What kind of home are you looking for?</p></>;
  if (message.kind === 'prices') return <><p>Here’s an indicative price comparison for popular Chennai options:</p><PriceComparison /><p>These are demo values. Live inventory may vary.</p></>;
  if (message.kind === 'availability') return <><p>Here’s a quick availability snapshot:</p><AvailabilityChart /><p>Would you like to see ready-to-occupy homes?</p></>;
  if (message.kind === 'trends') return <><p>Here’s how starting prices changed over the last six months:</p><PriceTrendChart /><p>Move your cursor over any month to explore the prices.</p></>;
  if (message.kind === 'projects') return <><p>Here are a few homes matching your Chennai search:</p><div className="project-grid">{projects.map(project => <div className="project-card" key={project.name}><div><b>{project.name}</b><small>{project.location}</small></div><span>{project.type}</span><em>{project.price}</em></div>)}</div><p>Want me to narrow these by budget or configuration?</p></>;
  if (message.kind === 'visit') return <><p>I can help prepare a site-visit request.</p><p>Which project and day work best for you?</p></>;
  if (message.kind === 'hello') return <p>Hello! Are you exploring Chennai, Bengaluru, Coimbatore or another city?</p>;
  return <><p>Tell me your preferred <strong>city</strong>, <strong>budget</strong> and <strong>home type</strong>.</p><p>You can also ask me to “compare project prices”.</p></>;
}

function Message({ message }) {
  return (
    <div className={`message-row ${message.role}`}>
      {message.role === 'bot' && <div className="message-avatar">C</div>}
      <div className="message-bubble">
        {message.role === 'user' ? <p>{customerFacingText(message.text)}</p> : <BotContent message={message} />}
        <time>{message.time}</time>
      </div>
    </div>
  );
}

function sessionTitle(session) {
  const message = session.messages.find(item => item.role === 'user');
  return customerFacingText(message?.text).slice(0, 38) || 'New conversation';
}

function sessionDate(session) {
  const date = new Date(session.updatedAt || session.startedAt);
  return date.toDateString() === new Date().toDateString()
    ? new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' }).format(date)
    : new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(date);
}

export default function App() {
  const [store, setStore] = useState(loadStore);
  const [input, setInput] = useState('');
  const [open, setOpen] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [toast, setToast] = useState('');
  const messagesEnd = useRef(null);
  const timer = useRef(null);
  const active = useMemo(() => store.sessions.find(item => item.id === store.activeId) || store.sessions[0], [store]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }, [store]);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, [active.messages, typing]);

  useEffect(() => {
    return () => {
      clearTimeout(timer.current);
    };
  }, []);

  const notify = text => {
    setToast(text);
    window.setTimeout(() => setToast(''), 1800);
  };

  const updateActive = updater => setStore(current => ({
    ...current,
    sessions: current.sessions.map(session => session.id === current.activeId
      ? { ...updater(session), updatedAt: Date.now() }
      : session)
  }));

  const send = text => {
    const value = text.trim();
    if (!value) return;
    updateActive(session => ({ ...session, messages: [...session.messages, { role: 'user', text: value, time: now() }] }));
    setInput('');
    setTyping(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      updateActive(session => ({ ...session, messages: [...session.messages, { role: 'bot', kind: responseKind(value), time: now() }] }));
      setTyping(false);
    }, 650 + Math.min(value.length * 10, 650));
  };

  const startNew = () => {
    const session = newSession();
    setStore(current => ({ activeId: session.id, sessions: [session, ...current.sessions] }));
    setHistoryOpen(false);
    notify('New chat started');
  };

  const clearChat = () => {
    updateActive(session => ({ ...session, messages: [welcome()] }));
    setConfirming(false);
    notify('Conversation cleared');
  };

  const deleteSession = id => {
    setStore(current => {
      let sessions = current.sessions.filter(session => session.id !== id);
      if (!sessions.length) sessions = [newSession()];
      return { activeId: current.activeId === id ? sessions[0].id : current.activeId, sessions };
    });
    notify('Chat deleted');
  };

  return (
    <>
      {!open && <button className="chat-launcher" onClick={() => setOpen(true)}><span className="launcher-icon"><Icon name="chat" /></span><span className="launcher-copy"><b>Need help finding a home?</b><small>Chat with Casa</small></span><span className="online-dot" /></button>}

      {open && <section className={`chat-widget ${expanded ? 'maximized' : ''}`}>
        <header className="chat-header">
          <div className="agent-mark">C<span>✦</span></div>
          <div className="agent-title"><h2>Casa</h2><p><span />Your home assistant</p></div>
          <div className="header-actions">
            <button className="icon-button" onClick={() => setHistoryOpen(true)} aria-label="Open chat history"><Icon name="history" /></button>
            <button className="icon-button" onClick={startNew} aria-label="Start a new chat"><Icon name="plus" /></button>
            <button className="icon-button" onClick={() => setConfirming(true)} aria-label="Clear this chat"><Icon name="trash" /></button>
            <button className="icon-button" onClick={() => setExpanded(value => !value)} aria-label="Toggle chat size"><Icon name={expanded ? 'restore' : 'expand'} /></button>
            <button className="icon-button" onClick={() => { setHistoryOpen(false); setOpen(false); }} aria-label="Minimize chat"><Icon name="minus" /></button>
          </div>
        </header>

        <div className="session-strip"><span>Session {active.id}</span><span className="privacy-label"><Icon name="lock" />Private</span></div>

        <div className="chat-messages" role="log">
          {active.messages.map((message, index) => <Message key={`${message.time}-${index}`} message={message} />)}
          {typing && <div className="message-row bot"><div className="message-avatar">C</div><div className="message-bubble"><div className="typing"><i /><i /><i /></div></div></div>}
          <div ref={messagesEnd} />
        </div>

        <div className="quick-actions">{SUGGESTIONS.map(([label, prompt]) => <button key={label} onClick={() => send(prompt)}>{label}</button>)}</div>

        <form className="composer" onSubmit={event => { event.preventDefault(); send(input); }}>
          <textarea rows="1" maxLength="500" value={input} onChange={event => setInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); send(input); } }} placeholder="Ask about homes, prices or locations…" />
          <button className="send-button" type="submit" disabled={!input.trim()} aria-label="Send message"><Icon name="send" /></button>
          <p>Casa may make mistakes. Please verify project details.</p>
        </form>

        <aside className={`history-panel ${historyOpen ? 'visible' : ''}`} aria-hidden={!historyOpen}>
          <div className="history-head"><div><span>YOUR CHATS</span><h3>Conversation history</h3></div><button onClick={() => setHistoryOpen(false)} aria-label="Close history"><Icon name="close" /></button></div>
          <button className="history-new" onClick={startNew}><Icon name="plus" />Start a new conversation</button>
          <div className="history-list">{[...store.sessions].sort((a, b) => b.updatedAt - a.updatedAt).map(session => <div className={`history-item ${session.id === active.id ? 'active' : ''}`} key={session.id}><button className="history-open" onClick={() => { setStore(current => ({ ...current, activeId: session.id })); setHistoryOpen(false); }}><span className="history-icon"><Icon name="chat" /></span><span><b>{sessionTitle(session)}</b><small>{sessionDate(session)} · {Math.max(0, session.messages.length - 1)} messages</small></span></button><button className="history-delete" onClick={() => deleteSession(session.id)} aria-label={`Delete ${sessionTitle(session)}`}><Icon name="trash" /></button></div>)}</div>
          <p className="history-note">Chats are saved on this device.</p>
        </aside>
        {historyOpen && <button className="history-backdrop" onClick={() => setHistoryOpen(false)} aria-label="Close history" />}
        {toast && <div className="toast">{toast}</div>}
      </section>}

      {confirming && <div className="modal-backdrop" onMouseDown={() => setConfirming(false)}><div className="confirm-dialog" onMouseDown={event => event.stopPropagation()}><div className="dialog-icon"><Icon name="trash" /></div><h3>Clear this conversation?</h3><p>This removes all messages in your current chat.</p><div><button onClick={() => setConfirming(false)}>Keep chat</button><button className="danger-button" onClick={clearChat}>Clear chat</button></div></div></div>}
    </>
  );
}
