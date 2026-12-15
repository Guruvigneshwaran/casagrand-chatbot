import Icon from './Icon';

export default function ChatHeader({ expanded, menuOpen, setExpanded, setMenuOpen, openHistory, startNew, confirmDelete, minimize }) {
  return (
    <header className="chat-header">
      <div className="agent-mark">C<span>✦</span></div>
      <div className="agent-title"><h2>Casa</h2><p><span />Your home assistant</p></div>
      <div className="header-actions">
        <div className="header-menu-wrap">
          <button type="button" className="icon-button" onClick={() => setMenuOpen(value => !value)} aria-label="Open chat menu" aria-expanded={menuOpen}><Icon name="more" /></button>
          {menuOpen && <div className="header-menu">
            <button type="button" onClick={openHistory}><Icon name="history" />Chat history</button>
            <button type="button" onClick={startNew}><Icon name="plus" />New chat</button>
            <button type="button" className="menu-danger" onClick={confirmDelete}><Icon name="trash" />Delete chat</button>
          </div>}
        </div>
        <button type="button" className="icon-button" onClick={() => setExpanded(value => !value)} aria-label="Toggle chat size"><Icon name={expanded ? 'restore' : 'expand'} /></button>
        <button type="button" className="icon-button" onClick={minimize} aria-label="Minimize chat"><Icon name="minus" /></button>
      </div>
    </header>
  );
}
