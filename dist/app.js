const widget = document.querySelector('#chatWidget');
const launcher = document.querySelector('#chatLauncher');
const messages = document.querySelector('#chatMessages');
const input = document.querySelector('#chatInput');
const form = document.querySelector('#chatForm');
const sendButton = document.querySelector('#sendBtn');
const sessionLabel = document.querySelector('#sessionLabel');
const quickActions = document.querySelector('#quickActions');
const dialog = document.querySelector('#confirmDialog');
const toast = document.querySelector('#toast');

const storageKey = 'casagrand-casa-chat-v1';
let state = loadState();
let typingTimer;

const projectCards = `
  <p>Here are a few homes that match your Chennai search:</p>
  <div class="project-grid">
    <div class="project-card"><div class="project-top"><b>Casagrand Flagship</b><small>Pallikaranai</small></div><span>2 &amp; 3 BHK</span><em>From ₹68 L*</em></div>
    <div class="project-card"><div class="project-top"><b>Casagrand Suncity</b><small>Kelambakkam</small></div><span>2, 3 &amp; 4 BHK</span><em>From ₹74 L*</em></div>
    <div class="project-card"><div class="project-top"><b>Casagrand Elysium</b><small>Manapakkam</small></div><span>3 BHK</span><em>From ₹1.12 Cr*</em></div>
  </div>
  <p>Want me to narrow these by budget or configuration?</p>`;

const priceChart = `
  <p>Here’s an indicative price comparison for popular Chennai options:</p>
  <div class="chart-card" role="img" aria-label="Bar chart comparing starting and average prices across three Casagrand projects">
    <div class="chart-head"><b>Project price comparison</b><small>₹ lakh · indicative</small></div>
    <div class="bar-chart">
      <div class="bar-group"><div class="bar" style="height:48%"></div><div class="bar gold" style="height:61%"></div><label>Flagship</label></div>
      <div class="bar-group"><div class="bar" style="height:54%"></div><div class="bar gold" style="height:70%"></div><label>Suncity</label></div>
      <div class="bar-group"><div class="bar" style="height:78%"></div><div class="bar gold" style="height:94%"></div><label>Elysium</label></div>
    </div>
    <div class="chart-legend"><span>Starting price</span><span>Typical 3 BHK</span></div>
  </div>
  <p>These are demo values for this front-end prototype. Live inventory may vary.</p>`;

const availabilityChart = `
  <p>Here’s a quick availability snapshot for the shortlisted homes:</p>
  <div class="chart-card availability" role="img" aria-label="Donut chart showing 29 two-bedroom, 10 three-bedroom, and 8 four-bedroom homes available">
    <div class="donut"></div>
    <div class="availability-list">
      <span><b><i></i>2 BHK</b><strong>29</strong></span>
      <span><b><i></i>3 BHK</b><strong>10</strong></span>
      <span><b><i></i>4 BHK</b><strong>8</strong></span>
    </div>
  </div>
  <p>Would you like to see homes that are ready to occupy?</p>`;

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Array.isArray(saved.messages)) return saved;
  } catch (_) {}
  return { id: createSessionId(), startedAt: Date.now(), messages: [] };
}

function createSessionId() {
  return `CG-${Math.floor(1000 + Math.random() * 9000)}`;
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function timeNow() {
  return new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' }).format(new Date());
}

function welcomeMessage() {
  return {
    role: 'bot',
    html: `<p>Hi! I’m <strong>Casa</strong>, your home-finding assistant.</p><p>I can help you explore projects, compare prices and check an availability preview. What kind of home are you looking for?</p>`,
    time: timeNow()
  };
}

function renderMessage(message, shouldScroll = false) {
  const row = document.createElement('div');
  row.className = `message-row ${message.role === 'user' ? 'user' : 'bot'}`;
  if (message.role === 'bot') row.innerHTML = `<div class="message-avatar" aria-hidden="true">C</div>`;
  const bubble = document.createElement('div');
  bubble.className = 'message';
  bubble.innerHTML = `${message.html}<time>${message.time}</time>`;
  row.appendChild(bubble);
  messages.appendChild(row);
  if (shouldScroll) row.scrollIntoView({ behavior: 'smooth', block: 'end' });
}

function renderChat() {
  messages.replaceChildren();
  if (!state.messages.length) {
    state.messages.push(welcomeMessage());
    saveState();
  }
  state.messages.forEach(message => renderMessage(message));
  sessionLabel.textContent = `Session ${state.id}`;
  requestAnimationFrame(() => { messages.scrollTop = messages.scrollHeight; });
}

function addMessage(role, html) {
  const message = { role, html, time: timeNow() };
  state.messages.push(message);
  saveState();
  renderMessage(message, true);
}

function showTyping() {
  const row = document.createElement('div');
  row.className = 'message-row bot';
  row.id = 'typingRow';
  row.innerHTML = `<div class="message-avatar" aria-hidden="true">C</div><div class="message"><div class="typing" aria-label="Casa is typing"><i></i><i></i><i></i></div></div>`;
  messages.appendChild(row);
  row.scrollIntoView({ behavior: 'smooth', block: 'end' });
}

function botResponse(text) {
  const query = text.toLowerCase();
  if (query.includes('compare') || query.includes('price') || query.includes('graph') || query.includes('chart')) return priceChart;
  if (query.includes('availability') || query.includes('available') || query.includes('unit')) return availabilityChart;
  if (query.includes('chennai') || query.includes('find') || query.includes('home') || query.includes('project')) return projectCards;
  if (query.includes('visit') || query.includes('book')) return `<p>I can help prepare a site-visit request.</p><p>Which project and day would work best for you? A sales advisor would confirm the final time.</p>`;
  if (query.includes('hello') || query.includes('hi')) return `<p>Hello! Lovely to meet you. Are you exploring Chennai, Bengaluru, Coimbatore or another city?</p>`;
  return `<p>I can help with that. To find the best match, tell me your preferred <strong>city</strong>, <strong>budget</strong> and <strong>home type</strong>.</p><p>You can also ask me to “compare project prices” to see a chart.</p>`;
}

function sendPrompt(value) {
  const text = value.trim();
  if (!text) return;
  addMessage('user', `<p>${escapeHtml(text)}</p>`);
  input.value = '';
  resizeInput();
  sendButton.disabled = true;
  clearTimeout(typingTimer);
  showTyping();
  typingTimer = setTimeout(() => {
    document.querySelector('#typingRow')?.remove();
    addMessage('bot', botResponse(text));
  }, 650 + Math.min(text.length * 10, 650));
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function resizeInput() {
  input.style.height = 'auto';
  input.style.height = `${Math.min(input.scrollHeight, 90)}px`;
}

function resetChat(isNewSession) {
  clearTimeout(typingTimer);
  state = {
    id: isNewSession ? createSessionId() : state.id,
    startedAt: isNewSession ? Date.now() : state.startedAt,
    messages: []
  };
  saveState();
  renderChat();
  showToast(isNewSession ? 'New chat started' : 'Conversation cleared');
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 1800);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  sendPrompt(input.value);
});

input.addEventListener('input', () => {
  resizeInput();
  sendButton.disabled = !input.value.trim();
});

input.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendPrompt(input.value);
  }
});

quickActions.addEventListener('click', event => {
  const button = event.target.closest('button[data-prompt]');
  if (button) sendPrompt(button.dataset.prompt);
});

document.querySelector('#minimizeBtn').addEventListener('click', () => {
  widget.classList.add('hidden');
  launcher.style.display = 'flex';
  launcher.setAttribute('aria-expanded', 'false');
  launcher.focus();
});

launcher.addEventListener('click', () => {
  widget.classList.remove('hidden');
  launcher.style.display = 'none';
  launcher.setAttribute('aria-expanded', 'true');
  input.focus();
});

document.querySelector('#expandBtn').addEventListener('click', event => {
  const expanded = widget.classList.toggle('maximized');
  event.currentTarget.title = expanded ? 'Restore chat size' : 'Maximize chat';
  event.currentTarget.setAttribute('aria-label', event.currentTarget.title);
});

document.querySelector('#newChatBtn').addEventListener('click', () => resetChat(true));
document.querySelector('#clearChatBtn').addEventListener('click', () => dialog.showModal());
document.querySelector('#cancelClear').addEventListener('click', () => dialog.close());
document.querySelector('#confirmClear').addEventListener('click', () => { dialog.close(); resetChat(false); });
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

renderChat();
