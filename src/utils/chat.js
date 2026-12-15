import { EMPTY_OPTIONS } from '../constants.js';

const STORAGE_KEY = 'casagrand-casa-chat-v2';
const LEGACY_KEY = 'casagrand-casa-chat-v1';

export const messageId = () => `message-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const now = () => new Intl.DateTimeFormat('en-IN', {
  hour: 'numeric',
  minute: '2-digit'
}).format(new Date());

export function sanitizeInput(value) {
  return value.replace(/[^\p{L}\p{N}\s.,?'&₹/()\-]/gu, '').replace(/[ \t]{2,}/g, ' ');
}

export function inputProblem(value) {
  const text = value.trim();
  if (!text) return 'Please enter a message.';
  if (!/\p{L}/u.test(text)) return 'Please include a word so I can understand your request.';
  if (/(.)\1{4,}/i.test(text) || /^(.{1,3})\1{2,}$/i.test(text.replace(/\s/g, '')) || /(asdf|qwer|zxcv|hjkl|dfgh|sdfg)/i.test(text)) {
    return 'That message looks unclear. Please enter a city, home type, price, availability or market-trend question.';
  }
  const words = text.match(/\p{L}+/gu) || [];
  if (words.some(word => /^[a-z]+$/i.test(word) && word.length >= 7 && !/[aeiouy]/i.test(word))) {
    return 'That message looks unclear. Please check the spelling and try again.';
  }
  return '';
}

export function responseKind(text, options = EMPTY_OPTIONS) {
  const query = text.toLowerCase();
  if (/trend|line|growth|month/.test(query)) return 'trends';
  if (/compare|price|bar/.test(query)) return 'prices';
  if (/availability|available|unit/.test(query)) return 'availability';
  if (selectionsFromText(text, options).city || /find|home|project|\bbhk\b|villa|apartment|flat/.test(query)) return 'projects';
  if (/visit|book/.test(query)) return 'visit';
  if (/\b(?:hello|hi|hey)\b/.test(query)) return 'hello';
  return 'fallback';
}

function editDistance(left, right) {
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
    const current = [leftIndex];
    for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
      current[rightIndex] = Math.min(
        current[rightIndex - 1] + 1,
        previous[rightIndex] + 1,
        previous[rightIndex - 1] + (left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1)
      );
    }
    previous.splice(0, previous.length, ...current);
  }
  return previous[right.length];
}

function cityFromText(query, options) {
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
    hyd: 'Hyderabad',
    ...Object.fromEntries(options.cities.map(city => [city.toLocaleLowerCase('en-IN'), city]))
  };
  const exactAlias = Object.keys(cityAliases).find(alias => new RegExp(`\\b${alias}\\b`).test(query));
  if (exactAlias) return cityAliases[exactAlias];

  const words = query.match(/\p{L}+/gu) || [];
  const fullAliases = Object.keys(cityAliases).filter(alias => alias.length >= 6);
  let closest;
  for (const word of words.filter(item => item.length >= 5)) {
    for (const alias of fullAliases) {
      const distance = editDistance(word, alias);
      const allowedDistance = alias.length >= 9 ? 2 : 1;
      if (distance <= allowedDistance && (!closest || distance < closest.distance)) {
        closest = { city: cityAliases[alias], distance };
      }
    }
  }
  return closest?.city;
}

export function selectionsFromText(text, options = EMPTY_OPTIONS) {
  const query = text.toLocaleLowerCase('en-IN');
  const city = cityFromText(query, options);
  const homeType = options.homeTypes.find(type => query.includes(type.toLowerCase()));
  const propertyType = options.propertyTypes.find(type => query.includes(type.toLowerCase()) || query.includes(type.toLowerCase().replace(/s$/, '')));
  return {
    ...(city ? { city } : {}),
    ...(homeType || propertyType
      ? { specification: homeType || propertyType }
      : city ? { specification: 'All properties' } : {})
  };
}

export function customerFacingText(text = '') {
  return text.toLowerCase() === 'show the project price trend line chart' ? 'Show market trends' : text;
}

export function newSession() {
  const created = Date.now();
  return {
    id: `CG-${Math.floor(1000 + Math.random() * 9000)}`,
    startedAt: created,
    updatedAt: created,
    messages: [{ id: messageId(), role: 'bot', kind: 'welcome', time: now() }]
  };
}

function normalizeStore(data) {
  const sessions = Array.isArray(data?.sessions)
    ? data.sessions.filter(session => session?.id && Array.isArray(session.messages))
    : [];
  if (!sessions.length) return null;
  return {
    ...data,
    activeId: sessions.some(session => session.id === data.activeId) ? data.activeId : sessions[0].id,
    sessions: sessions.map(session => ({
      ...session,
      messages: session.messages.map(message => ({
        ...message,
        id: message.id || messageId(),
        ...(message.options ? { options: message.options.filter(option => option !== 'Other city') } : {})
      }))
    }))
  };
}

export function loadStore() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    const normalizedSaved = normalizeStore(saved);
    if (normalizedSaved) return normalizedSaved;
    const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY));
    const normalizedLegacy = legacy?.messages
      ? normalizeStore({ activeId: legacy.id, sessions: [{ ...legacy, updatedAt: Date.now() }] })
      : null;
    if (normalizedLegacy) return normalizedLegacy;
  } catch { /* Start fresh if browser storage is unavailable or invalid. */ }
  const session = newSession();
  return { activeId: session.id, sessions: [session] };
}

export function saveStore(store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    // The chatbot must keep working when storage is blocked, unavailable, or full.
    return false;
  }
}

export function sessionTitle(session) {
  const message = session.messages.find(item => item.role === 'user');
  return customerFacingText(message?.text).slice(0, 38) || 'New conversation';
}

export function sessionDate(session) {
  const date = new Date(session.updatedAt || session.startedAt);
  return date.toDateString() === new Date().toDateString()
    ? new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' }).format(date)
    : new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(date);
}
