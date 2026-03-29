// ============================================================
// server.js — Accident Alert System Backend
//
// WHAT THIS DOES:
//   1. Reads "ACCIDENT" string from Arduino via Bluetooth (COM port)
//   2. Emits a Socket.io event to the USER page (popup + 60s timer)
//   3. If user doesn't respond in 60s (or clicks YES), emits alert
//      to the HOSPITAL display page
//
// TWO PAGES:
//   http://localhost:3000/         → User page (on the vehicle/person)
//   http://localhost:3000/hospital → Hospital display page
//
// SETTINGS — edit the block below before running
// ============================================================

const express  = require('express');
const http     = require('http');
const { Server } = require('socket.io');
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');

const app    = express();
const server = http.createServer(app);
const io     = new Server(server);

// ─────────────────────────────────────────────
// SETTINGS  ← change these to match your setup
// ─────────────────────────────────────────────
const COM_PORT  = 'COM3';   // Bluetooth COM port (check Device Manager)
const BAUD_RATE = 9600;     // Must match Arduino baud rate
const PORT      = 3000;     // http://localhost:3000
// ─────────────────────────────────────────────

app.use(express.json());
app.use(express.static('public'));

// Serve hospital page at /hospital
app.get('/hospital', (req, res) => {
  res.sendFile(__dirname + '/public/hospital/index.html');
});

// ── Serial Port Setup ──────────────────────────────────────
const serialPort = new SerialPort({ path: COM_PORT, baudRate: BAUD_RATE, autoOpen: false });
const parser     = serialPort.pipe(new ReadlineParser({ delimiter: '\r\n' }));

serialPort.open((err) => {
  if (err) {
    console.log('⚠️  Could not open COM port:', err.message);
    console.log('   Update COM_PORT in server.js and restart.');
  } else {
    console.log('✅ Arduino connected on', COM_PORT);
  }
});

parser.on('data', (data) => {
  const msg = data.trim().toUpperCase();
  console.log('📡 Arduino:', msg);
  if (msg === 'ACCIDENT') {
    console.log('🚨 Trigger received — notifying user page...');
    io.emit('accident');   // → user page shows popup
  }
});

// ── API Endpoints ──────────────────────────────────────────

// Called when user clicks YES or timer runs out → alert hospital
app.post('/confirm', (req, res) => {
  const { reason } = req.body;   // 'user' | 'timeout'
  console.log('🆘 Alert confirmed:', reason === 'timeout' ? 'NO RESPONSE (auto)' : 'User confirmed');
  io.emit('hospital_alert', {
    time: new Date().toLocaleTimeString(),
    reason: reason === 'timeout' ? 'No response — auto triggered' : 'User confirmed accident'
  });
  res.json({ status: 'ok' });
});

// Called when user clicks NO → cancel
app.post('/cancel', (req, res) => {
  console.log('✅ User cancelled — no accident.');
  io.emit('hospital_clear');   // optional: clear hospital display
  res.json({ status: 'ok' });
});

// ── Start Server ───────────────────────────────────────────
server.listen(PORT, () => {
  console.log('');
  console.log('🌐 User page     → http://localhost:' + PORT);
  console.log('🏥 Hospital page → http://localhost:' + PORT + '/hospital');
  console.log('');
});
