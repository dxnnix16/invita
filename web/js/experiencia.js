/* INVITÁ — Página de detalle de una salida */
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  /* ---------- Toast ---------- */
  const toastEl = $('#toast'); let toastT;
  window.toast = msg => { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600); };
  document.addEventListener('click', e => { const t = e.target.closest('[data-toast]'); if (t) toast(t.dataset.toast); });

  const id = new URLSearchParams(location.search).get('id');
  const x = EXP[id] || EXPERIENCIAS[0], d = DETALLES[x.id];
  const el0 = EL[x.el[0]];
  document.title = `${x.titulo} — INVITÁ`;
  document.documentElement.style.setProperty('--el', el0.color);

  /* ---------- Cabecera ---------- */
  $('#migas').innerHTML = `<a href="index.html">Inicio</a><span>›</span><a href="index.html?q=${encodeURIComponent(el0.nombre)}">${el0.nombre}</a><span>›</span><span>${esc(x.titulo)}</span>`;
  $('#detEls').innerHTML = x.el.map(e => `<span style="--c:${EL[e].color}">${ICONOS[e]}${EL[e].nombre}</span>`).join('');
  $('#detTitulo').textContent = x.titulo;
  const nivel = NIVELES[x.nivel];
  $('#detMeta').innerHTML = `<span class="det-rating"><i>★</i> <b>${x.rating.toFixed(1)}</b> <a href="#resenas">${x.resenas} reseñas</a></span>
    <span>·</span><span>${esc(x.lugar)}</span><span>·</span><span>con <b>${esc(x.anfitrion)}</b> <span class="sello ${nivel.clase}">${nivel.txt}</span></span>`;

  /* ---------- Galería ---------- */
  const fotos = d.galeria;
  $('#galeria').innerHTML = `<div class="gal-pista" id="galPista">${fotos.map((f, i) => `<figure class="gal-${i}"><img src="${f}" alt="Foto ${i + 1} de ${esc(x.titulo)}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></figure>`).join('')}</div>
    <span class="gal-contador" id="galContador">1 / ${fotos.length}</span>
    <button class="gal-fav" id="galFav" aria-label="Guardar en favoritos"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>`;
  const galPista = $('#galPista');
  galPista.addEventListener('scroll', () => { $('#galContador').textContent = `${Math.round(galPista.scrollLeft / galPista.clientWidth) + 1} / ${fotos.length}`; }, { passive: true });
  let favs = []; try { favs = JSON.parse(localStorage.getItem('invita-favs') || '[]'); } catch { }
  const favBtn = $('#galFav'); favBtn.classList.toggle('on', favs.includes(x.id));
  favBtn.addEventListener('click', () => {
    const on = !favs.includes(x.id); favs = on ? [...favs, x.id] : favs.filter(v => v !== x.id);
    try { localStorage.setItem('invita-favs', JSON.stringify(favs)); } catch { }
    favBtn.classList.toggle('on', on); toast(on ? 'Guardada en tus favoritos' : 'Quitada de favoritos');
  });

  /* ---------- Datos rápidos ---------- */
  const D = d.datos;
  const datos = [
    ['<path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"/>', 'Cancelación', D.cancelacion],
    ['<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', 'Duración', D.duracion],
    ['<path d="M4 6h10M9 4v2c0 4-2 7-5 8M6.5 10c1 2 3 3.5 6 4.5"/><path d="m13 20 4-9 4 9M14.5 17h5"/>', 'Idiomas del guía', D.idiomas],
    ['<path d="M3 17h2l3-7 4 9 3-6 2 4h4"/>', 'Exigencia', `${D.exigencia}/10 · ${D.caminata}`],
    ['<circle cx="9" cy="8" r="3"/><path d="M3.5 19c.7-3 2.8-4.5 5.5-4.5s4.8 1.5 5.5 4.5"/><circle cx="17" cy="9" r="2.3"/><path d="M16.5 14c2.2.2 3.6 1.5 4 4"/>', 'Grupo', D.grupo],
    ['<rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 17v2M17 17v2M3 12h18"/>', 'Recogida', D.recogida ? 'Incluida en el punto que elijas' : 'Te encontrás en el punto de salida'],
    ['<circle cx="12" cy="8" r="4"/><path d="M5 20c1.2-3.6 4-5.5 7-5.5s5.8 1.9 7 5.5"/>', 'Edad mínima', `${D.edad} años`]
  ];
  $('#datos').innerHTML = datos.map(([ico, t, v]) => `<li><svg viewBox="0 0 24 24">${ico}</svg><div><b>${t}</b><span>${esc(v)}</span></div></li>`).join('');

  /* ---------- Contenido ---------- */
  $('#destacados').innerHTML = d.destacados.map(t => `<li>${esc(t)}</li>`).join('');
  $('#resumen').textContent = d.resumen;
  $('#incluye').innerHTML = d.incluye.map(t => `<li>${esc(t)}</li>`).join('');
  $('#noIncluye').innerHTML = d.noIncluye.map(t => `<li>${esc(t)}</li>`).join('');
  $('#llevar').innerHTML = d.llevar.map(t => `<li>${esc(t)}</li>`).join('');
  $('#restricciones').innerHTML = d.restricciones.map(t => `<li>${esc(t)}</li>`).join('');
  $('#protocolo').innerHTML = `<span class="protocolo-ico" style="--c:${el0.color}">${ICONOS[el0.id]}</span><div><b>Protocolo de seguridad · ${el0.nombre}</b><p>${esc(el0.protocolo)}</p></div>`;

  // Anfitrión
  const esATGT = x.anfitrion === 'A La Torre GT';
  $('#anfitrion').innerHTML = `
    <div class="anf-top">
      <span class="anf-avatar">${esATGT ? '<img src="img/alatorre-logo.png" alt="">' : esc(x.anfitrion[0])}</span>
      <div><b>${esc(x.anfitrion)}</b><span><span class="sello ${nivel.clase}">${nivel.txt}</span> <span class="sello sello-verde">Verificado</span></span></div>
    </div>
    <p>${esATGT ? 'Expediciones volcánicas desde la Ciudad de Guatemala. Guías certificados en primeros auxilios, radios en ruta y grupos pequeños. Miembro fundador de INVITÁ.' : 'Anfitrión local verificado por INVITÁ: identidad, registro turístico y equipo de seguridad revisados antes de publicar su primera salida.'}</p>
    <div class="anf-num"><div><b>${x.rating.toFixed(1)} ★</b><small>calificación</small></div><div><b>${esATGT ? '+1,200' : x.resenas}</b><small>exploradores</small></div><div><b>${esATGT ? '18' : '—'}</b><small>rutas</small></div></div>
    ${esATGT ? '<div class="anf-guias"><img src="img/jef1.webp" alt=""><img src="img/natalia1.webp" alt=""><img src="img/pablo1.webp" alt=""><img src="img/rony1.webp" alt=""><span>Jef, Natalia, Pablo y Rony guían esta salida</span></div>' : ''}`;

  // Reseñas (de ejemplo)
  const barras = [5, 4, 3, 2, 1].map((n, i) => `<li><span>${n}</span><i><b style="width:${[86, 10, 3, 1, 0][i]}%"></b></i></li>`).join('');
  $('#resenas').innerHTML = `
    <div class="res-resumen"><b>${x.rating.toFixed(1)}</b><span class="estrellas">★★★★★</span><small>${x.resenas} reseñas</small><ul class="res-barras">${barras}</ul></div>
    <div class="res-lista">${RESENAS_EJEMPLO.map(r => `<article class="res"><div class="res-top"><span class="res-av">${r.nombre[0]}</span><div><b>${esc(r.nombre)}</b><small>${esc(r.fecha)}</small></div><span class="estrellas">${'★'.repeat(r.nota)}</span></div><p>${esc(r.texto)}</p></article>`).join('')}
      <p class="res-nota">Reseñas de ejemplo: aquí aparecerán las reseñas verificadas de exploradores.</p></div>`;

  /* ---------- Estado de la reserva ---------- */
  const st = { modo: d.modalidades[0].id, punto: null, fecha: 0, personas: 2 };
  const modo = () => d.modalidades.find(m => m.id === st.modo);
  const puntosDe = m => Object.keys(m.precios);
  const precio = () => modo().precios[st.punto];

  // Fechas disponibles (próximas salidas grupales)
  const fechas = (() => {
    const res = [], f = new Date(); f.setHours(0, 0, 0, 0); let s = x.id.length * 7;
    while (res.length < 6) {
      f.setDate(f.getDate() + 1);
      if ([5, 6, 0].includes(f.getDay())) {
        s = (s * 9301 + 49297) % 233280;
        const libres = res.length === 0 ? x.cupos - x.tomados : Math.max(1, Math.round((x.cupos - 1) * (s / 233280)));
        res.push({ fecha: new Date(f), libres });
      }
    }
    return res;
  })();

  // Modalidades (tarjetas en el contenido)
  $('#secModalidades').hidden = d.modalidades.length < 2;
  function pintarModos() {
    $('#modos').innerHTML = d.modalidades.map(m => {
      const min = Math.min(...Object.values(m.precios));
      return `<button type="button" class="modo${m.id === st.modo ? ' on' : ''}" data-modo="${m.id}">
        <span class="modo-radio"></span><span class="modo-txt"><b>${esc(m.nombre)}</b><small>${esc(m.desc)}</small><small>${esc(m.duracion)}</small></span>
        <span class="modo-precio"><small>desde</small><b>${Q(min)}</b></span></button>`;
    }).join('');
  }

  // Caja de reserva
  const selModo = $('#crModo'), selPunto = $('#crPunto');
  selModo.innerHTML = d.modalidades.map(m => `<option value="${m.id}">${esc(m.nombre)} · ${esc(m.duracion)}</option>`).join('');
  function pintarPuntos() {
    const ps = puntosDe(modo());
    if (!ps.includes(st.punto)) st.punto = ps[0];
    selPunto.innerHTML = ps.map(p => `<option value="${p}">${esc(PUNTOS[p].nombre)} · ${Q(modo().precios[p])}</option>`).join('');
    selPunto.value = st.punto;
  }
  function pintarFechas() {
    $('#crFechas').innerHTML = fechas.map((f, i) => `<button type="button" class="fecha${i === st.fecha ? ' on' : ''}" data-fecha="${i}">
      <small>${DIAS[f.fecha.getDay()]}</small><b>${f.fecha.getDate()}</b><small>${MESES[f.fecha.getMonth()]}</small>
      <em class="${f.libres <= 3 ? 'pocos' : ''}">${f.libres <= 3 ? `quedan ${f.libres}` : 'disponible'}</em></button>`).join('');
  }
  function pintarTotal() {
    const libres = fechas[st.fecha].libres;
    if (st.personas > libres) st.personas = libres;
    $('#crN').textContent = st.personas;
    $('#crMenos').disabled = st.personas <= 1; $('#crMas').disabled = st.personas >= libres;
    $('#crDetalle').textContent = `${st.personas} × ${Q(precio())}`;
    $('#crTotal').textContent = Q(precio() * st.personas);
    const min = Math.min(...d.modalidades.flatMap(m => Object.values(m.precios)));
    $('#crPrecio').textContent = Q(min); $('#bmPrecio').textContent = Q(min);
  }
  function todo() { selModo.value = st.modo; pintarModos(); pintarPuntos(); pintarFechas(); pintarTotal(); pintarMapa(); pintarItinerario(); }

  document.addEventListener('click', e => {
    const m = e.target.closest('[data-modo]'); if (m) { st.modo = m.dataset.modo; todo(); }
    const f = e.target.closest('[data-fecha]'); if (f) { st.fecha = +f.dataset.fecha; pintarFechas(); pintarTotal(); }
    const p = e.target.closest('[data-ver-punto]'); if (p) enfocarPunto(p.dataset.verPunto);
  });
  selModo.addEventListener('change', () => { st.modo = selModo.value; todo(); });
  selPunto.addEventListener('change', () => { st.punto = selPunto.value; pintarTotal(); enfocarPunto(st.punto); });
  $('#crMenos').addEventListener('click', () => { st.personas--; pintarTotal(); });
  $('#crMas').addEventListener('click', () => { st.personas++; pintarTotal(); });
  $('#crCancel').textContent = D.cancelacion;

  // En celular, la caja se abre como hoja desde abajo
  const caja = $('#cajaReserva'), fondo = $('#crFondo');
  const abrirCaja = () => { caja.classList.add('abierta'); fondo.classList.add('on'); document.documentElement.classList.add('sin-scroll'); };
  const cerrarCaja = () => { caja.classList.remove('abierta'); fondo.classList.remove('on'); document.documentElement.classList.remove('sin-scroll'); };
  $('#bmAbrir').addEventListener('click', abrirCaja);
  $('#crCerrar').addEventListener('click', cerrarCaja);
  fondo.addEventListener('click', cerrarCaja);

  $('#crReservar').addEventListener('click', () => {
    cerrarCaja();
    Checkout.abrir({ exp: x, modo: modo(), punto: PUNTOS[st.punto], fecha: fechas[st.fecha].fecha, personas: st.personas, precio: precio(), cancelacion: D.cancelacion });
  });

  /* ---------- Itinerario ---------- */
  function pintarItinerario() {
    const it = (d.itinerarios[st.modo] || Object.values(d.itinerarios)[0]);
    $('#itinerario').innerHTML = it.map(dia => `
      <li class="itin-dia"><span class="itin-dia-tit">${it.length > 1 ? `Día ${dia.dia} · ` : ''}${esc(dia.titulo)}</span>
        <ol>${dia.eventos.map(([h, l, t]) => `<li><time>${esc(h)}</time><div><b>${esc(l)}</b><p>${esc(t)}</p></div></li>`).join('')}</ol>
      </li>`).join('');
  }

  /* ---------- Mapa ---------- */
  let mapa = null, capa = null; const marcadores = {};
  const icono = (clase, txt = '') => window.L && L.divIcon({ className: '', html: `<span class="pin ${clase}">${txt}</span>`, iconSize: [30, 30], iconAnchor: [15, 15] });
  function pintarMapa() {
    if (!window.L) { $('#mapa').innerHTML = '<p class="mapa-error">No se pudo cargar el mapa.</p>'; return; }
    if (!mapa) {
      mapa = L.map('mapa', { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 18
      }).addTo(mapa);
    }
    if (capa) capa.remove();
    capa = L.layerGroup().addTo(mapa);
    const ps = puntosDe(modo()).map(p => [p, PUNTOS[p]]);
    const linea = d.ruta || [...ps.map(([, p]) => [p.lat, p.lng]), [d.destino.lat, d.destino.lng]];
    L.polyline(linea, { color: '#0F172A', weight: 3, opacity: .55, dashArray: '6 8' }).addTo(capa);
    ps.forEach(([k, p], i) => {
      marcadores[k] = L.marker([p.lat, p.lng], { icon: icono('pin-salida', i + 1) }).bindPopup(`<b>${esc(p.nombre)}</b><br>${esc(p.zona)}<br><small>Desde ${Q(modo().precios[k])}</small>`).addTo(capa);
    });
    (d.paradas || []).forEach(p => L.marker([p.lat, p.lng], { icon: icono('pin-parada') }).bindPopup(`<b>${esc(p.nombre)}</b>`).addTo(capa));
    L.marker([d.destino.lat, d.destino.lng], { icon: icono('pin-destino', '★') }).bindPopup(`<b>${esc(d.destino.nombre)}</b>`).addTo(capa);
    mapa.fitBounds(L.latLngBounds([...linea, [d.destino.lat, d.destino.lng]]), { padding: [36, 36] });
    // lista de puntos
    $('#puntos').innerHTML = ps.map(([k, p], i) => `<li><span class="pin pin-salida">${i + 1}</span><div><b>${esc(p.nombre)}</b><small>${esc(p.zona)}</small></div>
      <span class="punto-precio">${Q(modo().precios[k])}</span><button type="button" data-ver-punto="${k}">Ver en el mapa</button></li>`).join('');
  }
  function enfocarPunto(k) {
    if (!mapa || !marcadores[k]) return;
    $('#mapa').scrollIntoView({ behavior: 'smooth', block: 'center' });
    mapa.setView(marcadores[k].getLatLng(), 13); marcadores[k].openPopup();
  }

  /* ---------- Relacionados ---------- */
  const rel = EXPERIENCIAS.filter(o => o.id !== x.id).sort((a, b) => (b.el.some(e => x.el.includes(e)) - a.el.some(e => x.el.includes(e)))).slice(0, 6);
  $('#relacionados').innerHTML = rel.map(o => `<a class="prod" href="experiencia.html?id=${o.id}">
      <figure><img src="${o.img}" alt="" loading="lazy"></figure>
      <div class="prod-info"><span class="prod-lugar">${esc(o.lugar)}</span><h3>${esc(o.titulo)}</h3><span class="prod-meta">${esc(o.duracion)}</span>
        <div class="prod-pie"><span class="prod-rating"><i>★</i> <b>${o.rating.toFixed(1)}</b> <small>(${o.resenas})</small></span><span class="prod-precio">Desde <b>${Q(o.precio)}</b></span></div></div></a>`).join('');

  todo();
})();
