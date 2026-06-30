// ── SheShield App Controller ──────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {

  // ── Auth gate ────────────────────────────────────────────────────────────────
  if (!Auth.isLoggedIn()) {
    showAuthOverlay('login');
    return;
  }

  bootApp();
});

async function bootApp() {
  const user = Auth.getUser();

  // Update header avatar
  const avatar = document.getElementById('header-avatar');
  if (avatar && user) avatar.textContent = (user.name || 'U')[0].toUpperCase();

  // Connect socket
  SocketModule.connect();

  // Start location (shares immediately on app open)
  LocationManager.start();

  // Init map
  await MapModule.init();

  // Load bottom nav
  setupNav();
  showPage('map');
}

// ── Auth overlay ──────────────────────────────────────────────────────────────
function showAuthOverlay(mode) {
  document.getElementById('auth-overlay').classList.add('visible');
  renderAuth(mode);
}

function renderAuth(mode) {
  const box = document.getElementById('auth-box');
  if (mode === 'login') {
    box.innerHTML = `
      <div class="auth-hero">
        <div class="auth-logo">She<span style="color:var(--text-soft);font-weight:400">Shield</span></div>
        <div class="auth-tagline">Your safety, every step of the way 💜</div>
      </div>
      <div class="auth-form">
        <div class="form-group">
          <label class="form-label">Email</label>
          <input id="auth-email" class="form-input" type="email" placeholder="you@example.com" autocomplete="email"/>
        </div>
        <div class="form-group">
          <label class="form-label">Password</label>
          <input id="auth-pass" class="form-input" type="password" placeholder="••••••••" autocomplete="current-password"/>
        </div>
        <button class="btn btn-primary btn-full" onclick="doLogin()">Sign in</button>
        <div class="auth-switch">New here? <a onclick="renderAuth('register')">Create an account →</a></div>
      </div>`;
  } else {
    box.innerHTML = `
      <div class="auth-hero">
        <div class="auth-logo">She<span style="color:var(--text-soft);font-weight:400">Shield</span></div>
        <div class="auth-tagline">Join thousands of safer women 💜</div>
      </div>
      <div class="auth-form">
        <div class="form-group"><label class="form-label">Full Name</label><input id="auth-name" class="form-input" type="text" placeholder="Your name"/></div>
        <div class="form-group"><label class="form-label">Email</label><input id="auth-email" class="form-input" type="email" placeholder="you@example.com"/></div>
        <div class="form-group"><label class="form-label">Phone</label><input id="auth-phone" class="form-input" type="tel" placeholder="+91 99999 99999"/></div>
        <div class="form-group"><label class="form-label">Password</label><input id="auth-pass" class="form-input" type="password" placeholder="Min 6 characters"/></div>
        <button class="btn btn-primary btn-full" onclick="doRegister()">Create account</button>
        <div class="auth-switch">Already have an account? <a onclick="renderAuth('login')">Sign in →</a></div>
      </div>`;
  }
}

async function doLogin() {
  const email = document.getElementById('auth-email').value.trim();
  const pass  = document.getElementById('auth-pass').value;
  try {
    await Auth.login(email, pass);
    document.getElementById('auth-overlay').classList.remove('visible');
    bootApp();
  } catch(e) { Toast.error(e.message); }
}

async function doRegister() {
  const name  = document.getElementById('auth-name').value.trim();
  const email = document.getElementById('auth-email').value.trim();
  const phone = document.getElementById('auth-phone').value.trim();
  const pass  = document.getElementById('auth-pass').value;
  try {
    await Auth.register(name, email, phone, pass);
    document.getElementById('auth-overlay').classList.remove('visible');
    bootApp();
  } catch(e) { Toast.error(e.message); }
}

// ── Navigation ────────────────────────────────────────────────────────────────
function setupNav() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const page = item.dataset.page;
      showPage(page);
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
      item.classList.add('active');
    });
  });
}

function showPage(page) {
  // Map page — show map + panel, hide other pages
  const mapWrapper = document.getElementById('map-wrapper');
  const panel      = document.getElementById('panel');
  const pages      = document.querySelectorAll('.page');
  if (page === 'map') {
    mapWrapper.style.display = '';
    panel.style.display      = '';
    pages.forEach(p => { p.classList.remove('active'); p.style.display = 'none'; });
    if (window.map) setTimeout(() => window.map.invalidateSize(), 50);
  } else {
    mapWrapper.style.display = 'none';
    panel.style.display      = 'none';
    pages.forEach(p => {
      p.style.display = p.id === 'page-' + page ? 'block' : 'none';
      p.classList.toggle('active', p.id === 'page-' + page);
    });
    if (page === 'centers') loadCenters();
    if (page === 'profile') loadProfile();
  }
}

// ── SOS ───────────────────────────────────────────────────────────────────────
function triggerSOS() {
  document.getElementById('sos-modal').classList.add('visible');
  const pos = LocationManager.get();
  if (pos && Auth.isLoggedIn()) {
    API.post('/sos/trigger', { lat: pos.lat, lng: pos.lng })
      .catch(e => console.warn('SOS API error:', e.message));
    SocketModule.emitSOS(pos.lat, pos.lng);
  }
}

function cancelSOS() {
  document.getElementById('sos-modal').classList.remove('visible');
  Toast.success('Alert cancelled. Stay safe 💜');
}

// ── Report modal ──────────────────────────────────────────────────────────────
function openReportModal() {
  document.getElementById('report-modal').classList.add('visible');
}
function closeReportModal() {
  document.getElementById('report-modal').classList.remove('visible');
}

async function submitReport() {
  const pos = LocationManager.get() || { lat: CONFIG.MAP_CENTER[0], lng: CONFIG.MAP_CENTER[1] };
  const payload = {
    title:        document.getElementById('rep-title').value.trim(),
    type:         document.getElementById('rep-type').value,
    severity:     document.getElementById('rep-severity').value,
    severityScore: parseInt(document.getElementById('rep-severity-score').value) || 3,
    location:     document.getElementById('rep-location').value.trim() || 'Current location',
    description:  document.getElementById('rep-desc').value.trim(),
    anonymous:    document.getElementById('rep-anon').checked,
    lat: pos.lat, lng: pos.lng
  };
  if (!payload.title) return Toast.error('Please enter a title');
  try {
    await API.post('/reports', payload);
    closeReportModal();
    Toast.success('Report submitted — thank you! 💜');
    // Reload reports on map
    window._ISSUES = await API.get('/reports');
    MapModule.renderCards('all');
  } catch(e) { Toast.error(e.message); }
}

// ── Centers page ──────────────────────────────────────────────────────────────
async function loadCenters() {
  const container = document.getElementById('centers-list');
  container.innerHTML = '<p style="color:var(--text-muted);font-size:13px;">Loading nearby centers…</p>';
  try {
    const pos = LocationManager.get();
    const q = pos ? `?lat=${pos.lat}&lng=${pos.lng}` : '';
    const centers = await API.get('/centers' + q);
    const TYPE_ICON = { one_stop: '🏥', police: '👮‍♀️', ngo: '🤝', counselling: '💙', hospital: '🏨', other: '📍' };
    container.innerHTML = centers.map(c => `
      <div class="center-card" onclick="window.open('tel:${c.phone}')">
        <div class="center-icon">${TYPE_ICON[c.type] || '📍'}</div>
        <div class="center-info">
          <div class="center-name">${c.name}</div>
          <div class="center-addr">${c.address}</div>
          <div class="center-meta">
            <span class="center-phone">📞 ${c.phone}</span>
            ${c.distanceKm ? `<span class="center-dist">${c.distanceKm} km away</span>` : ''}
            ${c.open24h ? '<span class="open24">24/7</span>' : ''}
          </div>
        </div>
      </div>`).join('');
  } catch(e) {
    container.innerHTML = '<p style="color:var(--danger);font-size:13px;">Could not load centers.</p>';
  }
}

// ── Profile / Contacts page ───────────────────────────────────────────────────
async function loadProfile() {
  const user = Auth.getUser();
  if (!user) return;
  document.getElementById('profile-avatar-letter').textContent = (user.name || 'U')[0].toUpperCase();
  document.getElementById('profile-name').textContent = user.name || '';
  document.getElementById('profile-email').textContent = user.email || '';
  loadContacts();
}

async function loadContacts() {
  const list = document.getElementById('contacts-list');
  list.innerHTML = '<p style="color:var(--text-muted);font-size:13px;">Loading…</p>';
  try {
    const contacts = await API.get('/contacts');
    if (!contacts.length) { list.innerHTML = '<p style="color:var(--text-muted);font-size:13px;">No contacts yet. Add trusted ones below.</p>'; return; }
    list.innerHTML = contacts.map(c => `
      <div class="contact-item">
        <div>
          <div class="contact-name">${c.name}</div>
          <div class="contact-relation">${c.relation}</div>
          <div class="contact-phone">${c.phone}${c.email ? ' · ' + c.email : ''}</div>
        </div>
        <span class="contact-del" onclick="deleteContact('${c._id}')">🗑</span>
      </div>`).join('');
  } catch(e) { list.innerHTML = '<p style="color:var(--danger);font-size:13px;">Could not load contacts.</p>'; }
}

async function addContact() {
  const name     = document.getElementById('c-name').value.trim();
  const phone    = document.getElementById('c-phone').value.trim();
  const email    = document.getElementById('c-email').value.trim();
  const relation = document.getElementById('c-relation').value;
  if (!name || !phone) return Toast.error('Name and phone are required');
  try {
    await API.post('/contacts', { name, phone, email, relation });
    Toast.success('Contact added 💜');
    document.getElementById('c-name').value = document.getElementById('c-phone').value = document.getElementById('c-email').value = '';
    loadContacts();
  } catch(e) { Toast.error(e.message); }
}

async function deleteContact(id) {
  try {
    await API.delete('/contacts/' + id);
    Toast.info('Contact removed');
    loadContacts();
  } catch(e) { Toast.error(e.message); }
}
