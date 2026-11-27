/* INVITÁ — interacciones (mínimas y sin animaciones pesadas) */
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Toast ---------- */
  const toastEl = $('#toast'); let toastT;
  window.toast = msg => { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600); };
  document.addEventListener('click', e => { const t = e.target.closest('[data-toast]'); if (t) toast(t.dataset.toast); });

  /* ---------- Aparición suave al entrar en pantalla ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-aparece]').forEach(el => io.observe(el));

  /* ---------- Menú ---------- */
  const burger = $('.nav-burger'), menu = $('#menuMovil'), enlaces = $$('.nav-menu a');
  const cerrarMenu = () => { menu.classList.remove('abierto'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => { const ab = !menu.classList.contains('abierto'); menu.classList.toggle('abierto', ab); burger.setAttribute('aria-expanded', ab); });
  menu.addEventListener('click', e => { if (e.target.closest('a')) cerrarMenu(); });
  // enlace activo según la sección visible
  const secciones = $$('main section[id]');
  const navObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) enlaces.forEach(a => a.classList.toggle('activo', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  secciones.forEach(s => navObs.observe(s));

  /* ---------- Elementos: pestañas con fotos y fondo propio ---------- */
  const FOTOS = {
    fuego:  { fondo: '#F97316', tinta: '#0F172A', fotos: [['img/momento7.webp', 'Volcán de Fuego'], ['img/fuego2.webp', 'Cumbre al amanecer'], ['img/acatenango.webp', 'Acatenango']] },
    aire:   { fondo: '#38BDF8', tinta: '#0F172A', fotos: [['img/santamaria.webp', 'Sobre las nubes'], ['img/momento1.webp', 'Vuelo panorámico'], ['img/santamaria2.webp', 'Mirador de altura']] },
    agua:   { fondo: '#0284C7', tinta: '#FFFFFF', fotos: [['img/momento4.webp', 'Atardecer en Atitlán'], ['img/sanpedro.webp', 'San Pedro La Laguna'], ['img/atitlan.webp', 'En lancha']] },
    tierra: { fondo: '#10B981', tinta: '#0F172A', fotos: [['img/momento3.webp', 'Semuc Champey'], ['img/rony1.webp', 'Bosque nuboso'], ['img/quemado.webp', 'Rutas ocultas']] },
    eter:   { fondo: '#8B5CF6', tinta: '#FFFFFF', fotos: [['img/momento2.webp', 'Antigua Guatemala'], ['img/momento6.webp', 'Tikal'], ['img/chuiraxamolo1.jpeg', 'Chuiraxamoló']] }
  };
  const sec = $('#elementos'), tabs = $('#elTabs'), info = $('#elInfo'), figs = $$('#elFotos figure');
  let actual = 0;
  tabs.innerHTML = ELEMENTOS.map((e, i) => `<button role="tab" data-i="${i}">${e.nombre}</button>`).join('');
  function mostrarElemento(i, inicial) {
    actual = (i + ELEMENTOS.length) % ELEMENTOS.length;
    const e = ELEMENTOS[actual], f = FOTOS[e.id];
    sec.style.setProperty('--el', e.color);
    sec.style.setProperty('--el-fondo', f.fondo);
    sec.style.setProperty('--el-tinta', f.tinta);
    $$('button', tabs).forEach((b, k) => { b.classList.toggle('on', k === actual); b.setAttribute('aria-selected', k === actual); });
    const pintar = () => {
      $('#elEtiqueta').innerHTML = `${ICONOS[e.id]}${e.nombre}`;
      $('#elFrase').textContent = e.frase;
      $('#elDesc').textContent = e.desc.split('.')[0] + '.';
      $('#elActs').innerHTML = e.acts.map(a => `<li>${a}</li>`).join('');
      $('#elLink').textContent = `Ver experiencias de ${e.nombre}`;
      $('#elLink').dataset.filtro = e.id;
      info.classList.remove('cambiando');
    };
    figs.forEach((fig, k) => {
      const img = $('img', fig), [src, txt] = f.fotos[k];
      if (inicial) { img.src = src; img.alt = txt; $('figcaption', fig).textContent = txt; return; }
      img.classList.add('cargando');
      setTimeout(() => { img.src = src; img.alt = txt; $('figcaption', fig).textContent = txt; img.onload = () => img.classList.remove('cargando'); if (img.complete) img.classList.remove('cargando'); }, 220);
    });
    if (inicial) pintar(); else { info.classList.add('cambiando'); setTimeout(pintar, 220); }
  }
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) mostrarElemento(+b.dataset.i); });
  $('#elPrev').addEventListener('click', () => mostrarElemento(actual - 1));
  $('#elSig').addEventListener('click', () => mostrarElemento(actual + 1));
  mostrarElemento(0, true);
  // precarga discreta de las demás fotos
  addEventListener('load', () => Object.values(FOTOS).forEach(f => f.fotos.forEach(([s]) => { const i = new Image(); i.src = s; })));

  /* ---------- Experiencias ---------- */
  const grid = $('#gridExp');
  grid.innerHTML = EXPERIENCIAS.map(x => {
    const n = NIVELES[x.nivel], libres = x.cupos - x.tomados;
    return `<article class="exp" data-el="${x.el.join(' ')}">
      <button class="exp-boton" data-abrir-reserva="${x.id}" aria-label="Reservar ${x.titulo}"></button>
      <figure class="exp-img"><img src="${x.img}" alt="" loading="lazy">
        <div class="exp-tags">${x.el.map(e => `<span style="--c:${EL[e].color}"><i></i>${EL[e].nombre}</span>`).join('')}</div>
        <span class="exp-flecha" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg></span>
        <div class="exp-sobre"><h3>${x.titulo}</h3><small>${x.duracion} · ${x.lugar}</small></div>
      </figure>
      <div class="exp-info">
        <div class="exp-anf"><div><span class="sello sello-sm ${n.clase}">${n.txt}</span><b>${x.anfitrion}</b></div>
          <span>★ ${x.rating.toFixed(1)} · ${libres <= 3 ? `<span class="exp-cupos">quedan ${libres} cupos</span>` : `${x.tomados} ya van`}</span></div>
        <div class="exp-precio"><small>desde</small><b>${Q(x.precio)}</b></div>
      </div>
    </article>`;
  }).join('');

  const filtros = $('#filtros');
  function filtrar(id) {
    const b = $(`[data-f="${id}"]`, filtros) || $('[data-f="todos"]', filtros);
    $$('button', filtros).forEach(x => x.classList.toggle('on', x === b));
    $$('.exp', grid).forEach(c => c.classList.toggle('oculta', !(b.dataset.f === 'todos' || c.dataset.el.split(' ').includes(b.dataset.f))));
  }
  filtros.addEventListener('click', e => { const b = e.target.closest('button'); if (b) filtrar(b.dataset.f); });
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-filtro]'); if (a) filtrar(a.dataset.filtro);
    const r = e.target.closest('[data-abrir-reserva]'); if (r) Reserva.abrir(r.dataset.abrirReserva);
  });

  /* ---------- Filas de tarjetas (por elemento y destinos) ---------- */
  const irExplora = () => $('#explora').scrollIntoView({ behavior: 'smooth' });
  $('#filaElementos').innerHTML = ELEMENTOS.map(e => {
    const n = EXPERIENCIAS.filter(x => x.el.includes(e.id)).length;
    return `<button class="fila-card" data-ir-el="${e.id}">
      <figure style="--c:${e.color}"><img src="${FOTOS[e.id].fotos[0][0]}" alt="" loading="lazy"><span class="punto-el">${ICONOS[e.id]}</span></figure>
      <b>${e.nombre}</b><small>${n} salida${n === 1 ? '' : 's'} abierta${n === 1 ? '' : 's'}</small>
    </button>`;
  }).join('');
  const DESTINOS = [
    ['Acatenango', 'Chimaltenango', 'img/acatenango.webp'],
    ['Atitlán', 'Sololá', 'img/momento4.webp'],
    ['Antigua', 'Sacatepéquez', 'img/momento2.webp'],
    ['Semuc Champey', 'Alta Verapaz', 'img/momento3.webp'],
    ['Tikal', 'Petén', 'img/momento6.webp'],
    ['Pacaya', 'Escuintla', 'img/momento7.webp']
  ];
  $('#filaDestinos').innerHTML = DESTINOS.map(([n, d, img]) => `<button class="fila-card" data-ir-busqueda="${n}">
      <figure><img src="${img}" alt="" loading="lazy"></figure><b>${n}</b><small>${d}</small></button>`).join('');

  /* ---------- Búsqueda ---------- */
  const EXTRA = { kayak: 'atitlán lago', boatparty: 'lago lancha fiesta', parapente: 'volar', avioneta: 'volar avión', antigua: 'comida gastronomía', tikal: 'mayas ruinas', semuc: 'agua río cuevas', acatenango: 'fuego camping', pacaya: 'lava' };
  const norm = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const aviso = document.createElement('p'); aviso.className = 'aviso-busqueda'; aviso.hidden = true;
  grid.before(aviso);
  function buscar(q) {
    const crudo = q.trim(); q = norm(crudo);
    filtrar('todos');
    if (!q) { aviso.hidden = true; return; }
    let n = 0;
    $$('.exp', grid).forEach((c, k) => {
      const x = EXPERIENCIAS[k];
      const texto = norm([x.titulo, x.lugar, x.anfitrion, x.el.map(e => EL[e].nombre).join(' '), EXTRA[x.id] || ''].join(' '));
      const ok = q.split(/\s+/).every(p => texto.includes(p));
      c.classList.toggle('oculta', !ok); if (ok) n++;
    });
    const t = document.createElement('b'); t.textContent = `«${crudo}»`;
    aviso.hidden = false;
    aviso.innerHTML = (n ? `${n} resultado${n === 1 ? '' : 's'} para ` : 'No encontramos salidas para ') + t.outerHTML + (n ? '' : ' todavía') + ' · <button type="button" data-limpiar>Ver todas</button>';
  }
  $('#buscar').addEventListener('submit', e => { e.preventDefault(); buscar($('#buscarTxt').value); irExplora(); });
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-ir-el]'); if (el) { aviso.hidden = true; filtrar(el.dataset.irEl); irExplora(); }
    const d = e.target.closest('[data-ir-busqueda]'); if (d) { $('#buscarTxt').value = d.dataset.irBusqueda; buscar(d.dataset.irBusqueda); irExplora(); }
    if (e.target.closest('[data-limpiar]')) { $('#buscarTxt').value = ''; buscar(''); }
  });
  filtros.addEventListener('click', () => { aviso.hidden = true; });

  /* ---------- Menú con fondo al bajar ---------- */
  const nav = $('#nav');
  const navFondo = () => nav.classList.toggle('solida', scrollY > 20);
  addEventListener('scroll', navFondo, { passive: true }); navFondo();

  /* ---------- Carrusel de anfitriones ---------- */
  const pista = $('#anfPista');
  $$('#anfitriones [data-dir]').forEach(b => b.addEventListener('click', () => pista.scrollBy({ left: +b.dataset.dir * 282, behavior: 'smooth' })));
})();
