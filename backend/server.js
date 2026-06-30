// ─── SheShield Backend Server ────────────────────────────────────────────────
require('dotenv').config();
const express    = require('express');
const http       = require('http');
const { Server } = require('socket.io');
const cors       = require('cors');
const helmet     = require('helmet');
const rateLimit  = require('express-rate-limit');
const mongoose   = require('mongoose');

const authRoutes     = require('./routes/auth');
const reportRoutes   = require('./routes/reports');
const contactRoutes  = require('./routes/contacts');
const locationRoutes = require('./routes/location');
const sosRoutes      = require('./routes/sos');
const centerRoutes   = require('./routes/centers');

const app    = express();
const server = http.createServer(app);
const io     = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || '*',
    methods: ['GET', 'POST']
  }
});

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use('/api', limiter);

app.use('/api/auth',     authRoutes);
app.use('/api/reports',  reportRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/location', locationRoutes);
app.use('/api/sos',      sosRoutes);
app.use('/api/centers',  centerRoutes);

app.get('/health', (_, res) => res.json({ status: 'ok', app: 'SheShield API' }));
app.use((_, res) => res.status(404).json({ error: 'Route not found' }));
app.use((err, _, res, __) => {
  console.error('Unhandled error:', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

const activeUsers = new Map();

io.on('connection', (socket) => {
  socket.on('register', ({ userId, contactIds }) => {
    activeUsers.set(userId, { socketId: socket.id, contacts: contactIds || [] });
    socket.join('user:' + userId);
  });
  socket.on('location:update', ({ userId, lat, lng }) => {
    const user = activeUsers.get(userId);
    if (!user) return;
    user.lat = lat; user.lng = lng;
    user.contacts.forEach(cId => {
      io.to('user:' + cId).emit('contact:location', { userId, lat, lng, time: Date.now() });
    });
  });
  socket.on('sos:trigger', ({ userId, lat, lng }) => {
    const user = activeUsers.get(userId);
    if (!user) return;
    user.contacts.forEach(cId => {
      io.to('user:' + cId).emit('sos:alert', { userId, lat, lng, time: Date.now() });
    });
  });
  socket.on('disconnect', () => {
    activeUsers.forEach((v, k) => { if (v.socketId === socket.id) activeUsers.delete(k); });
  });
});

app.set('io', io);

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/sheshield';
mongoose.connect(MONGO_URI)
  .then(() => {
    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => console.log('SheShield server running on port ' + PORT));
  })
  .catch(err => { console.error('MongoDB error:', err.message); process.exit(1); });

module.exports = { app, io };
