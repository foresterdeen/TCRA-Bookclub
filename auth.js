(() => {
  if (!TCRA.url || !TCRA.key || !window.supabase) return; // demo mode until configured
  const db = supabase.createClient(TCRA.url, TCRA.key);
  let user = null, isAdmin = false, ready = false, timer;
  window.tcra = { db, user: () => user };
  const $ = id => document.getElementById(id);
  const fresh = () => ({ member: { ...seed.member, name: 'Reader', todayPages: 0, streakDays: 0, badgesEarned: 0, goalCompletion: 0, notifUnread: 0 }, reading: [], reflections: [] });
  const localSave = save, show = setRole;
  save = () => {
    localSave();
    if (!user || !ready) return;
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const { member, reading, reflections } = state;
      const { error } = await db.from('member_data').upsert({ user_id: user.id, data: { member, reading, reflections } });
      if (error) toast('Could not save online. Check your connection.');
    }, 600);
  };
  setRole = async role => {
    if (role === 'public') { if (user) { await db.auth.signOut(); localStorage.removeItem(KEY); location.reload(); } else show(role); }
    else if (!user) navigate('join');
    else if (role === 'admin' && !isAdmin) toast('Admins only.');
    else show(role);
  };
  renderPublicJoin = () => `<section class="max-w-md mx-auto px-4 py-12"><form onsubmit="tcraAuth(event)" class="bg-white rounded-2xl p-8 border space-y-3">
    <h1 class="text-2xl font-bold text-navy-900">Join or sign in</h1>
    <input id="a-name" placeholder="Name (new members)" maxlength="40" class="w-full border rounded-lg p-3" />
    <input id="a-mail" type="email" required placeholder="Email" class="w-full border rounded-lg p-3" />
    <input id="a-pass" type="password" required minlength="8" placeholder="Password (8+ characters)" class="w-full border rounded-lg p-3" />
    <button name="up" class="w-full py-3 rounded-full bg-navy-900 text-white font-semibold">Create account</button>
    <button name="in" class="w-full py-3 rounded-full border border-navy-900 font-semibold">Sign in</button></form></section>`;
  window.tcraAuth = async e => {
    e.preventDefault();
    const cred = { email: $('a-mail').value.trim(), password: $('a-pass').value };
    const name = $('a-name').value.replace(/[<>&"'`]/g, '').trim() || 'Reader';
    const { data, error } = e.submitter?.name === 'up'
      ? await db.auth.signUp({ ...cred, options: { data: { name }, emailRedirectTo: location.origin } })
      : await db.auth.signInWithPassword(cred);
    if (error) return toast(error.message);
    if (!data.session) return toast('Check your email to confirm, then sign in.');
    start(data.session.user);
  };
  async function start(u) {
    ready = false; user = u;
    const [row, adm] = await Promise.all([
      db.from('member_data').select('data').eq('user_id', u.id).maybeSingle(),
      db.from('admins').select('user_id').eq('user_id', u.id).maybeSingle()]);
    if (row.error) { user = null; return toast('Could not load your account. Refresh to retry.'); }
    const d = row.data?.data || fresh();
    if (!row.data) d.member.name = String(u.user_metadata.name || 'Reader').replace(/[<>&"'`]/g, '');
    Object.assign(state, d); isAdmin = !!adm.data; ready = true;
    if (window.tcraLoad) await tcraLoad();
    show('member');
  }
  state.role = 'public'; state.view = 'home'; Object.assign(state, fresh()); render();
  db.auth.getSession().then(({ data }) => data.session && start(data.session.user));
})();
