/* INVITÁ — interacciones (estructura tipo marketplace, sin animaciones pesadas) */
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const norm = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Toast ---------- */
  const toastEl = $('#toast'); let toastT;
  window.toast = msg => { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600); };
  document.addEventListener('click', e => { const t = e.target.closest('[data-toast]'); if (t) toast(t.dataset.toast); });

  /* ---------- Datos de apoyo ---------- */
  const FOTO_EL = { fuego: 'img/momento7.webp', aire: 'img/santamaria.webp', agua: 'img/momento4.webp', tierra: 'img/momento3.webp', eter: 'img/momento2.webp' };
  const DESTINOS = [
    ['Acatenango', 'Chimaltenango', 'img/acatenango.webp'],
    ['Atitlán', 'Sololá', 'img/sanpedro.webp'],
    ['Antigua', 'Sacatepéquez', 'img/momento2.webp'],
    ['Semuc Champey', 'Alta Verapaz', 'img/momento3.webp'],
    ['Tikal', 'Petén', 'img/momento6.webp'],
    ['Pacaya', 'Escuintla', 'img/momento7.webp']
  ];
  const EXTRA = { kayak: 'atitlan lago', boatparty: 'lago lancha fiesta', parapente: 'volar', avioneta: 'volar avion', antigua: 'comida gastronomia', tikal: 'mayas ruinas peten', semuc: 'rio cuevas', acatenango: 'camping chimaltenango', pacaya: 'lava escuintla volcan' };
  const textoDe = x => norm([x.titulo, x.lugar, x.anfitrion, x.el.map(e => EL[e].nombre).join(' '), EXTRA[x.id] || ''].join(' '));
  const cuenta = n => `${n} experiencia${n === 1 ? '' : 's'}`;

  /* ---------- Filas: elementos y destinos ---------- */
  $('#filaElementos').innerHTML = ELEMENTOS.map(e => {
    const n = EXPERIENCIAS.filter(x => x.el.includes(e.id)).length;
    return `<button class="fila-card" data-buscar="${e.nombre}">
      <figure><img src="${FOTO_EL[e.id]}" alt="" loading="lazy"><span class="punto-el" style="--c:${e.color}">${ICONOS[e.id]}</span></figure>
      <b>${e.nombre}</b><small>${cuenta(n)}</small></button>`;
  }).join('');
  $('#filaDestinos').innerHTML = DESTINOS.map(([n, d, img]) => `<button class="fila-card" data-buscar="${n}">
      <figure><img src="${img}" alt="" loading="lazy"></figure><b>${n}</b><small>${d}</small></button>`).join('');

  /* ---------- Tarjetas de producto ---------- */
  let favs = []; try { favs = JSON.parse(localStorage.getItem('invita-favs') || '[]'); } catch { }
  const guardarFavs = () => { try { localStorage.setItem('invita-favs', JSON.stringify(favs)); } catch { } };
  function tarjeta(x) {
    const libres = x.cupos - x.tomados;
    const badge = libres <= 3 ? `<span class="prod-badge">Quedan ${libres} cupos</span>`
      : x.nivel === 'pionero' ? '<span class="prod-badge prod-badge-verde">Anfitrión Pionero</span>' : '';
    return `<article class="prod" data-id="${x.id}">
      <a class="prod-boton" href="experiencia.html?id=${x.id}" aria-label="Ver ${esc(x.titulo)}"></a>
      <figure><img src="${x.img}" alt="" loading="lazy">${badge}
        <button class="prod-fav${favs.includes(x.id) ? ' on' : ''}" data-fav="${x.id}" aria-label="Guardar en favoritos"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>
      </figure>
      <div class="prod-info">
        <span class="prod-lugar">${esc(x.lugar)}</span>
        <h3>${esc(x.titulo)}</h3>
        <span class="prod-meta">${esc(x.duracion)} · con ${esc(x.anfitrion)}</span>
        <span class="prod-els">${x.el.map(e => `<span style="--c:${EL[e].color}">${EL[e].nombre}</span>`).join('')}</span>
        <div class="prod-pie">
          <span class="prod-rating"><i>★</i> <b>${x.rating.toFixed(1)}</b> <small>(${x.resenas})</small></span>
          <span class="prod-precio">Desde <b>${Q(x.precio)}</b></span>
        </div>
      </div>
    </article>`;
  }
  const porLlenarse = [...EXPERIENCIAS].sort((a, b) => (a.cupos - a.tomados) - (b.cupos - b.tomados));
  const conLaMara = EXPERIENCIAS.filter(x => x.el.includes('agua') || x.el.includes('eter') || x.cupos >= 12);
  const pistaSalidas = $('#pistaSalidas');
  const pintarSalidas = lista => { pistaSalidas.innerHTML = lista.map(tarjeta).join(''); pistaSalidas.scrollLeft = 0; };
  pintarSalidas(porLlenarse);
  $('#pistaMara').innerHTML = conLaMara.map(tarjeta).join('');

  document.addEventListener('click', e => {
    const f = e.target.closest('[data-fav]');
    if (f) {
      e.stopPropagation();
      const id = f.dataset.fav, on = !favs.includes(id);
      favs = on ? [...favs, id] : favs.filter(v => v !== id); guardarFavs();
      $$(`[data-fav="${id}"]`).forEach(b => b.classList.toggle('on', on));
      toast(on ? 'Guardada en tus favoritos' : 'Quitada de favoritos');
      return;
    }
  });

  /* ---------- Flechas de los carruseles ---------- */
  $$('.flecha[data-pista]').forEach(b => b.addEventListener('click', () => {
    const p = document.getElementById(b.dataset.pista), card = p.firstElementChild;
    p.scrollBy({ left: +b.dataset.dir * (card ? card.offsetWidth + 20 : 300) * 2, behavior: 'smooth' });
  }));

  /* ---------- Búsqueda ---------- */
  const aviso = $('#aviso');
  function buscar(q) {
    const crudo = q.trim(), n = norm(crudo);
    if (!n) { aviso.hidden = true; pintarSalidas(porLlenarse); return; }
    const res = porLlenarse.filter(x => n.split(/\s+/).every(p => textoDe(x).includes(p)));
    pintarSalidas(res.length ? res : porLlenarse);
    aviso.hidden = false;
    aviso.innerHTML = (res.length ? `${cuenta(res.length)} para <b>«${esc(crudo)}»</b>` : `Aún no hay salidas para <b>«${esc(crudo)}»</b>. Mirá estas otras`) + ' · <button type="button" data-limpiar>Ver todas</button>';
    $('#salidas').scrollIntoView({ behavior: 'smooth' });
  }
  const formHero = $('#buscar'), formNav = $('#navBuscar');
  formHero.addEventListener('submit', e => { e.preventDefault(); buscar(formHero.querySelector('input').value); });
  formNav.addEventListener('submit', e => { e.preventDefault(); buscar(formNav.querySelector('input').value); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-buscar]');
    if (b) { formHero.querySelector('input').value = b.dataset.buscar; formNav.querySelector('input').value = b.dataset.buscar; buscar(b.dataset.buscar); }
    if (e.target.closest('[data-limpiar]')) { formHero.querySelector('input').value = ''; formNav.querySelector('input').value = ''; buscar(''); }
  });

  /* ---------- Encabezado: fondo y buscador compacto al bajar ---------- */
  const nav = $('#nav'), navInputs = $$('input, button', formNav);
  addEventListener('scroll', () => nav.classList.toggle('solida', scrollY > 10), { passive: true });
  new IntersectionObserver(([e]) => {
    const mostrar = !e.isIntersecting;
    nav.classList.toggle('con-buscar', mostrar);
    formNav.setAttribute('aria-hidden', !mostrar);
    navInputs.forEach(el => el.tabIndex = mostrar ? 0 : -1);
  }, { rootMargin: '-80px 0px 0px 0px' }).observe(formHero);

  /* ---------- Pestañas con listas de enlaces ---------- */
  const LISTAS = [
    () => DESTINOS.map(([n, d]) => { const c = EXPERIENCIAS.filter(x => textoDe(x).includes(norm(n))).length; return [n, `${d} · ${cuenta(c)}`]; }),
    () => ELEMENTOS.map(e => [e.nombre, `${e.acts.slice(0, 2).join(', ')} · ${cuenta(EXPERIENCIAS.filter(x => x.el.includes(e.id)).length)}`]),
    () => EXPERIENCIAS.map(x => [x.titulo, `${x.lugar} · desde ${Q(x.precio)}`, x.id])
  ];
  const panel = $('#tabsPanel');
  function pintarTab(i) {
    $$('.tabs button').forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', k === i); });
    panel.innerHTML = LISTAS[i]().map(([t, s, id]) => id
      ? `<a href="experiencia.html?id=${id}"><b>${esc(t)}</b><small>${esc(s)}</small></a>`
      : `<button type="button" data-buscar="${esc(t)}"><b>${esc(t)}</b><small>${esc(s)}</small></button>`).join('');
  }
  $('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) pintarTab(+b.dataset.tab); });
  pintarTab(0);

  /* ---------- Búsqueda que llega desde otra página (?q=) ---------- */
  const qInicial = new URLSearchParams(location.search).get('q');
  if (qInicial) { formHero.querySelector('input').value = qInicial; setTimeout(() => buscar(qInicial), 50); }
})();
