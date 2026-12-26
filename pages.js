// Sign-in and sign-up pages, and member and admin layout.
(() => {
  const esc = v => String(v ?? '').replace(/[&<>"'`]/g, c => '&#' + c.charCodeAt(0) + ';');
  const field = (id, type, label, extra = '') => `<label class="block text-sm font-semibold">${label}<input id="${id}" type="${type}" required ${extra} class="mt-1 w-full font-normal"/></label>`;
  const authPage = signup => `<section class="max-w-md mx-auto px-4 py-10"><h1 class="text-4xl font-bold text-navy-900 text-center">${signup ? 'Join the club' : 'Welcome back'}</h1>
    <p class="mt-2 mb-6 text-center">${signup ? 'Create your account to start reading with us.' : 'Sign in to continue reading.'}</p>
    <form onsubmit="tcraAuth(event)" class="bg-white rounded-2xl border p-6 space-y-4">
      ${signup ? field('a-name', 'text', 'Your name', 'maxlength="40" autocomplete="name"') : '<input id="a-name" type="hidden"/>'}
      ${field('a-mail', 'email', 'Email', 'autocomplete="email"')}
      ${field('a-pass', 'password', 'Password', signup ? 'minlength="8" autocomplete="new-password"' : 'autocomplete="current-password"')}
      <button name="${signup ? 'up' : 'in'}" class="w-full py-3 rounded-full bg-navy-900 text-white font-semibold">${signup ? 'Create account' : 'Sign in'}</button></form>
    <p class="mt-5 text-center">${signup ? 'Already a member?' : 'New here?'} <button onclick="navigate('${signup ? 'login' : 'join'}')" class="font-bold underline text-navy-900">${signup ? 'Sign in' : 'Create an account'}</button></p></section>`;

  const view = renderPublicView;
  renderPublicView = () => window.tcra && (state.view === 'join' || state.view === 'login') ? authPage(state.view === 'join') : view();

  // Visiting public pages keeps people signed in. Only "Log out" ends the session.
  const go = navigate, authRole = setRole;
  navigate = v => {
    const user = window.tcra?.user();
    if (user) {
      if (v === 'login' || v === 'join') v = 'm-dashboard';
      state.role = v.startsWith('m-') ? 'member' : v.startsWith('a-') && tcra.isAdmin() ? 'admin' : 'public';
    }
    go(v);
  };
  window.tcraLogout = () => authRole('public');
  setRole = role => role === 'public' && window.tcra?.user() ? navigate('home') : authRole(role);

  renderSidebarShell = (kind, items, body) => {
    if (kind === 'member') items = [...items.slice(0, 6), ['m-community', '💬', 'Community'], ['m-notifications', '🔔', 'Notifications'], items[6]];
    const chip = (on) => `shrink-0 px-4 py-2 rounded-full text-sm font-semibold ${on ? 'bg-navy-900 text-white' : 'bg-white text-navy-900 border border-navy-900/20'}`;
    return `<div class="min-h-screen bg-cream"><div class="max-w-5xl mx-auto">
      <div class="flex items-center justify-between px-4 py-3"><button onclick="navigate('home')" class="flex items-center gap-2 font-serif text-xl font-bold text-navy-900"><img src="tcra-logo.png" alt="" class="w-10 h-10 logo-ring"/>TCRA</button>
        <button onclick="tcraLogout()" class="px-4 py-2 rounded-full border border-navy-900/30 text-sm font-semibold">Log out</button></div>
      <nav class="flex gap-2 overflow-x-auto px-4 pb-3">${items.map(([id, icon, label]) => `<button onclick="navigate('${id}')" class="${chip(state.view === id)}">${icon} ${label}</button>`).join('')}</nav>
      <main class="p-4 space-y-5">${body}</main></div></div>`;
  };

  // Real member names for admins, as far as the database rules allow.
  let members = null;
  const load = window.tcraLoad;
  if (load) window.tcraLoad = async () => {
    await load();
    if (!tcra.isAdmin()) return;
    const { data, error } = await tcra.db.from('member_data').select('data');
    members = error ? null : data.map(r => r.data?.member?.name || 'Reader');
    render();
  };
  const admin = renderAdminContent;
  renderAdminContent = () => state.view !== 'a-members' || !window.tcra ? admin() : `<h1 class="text-2xl font-bold text-navy-900">Members</h1>
    ${members ? members.map(n => `<div class="bg-white rounded-2xl border p-4">${esc(n)}</div>`).join('') : '<p>Could not load members. Check the database rules for member_data.</p>'}`;

  render();
})();
