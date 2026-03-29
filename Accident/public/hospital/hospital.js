// hospital.js — Hospital display page logic

const socket        = io();
const standbyScreen = document.getElementById('standbyScreen');
const alertScreen   = document.getElementById('alertScreen');
const lastUpdate    = document.getElementById('lastUpdate');

let alertCount = 0;

// ── Receive alert from server ─────────────────────────────
socket.on('hospital_alert', (data) => {
  alertCount++;
  showAlert(data.time, data.reason);
});

// ── Optional: server says cancel ─────────────────────────
socket.on('hospital_clear', () => {
  // Only clear if no active alert is showing
  // (user cancelled before timer ran out — no alert needed)
});

// ── Show the alert screen ─────────────────────────────────
function showAlert(time, reason) {
  standbyScreen.classList.add('hidden');
  alertScreen.classList.remove('hidden');

  document.getElementById('alertTime').textContent   = time;
  document.getElementById('alertReason').textContent = reason;
  document.getElementById('alertCount').textContent  = alertCount;

  // Play browser alert sound if supported
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'square';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(660, ctx.currentTime + 0.2);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.4);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.8);
  } catch (e) { /* audio not available */ }
}

// ── Acknowledge and return to standby ────────────────────
function acknowledge() {
  alertScreen.classList.add('hidden');
  standbyScreen.classList.remove('hidden');
  lastUpdate.textContent = 'Last alert acknowledged at ' + new Date().toLocaleTimeString();
}
