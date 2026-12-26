// Admins put uploaded books to vote. Members vote, and everyone sees the totals.
(() => {
  const plain = s => String(s).replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n));
  const onBallot = b => state.collective.suggestions.some(s => plain(s.title).toLowerCase() === plain(b.title).toLowerCase());

  window.putToVote = async id => {
    const b = state.books.find(x => x.id === id);
    if (!window.tcra || !b || onBallot(b)) return;
    const { error } = await tcra.db.from('suggestions').insert({ title: plain(b.title), author: plain(b.author), by_name: 'Admin', status: 'Approved' });
    if (error) return toast('Not added. Try again.');
    toast('Book is now open for voting.');
    await window.tcraLoad();
  };

  const card = (s, action) => `<div class="bg-white rounded-2xl p-4 border flex items-center justify-between gap-3"><div class="min-w-0"><div class="font-bold">${s.title}</div><div class="text-sm">${s.author}</div></div>${action}</div>`;

  const admin = renderAdminContent;
  renderAdminContent = () => state.view !== 'a-books' || !window.tcra ? admin() : admin() + `<h2 class="text-xl font-bold text-navy-900 mt-6">Put a book to vote</h2><div class="space-y-3">${state.books.map(b => card(b,
    onBallot(b) ? '<span class="shrink-0 text-sm font-semibold">Added</span>' : `<button onclick="putToVote(${Number(b.id)})" class="shrink-0 px-4 py-2 rounded-full bg-navy-900 text-white text-sm font-semibold">Put to vote</button>`)).join('')}</div>`;

  const member = renderMemberContent;
  renderMemberContent = () => state.view !== 'm-collective' || !window.tcra ? member() : member() + `<h2 class="text-xl font-bold text-navy-900 mt-6">Vote for the next book</h2><div class="space-y-3">${state.collective.suggestions.filter(s => s.status === 'Approved').map(s => card(s,
    `<button onclick="voteBook(${Number(s.id)})" class="shrink-0 px-4 py-2 rounded-full bg-gold-500 text-navy-950 text-sm font-semibold">Vote (${Number(s.votes)})</button>`)).join('') || '<p>No books are open for voting yet.</p>'}</div>`;
})();
