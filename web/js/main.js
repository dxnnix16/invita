/* INVITÁ — interacciones generales (versión ligera) */
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const irA = (dest, offset = 0) => {
    const y = dest.getBoundingClientRect().top + scrollY + offset;
    scrollTo({ top: y, behavior: reducido ? 'auto' : 'smooth' });
  };

  /* ---------- Toast ---------- */
  const toastEl = $('#toast'); let toastT;
  window.toast = msg => { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600); };
  document.addEventListener('click', e => { const t = e.target.closest('[data-toast]'); if (t) toast(t.dataset.toast); });

  /* ---------- Aparición suave al entrar en pantalla ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });

  /* ---------- Intro (solo la primera vez por sesión) ---------- */
  const leer = k => { try { return sessionStorage.getItem(k); } catch { return null; } };
  const guardar = (k, v) => { try { sessionStorage.setItem(k, v); } catch { } };
  const listo = () => {
    document.body.classList.add('listo');
    $$('.hero [data-reveal]').forEach(el => el.classList.add('in'));
    $$('[data-reveal], .anf-card').forEach(el => { if (!el.closest('.hero')) io.observe(el); });
  };
  if (reducido || leer('invita-intro')) { document.body.classList.add('sin-intro'); listo(); }
  else { setTimeout(listo, 1500); guardar('invita-intro', '1'); }

  /* ---------- Enlaces internos ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
    const dest = $(a.getAttribute('href')); if (!dest) return;
    e.preventDefault();
    if (a.dataset.filtro) filtrar(a.dataset.filtro);
    cerrarMenu();
    irA(dest, -70);
  });

  /* ---------- Nav ---------- */
  const nav = $('#nav'), burger = $('.nav-burger'), menu = $('#menuMovil'), enlaces = $$('.nav-menu a');
  function cerrarMenu() { menu.classList.remove('abierto'); burger.setAttribute('aria-expanded', 'false'); document.body.classList.remove('menu-abierto'); }
  burger.addEventListener('click', () => {
    const ab = !menu.classList.contains('abierto');
    menu.classList.toggle('abierto', ab); burger.setAttribute('aria-expanded', ab); document.body.classList.toggle('menu-abierto', ab);
  });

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
  $('#buscador').addEventListener('submit', e => { e.preventDefault(); filtrar(busEl); irA($('#explora'), -70); });

  /* ---------- Experiencias ---------- */
  const grid = $('#gridExp');
  grid.innerHTML = EXPERIENCIAS.map(x => {
    const n = NIVELES[x.nivel], libres = x.cupos - x.tomados, c = EL[x.el[0]].color;
    return `<article class="exp" data-el="${x.el.join(' ')}" style="--c:${c}">
      <button class="exp-boton" data-abrir-reserva="${x.id}" aria-label="Reservar ${x.titulo}"></button>
      <figure class="exp-img"><img src="${x.img}" alt="" loading="lazy">
        <div class="exp-tags">${x.el.map(e => `<span style="--c:${EL[e].color}">${ICONOS[e]}${EL[e].nombre}</span>`).join('')}</div>
      </figure>
      <div class="exp-info">
        <div class="exp-anf"><span class="sello sello-sm ${n.clase}">${n.txt}</span><span>${x.anfitrion}</span><span class="exp-rating">★ ${x.rating.toFixed(1)} <small>(${x.resenas})</small></span></div>
        <h3>${x.titulo}</h3>
        <p class="exp-meta">${x.duracion} · ${x.lugar}</p>
        <div class="exp-pie">
          <div class="exp-cupos"><span class="exp-barra"><i style="--p:${x.tomados / x.cupos}"></i></span><small>${libres <= 3 ? `<b>¡Quedan ${libres}!</b>` : `${x.tomados} ya van`}</small></div>
          <div class="exp-precio"><small>desde</small><b>${Q(x.precio)}</b></div>
        </div>
        <span class="exp-reservar" aria-hidden="true">Reservar</span>
      </div>
    </article>`;
  }).join('');
  $$('.exp', grid).forEach((c, i) => { c.style.setProperty('--d', (i % 3) * .06 + 's'); io.observe(c); });

  const filtros = $('#filtros'), pastilla = $('.filtro-pastilla');
  const moverPastilla = b => { pastilla.style.width = b.offsetWidth + 'px'; pastilla.style.transform = `translateX(${b.offsetLeft}px)`; pastilla.style.background = b.style.getPropertyValue('--c') || 'var(--noche)'; };
  function filtrar(id) {
    const b = $(`[data-f="${id}"]`, filtros) || $('[data-f="todos"]', filtros);
    $$('button', filtros).forEach(x => x.classList.toggle('on', x === b)); moverPastilla(b);
    $$('.exp', grid).forEach(c => {
      const ok = id === 'todos' || c.dataset.el.split(' ').includes(id);
      c.classList.toggle('oculta', !ok); c.classList.add('in');
      if (ok && !reducido) c.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'ease-out' });
    });
  }
  filtros.addEventListener('click', e => { const b = e.target.closest('button'); if (b) filtrar(b.dataset.f); });
  requestAnimationFrame(() => moverPastilla($('.on', filtros)));
  addEventListener('resize', () => moverPastilla($('.on', filtros)));

  document.addEventListener('click', e => { const t = e.target.closest('[data-abrir-reserva]'); if (t) Reserva.abrir(t.dataset.abrirReserva); });

  /* ---------- Contadores ---------- */
  const ioC = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; ioC.unobserve(e.target);
    const el = e.target, fin = +el.dataset.hasta, pre = el.dataset.pre || '', t0 = performance.now(), dur = 1400;
    const paso = t => { const p = Math.min(1, (t - t0) / dur), v = Math.round(fin * (1 - Math.pow(1 - p, 3))); el.textContent = pre + v.toLocaleString('es-GT'); if (p < 1) requestAnimationFrame(paso); };
    reducido ? el.textContent = pre + fin.toLocaleString('es-GT') : requestAnimationFrame(paso);
  }), { threshold: .6 });
  $$('.contador').forEach(c => ioC.observe(c));
  const tab = $('.b2b-tablero');
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect();
    tab.classList.add('vivo'); let n = 0; const cup = $('.tab-cupos');
    const t = setInterval(() => { cup.textContent = ++n; if (n >= 12) clearInterval(t); }, 90);
  }, { threshold: .5 }).observe(tab);

  /* ---------- Carrusel de anfitriones ---------- */
  const pista = $('#anfPista');
  $$('.anf-flechas .flecha').forEach(b => b.addEventListener('click', () => pista.scrollBy({ left: +b.dataset.dir * (pista.querySelector('.anf-card').offsetWidth + 20), behavior: 'smooth' })));

  /* ---------- Efectos ligados al scroll (solo cuando hay scroll) ---------- */
  const alScrollElementos = iniciarElementos();
  const heroBg = $('.hero-bg'), heroCont = $('.hero-contenido'), elSec = $('#elementos');
  const manif = $('#manifTexto');
  manif.innerHTML = manif.textContent.trim().split(/\s+/).map(w => `<span class="mw">${w}</span>`).join(' ');
  const mws = $$('.mw', manif);
  const trazo = $('#senderoTrazo'), punto = $('#senderoPunto'), pasosCont = $('.pasos-cont'), largo = trazo.getTotalLength();
  trazo.style.strokeDasharray = largo; trazo.style.strokeDashoffset = largo;
  const cierre = $('#cierreImg'), cierreSec = $('.cierre');
  const secciones = $$('main section[id]');
  let yPrev = 0, pendiente = false;

  function actualizar() {
    pendiente = false;
    const y = scrollY, vh = innerHeight;
    // nav
    nav.classList.toggle('solida', y > vh * .7);
    nav.classList.toggle('oculta', y > yPrev + 2 && y > vh && !document.body.classList.contains('menu-abierto'));
    if (y < yPrev - 2) nav.classList.remove('oculta');
    const re = elSec.getBoundingClientRect();
    document.body.classList.toggle('en-elementos', re.top < 70 && re.bottom > 70);
    yPrev = y;
    let act = null; secciones.forEach(s => { const r = s.getBoundingClientRect(); if (r.top < vh * .4 && r.bottom > vh * .4) act = s.id; });
    enlaces.forEach(a => a.classList.toggle('activo', a.getAttribute('href') === '#' + act));
    // hero: parallax suave del fondo
    if (!reducido && y < vh) {
      const p = y / vh;
      heroBg.style.transform = `translate3d(0,${p * 12}%,0)`;
      heroCont.style.opacity = 1 - p * 1.2;
    }
    // manifiesto: se enciende palabra a palabra
    const rm = manif.getBoundingClientRect();
    const pm = clamp((vh * .85 - rm.top) / (rm.height + vh * .3), 0, 1);
    const enc = Math.floor(pm * (mws.length + 2));
    mws.forEach((w, i) => w.classList.toggle('on', i < enc));
    // sendero de "Cómo funciona"
    const rp = pasosCont.getBoundingClientRect();
    if (rp.top < vh && rp.bottom > 0) {
      const ps = clamp((vh * .95 - rp.top) / (rp.height + vh * .35), 0, 1);
      trazo.style.strokeDashoffset = largo * (1 - ps);
      const pt = trazo.getPointAtLength(largo * ps), sb = trazo.ownerSVGElement.getBoundingClientRect(), vb = trazo.ownerSVGElement.viewBox.baseVal;
      punto.style.transform = `translate(${(pt.x / vb.width) * sb.width}px,${(pt.y / vb.height) * sb.height}px)`;
      $$('.pasos-lista li').forEach((li, i) => li.classList.toggle('alcanzado', ps > [.05, .45, .85][i]));
    }
    // cierre: la foto se abre
    const rc = cierreSec.getBoundingClientRect();
    if (rc.top < vh && rc.bottom > 0) cierre.style.setProperty('--p', clamp((vh - rc.top) / (vh * 1.1), 0, 1).toFixed(3));
    // elementos
    alScrollElementos && alScrollElementos();
  }
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(actualizar); } }, { passive: true });
  addEventListener('resize', () => requestAnimationFrame(actualizar));
  actualizar();
})();
