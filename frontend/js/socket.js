// ── SheShield Socket.IO Client ────────────────────────────────────────────────
const SocketModule = (() => {
  let socket = null;

  const connect = () => {
    if (!window.io) return console.warn('Socket.IO not loaded');
    socket = io(CONFIG.SOCKET_URL);

    socket.on('connect', () => {
      const user = Auth.getUser();
      if (user) socket.emit('register', { userId: user.id });
    });

    // Contact's live location update
    socket.on('contact:location', ({ userId, lat, lng }) => {
      if (window.MapModule) MapModule.updateContactMarker(userId, lat, lng);
    });

    // Someone triggered SOS
    socket.on('sos:alert', ({ userId, name, lat, lng }) => {
      Toast.error(`🆘 SOS from ${name || 'a contact'}! Tap map to view.`, 8000);
      if (window.MapModule) MapModule.showSOSMarker(userId, lat, lng);
    });

    // New report from another user
    socket.on('report:new', (report) => {
      if (window.MapModule) MapModule.addMarker(report);
      Toast.info('New safety report near you', 3000);
    });
  };

  const emitLocation = (lat, lng) => {
    if (!socket) return;
    const user = Auth.getUser();
    if (user) socket.emit('location:update', { userId: user.id, lat, lng });
  };

  const emitSOS = (lat, lng) => {
    if (!socket) return;
    const user = Auth.getUser();
    if (user) socket.emit('sos:trigger', { userId: user.id, lat, lng });
  };

  return { connect, emitLocation, emitSOS };
})();
