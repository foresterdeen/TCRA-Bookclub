// Achievements earned from real reading, with progress, and a header that fits phones.
(() => {
  const style = document.createElement('style');
  style.textContent = `@media (max-width: 639px) {
    #public-header > div { padding: 0 .75rem; gap: .5rem; }
    #public-header a { gap: .5rem; min-width: 0; }
    #public-header a img { width: 2.5rem; height: 2.5rem; }
    #public-header a .font-serif.text-xl { font-size: 1rem; }
    #public-header a .text-xs, #public-header button[onclick="navigate('join')"] { display: none; } }`;
  document.head.appendChild(style);

  const day = ago => { const d = new Date(); d.setDate(d.getDate() - ago); return d.toDateString(); };

  const update = () => {
    const m = state.member;
    if (m.todayDate !== day(0)) { m.todayDate = day(0); m.todayPages = 0; }
    if (m.lastRead !== day(0) && m.lastRead !== day(1)) m.streakDays = 0;
    const id = state.collective.currentBookId;
    const book = state.books.find(b => b.id === id), mine = state.reading.find(r => r.bookId === id);
    const goals = {
      'First Book': [state.reading.length, 1, 'book started', '📖'],
      '7-Day Streak': [m.streakDays, 7, 'days in a row', '🔥'],
      'Goal Reached': [m.todayPages, m.dailyTarget, 'pages today', '🏆'],
      'Collective Reader': [mine?.pagesRead || 0, book?.pages || 1, 'pages of the group book', '👥']
    };
    m.earned = m.earned || {};
    const list = state.badges.map(b => {
      const [done, need, unit, icon] = goals[b.name];
      if (done >= need) m.earned[b.name] = true;
      b.earned = !!m.earned[b.name];
      const shown = b.earned ? need : Math.min(done, need);
      return { name: b.name, earned: b.earned, icon, unit, shown, need };
    });
    m.badgesEarned = list.filter(b => b.earned).length;
    return list;
  };

  const cards = list => `<div class="grid grid-cols-2 gap-3 text-center">${list.map(b => `<div class="p-3 rounded-2xl border ${b.earned ? 'bg-cream border-gold-500' : 'bg-white border-navy-900/10'}">
    <div class="text-2xl ${b.earned ? '' : 'grayscale opacity-40'}">${b.icon}</div><div class="text-sm font-semibold text-navy-900">${b.name}</div>
    <progress class="w-full h-2" value="${b.shown}" max="${b.need}"></progress>
    <div class="text-xs text-charcoal/70">${b.earned ? 'Earned' : `${b.shown} of ${b.need} ${b.unit}`}</div></div>`).join('')}</div>`;

  const log = logProgress;
  logProgress = (bookId, pages) => {
    const item = state.reading.find(r => r.bookId === bookId);
    if (!item || !state.books.some(b => b.id === bookId)) return;
    update();
    const m = state.member;
    if (m.lastRead !== day(0)) { m.streakDays += 1; m.lastRead = day(0); }
    log(bookId, pages);
    update(); save(); render();
  };

  const old = renderMemberContent;
  renderMemberContent = () => {
    const list = update();
    if (state.view === 'm-achievements') return `<h1 class="font-serif text-2xl font-bold text-navy-900">Achievements</h1>${cards(list)}`;
    const html = old();
    return state.view !== 'm-dashboard' ? html : html.replace(/Your Recent Achievements<\/div>[\s\S]*?grid-cols-3[^>]*>(?:\s*<div[^>]*><div[^>]*>[^<]*<\/div><div[^>]*>[^<]*<\/div><\/div>)*\s*<\/div>/, () => 'Your Achievements</div>' + cards(list));
  };
  render();
})();
