import { sanitizeInput } from '../utils/chat';
import Icon from './Icon';

export default function Composer({ data, dataError, input, inputError, setInput, setInputError, send }) {
  const updateInput = event => {
    const cleaned = sanitizeInput(event.target.value);
    setInput(cleaned);
    setInputError(cleaned !== event.target.value ? 'Emojis and unsupported special characters are not allowed.' : '');
  };

  return (
    <form className="composer" onSubmit={event => { event.preventDefault(); send(input); }}>
      <textarea rows="1" maxLength="300" value={input} disabled={!data} onChange={updateInput}
        onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); send(input); } }}
        placeholder={dataError ? 'Reconnect to load property data' : 'Ask about homes, prices or locations…'}
        aria-invalid={Boolean(inputError)} aria-describedby="composer-help" />
      <button className="send-button" type="submit" disabled={!data || !input.trim()} aria-label="Send message"><Icon name="send" /></button>
      <p id="composer-help" className={inputError || dataError ? 'input-error' : ''}>{inputError || dataError || 'Casa may make mistakes. Please verify project details.'}</p>
    </form>
  );
}
