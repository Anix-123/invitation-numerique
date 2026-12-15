import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/jost/300.css';
import '@fontsource/jost/400.css';
import '@fontsource/jost/500.css';
import './style.css';

/* -------------------------------------------------------------------------- */
/*  Écrans                                                                    */
/* -------------------------------------------------------------------------- */

const screens = {
  envelope: document.getElementById('screen-envelope'),
  question: document.getElementById('screen-question'),
  plan: document.getElementById('screen-plan'),
  done: document.getElementById('screen-done'),
};

let activeScreen = 'envelope';

function showScreen(name) {
  if (!screens[name] || name === activeScreen) return;

  Object.entries(screens).forEach(([key, screen]) => {
    const isActive = key === name;
    screen.classList.toggle('is-active', isActive);
    screen.inert = !isActive;
    screen.setAttribute('aria-hidden', String(!isActive));
  });

  activeScreen = name;

  if (name === 'question') {
    // Le DOM doit être visible pour mesurer la zone de jeu.
    requestAnimationFrame(() => {
      placeNonBesideYes();
      yesButton.focus({ preventScroll: true });
    });
  }
}

/* -------------------------------------------------------------------------- */
/*  Étape 1 : l'enveloppe                                                     */
/* -------------------------------------------------------------------------- */

const envelopeButton = document.getElementById('envelopeButton');
const envelopeStage = document.querySelector('.envelope-stage');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let envelopeOpening = false;

envelopeButton.addEventListener('click', () => {
  if (envelopeOpening) return;
  envelopeOpening = true;

  envelopeStage.classList.add('is-open');
  envelopeButton.setAttribute('aria-label', 'Lettre ouverte');
  envelopeButton.disabled = true;

  window.setTimeout(
    () => showScreen('question'),
    reduceMotion ? 120 : 1320,
  );
});

/* -------------------------------------------------------------------------- */
/*  Étape 2 : la question et le bouton Non qui fuit                           */
/* -------------------------------------------------------------------------- */

const yesButton = document.getElementById('yesButton');
const noButton = document.getElementById('noButton');
const choiceZone = document.getElementById('choiceZone');
const dodgeMessage = document.getElementById('dodgeMessage');

const DODGE_MESSAGES = [
  'Tu es sûr...',
  'Ça ne sert à rien de dire non...',
  'Le bouton est fatigué, laisse-le tranquille.',
];

const nonState = {
  fx: 0.58,
  fy: 0.58,
  dodges: 0,
  lastDodge: 0,
  tucked: false,
};

function zoneMetrics() {
  const zoneRect = choiceZone.getBoundingClientRect();
  const noWidth = noButton.offsetWidth || 100;
  const noHeight = noButton.offsetHeight || 48;
  const padX = 6;
  const padY = 6;

  const halfW = noWidth / 2;
  const halfH = noHeight / 2;

  return {
    zoneRect,
    noWidth,
    noHeight,
    halfW,
    halfH,
    minX: padX + halfW,
    maxX: Math.max(padX + halfW, zoneRect.width - padX - halfW),
    minY: padY + halfH,
    maxY: Math.max(padY + halfH, zoneRect.height - padY - halfH),
  };
}

function placeNonAt(fx, fy, animate = true) {
  const m = zoneMetrics();
  if (m.zoneRect.width === 0 || m.zoneRect.height === 0) return;

  const x = Math.min(Math.max(m.minX + fx * (m.maxX - m.minX), m.minX), m.maxX);
  const y = Math.min(Math.max(m.minY + fy * (m.maxY - m.minY), m.minY), m.maxY);

  if (!animate) noButton.classList.add('no-anim');
  noButton.style.left = `${x}px`;
  noButton.style.top = `${y}px`;

  if (!animate) {
    // Force le recalcul avant de réactiver les transitions.
    void noButton.offsetWidth;
    noButton.classList.remove('no-anim');
  }
}

function yesRectInZone() {
  const zoneRect = choiceZone.getBoundingClientRect();
  const yesRect = yesButton.getBoundingClientRect();
  return {
    left: yesRect.left - zoneRect.left,
    right: yesRect.right - zoneRect.left,
    top: yesRect.top - zoneRect.top,
    bottom: yesRect.bottom - zoneRect.top,
    cx: yesRect.left - zoneRect.left + yesRect.width / 2,
    cy: yesRect.top - zoneRect.top + yesRect.height / 2,
    width: yesRect.width,
    height: yesRect.height,
  };
}

function findFarthestSpot(pointerX, pointerY, currentX, currentY) {
  const m = zoneMetrics();
  if (m.zoneRect.width === 0 || m.zoneRect.height === 0) return null;

  const yes = yesRectInZone();
  const gap = 10;
  const safeYes = {
    left: yes.left - gap,
    right: yes.right + gap,
    top: yes.top - gap,
    bottom: yes.bottom + gap,
  };

  const usable = m.maxX > m.minX && m.maxY > m.minY;
  if (!usable) return null;

  const candidates = [];

  const pushCandidate = (x, y) => {
    const overlapsYes =
      x + m.halfW > safeYes.left &&
      x - m.halfW < safeYes.right &&
      y + m.halfH > safeYes.top &&
      y - m.halfH < safeYes.bottom;

    if (overlapsYes) return;

    const pointerDist = Math.hypot(x - pointerX, y - pointerY);
    const currentDist = Math.hypot(x - currentX, y - currentY);
    candidates.push({ x, y, pointerDist, currentDist });
  };

  // Coins et milieu des bords, puis points aléatoires : le coin le plus
  // éloigné du pointeur est presque toujours retenu.
  [
    [m.minX, m.minY],
    [m.maxX, m.minY],
    [m.minX, m.maxY],
    [m.maxX, m.maxY],
    [(m.minX + m.maxX) / 2, m.minY],
    [(m.minX + m.maxX) / 2, m.maxY],
    [m.minX, (m.minY + m.maxY) / 2],
    [m.maxX, (m.minY + m.maxY) / 2],
  ].forEach(([x, y]) => pushCandidate(x, y));

  for (let i = 0; i < 44; i += 1) {
    const x = m.minX + Math.random() * (m.maxX - m.minX);
    const y = m.minY + Math.random() * (m.maxY - m.minY);
    pushCandidate(x, y);
  }

  const allowed = candidates.filter(
    (c) => c.currentDist > Math.min(46, Math.max(m.noWidth, m.noHeight) * 0.65),
  );
  const pool = allowed.length > 0 ? allowed : candidates;
  if (pool.length === 0) return null;

  pool.sort(
    (a, b) =>
      b.pointerDist + b.currentDist * 0.14 - (a.pointerDist + a.currentDist * 0.14),
  );

  const best = pool[0];
  return {
    fx: (best.x - m.minX) / (m.maxX - m.minX),
    fy: (best.y - m.minY) / (m.maxY - m.minY),
  };
}

function placeNonBesideYes() {
  const m = zoneMetrics();
  if (m.zoneRect.width === 0 || m.zoneRect.height === 0) return;

  const gap = m.zoneRect.width < 420 ? 12 : 26;

  // Décale Oui pour que la paire Oui + Non soit centrée sur la même ligne.
  yesButton.style.marginRight = `${m.noWidth + gap}px`;

  const yes = yesRectInZone();
  const targetX = yes.right + gap + m.halfW;
  const targetY = yes.cy;
  const x = Math.min(Math.max(targetX, m.minX), m.maxX);
  const y = Math.min(Math.max(targetY, m.minY), m.maxY);

  nonState.fx = m.maxX > m.minX ? (x - m.minX) / (m.maxX - m.minX) : 0.5;
  nonState.fy = m.maxY > m.minY ? (y - m.minY) / (m.maxY - m.minY) : 0.5;
  placeNonAt(nonState.fx, nonState.fy, false);
}

function updateDodgeMessage() {
  const index = Math.min(nonState.dodges, DODGE_MESSAGES.length - 1);
  const nextMessage = DODGE_MESSAGES[index];

  if (nextMessage === dodgeMessage.textContent) return;

  dodgeMessage.textContent = nextMessage;
  dodgeMessage.classList.remove('is-pop');
  void dodgeMessage.offsetWidth;
  dodgeMessage.classList.add('is-pop');

  if (nonState.dodges >= 2 && !nonState.tucked) {
    nonState.tucked = true;
    noButton.classList.add('is-tired');
    dodgeMessage.classList.add('is-tired-message');
  }
}

function dodgeNon(pointerClientX, pointerClientY) {
  if (activeScreen !== 'question') return;

  const m = zoneMetrics();
  if (m.zoneRect.width === 0) return;

  const noRect = noButton.getBoundingClientRect();
  const currentX = noRect.left - m.zoneRect.left + noRect.width / 2;
  const currentY = noRect.top - m.zoneRect.top + noRect.height / 2;

  const px =
    typeof pointerClientX === 'number'
      ? pointerClientX - m.zoneRect.left
      : currentX;
  const py =
    typeof pointerClientY === 'number'
      ? pointerClientY - m.zoneRect.top
      : currentY;

  const target = findFarthestSpot(px, py, currentX, currentY);
  if (!target) return;

  nonState.fx = target.fx;
  nonState.fy = target.fy;
  nonState.lastDodge = performance.now();
  nonState.dodges += 1;

  placeNonAt(target.fx, target.fy, true);
  updateDodgeMessage();
}

function handleApproach(event) {
  if (activeScreen !== 'question' || event.pointerType === 'touch') return;
  if (performance.now() - nonState.lastDodge < 90) return;

  const rect = noButton.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const distance = Math.hypot(event.clientX - cx, event.clientY - cy);
  const fleeRadius = Math.max(74, Math.min(rect.width, rect.height) * 1.05);

  if (distance < fleeRadius) {
    dodgeNon(event.clientX, event.clientY);
  }
}

screens.question.addEventListener('pointermove', handleApproach);

// Sur mobile (et au clic), le bouton fuit aussi.
noButton.addEventListener('click', (event) => {
  event.preventDefault();
  dodgeNon(
    event.detail === 0 ? null : event.clientX,
    event.detail === 0 ? null : event.clientY,
  );
});

window.addEventListener('resize', () => {
  if (activeScreen !== 'question') return;
  if (nonState.dodges === 0) {
    placeNonBesideYes();
    return;
  }
  placeNonAt(nonState.fx, nonState.fy, false);
});

yesButton.addEventListener('click', () => {
  showScreen('plan');
  requestAnimationFrame(() => {
    const firstTime = document.querySelector('.time-btn');
    if (firstTime) firstTime.focus({ preventScroll: true });
  });
});

/* -------------------------------------------------------------------------- */
/*  Étape 3 : le plan                                                         */
/* -------------------------------------------------------------------------- */

const timeButtons = [...document.querySelectorAll('.time-btn')];
const noteInput = document.getElementById('noteInput');
const confirmButton = document.getElementById('confirmButton');

let selectedTime = null;

function updateConfirmState() {
  confirmButton.disabled = !selectedTime;
}

timeButtons.forEach((button) => {
  button.addEventListener('click', () => {
    selectedTime = button.dataset.time;
    timeButtons.forEach((other) => {
      const isSelected = other === button;
      other.classList.toggle('is-selected', isSelected);
      other.setAttribute('aria-pressed', String(isSelected));
    });
    updateConfirmState();
  });
});

noteInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !confirmButton.disabled) {
    confirmButton.click();
  }
});

const doneSummary = document.getElementById('doneSummary');
const calendarButton = document.getElementById('calendarButton');

function pad(value) {
  return String(value).padStart(2, '0');
}

function formatLocalDate(date) {
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
    'T',
    pad(date.getHours()),
    pad(date.getMinutes()),
    '00',
  ].join('');
}

function formatUtcStamp(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function escapeIcs(value) {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function buildCalendarFile() {
  const [hours, minutes] = selectedTime.split(':').map(Number);
  const start = new Date(2026, 11, 17, hours, minutes, 0);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const note = noteInput.value.trim();
  const description = [
    'Un dîner sous les lumières de Ngaoundéré.',
    'Un restaurant sur Ngaoundéré, soit sur Dang selon tes préférences.',
    note ? `Ton mot : ${note}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Invitation//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:rendez-vous-${start.getTime()}@invitation.locale`,
    `DTSTAMP:${formatUtcStamp(new Date())}`,
    `DTSTART:${formatLocalDate(start)}`,
    `DTEND:${formatLocalDate(end)}`,
    'SUMMARY:Dîner avec Maéva',
    `LOCATION:${escapeIcs('Ngaoundéré, Cameroun')}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

calendarButton.addEventListener('click', () => {
  if (!selectedTime) return;

  const blob = new Blob([buildCalendarFile()], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'diner-17-decembre.ics';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
});

confirmButton.addEventListener('click', () => {
  if (!selectedTime) return;

  doneSummary.textContent = `Jeudi 17 décembre à ${selectedTime}`;
  showScreen('done');
  window.setTimeout(() => calendarButton.focus({ preventScroll: true }), 80);
});

// Position initiale du bouton Non dès que la zone est mesurable.
requestAnimationFrame(() => placeNonBesideYes());
