/* INVITÁ — interacciones generales */
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = matchMedia('(pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- Toast ---------- */
  const toastEl = $('#toast'); let toastT;
  window.toast = msg => { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600); };
  document.addEventListener('click', e => { const t = e.target.closest('[data-toast]'); if (t) toast(t.dataset.toast); });

  /* ---------- Dividir títulos en palabras (para que suban desde una máscara) ---------- */
  $$('[data-split]').forEach(el => {
    let i = 0;
    const envolver = nodo => {
      [...nodo.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            w.innerHTML = `<span style="--i:${i++}">${p}</span>`; frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName === 'EM') {
          envolver(n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          const w = document.createElement('span'); w.className = 'w';
          n.replaceWith(w); const s = document.createElement('span'); s.style.setProperty('--i', i++); s.appendChild(n); w.appendChild(s);
        }
      });
    };
    envolver(el);
  });

  /* ---------- Aparición al entrar en pantalla ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  const observar = () => $$('[data-split], [data-reveal], .anf-card').forEach(el => { if (!el.closest('.hero')) io.observe(el); });

  /* ---------- Intro ---------- */
  const listo = () => {
    document.body.classList.add('listo');
    $$('.hero [data-split], .hero [data-reveal]').forEach(el => el.classList.add('in'));
    observar();
  };
  if (reducido || sessionStorageGet('invita-intro')) { document.body.classList.add('sin-intro'); listo(); }
  else { setTimeout(listo, 2300); sessionStorageSet('invita-intro', '1'); }
  function sessionStorageGet(k) { try { return sessionStorage.getItem(k); } catch { return null; } }
  function sessionStorageSet(k, v) { try { sessionStorage.setItem(k, v); } catch { } }

  /* ---------- Scroll suave ---------- */
  if (window.Lenis && !reducido) {
    window.lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    const raf = t => { window.lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
    const dest = $(a.getAttribute('href')); if (!dest) return;
    e.preventDefault();
    if (a.dataset.filtro) filtrar(a.dataset.filtro);
    cerrarMenu();
    window.lenis ? window.lenis.scrollTo(dest, { offset: -20, duration: 1.4 }) : dest.scrollIntoView({ behavior: 'smooth' });
  });

  /* ---------- Nav ---------- */
  const nav = $('#nav'), burger = $('.nav-burger'), menu = $('#menuMovil');
  function cerrarMenu() { menu.classList.remove('abierto'); burger.setAttribute('aria-expanded', 'false'); document.body.classList.remove('menu-abierto'); }
  burger.addEventListener('click', () => {
    const ab = !menu.classList.contains('abierto');
    menu.classList.toggle('abierto', ab); burger.setAttribute('aria-expanded', ab); document.body.classList.toggle('menu-abierto', ab);
  });
  const indicador = $('.nav-indicador'), enlaces = $$('.nav-menu a');
  const moverIndicador = a => { if (!a) { indicador.style.opacity = 0; return; } indicador.style.opacity = 1; indicador.style.width = a.offsetWidth + 'px'; indicador.style.transform = `translateX(${a.offsetLeft}px)`; };
  enlaces.forEach(a => a.addEventListener('mouseenter', () => moverIndicador(a)));
  $('.nav-menu').addEventListener('mouseleave', () => moverIndicador($('.nav-menu a.activo')));

  /* ---------- Hero: imagen dentro del título que va cambiando de elemento ---------- */
  const pillImgs = $$('.h-pill img'); let pi = 0;
  if (pillImgs.length) {
    pillImgs[0].classList.add('on');
    setInterval(() => { pillImgs[pi].classList.remove('on'); pi = (pi + 1) % pillImgs.length; pillImgs[pi].classList.add('on'); $('.h-pill').style.setProperty('--c', ELEMENTOS[pi].color); }, 2200);
  }

  /* ---------- Buscador ---------- */
  const busBtn = $('#busElBtn'), busLista = $('#busElLista'); let busEl = 'todos';
  busBtn.addEventListener('click', () => { const ab = !busLista.classList.contains('abierta'); busLista.classList.toggle('abierta', ab); busBtn.setAttribute('aria-expanded', ab); });
  busLista.addEventListener('click', e => {
    const li = e.target.closest('li'); if (!li) return;
    busEl = li.dataset.v;
    $('#busElTxt').textContent = busEl === 'todos' ? 'Todos los elementos' : EL[busEl].nombre;
    busBtn.style.setProperty('--c', busEl === 'todos' ? '' : EL[busEl].color);
    busLista.classList.remove('abierta'); busBtn.setAttribute('aria-expanded', 'false');
  });
  document.addEventListener('click', e => { if (!e.target.closest('.bus-elemento')) { busLista.classList.remove('abierta'); busBtn.setAttribute('aria-expanded', 'false'); } });
  $$('.bus-chips').forEach(g => g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', g).forEach(x => x.classList.toggle('on', x === b)); }));
  $('#buscador').addEventListener('submit', e => {
    e.preventDefault(); filtrar(busEl);
    const dest = $('#explora'); window.lenis ? window.lenis.scrollTo(dest, { offset: -20, duration: 1.6 }) : dest.scrollIntoView({ behavior: 'smooth' });
  });

  /* ---------- Experiencias ---------- */
  const grid = $('#gridExp');
  grid.innerHTML = EXPERIENCIAS.map(x => {
    const n = NIVELES[x.nivel], libres = x.cupos - x.tomados, c = EL[x.el[0]].color;
    return `<article class="exp" data-el="${x.el.join(' ')}" style="--c:${c}" data-cursor="Reservar">
      <button class="exp-boton" data-abrir-reserva="${x.id}" aria-label="Reservar ${x.titulo}"></button>
      <figure class="exp-img"><img src="${x.img}" alt="" loading="lazy">
        <div class="exp-tags">${x.el.map(e => `<span style="--c:${EL[e].color}">${ICONOS[e]}${EL[e].nombre}</span>`).join('<i>+</i>')}</div>
        <span class="exp-guardar" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></span>
      </figure>
      <div class="exp-info">
        <div class="exp-anf"><span class="sello sello-sm ${n.clase}">${n.txt}</span><span>${x.anfitrion}</span><span class="exp-rating">★ ${x.rating.toFixed(1)} <small>(${x.resenas})</small></span></div>
        <h3>${x.titulo}</h3>
        <p class="exp-meta">${x.duracion} · ${x.lugar}</p>
        <div class="exp-pie">
          <div class="exp-cupos"><span class="exp-barra"><i style="--p:${x.tomados / x.cupos}"></i></span><small>${libres <= 3 ? `<b>¡Quedan ${libres}!</b>` : `${x.tomados} ya van`}</small></div>
          <div class="exp-precio"><small>desde</small><b>${Q(x.precio)}</b></div>
        </div>
      </div>
    </article>`;
  }).join('');
  $$('.exp', grid).forEach((c, i) => { c.style.setProperty('--d', (i % 3) * .08 + 's'); io.observe(c); });

  const filtros = $('#filtros'), pastilla = $('.filtro-pastilla');
  const moverPastilla = b => { pastilla.style.width = b.offsetWidth + 'px'; pastilla.style.transform = `translateX(${b.offsetLeft}px)`; pastilla.style.background = b.style.getPropertyValue('--c') || 'var(--noche)'; };
  function filtrar(id) {
    const b = $(`[data-f="${id}"]`, filtros) || $('[data-f="todos"]', filtros);
    $$('button', filtros).forEach(x => x.classList.toggle('on', x === b)); moverPastilla(b);
    const cards = $$('.exp', grid);
    // FLIP: guardar posiciones, cambiar, animar
    const antes = new Map(cards.map(c => [c, c.getBoundingClientRect()]));
    cards.forEach(c => { const ok = id === 'todos' || c.dataset.el.split(' ').includes(id); c.classList.toggle('oculta', !ok); c.classList.add('in'); });
    if (reducido) return;
    cards.forEach(c => {
      if (c.classList.contains('oculta')) return;
      const a = antes.get(c), d = c.getBoundingClientRect();
      if (!a.width) { c.animate([{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.2,.8,.2,1)' }); return; }
      const dx = a.left - d.left, dy = a.top - d.top;
      if (dx || dy) c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
    });
  }
  window.filtrar = filtrar;
  filtros.addEventListener('click', e => { const b = e.target.closest('button'); if (b) filtrar(b.dataset.f); });
  requestAnimationFrame(() => moverPastilla($('.on', filtros)));
  addEventListener('resize', () => moverPastilla($('.on', filtros)));

  document.addEventListener('click', e => { const t = e.target.closest('[data-abrir-reserva]'); if (t) Reserva.abrir(t.dataset.abrirReserva); });

  /* ---------- Contadores ---------- */
  const ioC = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; ioC.unobserve(e.target);
    const el = e.target, fin = +el.dataset.hasta, pre = el.dataset.pre || '', t0 = performance.now(), dur = 1800;
    const paso = t => { const p = Math.min(1, (t - t0) / dur), v = Math.round(fin * (1 - Math.pow(1 - p, 4))); el.textContent = pre + v.toLocaleString('es-GT'); if (p < 1) requestAnimationFrame(paso); };
    reducido ? el.textContent = pre + fin.toLocaleString('es-GT') : requestAnimationFrame(paso);
  }), { threshold: .6 });
  $$('.contador').forEach(c => ioC.observe(c));
  const tab = $('.b2b-tablero');
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect();
    tab.classList.add('vivo'); let n = 0; const cup = $('.tab-cupos');
    const t = setInterval(() => { cup.textContent = ++n; if (n >= 12) clearInterval(t); }, 110);
  }, { threshold: .5 }).observe(tab);

  /* ---------- Carrusel de anfitriones (arrastre + flechas) ---------- */
  const pista = $('#anfPista');
  $$('.anf-flechas .flecha').forEach(b => b.addEventListener('click', () => pista.scrollBy({ left: +b.dataset.dir * (pista.querySelector('.anf-card').offsetWidth + 20), behavior: 'smooth' })));
  let arr = null;
  pista.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; arr = { x: e.clientX, s: pista.scrollLeft, m: false }; pista.classList.add('arrastrando'); });
  addEventListener('pointermove', e => { if (!arr) return; const dx = e.clientX - arr.x; if (Math.abs(dx) > 4) arr.m = true; pista.scrollLeft = arr.s - dx; });
  addEventListener('pointerup', () => { if (arr) { pista.classList.remove('arrastrando'); arr = null; } });

  /* ---------- Cursor personalizado y botones magnéticos ---------- */
  if (fino && !reducido) {
    const cur = $('.cursor'), txt = $('.cursor-txt');
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; cur.classList.add('vis'); });
    document.addEventListener('pointerleave', () => cur.classList.remove('vis'));
    const mover = () => { cx += (mx - cx) * .2; cy += (my - cy) * .2; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(mover); }; mover();
    document.addEventListener('pointerover', e => {
      const c = e.target.closest('[data-cursor]'), l = e.target.closest('a, button, input, label, [role="option"]');
      cur.classList.toggle('grande', !!c); txt.textContent = c ? c.dataset.cursor : '';
      cur.classList.toggle('enlace', !c && !!l);
    });
    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- Bucle de scroll: parallax, manifiesto, sendero, cierre, nav ---------- */
  const alScrollElementos = iniciarElementos();
  const hero = $('.hero-card'), heroBg = $('.hero-bg'), nubes = $('.hero-nubes'), heroCont = $('.hero-contenido');
  const manif = $('#manifTexto');
  // palabras del manifiesto
  (() => {
    const partes = [];
    manif.childNodes.forEach(n => {
      if (n.nodeType === 3) n.textContent.trim().split(/\s+/).filter(Boolean).forEach(w => partes.push(`<span class="mw">${w}</span>`));
      else partes.push(n.outerHTML);
    });
    manif.innerHTML = partes.join(' ');
  })();
  const mws = $$('.mw', manif), mimgs = $$('.manif-img', manif);
  const trazo = $('#senderoTrazo'), punto = $('#senderoPunto'), pasosCont = $('.pasos-cont'), largo = trazo.getTotalLength();
  trazo.style.strokeDasharray = largo; trazo.style.strokeDashoffset = largo;
  const cierre = $('#cierreImg'), cierreSec = $('.cierre');
  const secciones = $$('main section[id]');
  let yPrev = 0;

  function cuadro() {
    const y = scrollY, vh = innerHeight;
    // nav
    nav.classList.toggle('solida', y > vh * .6);
    nav.classList.toggle('oculta', y > yPrev && y > vh && !document.body.classList.contains('menu-abierto'));
    document.body.classList.toggle('en-elementos', (() => { const r = $('#elementos').getBoundingClientRect(); return r.top < 60 && r.bottom > 60; })());
    yPrev = y;
    let act = null; secciones.forEach(s => { const r = s.getBoundingClientRect(); if (r.top < vh * .4 && r.bottom > vh * .4) act = s.id; });
    enlaces.forEach(a => a.classList.toggle('activo', a.getAttribute('href') === '#' + act));
    if (!$('.nav-menu:hover')) moverIndicador($('.nav-menu a.activo'));

    if (!reducido) {
      // hero
      if (y < vh * 1.2) {
        const p = y / vh;
        heroBg.style.transform = `translate3d(0,${p * 18}%,0) scale(${1.08 + p * .08})`;
        nubes.style.transform = `translate3d(0,${-p * 30}%,0)`;
        heroCont.style.transform = `translate3d(0,${p * 80}px,0)`; heroCont.style.opacity = 1 - p * 1.1;
        hero.style.setProperty('--r', (28 + p * 40) + 'px');
        hero.style.transform = `scale(${1 - p * .06})`;
      }
      // parallax de imágenes
      $$('[data-parallax]').forEach(img => { const r = img.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; const p = (r.top + r.height / 2 - vh / 2) / vh; img.style.transform = `translate3d(0,${p * -100 * +img.dataset.parallax}%,0) scale(1.2)`; });
    }
    // manifiesto palabra a palabra
    const rm = manif.getBoundingClientRect();
    const pm = clamp((vh * .85 - rm.top) / (rm.height + vh * .35), 0, 1);
    const enc = Math.floor(pm * (mws.length + 2));
    mws.forEach((w, i) => w.classList.toggle('on', i < enc));
    mimgs.forEach((m, i) => m.classList.toggle('on', pm > (i + 1) / (mimgs.length + 1.5)));
    // sendero
    const rp = pasosCont.getBoundingClientRect();
    const ps = clamp((vh * .95 - rp.top) / (rp.height + vh * .35), 0, 1);
    trazo.style.strokeDashoffset = largo * (1 - ps);
    const pt = trazo.getPointAtLength(largo * ps), svg = trazo.ownerSVGElement, sb = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
    punto.style.transform = `translate(${(pt.x / vb.width) * sb.width}px,${(pt.y / vb.height) * sb.height}px)`;
    $$('.pasos-lista li').forEach((li, i) => li.classList.toggle('alcanzado', ps > [.05, .45, .85][i]));
    // cierre: la imagen se expande
    const rc = cierreSec.getBoundingClientRect();
    const pc = clamp((vh - rc.top) / (vh * 1.1), 0, 1);
    cierre.style.setProperty('--p', pc.toFixed(3));
    // elementos
    alScrollElementos && alScrollElementos();
    requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);
})();
