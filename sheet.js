(() => {
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const start = () => { const s = document.createElement('script'); s.src = 'script.js'; s.onload = s.onerror = () => document.documentElement.classList.remove('loading'); document.body.append(s); };
  if (!SHEET_ID) return start();

  const load = tab => new Promise((ok, fail) => {
    const fn = 'sheet_' + tab, s = document.createElement('script');
    const timer = setTimeout(fail, 8000);
    window[fn] = r => {
      clearTimeout(timer);
      if (r.status === 'error') return fail();
      const head = r.table.cols.map(c => c.label.trim().toLowerCase());
      ok(r.table.rows.map(row => Object.fromEntries(head.map((h, i) => {
        const c = row.c[i];
        return [h, c ? String(c.f ?? c.v ?? '').trim() : ''];
      }))));
    };
    s.onerror = fail;
    s.src = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(SHEET_ID)}/gviz/tq?headers=1&sheet=${tab}&tqx=responseHandler:${fn}`;
    document.head.append(s);
  });

  const safe = u => /^(https?:|demo\.html|files\/)/i.test(u) ? u : '';
  const driveId = u => (u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*?id=)([\w-]+)/) || [])[1];
  const image = u => driveId(u) ? `https://drive.google.com/thumbnail?id=${driveId(u)}&sz=w1200` : safe(u);
  const file = u => driveId(u) ? `https://drive.google.com/uc?export=download&id=${driveId(u)}` : safe(u);
  const text = (el, v) => { if (el && v) el.textContent = v; };
  const find = (q, start, el) => $$(q, el).find(x => x.textContent.trim().startsWith(start));

  Promise.all(['profile', 'links', 'skills', 'projects'].map(load)).then(([profile, links, skills, projects]) => {
    const P = Object.fromEntries(profile.map(r => [r.key.toLowerCase(), r.value]));
    const list = projects.filter(x => x.slug && x.tampil.toLowerCase() !== 'tidak');
    const wanted = new URLSearchParams(location.search).get('p');
    const current = list.find(x => x.slug === wanted) || list[0];
    const page = location.pathname.split('/').pop().replace('.html', '');

    $$('.desktop, .mobile').forEach(view => {
      if (page === '' || page === 'index') {
        text(view.querySelector('h1'), P.judul);
        text(view.querySelector('h2'), P.nama);
        text(find('p', '@', view), P.username);
        const note = find('p', 'Work Profiles', view);
        if (note) { const next = note.nextElementSibling; text(note, P.highlight_judul); text(next, P.highlight_teks); }
        const bio = find('p', 'I\'m a self-taught', view);
        if (bio && P.bio) bio.replaceChildren(...P.bio.split('*').map((t, i) => {
          if (i % 2 === 0) return t;
          const m = document.createElement('mark');
          m.style.cssText = 'background:#343434;color:#F5F5F5;padding:0 4px';
          m.textContent = t;
          return m;
        }));
        const img = view.querySelector('img');
        if (img && image(P.foto_url || '')) img.src = image(P.foto_url);
        const building = view.querySelector('a[href="detail.html"]');
        if (building && P.project_sekarang) { building.textContent = '> ' + P.project_sekarang; building.href = 'detail.html?p=' + encodeURIComponent(P.project_sekarang); }

        const first = find('a', 'GitHub', view);
        if (first) {
          const old = ['GitHub', 'LinkedIn', 'Instagram'].map(n => find('a', n, view)).filter(Boolean);
          links.filter(l => l.label && l.posisi.toLowerCase() === 'follow').forEach(l => {
            const a = first.cloneNode();
            a.textContent = l.label;
            a.href = safe(l.url) || 'demo.html?view=' + encodeURIComponent(l.label);
            first.before(a);
          });
          old.forEach(a => a.remove());
        }
        const chip = find('span', 'Video editing', view);
        if (chip && skills.length) {
          const box = chip.parentElement, styles = $$('span', box).map(x => x.style.cssText);
          box.replaceChildren(...skills.filter(k => k.nama).map((k, i) => {
            const x = document.createElement('span');
            x.style.cssText = styles[i % styles.length];
            x.textContent = k.nama;
            return x;
          }));
        }
      }

      if (page === 'projects') {
        text(view.querySelector('h1'), P.judul_projects);
        const count = find('span', '> 6', view);
        if (count) count.textContent = `> ${list.length} projects and counting`;
        const cards = $$('a[href="detail.html"]', view).filter(a => a.parentElement.querySelector('span')).map(a => a.parentElement.parentElement);
        if (!cards.length) return;
        const grid = cards[0].parentElement, model = cards[0];
        grid.replaceChildren(...list.map(x => {
          const card = model.cloneNode(true), [row, desc, tags, date] = card.children;
          const a = row.querySelector('a');
          a.textContent = x.nama || x.slug;
          a.href = 'detail.html?p=' + encodeURIComponent(x.slug);
          desc.textContent = x.deskripsi_card;
          $$('span', tags).forEach((t, i) => { const v = [x.tag1, x.tag2][i]; v ? t.textContent = v : t.remove(); });
          date.textContent = x.tanggal_update ? '— Last updated ' + x.tanggal_update : '';
          return card;
        }));
      }

      if (page === 'detail' && current) {
        text(view.querySelector('h1'), current.nama || current.slug);
        const about = find('h2, h3, p', '— About', view);
        if (about) text(about.nextElementSibling, current.deskripsi_detail);
        ['web', 'food'].forEach((old, i) => {
          const t = $$('span', view).find(x => x.textContent === old);
          if (t) { const v = [current.tag1, current.tag2][i]; v ? t.textContent = v : t.remove(); }
        });
        const box = view.querySelector('[role="img"]'), shot = image(current.screenshot_url);
        if (box && shot) {
          const img = document.createElement('img');
          img.src = shot; img.alt = current.nama;
          img.style.cssText = 'display:block;box-sizing:border-box;width:100%;height:auto;border:1px solid #777;border-radius:12px;box-shadow:0 10px 24px #0006';
          box.style.height = 'auto';
          box.style.display = 'block';
          box.style.background = 'none';
          box.nextElementSibling?.remove(); // tiga blok contoh dibuang kalau ada screenshot
          box.replaceChildren(img);
        }
        [['Download .zip', current.zip_url], ['Alternative link', current.alternative_url], ['View on GitHub', current.github_url]].forEach(([label, url]) => {
          if (url === '-') find('a', label, view)?.remove();
        });
      }
    });

    const LINKS = { 'Download .zip': '', 'Alternative link': '', 'View on GitHub': '' };
    links.forEach(l => { if (l.label) LINKS[l.label] = safe(l.url) || 'demo.html?view=' + encodeURIComponent(l.label); });
    const support = links.find(l => l.posisi.toLowerCase() === 'support');
    if (support && !safe(support.url)) {
      delete LINKS[support.label];
      $$('a').filter(a => a.textContent.trim() === 'Support').forEach(a => a.addEventListener('click', e => { e.preventDefault(); alert("Support isn't available yet"); }));
    }
    if (current) {
      LINKS['Download .zip'] = file(current.zip_url);
      LINKS['Alternative link'] = safe(current.alternative_url);
      LINKS['View on GitHub'] = safe(current.github_url);
    }
    window.SHEET = {
      STATUS: ['working', 'break', 'idle'].includes((P.status || '').toLowerCase()) ? P.status.toLowerCase() : 'idle',
      WORKING_ON: P.project_sekarang || '',
      EMAIL: P.email || 'hello@example.com',
      LINKS,
      PROJECTS: Object.fromEntries(list.map(x => [x.slug, [x.deskripsi_detail, x.tag1, x.tag2]]))
    };
  }).catch(() => console.warn('Sheet tidak bisa dibaca, memakai data contoh.')).finally(start);
})();
