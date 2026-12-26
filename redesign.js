// New header, phone menu and home page. Remove this file's <script> tag to undo them.
(() => {
  const icon = d => `<svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">${d}</svg>`;
  const links = [['home', 'Home'], ['library', 'Library'], ['collective', 'Reading together'], ['community', 'Community'], ['about', 'About'], ['how-it-works', 'How it works'], ['contact', 'Contact']];

  const header = document.getElementById('public-header');
  header.className = 'bg-cream sticky top-0 z-30';
  header.innerHTML = `<div class="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
    <button id="menu-open" aria-label="Open menu" class="p-3 rounded-xl bg-navy-900/10 text-navy-900">${icon('<path d="M4 7h16M4 12h16M4 17h16"/>')}</button>
    <button onclick="navigate('home')" class="flex items-center gap-2 font-serif text-2xl font-bold text-navy-900"><img src="tcra-logo.png" alt="" class="w-11 h-11 logo-ring"/>TCRA</button>
    <button onclick="navigate('login')" aria-label="My account" class="p-3 text-navy-900">${icon('<circle cx="12" cy="8" r="4"/><path d="M5 21v-2a5 5 0 015-5h4a5 5 0 015 5v2"/>')}</button></div>`;

  const menu = document.createElement('dialog');
  menu.className = 'w-screen h-screen max-w-none max-h-none m-0 p-4 bg-cream overflow-y-auto';
  document.body.appendChild(menu);
  document.getElementById('menu-open').onclick = () => {
    const account = window.tcra?.user() ? [['m-dashboard', 'My dashboard']] : [['login', 'Sign in'], ['join', 'Join the club']];
    menu.innerHTML = `<div class="max-w-md mx-auto space-y-3"><button data-close aria-label="Close menu" class="p-3 rounded-xl bg-navy-900/10">${icon('<path d="M6 6l12 12M18 6L6 18"/>')}</button>
      ${links.concat(account).map(([v, t]) => `<button data-view="${v}" class="block w-full py-4 rounded-full bg-white text-lg font-bold text-navy-900">${t}</button>`).join('')}</div>`;
    menu.showModal();
  };
  menu.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    menu.close();
    if (b.dataset.view) navigate(b.dataset.view);
  };

  window.openGenre = g => { state.libraryGenre = g; navigate('library'); };

  const row = (title, books) => `<section class="max-w-5xl mx-auto py-6"><h2 class="px-4 mb-4 text-2xl font-bold text-navy-900">${title}</h2>
    <div class="flex gap-4 overflow-x-auto px-4 pb-3 snap-x">${books.map(b => `<button onclick="openBookModal(${Number(b.id)})" class="w-40 shrink-0 snap-start text-left">
      ${coverHTML(b, 'h-60 w-40')}<div class="mt-2 font-semibold text-sm text-navy-900">${b.title}</div><div class="text-xs text-charcoal/70">${b.author}</div></button>`).join('')}</div></section>`;

  const oldView = renderPublicView;
  renderPublicView = () => {
    if (state.view !== 'home') return oldView();
    const current = state.books.filter(b => b.id === state.collective.currentBookId);
    return `<section class="text-center px-4 pt-10 pb-10">
        <h1 class="font-serif font-bold text-5xl sm:text-6xl leading-tight text-navy-900">Read. Grow.<br>Lead.</h1>
        <p class="mt-4 max-w-md mx-auto">Build a reading habit with people who love books.</p>
        <button onclick="openSearchModal()" class="mt-8 w-full max-w-xl mx-auto flex items-center justify-between bg-white rounded-full p-2 pl-6 shadow-sm text-charcoal/60">
          Search by title or author<span class="p-3 rounded-full bg-navy-900 text-white">${icon('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>')}</span></button>
      </section>
      <div class="bg-white pb-8">
        <div class="max-w-5xl mx-auto flex gap-3 overflow-x-auto px-4 py-6">${['Fiction', 'Personal Development', 'Science', 'History'].map(g => `<button onclick="openGenre('${g}')" class="shrink-0 px-6 py-3 rounded-full border border-navy-900/30">${g}</button>`).join('')}</div>
        ${current.length ? row('Reading together now', current) : ''}
        ${row('Explore the library', state.books)}
        <div class="text-center px-4 pt-6"><button onclick="navigate('join')" class="px-10 py-4 rounded-full bg-gold-500 text-navy-950 font-semibold">Join the club</button></div>
      </div>`;
  };

  // The workspace switcher now shows for admins only.
  const bar = header.previousElementSibling;
  const oldRender = render;
  render = () => { oldRender(); bar.classList.toggle('hidden', !window.tcra?.isAdmin?.()); };
  render();
})();
