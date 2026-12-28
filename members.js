// Admin Members page: suspend, restore or delete a member. Supabase enforces who may do this (members.sql).
(() => {
  if (!window.tcra) return;
  let list, loading = false;
  const safe = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const load = async () => {
    loading = true;
    const { data, error } = await tcra.db.rpc('admin_members');
    list = error ? null : data;
    loading = false;
    render();
  };
  window.memberAction = async (id, action) => {
    const m = list.find(x => x.id === id);
    if (action === 'suspend' && !confirm(`Suspend ${m.name}?`)) return;
    if (action === 'delete' && prompt(`This permanently deletes ${m.name} (${m.email}). Type DELETE to confirm.`) !== 'DELETE') return;
    const { error } = await tcra.db.rpc('admin_member_action', { target: id, action });
    if (error) return toast('Not done. Try again.');
    toast({ suspend: 'Member suspended.', restore: 'Member restored.', delete: 'Member deleted.' }[action]);
    await load();
  };
  const button = (m, action, label) => `<button onclick="memberAction('${m.id}','${action}')" class="px-4 py-2 rounded-full border text-sm font-semibold ${action === 'delete' ? 'text-red-700 border-red-300' : ''}">${label}</button>`;
  const old = renderAdminContent;
  renderAdminContent = () => {
    if (state.view !== 'a-members') { list = undefined; return old(); }
    if (list === undefined && !loading) load();
    const body = list === undefined ? '<p>Loading members…</p>'
      : list === null ? '<p>Could not load members. Run members.sql in Supabase, then refresh.</p>'
      : list.map(m => `<div class="bg-white rounded-2xl border p-4 space-y-2"><p class="font-bold">${safe(m.name)}${m.is_admin ? ' (admin)' : ''}${m.suspended ? ' (suspended)' : ''}</p><p class="text-sm break-all">${safe(m.email)}</p>
        ${m.is_admin ? '' : `<div class="flex flex-wrap gap-2">${m.suspended ? button(m, 'restore', 'Restore') : button(m, 'suspend', 'Suspend')}${button(m, 'delete', 'Delete')}</div>`}</div>`).join('');
    return `<h1 class="text-2xl font-bold text-navy-900">Members</h1>${body}`;
  };
})();
