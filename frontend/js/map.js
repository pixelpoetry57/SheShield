// ── SheShield Map Module ──────────────────────────────────────────────────────
const MapModule = (() => {
  let map, youMarker;
  const markers       = [];
  const contactMarkers = {};
  let currentFilter   = 'all';
  let panelOpen       = true;

  const COLOR     = { high: '#e05c6b', med: '#e8a040', safe: '#2bba8a' };
  const SEV_LABEL = { high: 'High risk', med: 'Medium risk', safe: 'Resolved' };
  const TYPE_LABEL = { dark_lane: 'Dark lane', harassment: 'Harassment', broken_light: 'Broken light', unsafe_toilet: 'Unsafe toilet', other: 'Other' };

  const makeIcon = (severity) => {
    const c = COLOR[severity], size = severity === 'high' ? 18 : 14;
    const pulse = severity === 'high'
      ? `<circle cx="9" cy="9" r="9" fill="${c}" opacity="0.22"><animate attributeName="r" values="9;16;9" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.22;0;0.22" dur="1.8s" repeatCount="indefinite"/></circle>` : '';
    return L.divIcon({
      className: '',
      html: `<svg width="${size+10}" height="${size+10}" viewBox="0 0 ${size+10} ${size+10}" style="overflow:visible">${pulse}<circle cx="${(size+10)/2}" cy="${(size+10)/2}" r="${size/2}" fill="${c}" stroke="white" stroke-width="1.5"/></svg>`,
      iconSize: [size+10, size+10], iconAnchor: [(size+10)/2, (size+10)/2], popupAnchor: [0, -(size/2+8)]
    });
  };

  const youIcon = () => L.divIcon({
    className: '',
    html: `<svg width="22" height="22" viewBox="0 0 22 22" style="overflow:visible"><circle cx="11" cy="11" r="11" fill="#d4537e" opacity="0.18"><animate attributeName="r" values="11;20;11" dur="2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.18;0;0.18" dur="2s" repeatCount="indefinite"/></circle><circle cx="11" cy="11" r="7" fill="#d4537e" stroke="white" stroke-width="2"/></svg>`,
    iconSize: [22, 22], iconAnchor: [11, 11], popupAnchor: [0, -14]
  });

  const contactIcon = () => L.divIcon({
    className: '',
    html: `<svg width="18" height="18" viewBox="0 0 18 18"><circle cx="9" cy="9" r="8" fill="#a06abf" stroke="white" stroke-width="1.5"/></svg>`,
    iconSize: [18, 18], iconAnchor: [9, 9]
  });

  const popupHTML = (issue) => {
    const tc = COLOR[issue.severity];
    const timeFmt = issue.createdAt ? new Date(issue.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : (issue.time || '');
    return `<div class="popup-inner">
      <div class="popup-type" style="color:${tc}">${TYPE_LABEL[issue.type] || issue.type}</div>
      <div class="popup-title">${issue.title}</div>
      <div class="popup-row">📍 ${issue.location}</div>
      <div class="popup-row">⏱ ${timeFmt} &nbsp;·&nbsp; ${issue.anonymous ? 'Anonymous' : 'Named'}</div>
      <div class="popup-row">👥 ${issue.confirmed || 0} confirmed &nbsp;·&nbsp; Severity ${issue.severityScore || '?'}/5</div>
      <div class="popup-row" style="color:${tc}">● ${issue.status || 'Open'}</div>
      ${issue.aiTag ? `<div class="popup-ai">AI insight: ${issue.aiTag}</div>` : ''}
      ${issue.severity !== 'safe' ? `<button class="popup-verify-btn" onclick="MapModule.verify('${issue._id || issue.id}')">I've seen this too — verify (+1)</button>` : ''}
    </div>`;
  };

  const addMarker = (issue) => {
    if (!map) return;
    const m = L.marker([issue.lat, issue.lng], { icon: makeIcon(issue.severity) })
      .addTo(map).bindPopup(popupHTML(issue), { maxWidth: 250, className: '' });
    m.issueId = issue._id || issue.id;
    markers.push(m);
    return m;
  };

  const updateYouMarker = (lat, lng) => {
    if (!map) return;
    if (youMarker) { youMarker.setLatLng([lat, lng]); return; }
    youMarker = L.marker([lat, lng], { icon: youIcon(), zIndexOffset: 1000 })
      .addTo(map)
      .bindPopup('<div class="popup-inner"><div class="popup-title" style="color:#d4537e">Your location</div><div class="popup-row">GPS active · sharing with contacts</div></div>');
  };

  const updateContactMarker = (userId, lat, lng) => {
    if (!map) return;
    if (contactMarkers[userId]) { contactMarkers[userId].setLatLng([lat, lng]); return; }
    contactMarkers[userId] = L.marker([lat, lng], { icon: contactIcon(), zIndexOffset: 999 }).addTo(map);
  };

  const showSOSMarker = (userId, lat, lng) => {
    if (!map) return;
    map.flyTo([lat, lng], 16, { duration: 0.8 });
  };

  const flyTo = (id) => {
    const m = markers.find(m => m.issueId == id);
    if (!m) return;
    map.flyTo(m.getLatLng(), 16, { duration: 0.8 });
    setTimeout(() => m.openPopup(), 850);
  };

  const verify = async (id) => {
    try {
      await API.patch('/reports/' + id + '/verify');
      Toast.success('Verified! Thank you 💜');
      map.closePopup();
    } catch(e) { Toast.error(e.message); }
  };

  const setFilter = (f, el) => {
    currentFilter = f;
    document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
    if (el) el.classList.add('active');
    markers.forEach(m => {
      const issue = window._ISSUES ? window._ISSUES.find(i => (i._id || i.id) == m.issueId) : null;
      if (!issue) return;
      if (f === 'all' || issue.severity === f) m.addTo(map); else m.remove();
    });
    renderCards(f);
  };

  const renderCards = (filter) => {
    const scroll = document.getElementById('cardsScroll');
    if (!scroll || !window._ISSUES) return;
    const issues = filter === 'all' ? window._ISSUES : window._ISSUES.filter(i => i.severity === filter);
    document.getElementById('reportCount').textContent = issues.length + ' report' + (issues.length !== 1 ? 's' : '');
    scroll.innerHTML = issues.map(issue => {
      const time = issue.createdAt ? new Date(issue.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : (issue.time || '');
      return `<div class="issue-card severity-${issue.severity}" onclick="MapModule.flyTo('${issue._id || issue.id}')">
        <div class="card-row">
          <div class="card-title">${issue.title}</div>
          <span class="badge badge-${issue.severity === 'high' ? 'danger' : issue.severity === 'med' ? 'amber' : 'green'}">${SEV_LABEL[issue.severity]}</span>
        </div>
        <div class="card-sub">${issue.location} · ${time}</div>
        <div class="card-confirm">${issue.confirmed || 0} confirmed · ${issue.status || 'Open'}</div>
      </div>`;
    }).join('');
  };

  const togglePanel = () => {
    panelOpen = !panelOpen;
    const scroll = document.getElementById('cardsScroll');
    const btn    = document.getElementById('sos-btn');
    if (scroll) scroll.style.display = panelOpen ? '' : 'none';
    if (btn)    btn.style.display    = panelOpen ? '' : 'none';
  };

  const init = async () => {
    const center = CONFIG.MAP_CENTER;
    map = L.map('map', { center, zoom: CONFIG.MAP_ZOOM, zoomControl: false, attributionControl: false });
    L.tileLayer(CONFIG.TILE_URL, { maxZoom: 19 }).addTo(map);
    L.control.zoom({ position: 'topright' }).addTo(map);

    // Load reports from API
    try {
      const pos = LocationManager.get();
      const query = pos ? `?lat=${pos.lat}&lng=${pos.lng}&radius=5000` : '';
      window._ISSUES = await API.get('/reports' + query);
    } catch {
      window._ISSUES = FALLBACK_ISSUES;
    }
    window._ISSUES.forEach(addMarker);
    renderCards('all');
  };

  return { init, addMarker, updateYouMarker, updateContactMarker, showSOSMarker, flyTo, verify, setFilter, togglePanel, renderCards };
})();

// Static fallback issues for offline/demo mode
const FALLBACK_ISSUES = [
  { id: 1, lat: 28.6325, lng: 77.2195, title: "Dark lane — Sector 4", type: "dark_lane", severity: "high", severityScore: 5, location: "Near Connaught Place", confirmed: 8, time: "15 min ago", anonymous: true, aiTag: "Unlit pedestrian road — high risk after dark.", status: "Open" },
  { id: 2, lat: 28.6290, lng: 77.2260, title: "Harassment spot — Bus stop", type: "harassment", severity: "high", severityScore: 4, location: "MG Road Bus Stop 12", confirmed: 3, time: "42 min ago", anonymous: true, aiTag: "Multiple harassment reports at night hours.", status: "Open" },
  { id: 3, lat: 28.6355, lng: 77.2235, title: "Broken streetlight", type: "broken_light", severity: "med", severityScore: 3, location: "Janpath Road near Gate 2", confirmed: 5, time: "2 hrs ago", anonymous: false, aiTag: "Streetlight non-functional 3+ days.", status: "Authority notified" },
  { id: 4, lat: 28.6310, lng: 77.2175, title: "Unsafe public toilet", type: "unsafe_toilet", severity: "med", severityScore: 2, location: "Central Park entrance", confirmed: 2, time: "5 hrs ago", anonymous: false, aiTag: "No lock, poor lighting, no CCTV.", status: "Open" },
  { id: 5, lat: 28.6340, lng: 77.2280, title: "Resolved — streetlight fixed", type: "broken_light", severity: "safe", severityScore: 0, location: "Parliament Street", confirmed: 4, time: "1 day ago", anonymous: false, aiTag: "Area now well-lit and safe.", status: "Resolved" },
  { id: 6, lat: 28.6270, lng: 77.2215, title: "Dark underpass", type: "dark_lane", severity: "high", severityScore: 5, location: "Rajpath Underpass", confirmed: 11, time: "3 hrs ago", anonymous: true, aiTag: "Poorly lit underpass. Highest severity zone.", status: "Open" }
];
