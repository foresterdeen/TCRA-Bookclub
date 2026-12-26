// Admins can delete book suggestions and public reflections.
(() => {
  window.removeItem = async (table, id) => {
    if (!window.tcra || !confirm('Delete this permanently?')) return;
    const { data, error } = await tcra.db.from(table).delete().eq('id', id).select('id');
    if (error || !data.length) return toast('Not deleted. Check the database rules.');
    toast('Deleted.');
    await window.tcraLoad();
  };
  const button = (table, id) => `<button onclick="removeItem('${table}', ${Number(id)})" class="px-4 py-2 rounded-full border border-red-700 text-red-700 text-sm font-semibold">Delete</button>`;
  const card = (title, text, action) => `<div class="bg-white rounded-2xl p-4 border flex flex-wrap items-center justify-between gap-3"><div class="min-w-0"><div class="font-bold">${title}</div><div class="text-sm">${text}</div></div>${action}</div>`;

  const old = renderAdminContent;
  renderAdminContent = () => {
    if (state.view !== 'a-collective' || !window.tcra) return old();
    const shared = state.reflections.filter(r => r.visibility === 'Public');
    return old() + `<h2 class="text-xl font-bold text-navy-900 mt-6">Delete suggestions</h2><div class="space-y-3">${state.collective.suggestions.map(s => card(s.title, `${s.author} • ${s.status}`, button('suggestions', s.id))).join('') || '<p>No suggestions yet.</p>'}</div>
      <h2 class="text-xl font-bold text-navy-900 mt-6">Public reflections</h2><div class="space-y-3">${shared.map(r => card(r.bookTitle, r.text, button('reflections', r.id))).join('') || '<p>No public reflections yet.</p>'}</div>`;
  };
})();
