// Phone menu for the original header. The role switcher shows for admins only.
(() => {
  const icon = d => `<svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">${d}</svg>`;
  const links = [['home', 'Home'], ['library', 'Library'], ['collective', 'Collective Reading'], ['community', 'Community'], ['about', 'About'], ['contact', 'Contact']];
  const header = document.getElementById('public-header');

  const open = document.createElement('button');
  open.setAttribute('aria-label', 'Open menu');
  open.className = 'lg:hidden p-2 rounded-xl bg-cream text-navy-900 shrink-0';
  open.innerHTML = icon('<path d="M4 7h16M4 12h16M4 17h16"/>');
  header.firstElementChild.prepend(open);

  const menu = document.createElement('dialog');
  menu.className = 'w-screen h-screen max-w-none max-h-none m-0 p-4 bg-cream overflow-y-auto';
  document.body.appendChild(menu);
  open.onclick = () => {
    const account = window.tcra?.user() ? [['m-dashboard', 'My dashboard']] : [['login', 'Sign in'], ['join', 'Join the club']];
    menu.innerHTML = `<div class="max-w-md mx-auto space-y-3"><button aria-label="Close menu" class="p-3 rounded-xl bg-navy-900/10">${icon('<path d="M6 6l12 12M18 6L6 18"/>')}</button>
      ${links.concat(account).map(([v, t]) => `<button data-view="${v}" class="block w-full py-4 rounded-full bg-white text-lg font-bold text-navy-900">${t}</button>`).join('')}</div>`;
    menu.showModal();
  };
  menu.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    menu.close();
    if (b.dataset.view) navigate(b.dataset.view);
  };

  // Old home page, with search, categories and book rows placed under the photo.
  window.openGenre = g => { state.libraryGenre = g; navigate('library'); };
  const row = (title, books) => `<div class="max-w-7xl mx-auto py-4"><h2 class="px-4 mb-4 text-2xl font-bold text-navy-900">${title}</h2>
    <div class="flex gap-4 overflow-x-auto px-4 pb-3">${books.map(b => `<button onclick="openBookModal(${Number(b.id)})" class="w-40 shrink-0 text-left">
      ${coverHTML(b, 'h-60 w-40')}<div class="mt-2 font-semibold text-sm text-navy-900">${b.title}</div><div class="text-xs">${b.author}</div></button>`).join('')}</div></div>`;
  const oldView = renderPublicView;
  renderPublicView = () => {
    const html = oldView();
    if (state.view !== 'home') return html;
    const current = state.books.filter(b => b.id === state.collective.currentBookId);
    const extra = `<section class="bg-cream py-6">
      <div class="px-4"><button onclick="openSearchModal()" class="block w-full max-w-xl mx-auto bg-white rounded-full px-6 py-4 text-left shadow-sm text-charcoal/60">🔍 Search by title or author</button></div>
      <div class="max-w-7xl mx-auto flex gap-3 overflow-x-auto px-4 py-4">${['Fiction', 'Personal Development', 'Science', 'History'].map(g => `<button onclick="openGenre('${g}')" class="shrink-0 px-5 py-2.5 rounded-full border border-navy-900/30 bg-white">${g}</button>`).join('')}</div>
      ${current.length ? row('Reading together now', current) : ''}${row('Explore the library', state.books)}</section>`;
    return html.replace('</section>', () => '</section>' + extra);
  };

  const bar = header.previousElementSibling;
  const oldRender = render;
  render = () => { oldRender(); bar.classList.toggle('hidden', !window.tcra?.isAdmin?.()); };
  render();
})();
