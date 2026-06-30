const Auth = (() => {
  const TOKEN_KEY = 'ss_token';
  const USER_KEY  = 'ss_user';
  const getToken  = () => localStorage.getItem(TOKEN_KEY);
  const getUser   = () => { try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; } };
  const isLoggedIn = () => !!getToken();
  const save = (token, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  };
  const clear = () => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); };
  const headers = () => ({
    'Content-Type': 'application/json',
    ...(getToken() ? { 'Authorization': 'Bearer ' + getToken() } : {})
  });
  const register = async (name, email, phone, password) => {
    const res = await fetch(CONFIG.API_URL + '/auth/register', { method: 'POST', headers: headers(), body: JSON.stringify({ name, email, phone, password }) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed');
    save(data.token, data.user); return data.user;
  };
  const login = async (email, password) => {
    const res = await fetch(CONFIG.API_URL + '/auth/login', { method: 'POST', headers: headers(), body: JSON.stringify({ email, password }) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');
    save(data.token, data.user); return data.user;
  };
  const logout = () => { clear(); window.location.reload(); };
  return { getToken, getUser, isLoggedIn, headers, register, login, logout };
})();
