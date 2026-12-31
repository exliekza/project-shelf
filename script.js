// ===== BAGIAN YANG BOLEH KAMU UBAH =====
let STATUS = 'working';            // 'working' | 'break' | 'idle'
let WORKING_ON = 'pixel-kitchen';
let LINKS = {                      // ganti dengan link aslimu, mis. 'https://github.com/namamu'
  'GitHub': 'demo.html?view=GitHub', 'LinkedIn': 'demo.html?view=LinkedIn',
  'Instagram': 'demo.html?view=Instagram', 'Support': 'demo.html?view=Support',
  'Download .zip': '', 'Alternative link': '', 'View on GitHub': ''   // '' = demo otomatis per project
};
let EMAIL = 'hello@example.com';
let PROJECTS = {
  'pixel-kitchen': ['Pick the ingredients you have and get easy recipes, a weekly meal plan, and a shopping list.', 'web', 'food'],
  'habit-garden': ['A habit tracker where your plants grow as you keep streaks.', 'mobile', 'wellness'],
  'mono-ui': ['A black-and-white component kit for minimal websites.', 'ui-kit', 'design'],
  'clip-board': ['A dashboard to plan video edits, assets, and deadlines.', 'web', 'video'],
  'lofi-notes': ['A quiet notes app with offline sync and soft sounds.', 'mobile', 'notes'],
  'warung-page': ['A simple landing page for a small neighborhood food stall.', 'landing', 'business']
};
// ===== BATAS =====
if (window.SHEET) ({ STATUS, WORKING_ON, LINKS, EMAIL, PROJECTS } = window.SHEET);

const all = (q, el = document) => [...el.querySelectorAll(q)];

const [color, text] = {
  working: ['#3FB950', 'Working on: ' + WORKING_ON],
  break: ['#F85149', 'On a long break'],
  idle: ['#8B8B8B', 'No active project']
}[STATUS];
all('[data-status]').forEach(e => e.textContent = text);
all('[data-dot]').forEach(e => e.style.background = color);

// kartu project: buka detail sesuai nama, plus pencarian
all('a[href="detail.html"]').forEach(a => {
  const name = a.textContent.replace('>', '').trim();
  if (PROJECTS[name]) a.href = 'detail.html?p=' + name;
});
all('input').forEach(input => input.addEventListener('input', () => {
  const q = input.value.toLowerCase();
  all('a[href^="detail.html?p="]', input.closest('.desktop, .mobile')).forEach(a => {
    const card = a.parentElement.parentElement;
    card.style.display = card.textContent.toLowerCase().includes(q) ? 'flex' : 'none';
  });
}));

// halaman detail
const p = new URLSearchParams(location.search).get('p');
if (!window.SHEET && location.pathname.endsWith('detail.html') && Object.hasOwn(PROJECTS, p)) {
  const [desc, t1, t2] = PROJECTS[p];
  all('h1').forEach(h => h.textContent = p);
  all('p, span').forEach(e => {
    if (e.textContent.trim() === PROJECTS['pixel-kitchen'][0]) e.textContent = desc;
    else if (e.textContent === 'web') e.textContent = t1;
    else if (e.textContent === 'food') e.textContent = t2;
  });
}

// jumlah download (tersimpan di browser ini saja)
function downloads(add) {
  const key = 'dl-' + (p || 'pixel-kitchen');
  let extra = 0;
  try { extra = +localStorage.getItem(key) || 0; extra += add; localStorage.setItem(key, extra); } catch (e) { extra += add; }
  all('span').filter(x => x.textContent.endsWith(' downloads')).forEach(x => x.textContent = 128 + extra + ' downloads');
}
downloads(0);

// form demo: tidak mengirim apa pun
function form(title) {
  const d = document.createElement('dialog');
  const field = 'width:100%;box-sizing:border-box;padding:12px;margin-top:12px;border-radius:12px;border:1px solid #343434;background:#252525;color:#F5F5F5;font:inherit';
  d.style.cssText = 'width:min(360px,86vw);padding:24px;border-radius:12px;border:1px solid #343434;background:#1A1A1A;color:#F5F5F5;font-family:Space Grotesk,sans-serif';
  d.innerHTML = `<form><h2 style="margin:0;font-size:20px">${title}</h2><input required placeholder="Your name" style="${field}"><textarea required rows="4" placeholder="Your message" style="${field}"></textarea><div style="display:flex;gap:12px;margin-top:16px"><button style="${field};margin:0;background:#F5F5F5;color:#1A1A1A">Send</button><button type="button" style="${field};margin:0">Close</button></div></form>`;
  document.body.append(d);
  d.querySelector('form').addEventListener('submit', e => { e.preventDefault(); d.querySelector('form').innerHTML = '<p>Sent (demo). Nothing was actually delivered.</p>'; setTimeout(() => d.close(), 1800); });
  d.querySelector('[type=button]').addEventListener('click', () => d.close());
  d.addEventListener('close', () => d.remove());
  d.showModal();
}

// tombol
all('a, button').forEach(el => {
  const label = el.textContent.trim();
  if (label in LINKS) el.addEventListener('click', e => {
    e.preventDefault();
    const name = p && Object.hasOwn(PROJECTS, p) ? p : 'pixel-kitchen';
    if (label === 'Download .zip') {
      const link = document.createElement('a');
      link.href = LINKS[label] || 'files/' + name + '.zip';
      link.download = name + '.zip';
      link.click();
      downloads(1);
    } else location.href = LINKS[label] || 'demo.html?view=' + encodeURIComponent(label) + '&p=' + name;
  });
  if (label === 'Contact me' || label === 'Feedback') el.addEventListener('click', e => { e.preventDefault(); form(label); });
  if (label === 'Share') el.addEventListener('click', e => {
    e.preventDefault();
    if (navigator.share) navigator.share({ title: document.title, url: location.href }).catch(() => {});
    else navigator.clipboard.writeText(location.href).then(() => alert('Link disalin'));
  });
  if (label.includes('Like')) {
    const num = el.querySelector('span span:last-child');
    if (!num) return;
    const base = +num.textContent, key = 'like-' + (p || 'pixel-kitchen');
    let liked = false;
    try { liked = localStorage.getItem(key) === '1'; } catch (e) {}
    const draw = () => num.textContent = base + (liked ? 1 : 0);
    draw();
    el.addEventListener('click', () => { liked = !liked; try { localStorage.setItem(key, liked ? '1' : '0'); } catch (e) {} draw(); });
  }
});

// ===== ANIMASI (hapus bagian ini kalau tidak mau) =====
if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const css = document.createElement('style');
  css.textContent = `
  html { scroll-behavior: smooth; }
  body { animation: page-in .4s ease both; }
  @keyframes page-in { from { opacity: 0; } }
  a, button, input, [style*="#252525"] {
    transition: translate .25s ease, scale .15s ease, filter .25s ease, border-color .25s ease, box-shadow .25s ease;
  }
  a:active, button:active { scale: .97; }
  input:focus { box-shadow: 0 0 0 2px #F5F5F566; }
  @media (hover: hover) {
    a:hover, button:hover { filter: brightness(.88); translate: 0 -1px; }
    .card:hover { translate: 0 -4px; border-color: #777 !important; box-shadow: 0 10px 24px #0006; }
  }
  [data-dot] { animation: pulse 2.4s ease-in-out infinite; }
  @keyframes pulse { 50% { opacity: .35; } }
  .reveal { opacity: 0; translate: 0 14px; }
  .reveal.show { opacity: 1; translate: 0 0; transition: opacity .6s ease, translate .6s ease; }
  `;
  document.head.append(css);

  // efek angkat hanya untuk kartu project
  all('a[href^="detail.html?p="]').forEach(a => a.parentElement.parentElement.classList.add('card'));

  // muncul pelan saat di-scroll
  const watcher = new IntersectionObserver(list => list.filter(x => x.isIntersecting).forEach((x, i) => {
    const el = x.target;
    watcher.unobserve(el);
    setTimeout(() => {
      el.classList.add('show');
      setTimeout(() => el.classList.remove('reveal', 'show'), 700);
    }, i * 70);
  }));
  all('h1, [style*="#252525"], [role="img"]').forEach(el => { el.classList.add('reveal'); watcher.observe(el); });
}
