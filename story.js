(() => {
  const root = document.getElementById('story'); if (!root) return;
  const st = root.querySelector('.st'), ctl = root.querySelector('.ctl'), say = root.querySelector('.say'), board = root.querySelector('.board');
  const art = n => `assets/story/${n}.png`;
  const slow = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timers = [], colour = '#d9772f', prog, turn = 0, steps = 0;
  const later = (f, t) => timers.push(setTimeout(f, slow ? Math.min(t, 100) : t));
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const el = (html, parent = st) => { parent.insertAdjacentHTML('beforeend', html); return parent.lastElementChild; };
  function fx(x, y, ch = '♥', color) { const f = el(`<span class="fx" style="left:${x}%;top:${y}%">${ch}</span>`); if (color) f.style.color = color; setTimeout(() => f.remove(), 1000); }
  const burst = (n, ch) => { for (let i = 0; i < n; i++) later(() => fx(15 + Math.random() * 70, 30 + Math.random() * 45, ch || (i % 2 ? '✦' : '♥')), i * 90); };
  function scene(name, text) { clear(); st.dataset.s = name; st.innerHTML = '<div class="shelf"></div><div class="floor2"></div>'; ctl.innerHTML = ''; board.innerHTML = ''; say.textContent = text; }
  const btn = (label, fn) => { const b = el(`<button type="button">${label}</button>`, ctl); b.onclick = fn; return b; };
  function person(n, left) {
    const b = el(`<button type="button" class="sp idle" style="left:${left}%" aria-label="Say hi"><img src="${art(n)}" alt=""></button>`);
    b.onclick = () => { b.classList.add('hop', 'blush'); fx(parseFloat(b.style.left) + 6, 25); setTimeout(() => b.classList.remove('hop', 'blush'), 900); };
    return b;
  }
  const swap = (b, n) => b.firstChild.src = art(n);

  function intro() {
    scene('idle', 'Look who just dropped in. Tap them!'); st.classList.add('drop');
    person('b0', 30); person('g0', 51);
    later(() => { st.classList.remove('drop'); burst(8); btn('Get comfy ✦', outfit); }, 1100);
  }
  function outfit() {
    clear(); ctl.innerHTML = ''; say.textContent = 'Outfit change…';
    const [b, g] = st.querySelectorAll('.sp'); burst(18, '✦');
    b.style.opacity = g.style.opacity = 0;
    later(() => { swap(b, 'b1'); swap(g, 'g1'); b.style.opacity = g.style.opacity = 1; }, 600);
    later(() => btn('To the painting table →', walk), 1200);
  }
  function walk() {
    scene('walk', 'Tap to walk them over.'); steps = 0;
    const b = person('b2', 4), g = person('g2', 22);
    const table = el(`<img src="${art('back')}" alt="" style="position:absolute;right:-60%;bottom:10%;width:40%;transition:right 1s">`);
    let f = 0;
    const cycle = () => { f ^= 1; swap(b, f ? 'b2b' : 'b2'); swap(g, f ? 'g2b' : 'g2'); if (b.classList.contains('walk')) fx(parseFloat(b.style.left) + 4, 86, '•', '#b98a78'); later(cycle, 260); };
    const step = () => {
      if (steps >= 3) return; steps++;
      b.classList.add('walk'); g.classList.add('walk');
      b.style.left = 4 + steps * 9 + '%'; g.style.left = 22 + steps * 9 + '%';
      table.style.right = -60 + steps * 21 + '%';
      if (steps === 3) later(() => { scene('sit', 'Settling in…'); el(`<div class="scene"><img class="base" src="${art('table')}" alt="The couple sitting with a white clay tortoise"></div>`); later(paint, 1600); }, 1400);
    };
    later(cycle, 260); btn('Walk 👣', step); later(step, 500);
  }

  /* tortoise: four paintable parts, painted dab by dab through a clip path */
  const PARTS = {
    legs: '<path d="M58 112h24v30H58zM136 112h24v30h-24z"/>',
    head: '<path d="M18 52h16v-8h26v8h12v12h8v40H68v12H30v-12H14V92H8V64h10z"/>',
    shell: '<path d="M68 76h8V56h14V40h20v-8h28v8h18v14h14v22h8v26h8v18H62v-18h6z"/>',
    tail: '<path d="M178 102h12v6h8v12h-20z"/>'
  };
  const svg = () => `<svg class="easel" viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">` +
    Object.entries(PARTS).map(([k, d]) => `<clipPath id="c-${k}">${d}</clipPath><g class="p" data-k="${k}" tabindex="0" role="button" aria-label="Paint the ${k}"><g fill="#f8efe2" stroke="#3a2119" stroke-width="6">${d}</g><g class="ink" clip-path="url(#c-${k})"></g>${k === 'shell' ? '<path d="M100 56h30l14 24-14 24h-30L86 80zM100 56 86 40M130 56l16-14M144 80h26M130 104l10 12M100 104l-10 12M86 80H68" fill="none" stroke="#7a3d20" stroke-opacity=".55" stroke-width="4"/>' : ''}${k === 'head' ? '<path d="M28 66h10v14H28z" fill="#2a1712"/><path d="M22 86h10v6H22z" fill="#ee8d8d"/>' : ''}</g>`).join('') + '</svg>';
  let snapURL = '';
  const overlay = (l, t, w, parent) => el(`<img class="tt" alt="Your tortoise" src="${snapURL}" style="position:absolute;left:${l}%;top:${t}%;width:${w}%">`, parent);

  function paint() {
    scene('paint', 'Pick a colour, then tap or drag on each part of the tortoise.');
    prog = { shell: 0, head: 0, legs: 0, tail: 0 };
    const sc = el('<div class="scene"></div>');
    el(`<img class="base" src="${art('table')}" alt="The couple painting">`, sc);
    el(`<img class="base half l" src="${art('table')}" alt="">`, sc); el(`<img class="base half r" src="${art('table')}" alt="">`, sc);
    const brush = el('<i class="brush"></i>', sc);
    board.innerHTML = svg() + '<progress max="4" value="0" aria-label="Painting progress"></progress>';
    const pic = board.firstElementChild, bar = board.querySelector('progress');
    const snap = () => snapURL = 'data:image/svg+xml,' + encodeURIComponent(pic.outerHTML.replace('class="easel"', 'width="200" height="150"'));
    snap(); const mini = overlay(27, 56, 30, sc);
    [['#d9772f', 'orange brown'], ['#eadb8a', 'cream yellow'], ['#a9c46c', 'yellow green'], ['#8fae7a', 'sage'], ['#e98aa3', 'pink'], ['#8a5a36', 'brown']].forEach(([c, n], i) => {
      const s = btn('', () => { colour = c; ctl.querySelectorAll('.sw').forEach(x => x.setAttribute('aria-pressed', x === s)); });
      s.className = 'sw'; s.style.background = c; s.title = n; s.setAttribute('aria-label', n); s.setAttribute('aria-pressed', !i);
      if (!i) colour = c;
    });
    let done = false, down = false, last = 0;
    const shapes = {}, left = {}, total = {}, pt = pic.createSVGPoint();
    pic.querySelectorAll('.p').forEach(g => shapes[g.dataset.k] = g.querySelector('path'));
    const inside = (k, x, y) => { pt.x = x; pt.y = y; return shapes[k].isPointInFill(pt); };
    const order = Object.keys(PARTS);
    order.forEach((k, i) => {
      left[k] = [];
      for (let x = 2; x < 200; x += 4) for (let y = 2; y < 150; y += 4)
        if (inside(k, x, y) && !order.slice(i + 1).some(o => inside(o, x, y))) left[k].push([x, y]);
      total[k] = left[k].length;
    });
    function dab(part, x, y) {
      if (done) return;
      const k = part.dataset.k, ink = part.querySelector('.ink'), ns = 'http://www.w3.org/2000/svg';
      const c = document.createElementNS(ns, 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 24); c.setAttribute('fill', colour); ink.appendChild(c);
      left[k] = left[k].filter(([a, b]) => Math.hypot(a - x, b - y) > 24);
      const covered = 1 - left[k].length / total[k];
      prog[k] = covered >= .85 ? 1 : covered;
      if (prog[k] >= 1) ink.innerHTML = `<path d="M0 0h200v150H0z" fill="${colour}"/>`;
      bar.value = Object.values(prog).reduce((a, b) => a + b);
      snap(); mini.src = snapURL;
      if (Date.now() - last > 900) {
        last = Date.now(); turn ^= 1;
        const h = sc.querySelector(turn ? '.half.r' : '.half.l');
        for (const e of [h, brush]) { e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
        brush.style.setProperty('--c', colour); brush.style.left = turn ? '54%' : '40%';
        fx(turn ? 66 : 32, 30, ['♥', '✦', '♪'][Math.random() * 3 | 0]);
      }
      fx(40 + Math.random() * 18, 68, '•', colour);
      const todo = order.filter(o => prog[o] < 1);
      say.textContent = todo.length ? 'Still to paint: ' + todo.join(', ') : 'All painted! ♡';
      if (!todo.length) { done = true; later(celebrate, 1400); }
    }
    const at = e => {
      const part = document.elementFromPoint(e.clientX, e.clientY)?.closest('.p'); if (!part) return null;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(pic.getScreenCTM().inverse()); return { part, p };
    };
    let px = 0, py = 0;
    pic.onpointerdown = e => { down = true; px = e.clientX; py = e.clientY; const h = at(e); if (h) dab(h.part, h.p.x, h.p.y); };
    pic.onpointermove = e => { if (!down || Math.hypot(e.clientX - px, e.clientY - py) < 16) return; px = e.clientX; py = e.clientY; const h = at(e); if (h) dab(h.part, h.p.x, h.p.y); };
    pic.onpointerup = pic.onpointerleave = pic.onpointercancel = () => down = false;
    pic.style.touchAction = 'none';
    pic.onkeydown = e => { const part = e.target.closest('.p'); if (part && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const n = left[part.dataset.k]; if (n.length) dab(part, ...n[n.length >> 1]); } };
  }
  const wiggle = t => { t.animate([{ rotate: '0deg' }, { rotate: '-9deg' }, { rotate: '9deg' }, { rotate: '0deg' }], 500); fx(48, 55); };
  function celebrate() {
    scene('celebrate', 'You painted it together! ♡ Tap the tortoise.');
    const sc = el('<div class="scene"></div>'); el(`<img class="base" src="${art('joy')}" alt="The couple admiring their tortoise">`, sc);
    const t = overlay(30, 61, 33, sc); t.onclick = () => wiggle(t); sc.firstChild.onclick = () => burst(6);
    burst(24); later(() => wiggle(t), 700); btn('Keep this memory 📷', memory);
  }
  function memory() {
    scene('memory', 'Tap the photo to enlarge it.');
    const f = el(`<button type="button" class="photo" aria-pressed="false"><div class="pic"><img src="${art('hug')}" alt="The couple hugging" style="height:84%;left:6%;bottom:0"><img src="${snapURL}" alt="their painted tortoise" style="width:44%;right:3%;bottom:6%"></div><p>One little tortoise, two little artists, one very special memory. ♡</p></button>`);
    f.onclick = () => f.setAttribute('aria-pressed', f.classList.toggle('big'));
    burst(10); btn('Play it again ↺', intro);
  }
  let px = 0;
  st.addEventListener('pointermove', e => { if (slow || Date.now() - px < 140) return; px = Date.now(); const r = st.getBoundingClientRect(); fx((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100, '·'); });
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); intro(); } }, { threshold: .5 });
  io.observe(st);
})();
