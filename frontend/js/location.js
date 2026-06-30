// ── SheShield Location Manager ────────────────────────────────────────────────
// On app open: immediately shares live location with close ones + nearby centers
const LocationManager = (() => {
  let watchId       = null;
  let intervalId    = null;
  let currentPos    = null;
  let sessionShared = false;   // first share of this session

  const onPosition = async (pos) => {
    currentPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };

    // Update "you" marker on the map
    if (window.MapModule) MapModule.updateYouMarker(currentPos.lat, currentPos.lng);

    // Socket live update
    if (window.SocketModule && Auth.isLoggedIn()) {
      SocketModule.emitLocation(currentPos.lat, currentPos.lng);
    }

    // First time this session — share with contacts via API + email
    if (!sessionShared && Auth.isLoggedIn()) {
      sessionShared = true;
      try {
        await API.post('/location/share', { lat: currentPos.lat, lng: currentPos.lng, notifyContacts: true });
        document.getElementById('location-banner').classList.add('visible');
        setTimeout(() => document.getElementById('location-banner').classList.remove('visible'), 6000);
        Toast.success('Your location shared with close ones 💜', 4000);
      } catch (e) { console.warn('Location share error:', e.message); }
    }
  };

  const start = () => {
    if (!navigator.geolocation) return Toast.error('Geolocation not supported');

    // One-shot on open
    navigator.geolocation.getCurrentPosition(onPosition,
      () => Toast.info('Could not get location — using map default'),
      { enableHighAccuracy: true, timeout: 8000 }
    );

    // Continuous watch
    watchId = navigator.geolocation.watchPosition(onPosition, null, { enableHighAccuracy: true });

    // Periodic API push every 2 minutes
    if (Auth.isLoggedIn()) {
      intervalId = setInterval(async () => {
        if (!currentPos) return;
        try { await API.post('/location/share', { ...currentPos, notifyContacts: false }); } catch {}
      }, CONFIG.LOCATION_INTERVAL);
    }
  };

  const stop = () => {
    if (watchId !== null) navigator.geolocation.clearWatch(watchId);
    if (intervalId)       clearInterval(intervalId);
  };

  const get = () => currentPos;

  return { start, stop, get };
})();
