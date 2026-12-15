import { useEffect, useMemo, useRef, useState } from 'react';
import ChatHeader from './components/ChatHeader';
import Composer from './components/Composer';
import HistoryPanel from './components/HistoryPanel';
import Icon from './components/Icon';
import Message from './components/Message';
import { EMPTY_OPTIONS, QUICK_ACTIONS } from './constants';
import useDemoData from './hooks/useDemoData';
import {
  inputProblem, loadStore, messageId, newSession, now, responseKind,
  sanitizeInput, saveStore, selectionsFromText
} from './utils/chat';

export default function App() {
  const [store, setStore] = useState(loadStore);
  const [input, setInput] = useState('');
  const [inputError, setInputError] = useState('');
  const [open, setOpen] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [typingSessionId, setTypingSessionId] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [toast, setToast] = useState('');
  const messagesContainer = useRef(null);
  const timer = useRef(null);
  const { data: demoData, error: dataError, retry } = useDemoData();
  const options = demoData?.options || EMPTY_OPTIONS;
  const active = useMemo(
    () => store.sessions.find(item => item.id === store.activeId) || store.sessions[0],
    [store]
  );

  useEffect(() => {
    saveStore(store);
  }, [store]);
  useEffect(() => {
    const container = messagesContainer.current;
    if (container) container.scrollTop = container.scrollHeight;
  }, [active.messages, typingSessionId]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const notify = text => {
    setToast(text);
    window.setTimeout(() => setToast(''), 1800);
  };

  const updateSession = (sessionId, updater) => setStore(current => ({
    ...current,
    sessions: current.sessions.map(session => session.id === sessionId
      ? { ...updater(session), updatedAt: Date.now() }
      : session)
  }));

  const updateActive = updater => updateSession(active.id, updater);

  const cancelPendingReply = () => {
    clearTimeout(timer.current);
    timer.current = null;
    setTypingSessionId(null);
  };

  const send = text => {
    const sessionId = active.id;
    const value = sanitizeInput(text).trim();
    const error = inputProblem(value);
    if (!value) return setInputError(error);

    const userMessage = { id: messageId(), role: 'user', text: value, time: now() };
    setInput('');
    setInputError('');
    if (error) {
      updateSession(sessionId, session => ({ ...session, messages: [...session.messages, userMessage, { id: messageId(), role: 'bot', kind: 'input-error', error, time: now() }] }));
      return;
    }

    updateSession(sessionId, session => ({ ...session, messages: [...session.messages, userMessage] }));
    setTypingSessionId(sessionId);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const reply = { id: messageId(), role: 'bot', kind: responseKind(value, options), selections: selectionsFromText(value, options), time: now() };
      updateSession(sessionId, session => ({ ...session, messages: [...session.messages, reply] }));
      setTypingSessionId(current => current === sessionId ? null : current);
      timer.current = null;
    }, 650 + Math.min(value.length * 10, 650));
  };

  const startGuidedFlow = flow => {
    const action = QUICK_ACTIONS.find(item => item.id === flow);
    if (!action) return;
    cancelPendingReply();
    updateActive(session => ({
      ...session,
      messages: [...session.messages,
        { id: messageId(), role: 'user', text: action.label, time: now() },
        { id: messageId(), role: 'bot', kind: 'choice', flow, step: 'city', question: `Which city would you like to ${flow === 'find' ? 'search in' : 'explore'}?`, options: options.cities, selections: {}, time: now() }
      ]
    }));
  };

  const chooseOption = (source, option) => {
    const resultKinds = { find: 'projects', compare: 'prices', availability: 'availability', trends: 'trends' };
    const selections = { ...source.selections, specification: option };
    if (source.step === 'city') Object.assign(selections, { city: option, specification: 'All properties' });
    updateActive(session => ({
      ...session,
      messages: [
        ...session.messages.map(message => message.id === source.id ? { ...message, selected: option } : message),
        { id: messageId(), role: 'user', text: option, time: now() },
        { id: messageId(), role: 'bot', kind: resultKinds[source.flow], flow: source.flow, step: 'result', selections, time: now() }
      ]
    }));
  };

  const startNew = () => {
    cancelPendingReply();
    const session = newSession();
    setStore(current => ({ activeId: session.id, sessions: [session, ...current.sessions] }));
    setHistoryOpen(false);
    setMenuOpen(false);
    notify('New chat started');
  };

  const deleteSession = id => {
    if (typingSessionId === id) cancelPendingReply();
    setStore(current => {
      const remaining = current.sessions.filter(session => session.id !== id);
      const sessions = remaining.length ? remaining : [newSession()];
      return { activeId: current.activeId === id ? sessions[0].id : current.activeId, sessions };
    });
    notify('Chat deleted');
  };

  const deleteCurrent = () => {
    deleteSession(active.id);
    setConfirming(false);
    setMenuOpen(false);
  };

  const containInteraction = event => {
    event.stopPropagation();
    event.nativeEvent?.stopImmediatePropagation?.();
  };

  if (!open) return <button type="button" className="chat-launcher" onPointerDown={containInteraction} onClick={event => { containInteraction(event); setOpen(true); }} aria-label="Open Casa chat"><Icon name="chat" /></button>;

  return <>
    <section
      className={`chat-widget ${expanded ? 'maximized' : ''}`}
      onPointerDown={containInteraction}
      onMouseDown={containInteraction}
      onTouchStart={containInteraction}
      onClick={containInteraction}
    >
      <ChatHeader
        expanded={expanded} menuOpen={menuOpen} setExpanded={setExpanded} setMenuOpen={setMenuOpen}
        openHistory={() => { setHistoryOpen(true); setMenuOpen(false); }} startNew={startNew}
        confirmDelete={() => { setConfirming(true); setMenuOpen(false); }}
        minimize={() => { setHistoryOpen(false); setMenuOpen(false); setOpen(false); }}
      />

      <div className="session-strip">
        <span>Session {active.id}</span>
        {dataError ? <button type="button" className="data-status error" onClick={retry}>Retry data</button> : <span className="data-status">{demoData ? 'Data connected' : 'Loading data…'}</span>}
        <span className="privacy-label"><Icon name="lock" />Private</span>
      </div>

      <div className="chat-messages" role="log" ref={messagesContainer}>
        {active.messages.map((message, index) => <Message key={message.id || `${message.time}-${index}`} message={message} onChoice={chooseOption} demoData={demoData} expanded={expanded} />)}
        {typingSessionId === active.id && <div className="message-row bot"><div className="message-avatar">C</div><div className="message-bubble"><div className="typing"><i /><i /><i /></div></div></div>}
      </div>

      <div className="quick-actions">{QUICK_ACTIONS.map(action => <button type="button" key={action.id} disabled={!demoData} onClick={() => startGuidedFlow(action.id)}>{action.label}</button>)}</div>
      <Composer data={demoData} dataError={dataError} input={input} inputError={inputError} setInput={setInput} setInputError={setInputError} send={send} />
      <HistoryPanel
        visible={historyOpen} sessions={store.sessions} activeId={active.id} close={() => setHistoryOpen(false)}
        openSession={id => { setStore(current => ({ ...current, activeId: id })); setHistoryOpen(false); }}
        startNew={startNew} deleteSession={deleteSession}
      />
      {toast && <div className="toast">{toast}</div>}
    </section>

    {confirming && <div className="modal-backdrop" onPointerDown={containInteraction} onClick={containInteraction} onMouseDown={event => { containInteraction(event); setConfirming(false); }}><div className="confirm-dialog" onMouseDown={containInteraction}><div className="dialog-icon"><Icon name="trash" /></div><h3>Delete this conversation?</h3><p>This permanently removes the current chat from this device.</p><div><button type="button" onClick={() => setConfirming(false)}>Keep chat</button><button type="button" className="danger-button" onClick={deleteCurrent}>Delete chat</button></div></div></div>}
  </>;
}
