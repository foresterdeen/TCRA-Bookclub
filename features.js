(() => {
  const esc = v => String(v ?? '').replace(/[&<>"'`]/g, c => '&#' + c.charCodeAt(0) + ';');
  const safeImg = u => /^(https:\/\/covers\.openlibrary\.org\/|data:image\/jpeg;base64,)[\w\/.\-?=+]*$/.test(u || '') ? u : '';
  const $ = id => document.getElementById(id);
  const isbn = { 'Thinking, Fast and Slow': '9780374533557', 'Sapiens': '9780062316097' };
  const baseCover = coverHTML;
  coverHTML = (b, cls = 'h-48 w-full') => {
    const url = safeImg(b.cover) || (isbn[b.title] && `https://covers.openlibrary.org/b/isbn/${isbn[b.title]}-L.jpg?default=false`);
    if (!url) return baseCover(b, cls);
    return `<div class="${cls} relative shrink-0">${baseCover(b, 'h-full w-full overflow-hidden')}<img src="${url}" alt="${b.title} cover" onerror="this.remove()" class="absolute inset-0 w-full h-full object-cover rounded-md bg-white" /></div>`;
  };
  let story = '', picked = '';
  const about = renderPublicAbout;
  renderPublicAbout = () => about() + `<section class="max-w-4xl mx-auto px-4 pb-12"><div class="bg-white rounded-2xl p-8 border flex flex-col sm:flex-row gap-6 items-center">
    <img src="founder.jpg" alt="Rebecca Oladele" class="w-48 h-48 rounded-full object-cover object-top border-4 border-gold-500" />
    <div><h2 class="text-2xl font-bold text-navy-900">Meet our Founder</h2><p class="font-semibold mt-2">Rebecca Oladele (Mighty Becky)</p><p class="text-sm">Founder</p><p class="mt-3 whitespace-pre-line">${esc(story)}</p></div></div></section>`;
  const admin = renderAdminContent;
  const input = 'w-full border rounded-lg p-3', btn = 'px-5 py-2.5 rounded-full bg-navy-900 text-white text-sm font-semibold';
  renderAdminContent = () => {
    if (state.view === 'a-books') return `<form onsubmit="addBook(event)" class="bg-white rounded-2xl p-6 border space-y-3"><h1 class="text-2xl font-bold">Add a book</h1>
      <input id="ab-t" required placeholder="Title" class="${input}"/><input id="ab-a" required placeholder="Author" class="${input}"/>
      <select id="ab-g" class="${input}"><option>Fiction</option><option>Personal Development</option><option>Science</option><option>History</option></select>
      <input id="ab-p" type="number" min="1" required placeholder="Pages" class="${input}"/><input id="ab-y" type="number" placeholder="Year published" class="${input}"/>
      <input id="ab-l" type="url" placeholder="Link to read or buy (https://...)" class="${input}"/><textarea id="ab-d" placeholder="Short description" class="${input}"></textarea>
      <button type="button" onclick="findCover()" class="${btn}">Find cover</button><div id="covers" class="flex gap-2 overflow-x-auto"></div>
      <label class="block text-sm">Or upload a cover <input type="file" accept="image/*" onchange="uploadCover(this)"/></label><button class="${btn}">Save book</button></form>`;
    if (state.view === 'a-settings') return admin() + `<div class="bg-white rounded-2xl p-6 border space-y-3"><h2 class="font-bold">Why I started the club</h2><textarea id="story" rows="5" maxlength="1500" class="${input}">${esc(story)}</textarea><button onclick="saveStory()" class="${btn}">Save story</button></div>`;
    return admin();
  };
  const choose = url => { picked = url; $('covers').innerHTML = `<img src="${url}" alt="Chosen cover" class="h-36 rounded"/>`; };
  window.pickCover = el => choose(el.src);
  window.findCover = async () => {
    try {
      const q = new URLSearchParams({ title: $('ab-t').value, author: $('ab-a').value, limit: 10, fields: 'cover_i' });
      const found = (await (await fetch('https://openlibrary.org/search.json?' + q)).json()).docs.filter(d => d.cover_i).slice(0, 5);
      $('covers').innerHTML = found.map(d => `<img src="https://covers.openlibrary.org/b/id/${Number(d.cover_i)}-M.jpg" onclick="pickCover(this)" alt="Cover option" class="h-36 rounded cursor-pointer"/>`).join('') || 'No cover found. Upload one instead.';
    } catch { toast('Search failed. Try again or upload a cover.'); }
  };
  window.uploadCover = async el => {
    try {
      const img = await createImageBitmap(el.files[0]), c = document.createElement('canvas');
      c.width = 300; c.height = Math.round(300 * img.height / img.width);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      choose(c.toDataURL('image/jpeg', 0.8));
    } catch { toast('Could not read that image. Use a JPG or PNG.'); }
  };
  window.saveStory = async () => {
    if (!window.tcra) return toast('Connect Supabase first.');
    const text = $('story').value.trim();
    const { error } = await tcra.db.from('settings').upsert({ id: 1, story: text });
    if (!error) story = text;
    toast(error ? 'Not saved.' : 'Story saved.');
  };
  if (!window.tcra) return render(); // demo mode
  const db = tcra.db;
  const need = () => tcra.user() || (navigate('join'), toast('Please sign in first.'), null);
  window.tcraLoad = async () => {
    const [b, s, r, t] = await Promise.all([db.from('books').select('*').order('id'), db.rpc('list_suggestions'),
      db.from('reflections').select('*').order('id', { ascending: false }), db.from('settings').select('story').maybeSingle()]);
    if (b.error || s.error || r.error) return toast('Could not load club data. Refresh to retry.');
    state.books = seed.books.concat(b.data.map(({ id, data: d }) => ({ id, title: esc(d.title), author: esc(d.author), genre: esc(d.genre), desc: esc(d.desc), pages: Number(d.pages) || 1, year: Number(d.year) || '', color: '#12294D', cover: safeImg(d.cover), linkUrl: /^https:\/\//.test(d.linkUrl) ? esc(d.linkUrl) : '#' })));
    state.collective.suggestions = s.data.map(x => ({ id: x.id, title: esc(x.title), author: esc(x.author), status: x.status, votes: Number(x.votes), by: esc(x.by_name) }));
    state.reflections = r.data.map(x => ({ id: x.id, bookTitle: esc(x.book), visibility: x.visibility, text: esc(x.body), date: new Date(x.created_at).toLocaleDateString(), comments: [] }));
    story = t.data?.story || '';
    render();
  };
  const done = async (error, msg) => { toast(error ? (error.code === '23505' ? 'You already voted for this book.' : 'That did not save.') : msg); if (!error) await tcraLoad(); return !error; };
  addBook = async e => {
    e.preventDefault();
    const v = k => $('ab-' + k).value.trim();
    const { error } = await db.from('books').insert({ data: { title: v('t'), author: v('a'), genre: v('g'), pages: v('p'), year: v('y'), linkUrl: v('l'), desc: v('d'), cover: picked } });
    if (await done(error, 'Book added.')) picked = '';
  };
  voteBook = async id => { if (need()) done((await db.from('votes').insert({ suggestion_id: id })).error, 'Vote recorded.'); };
  suggestBook = async e => {
    e.preventDefault(); if (!need()) return;
    done((await db.from('suggestions').insert({ title: $('pub-sug-title').value.trim(), author: $('pub-sug-author').value.trim(), by_name: state.member.name })).error, 'Sent for admin approval.');
  };
  approveSug = async id => done((await db.from('suggestions').update({ status: 'Approved' }).eq('id', id)).error, 'Approved for voting.');
  addReflection = async e => {
    e.preventDefault(); if (!need()) return;
    done((await db.from('reflections').insert({ name: state.member.name, book: $('r-book').value, visibility: $('r-vis').value, body: $('r-text').value.trim() })).error, 'Reflection saved.');
  };
  tcraLoad();
})();
