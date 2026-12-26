// Welcome popup, and daily reading reminders set from My Profile.
(() => {
  const welcome = () => {
    if (state.role !== 'public' || state.view !== 'home' || sessionStorage.getItem('tcraWelcome')) return;
    sessionStorage.setItem('tcraWelcome', '1');
    const d = document.createElement('dialog');
    d.className = 'rounded-3xl p-8 max-w-sm text-center text-navy-900';
    d.innerHTML = `<img src="tcra-logo.png" alt="" class="w-20 h-20 mx-auto logo-ring"/><h2 class="mt-4 text-2xl font-bold">Welcome to TCRA Book Club</h2>
      <p class="mt-2">We're glad you're here. Read, grow and lead with us.</p><button class="mt-5 px-8 py-3 rounded-full bg-navy-900 text-white font-semibold">Start exploring</button>`;
    d.querySelector('button').onclick = () => d.remove();
    document.body.appendChild(d);
    d.showModal();
  };
  if (window.tcra) tcra.db.auth.getSession().then(({ data }) => data.session || welcome()); else welcome();

  const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));

  window.saveReminder = async () => {
    const time = document.getElementById('remind-time').value;
    if (!time) return toast('Choose a time first.');
    try {
      if (await Notification.requestPermission() !== 'granted') return toast('Allow notifications in your browser settings.');
      await navigator.serviceWorker.register('sw.js');
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(TCRA.vapid) });
      const { error } = await tcra.db.from('push_subscriptions').upsert({ user_id: tcra.user().id, endpoint: sub.endpoint, sub: sub.toJSON(),
        remind_at: time, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, last_sent: null });
      if (error) return toast('Reminder not saved. Try again.');
      localStorage.setItem('tcraRemindAt', time);
      toast('Reminder set.');
    } catch { toast('This phone could not turn on reminders.'); }
  };
  window.stopReminder = async () => {
    try {
      const sub = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
      if (sub) {
        const { error } = await tcra.db.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
        if (error) throw error;
        await sub.unsubscribe();
      }
      localStorage.removeItem('tcraRemindAt');
      toast('Reminders turned off.');
    } catch { toast('Could not turn reminders off. Try again.'); }
  };

  const old = renderMemberContent;
  renderMemberContent = () => {
    if (state.view !== 'm-profile' || !window.tcra) return old();
    const saved = localStorage.getItem('tcraRemindAt');
    return old() + `<div class="bg-white rounded-2xl p-6 border mt-5 space-y-3"><h2 class="font-bold text-navy-900">Daily reading reminder</h2>
    ${supported ? `<input id="remind-time" type="time" value="${/^\d\d:\d\d$/.test(saved) ? saved : '07:00'}" class="border rounded-xl p-3"/>
      <div class="flex flex-wrap gap-2"><button onclick="saveReminder()" class="px-5 py-2.5 rounded-full bg-navy-900 text-white text-sm font-semibold">Save reminder</button>
      <button onclick="stopReminder()" class="px-5 py-2.5 rounded-full border border-navy-900/30 text-sm font-semibold">Turn off</button></div>`
      : '<p>To get reminders on iPhone, add this site to your home screen and open it from there.</p>'}</div>`;
  };
})();
