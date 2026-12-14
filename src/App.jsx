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
const QUICK_ACTIONS = [
  { id: 'find', label: 'Find homes' },
  { id: 'compare', label: 'Compare prices' },
  { id: 'availability', label: 'View availability' },
  { id: 'trends', label: 'Market trends' }
];

const CITY_OPTIONS = ['Chennai', 'Bengaluru', 'Coimbatore', 'Hyderabad'];
const HOME_OPTIONS = ['2 BHK', '3 BHK', '4 BHK', 'Villa'];
const PROPERTY_OPTIONS = ['Apartments', 'Flats', 'Villas'];

const PROJECTS_BY_CITY = {
  Chennai: [
    { name: 'Casagrand Flagship', location: 'Pallikaranai', types: ['2 BHK', '3 BHK'], price: 68 },
    { name: 'Casagrand Suncity', location: 'Kelambakkam', types: ['2 BHK', '3 BHK', '4 BHK', 'Villa'], price: 74 },
    { name: 'Casagrand Elysium', location: 'Manapakkam', types: ['3 BHK'], price: 112 }
  ],
  Bengaluru: [
    { name: 'Casagrand Hazen', location: 'Bannerghatta Road', types: ['2 BHK', '3 BHK'], price: 82 },
    { name: 'Casagrand Zaiden', location: 'Talaghattapura', types: ['2 BHK', '3 BHK'], price: 76 },
    { name: 'Casagrand Aquene', location: 'Kengeri', types: ['3 BHK', '4 BHK', 'Villa'], price: 104 }
  ],
  Coimbatore: [
    { name: 'Casagrand Alpine', location: 'Saravanampatti', types: ['2 BHK', '3 BHK'], price: 52 },
    { name: 'Casagrand Cosmos', location: 'Vadavalli', types: ['3 BHK', 'Villa'], price: 71 },
    { name: 'Casagrand Jubilant', location: 'Kalapatti', types: ['2 BHK', 'Villa'], price: 64 }
  ],
  Hyderabad: [
    { name: 'Casagrand Evon', location: 'Kompally', types: ['2 BHK', '3 BHK'], price: 72 },
    { name: 'Casagrand Olympus', location: 'Miyapur', types: ['3 BHK', '4 BHK'], price: 91 },
    { name: 'Casagrand Aria', location: 'Tellapur', types: ['3 BHK', 'Villa'], price: 118 }
  ]
};

const { priceTrend } = demoData;

function messageId() {
  return `message-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatPrice(value) {
  return value >= 100 ? `₹${(value / 100).toFixed(2).replace(/\.00$/, '')} Cr*` : `₹${value} L*`;
}

function projectsFor(city) {
  return PROJECTS_BY_CITY[city] || [];
}

function matchesSpecification(project, specification) {
  if (specification === 'Villas') return project.types.includes('Villa');
  if (specification === 'Apartments' || specification === 'Flats') return project.types.some(type => type.endsWith('BHK'));
  return project.types.includes(specification);
}

function sanitizeInput(value) {
  return value.replace(/[^\p{L}\p{N}\s.,?'&₹/()\-]/gu, '').replace(/[ \t]{2,}/g, ' ');
}

function inputProblem(value) {
  const text = value.trim();
  if (!text) return 'Please enter a message.';
  if (!/\p{L}/u.test(text)) return 'Please include a word so I can understand your request.';
  if (/(.)\1{4,}/i.test(text) || /^(.{1,3})\1{2,}$/i.test(text.replace(/\s/g, '')) || /(asdf|qwer|zxcv|hjkl|dfgh|sdfg)/i.test(text)) return 'That message looks unclear. Please enter a city, home type, price, availability or market-trend question.';
  const words = text.match(/\p{L}+/gu) || [];
  if (words.some(word => /^[a-z]+$/i.test(word) && word.length >= 7 && !/[aeiouy]/i.test(word))) return 'That message looks unclear. Please check the spelling and try again.';
  return '';
}

const icons = {
  history: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  trash: <path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/>,
  expand: <path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>,
  restore: <path d="M9 4H4v5M15 20h5v-5M4 15v5h5M20 9V4h-5"/>,
  more: <><circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/></>,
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
  return { id: messageId(), role: 'bot', kind: 'welcome', time: now() };
}

function newSession() {
  const created = Date.now();
  return { id: `CG-${Math.floor(1000 + Math.random() * 9000)}`, startedAt: created, updatedAt: created, messages: [welcome()] };
}

function normalizeStore(data) {
  return {
    ...data,
    sessions: data.sessions.map(session => ({
      ...session,
      messages: session.messages.map(message => ({
        ...message,
        id: message.id || messageId(),
        ...(message.options ? { options: message.options.filter(option => option !== 'Other city') } : {})
      }))
    }))
  };
}

function loadStore() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.sessions?.length) return normalizeStore(saved);
    const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY));
    if (legacy?.messages) return normalizeStore({ activeId: legacy.id, sessions: [{ ...legacy, updatedAt: Date.now() }] });
  } catch { /* Start fresh if browser storage is unavailable or invalid. */ }
  const session = newSession();
  return { activeId: session.id, sessions: [session] };
}

function responseKind(text) {
  const query = text.toLowerCase();
  if (/trend|line|growth|month/.test(query)) return 'trends';
  if (/compare|price|bar/.test(query)) return 'prices';
  if (/availability|available|unit/.test(query)) return 'availability';
  if (/chennai|bengaluru|bangalore|coimbatore|hyderabad|find|home|project|\bbhk\b|villa|apartment|flat|\b(?:bal|blr|hyd|com|cbe)\b/.test(query)) return 'projects';
  if (/visit|book/.test(query)) return 'visit';
  if (/\b(?:hello|hi|hey)\b/.test(query)) return 'hello';
  return 'fallback';
}

function selectionsFromText(text) {
  const query = text.toLocaleLowerCase('en-IN');
  const cityAliases = {
    chennai: 'Chennai',
    bengaluru: 'Bengaluru',
    bangalore: 'Bengaluru',
    bal: 'Bengaluru',
    blr: 'Bengaluru',
    coimbatore: 'Coimbatore',
    com: 'Coimbatore',
    cbe: 'Coimbatore',
    hyderabad: 'Hyderabad',
    hyd: 'Hyderabad'
  };
  const cityKey = Object.keys(cityAliases).find(city => new RegExp(`\\b${city}\\b`).test(query));
  const homeType = HOME_OPTIONS.find(type => query.includes(type.toLowerCase()));
  const propertyType = PROPERTY_OPTIONS.find(type => query.includes(type.toLowerCase()) || query.includes(type.toLowerCase().replace(/s$/, '')));

  return {
    ...(cityKey ? { city: cityAliases[cityKey] } : {}),
    ...(homeType || propertyType ? { specification: homeType || propertyType } : {})
  };
}

function customerFacingText(text = '') {
  if (text.toLowerCase() === 'show the project price trend line chart') return 'Show market trends';
  return text;
}

function PriceComparison({ city = 'Chennai', homeType = '3 BHK' }) {
  const matchingProjects = projectsFor(city).filter(project => matchesSpecification(project, homeType));
  const chartData = matchingProjects.map(project => ({
    project: project.name.replace('Casagrand ', ''),
    starting: project.price,
    selected: project.price + (homeType === 'Villas' || homeType === 'Villa' ? 28 : homeType === '3 BHK' ? 16 : 7)
  }));
  return (
    <div className="chart-card">
      <div className="chart-heading"><b>{homeType} prices in {city}</b><small>₹ lakh · indicative</small></div>
      <ResponsiveContainer width="100%" height={190}>
        <BarChart data={chartData} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}>
          <CartesianGrid stroke="#f0e9ea" vertical={false} />
          <XAxis dataKey="project" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
          <Tooltip formatter={value => [`₹${value} L`, '']} cursor={{ fill: '#f8f3f4' }} />
          <Legend wrapperStyle={{ fontSize: 9 }} />
          <Bar dataKey="starting" name="Starting price" fill="#651423" radius={[4, 4, 0, 0]} />
          <Bar dataKey="selected" name={`Typical ${homeType}`} fill="#d6a24a" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function AvailabilityChart({ city = 'Chennai', homeType = '3 BHK' }) {
  const cityOffset = Math.max(0, Object.keys(PROJECTS_BY_CITY).indexOf(city));
  const typeOffset = Math.max(0, [...HOME_OPTIONS, ...PROPERTY_OPTIONS].indexOf(homeType));
  const availabilityData = [
    { name: 'Available', value: 18 + cityOffset * 3 + typeOffset, color: '#651423' },
    { name: 'Reserved', value: 6 + typeOffset * 2, color: '#d6a24a' },
    { name: 'Sold', value: 9 + cityOffset * 2, color: '#ddd3d5' }
  ];
  const totalHomes = availabilityData.reduce((total, item) => total + item.value, 0);
  return (
    <div className="chart-card availability-chart">
      <div className="donut-wrap">
        <ResponsiveContainer width="100%" height={130}>
          <PieChart>
            <Pie data={availabilityData} dataKey="value" nameKey="name" innerRadius={38} outerRadius={57} paddingAngle={2}>
              {availabilityData.map(item => <Cell key={item.name} fill={item.color} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
        <span><b>{totalHomes}</b>homes</span>
      </div>
      <div className="availability-list">
        {availabilityData.map(item => <div key={item.name}><span><i style={{ background: item.color }} />{item.name}</span><b>{item.value}</b></div>)}
      </div>
      <p className="chart-help">{homeType} inventory in {city}</p>
    </div>
  );
}

function PriceTrendChart({ city = 'Chennai', propertyType = 'Apartments' }) {
  const cityProjects = projectsFor(city);
  const series = cityProjects.map(project => project.name.replace('Casagrand ', ''));
  const typeAdjustment = propertyType === 'Villas' ? 22 : propertyType === 'Plots' ? -12 : 0;
  const chartData = priceTrend.map((month, monthIndex) => {
    const point = { month: month.month };
    cityProjects.forEach((project, projectIndex) => {
      point[series[projectIndex]] = project.price + typeAdjustment + monthIndex * (projectIndex + 1);
    });
    return point;
  });
  const colors = ['#651423', '#d6a24a', '#8d6570'];
  return (
    <div className="chart-card trend-chart">
      <div className="chart-heading"><b>{propertyType} in {city}</b><small>₹ lakh · demo data</small></div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={chartData} margin={{ top: 12, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid stroke="#f0e9ea" strokeDasharray="4 4" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
          <YAxis domain={['dataMin - 5', 'dataMax + 5']} tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
          <Tooltip
            formatter={(value, name) => [`₹${value} L`, name]}
            labelFormatter={label => `${label} 2026`}
            cursor={{ stroke: '#b8aaad', strokeDasharray: '4 4' }}
          />
          <Legend wrapperStyle={{ fontSize: 9 }} />
          {series.map((name, index) => <Line key={name} type="monotone" dataKey={name} stroke={colors[index]} strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 6 }} />)}
        </LineChart>
      </ResponsiveContainer>
      <p className="chart-help">Move your cursor over a month to see exact prices.</p>
    </div>
  );
}

function BotContent({ message, onChoice }) {
  const city = message.selections?.city || 'Chennai';
  const specification = message.selections?.specification || '3 BHK';
  if (message.html) return <div dangerouslySetInnerHTML={{ __html: message.html }} />;
  if (message.kind === 'choice') return <><p>{message.question}</p><div className="message-choices">{message.options.map(option => <button key={option} disabled={Boolean(message.selected)} className={message.selected === option ? 'selected' : ''} onClick={() => onChoice(message, option)}>{option}</button>)}</div></>;
  if (message.kind === 'welcome') return <><p>Hi! I’m <strong>Casa</strong>, your home-finding assistant.</p><p>I can help you explore projects, compare prices and preview availability. What kind of home are you looking for?</p></>;
  if (message.kind === 'prices') return <><p>Here is the comparison you requested for <strong>{specification} homes in {city}</strong>:</p><PriceComparison city={city} homeType={specification} /><p>These are demo values. Live prices may vary.</p></>;
  if (message.kind === 'availability') return <><p>Here is the availability for <strong>{specification} homes in {city}</strong>:</p><AvailabilityChart city={city} homeType={specification} /><p>Inventory is indicative and may change.</p></>;
  if (message.kind === 'trends') return <><p>Here are the market trends for <strong>{specification.toLowerCase()} in {city}</strong>:</p><PriceTrendChart city={city} propertyType={specification} /><p>Move your cursor over any month to explore the prices.</p></>;
  if (message.kind === 'projects') {
    const matchingProjects = projectsFor(city).filter(project => matchesSpecification(project, specification));
    return <><p>Here are homes matching your <strong>{specification} search in {city}</strong>:</p>{matchingProjects.length ? <div className="project-grid">{matchingProjects.map(project => <div className="project-card" key={project.name}><div><b>{project.name}</b><small>{project.location}</small></div><span>{project.types.join(' & ')}</span><em>From {formatPrice(project.price)}</em></div>)}</div> : <p>No demo projects match that selection yet. Try another home type.</p>}</>;
  }
  if (message.kind === 'input-error') return <><p><strong>I couldn’t understand that message.</strong></p><p>{message.error}</p><p>You can also use one of the options below.</p></>;
  if (message.kind === 'visit') return <><p>I can help prepare a site-visit request.</p><p>Which project and day work best for you?</p></>;
  if (message.kind === 'hello') return <p>Hello! Are you exploring Chennai, Bengaluru, Coimbatore or Hyderabad?</p>;
  return <><p><strong>I couldn’t match that request.</strong></p><p>Please check the spelling, or tell me your preferred <strong>city</strong>, <strong>budget</strong> and <strong>home type</strong>.</p><p>You can also use one of the options below.</p></>;
}

function Message({ message, onChoice }) {
  return (
    <div className={`message-row ${message.role}`}>
      {message.role === 'bot' && <div className="message-avatar">C</div>}
      <div className="message-bubble">
        {message.role === 'user' ? <p>{customerFacingText(message.text)}</p> : <BotContent message={message} onChoice={onChoice} />}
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [toast, setToast] = useState('');
  const [inputError, setInputError] = useState('');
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
    const value = sanitizeInput(text).trim();
    const error = inputProblem(value);
    if (!value) {
      setInputError(error);
      return;
    }
    const userMessage = { id: messageId(), role: 'user', text: value, time: now() };
    if (error) {
      updateActive(session => ({ ...session, messages: [...session.messages, userMessage, { id: messageId(), role: 'bot', kind: 'input-error', error, time: now() }] }));
      setInput('');
      setInputError('');
      return;
    }
    updateActive(session => ({ ...session, messages: [...session.messages, userMessage] }));
    setInput('');
    setInputError('');
    setTyping(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      updateActive(session => ({ ...session, messages: [...session.messages, { id: messageId(), role: 'bot', kind: responseKind(value), selections: selectionsFromText(value), time: now() }] }));
      setTyping(false);
    }, 650 + Math.min(value.length * 10, 650));
  };

  const startGuidedFlow = flow => {
    const action = QUICK_ACTIONS.find(item => item.id === flow);
    if (!action) return;
    clearTimeout(timer.current);
    setTyping(false);
    updateActive(session => ({
      ...session,
      messages: [
        ...session.messages,
        { id: messageId(), role: 'user', text: action.label, time: now() },
        {
          id: messageId(),
          role: 'bot',
          kind: 'choice',
          flow,
          step: 'city',
          question: `Which city would you like to ${flow === 'find' ? 'search in' : 'explore'}?`,
          options: CITY_OPTIONS,
          selections: {},
          time: now()
        }
      ]
    }));
  };

  const chooseOption = (sourceMessage, option) => {
    const selections = { ...sourceMessage.selections };
    let nextMessage;

    if (sourceMessage.step === 'city') {
      selections.city = option;
      nextMessage = {
        kind: 'choice',
        flow: sourceMessage.flow,
        step: 'specification',
        question: `Which property type do you want in ${option}?`,
        options: PROPERTY_OPTIONS,
        selections
      };
    } else {
      selections.specification = option;
      const resultKinds = { find: 'projects', compare: 'prices', availability: 'availability', trends: 'trends' };
      nextMessage = { kind: resultKinds[sourceMessage.flow], flow: sourceMessage.flow, step: 'result', selections };
    }

    updateActive(session => ({
      ...session,
      messages: [
        ...session.messages.map(message => message.id === sourceMessage.id ? { ...message, selected: option } : message),
        { id: messageId(), role: 'user', text: option, time: now() },
        { id: messageId(), role: 'bot', ...nextMessage, time: now() }
      ]
    }));
  };

  const startNew = () => {
    const session = newSession();
    setStore(current => ({ activeId: session.id, sessions: [session, ...current.sessions] }));
    setHistoryOpen(false);
    setMenuOpen(false);
    notify('New chat started');
  };

  const deleteCurrentChat = () => {
    deleteSession(active.id);
    setConfirming(false);
    setMenuOpen(false);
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
      {!open && <button className="chat-launcher" onClick={() => setOpen(true)} aria-label="Open Casa chat"><Icon name="chat" /></button>}

      {open && <section className={`chat-widget ${expanded ? 'maximized' : ''}`}>
        <header className="chat-header">
          <div className="agent-mark">C<span>✦</span></div>
          <div className="agent-title"><h2>Casa</h2><p><span />Your home assistant</p></div>
          <div className="header-actions">
            <div className="header-menu-wrap">
              <button className="icon-button" onClick={() => setMenuOpen(value => !value)} aria-label="Open chat menu" aria-expanded={menuOpen}><Icon name="more" /></button>
              {menuOpen && <div className="header-menu">
                <button onClick={() => { setHistoryOpen(true); setMenuOpen(false); }}><Icon name="history" />Chat history</button>
                <button onClick={startNew}><Icon name="plus" />New chat</button>
                <button className="menu-danger" onClick={() => { setConfirming(true); setMenuOpen(false); }}><Icon name="trash" />Delete chat</button>
              </div>}
            </div>
            <button className="icon-button" onClick={() => setExpanded(value => !value)} aria-label="Toggle chat size"><Icon name={expanded ? 'restore' : 'expand'} /></button>
            <button className="icon-button" onClick={() => { setHistoryOpen(false); setMenuOpen(false); setOpen(false); }} aria-label="Minimize chat"><Icon name="minus" /></button>
          </div>
        </header>

        <div className="session-strip"><span>Session {active.id}</span><span className="privacy-label"><Icon name="lock" />Private</span></div>

        <div className="chat-messages" role="log">
          {active.messages.map((message, index) => <Message key={message.id || `${message.time}-${index}`} message={message} onChoice={chooseOption} />)}
          {typing && <div className="message-row bot"><div className="message-avatar">C</div><div className="message-bubble"><div className="typing"><i /><i /><i /></div></div></div>}
          <div ref={messagesEnd} />
        </div>

        <div className="quick-actions">{QUICK_ACTIONS.map(action => <button key={action.id} onClick={() => startGuidedFlow(action.id)}>{action.label}</button>)}</div>

        <form className="composer" onSubmit={event => { event.preventDefault(); send(input); }}>
          <textarea rows="1" maxLength="300" value={input} onChange={event => { const cleaned = sanitizeInput(event.target.value); setInput(cleaned); setInputError(cleaned !== event.target.value ? 'Emojis and unsupported special characters are not allowed.' : ''); }} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); send(input); } }} placeholder="Ask about homes, prices or locations…" aria-invalid={Boolean(inputError)} aria-describedby="composer-help" />
          <button className="send-button" type="submit" disabled={!input.trim()} aria-label="Send message"><Icon name="send" /></button>
          <p id="composer-help" className={inputError ? 'input-error' : ''}>{inputError || 'Casa may make mistakes. Please verify project details.'}</p>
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

      {confirming && <div className="modal-backdrop" onMouseDown={() => setConfirming(false)}><div className="confirm-dialog" onMouseDown={event => event.stopPropagation()}><div className="dialog-icon"><Icon name="trash" /></div><h3>Delete this conversation?</h3><p>This permanently removes the current chat from this device.</p><div><button onClick={() => setConfirming(false)}>Keep chat</button><button className="danger-button" onClick={deleteCurrentChat}>Delete chat</button></div></div></div>}
    </>
  );
}
