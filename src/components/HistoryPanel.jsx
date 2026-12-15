import { sessionDate, sessionTitle } from '../utils/chat';
import Icon from './Icon';

export default function HistoryPanel({ visible, sessions, activeId, close, openSession, startNew, deleteSession }) {
  return <>
    <aside className={`history-panel ${visible ? 'visible' : ''}`} aria-hidden={!visible}>
      <div className="history-head"><div><span>YOUR CHATS</span><h3>Conversation history</h3></div><button type="button" onClick={close} aria-label="Close history"><Icon name="close" /></button></div>
      <button type="button" className="history-new" onClick={startNew}><Icon name="plus" />Start a new conversation</button>
      <div className="history-list">
        {[...sessions].sort((a, b) => b.updatedAt - a.updatedAt).map(session => (
          <div className={`history-item ${session.id === activeId ? 'active' : ''}`} key={session.id}>
            <button type="button" className="history-open" onClick={() => openSession(session.id)}><span className="history-icon"><Icon name="chat" /></span><span><b>{sessionTitle(session)}</b><small>{sessionDate(session)} · {Math.max(0, session.messages.length - 1)} messages</small></span></button>
            <button type="button" className="history-delete" onClick={() => deleteSession(session.id)} aria-label={`Delete ${sessionTitle(session)}`}><Icon name="trash" /></button>
          </div>
        ))}
      </div>
      <p className="history-note">Chats are saved on this device.</p>
    </aside>
    {visible && <button type="button" className="history-backdrop" onClick={close} aria-label="Close history" />}
  </>;
}
