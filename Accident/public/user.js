// user.js — User page logic

const socket        = io();
const monitorScreen = document.getElementById('monitorScreen');
const overlay       = document.getElementById('overlay');
const resultScreen  = document.getElementById('resultScreen');
const timerNum      = document.getElementById('timerNum');
const ringFill      = document.getElementById('ringFill');

const TOTAL         = 60;
const CIRCUMFERENCE = 326.7;   // 2 * π * 52

let countdown = null;
let seconds   = TOTAL;

// ── Receive accident trigger from server ──────────────────
socket.on('accident', () => {
  console.log('Accident signal received');
  showPopup();
});

// ── Show popup & start timer ──────────────────────────────
function showPopup() {
  monitorScreen.classList.add('hidden');
  resultScreen.classList.add('hidden');
  overlay.classList.remove('hidden');

  seconds = TOTAL;
  timerNum.textContent = seconds;
  timerNum.classList.remove('urgent');
  ringFill.classList.remove('urgent');
  ringFill.style.strokeDashoffset = 0;

  countdown = setInterval(() => {
    seconds--;
    timerNum.textContent = seconds;

    // Update ring: offset goes from 0 → CIRCUMFERENCE as time runs out
    const offset = ((TOTAL - seconds) / TOTAL) * CIRCUMFERENCE;
    ringFill.style.strokeDashoffset = offset;

    if (seconds <= 10) {
      timerNum.classList.add('urgent');
      ringFill.classList.add('urgent');
    }

    if (seconds <= 0) {
      clearInterval(countdown);
      autoAlert();
    }
  }, 1000);
}

// ── User clicked YES ──────────────────────────────────────
function userYes() {
  clearInterval(countdown);
  fetch('/confirm', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason: 'user' })
  });
  showResult('🆘', 'Help is on the way!',
    'The hospital has been notified. Stay calm and stay still.',
    '#fc8181');
}

// ── User clicked NO ───────────────────────────────────────
function userNo() {
  clearInterval(countdown);
  fetch('/cancel', { method: 'POST' });
  showResult('✅', 'Alert cancelled',
    'Glad you\'re okay. The system is back to monitoring.',
    '#4ade80');
}

// ── No response — auto trigger ────────────────────────────
function autoAlert() {
  fetch('/confirm', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason: 'timeout' })
  });
  showResult('⏰', 'No response — Help sent!',
    'You did not respond. The hospital has been automatically notified.',
    '#f6ad55');
}

// ── Show result screen ────────────────────────────────────
function showResult(icon, title, msg, color) {
  overlay.classList.add('hidden');
  resultScreen.classList.remove('hidden');
  document.getElementById('resultIcon').textContent  = icon;
  document.getElementById('resultTitle').textContent = title;
  document.getElementById('resultTitle').style.color = color;
  document.getElementById('resultMsg').textContent   = msg;
}

// ── Back to monitoring ────────────────────────────────────
function goBack() {
  resultScreen.classList.add('hidden');
  monitorScreen.classList.remove('hidden');
}
