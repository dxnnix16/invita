/* INVITÁ — Checkout (demostración: no procesa pagos reales).
   Pasos: 1 Tus datos → 2 Pago → Confirmación.
   Promesa del manual: el dinero queda resguardado por INVITÁ hasta que la experiencia se realiza. */
const Checkout = (() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const ck = $('#ck'), cont = $('#ckContenido'), res = $('#ckResumen'), pie = $('#ckPie');
  const ICO = {
    tarjeta: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="M3 10.5h18M7 15h3"/></svg>',
    banco: '<svg viewBox="0 0 24 24"><path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/></svg>',
    escudo: '<svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 4.6-3 8.3-7 10-4-1.7-7-5.4-7-10V6z"/><path d="m8.8 12 2.2 2.2 4.3-4.4"/></svg>'
  };
  let s = null, foco = null;

  const fechaLarga = f => `${DIAS[f.getDay()]} ${f.getDate()} de ${MESES[f.getMonth()]}`;
  const total = () => s.precio * s.personas;
  const anticipo = () => Math.ceil(total() * .5);
  const aPagar = () => s.pago === 'anticipo' ? anticipo() : total();

  function abrir(sel) {
    let guardado = {}; try { guardado = JSON.parse(localStorage.getItem('invita-cliente') || '{}'); } catch { }
    s = { ...sel, paso: 1, pago: 'total', metodo: 'tarjeta', cliente: { prefijo: '+502', ...guardado }, terminos: false, riesgos: false, codigo: '' };
    foco = document.activeElement;
    ck.classList.add('abierto'); ck.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('sin-scroll');
    ir(1);
    setTimeout(() => $('#ck [data-ck-cerrar].ck-icono').focus(), 300);
  }
  function cerrar() {
    ck.classList.remove('abierto'); ck.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('sin-scroll');
    if (foco) foco.focus({ preventScroll: true });
  }

  function ir(n) {
    s.paso = n; ck.dataset.paso = n;
    $('#ckPaso').textContent = n < 3 ? `Paso ${n} de 2 · ${n === 1 ? 'Tus datos' : 'Pago'}` : 'Reserva confirmada';
    $('#ckTitulo').textContent = n < 3 ? 'Completá tu reserva' : '¡Listo!';
    $('#ckBarra').style.width = n === 1 ? '50%' : '100%';
    $('.ck-cuerpo').scrollTop = 0;
    resumen();
    ({ 1: paso1, 2: paso2, 3: paso3 })[n]();
  }

  function resumen() {
    const x = s.exp;
    res.innerHTML = `
      <div class="ckr-exp"><img src="${x.img}" alt=""><div><b>${esc(x.titulo)}</b><small>con ${esc(x.anfitrion)}</small></div></div>
      <ul class="ckr-lista">
        <li><span>Fecha</span><b>${fechaLarga(s.fecha)}</b></li>
        <li><span>Modalidad</span><b>${esc(s.modo.nombre)}</b></li>
        <li><span>Salida</span><b>${esc(s.punto.nombre)}</b></li>
        <li><span>Exploradores</span><b>${s.personas}</b></li>
      </ul>
      <div class="ckr-total">
        <div><span>${s.personas} × ${Q(s.precio)}</span><span>${Q(total())}</span></div>
        ${s.paso >= 2 && s.pago === 'anticipo' ? `<div><span>Pagás hoy (50%)</span><span>${Q(anticipo())}</span></div><div class="ckr-resto"><span>Resto el día de la salida</span><span>${Q(total() - anticipo())}</span></div>` : ''}
        <div class="ckr-final"><span>${s.paso >= 2 ? 'Total a pagar hoy' : 'Total'}</span><b>${Q(s.paso >= 2 ? aPagar() : total())}</b></div>
      </div>
      <p class="ckr-nota">${ICO.escudo}<span>${esc(s.cancelacion)}. Tu pago queda resguardado por INVITÁ hasta la salida.</span></p>`;
  }

  /* ---------- Paso 1: datos ---------- */
  function paso1() {
    const c = s.cliente;
    const campo = (n, et, tipo, auto, extra = '') => `<div class="ck-campo" data-campo="${n}"><label for="ck-${n}">${et}</label>
      <input id="ck-${n}" name="${n}" type="${tipo}" value="${esc(c[n])}" autocomplete="${auto}" ${extra}><p class="ck-error" id="e-${n}"></p></div>`;
    cont.innerHTML = `
      <section class="ck-sec">
        <h2>¿Quién reserva?</h2>
        <p class="ck-sub">Te mandamos la confirmación y te agregamos al grupo de WhatsApp de la salida.</p>
        <form id="ckForm" novalidate>
          <div class="ck-fila">${campo('nombre', 'Nombre', 'text', 'given-name')}${campo('apellido', 'Apellido', 'text', 'family-name')}</div>
          ${campo('correo', 'Correo electrónico', 'email', 'email', 'inputmode="email" autocapitalize="off"')}
          <div class="ck-campo" data-campo="telefono"><label for="ck-telefono">WhatsApp</label>
            <div class="ck-tel"><input name="prefijo" value="${esc(c.prefijo || '+502')}" aria-label="Código de país" inputmode="tel" maxlength="5"><input id="ck-telefono" name="telefono" type="tel" inputmode="tel" value="${esc(c.telefono)}" autocomplete="tel-national" placeholder="5555 1234"></div>
            <p class="ck-error" id="e-telefono"></p></div>
        </form>
      </section>
      <section class="ck-sec">
        <h2>¿Algo que tu anfitrión deba saber?</h2>
        <textarea class="ck-area" id="ckNota" rows="3" placeholder="Opcional: alergias, si alquilás equipo, si vas por primera vez…">${esc(c.nota || '')}</textarea>
      </section>`;
    pie.innerHTML = `<div class="ck-pie-total"><small>Total</small><b>${Q(total())}</b></div><button class="btn btn-naranja" type="submit" form="ckForm">Continuar al pago</button>`;
    const form = $('#ckForm');
    const leer = () => ({ nombre: form.nombre.value.trim(), apellido: form.apellido.value.trim(), correo: form.correo.value.trim(), prefijo: form.prefijo.value.trim() || '+502', telefono: form.telefono.value.trim(), nota: $('#ckNota').value.trim() });
    const validar = d => {
      const e = {};
      if (d.nombre.length < 2) e.nombre = 'Escribí tu nombre.';
      if (d.apellido.length < 2) e.apellido = 'Escribí tu apellido.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo)) e.correo = 'Revisá tu correo.';
      if (d.telefono.replace(/\D/g, '').length < 8) e.telefono = 'Necesitamos 8 dígitos.';
      return e;
    };
    const mostrar = errs => ['nombre', 'apellido', 'correo', 'telefono'].forEach(k => {
      $(`#e-${k}`).textContent = errs[k] || ''; $(`[data-campo="${k}"]`).classList.toggle('error', !!errs[k]);
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = leer(), errs = validar(d); mostrar(errs);
      const k = Object.keys(errs)[0]; if (k) { form[k].focus(); return; }
      s.cliente = d;
      try { const { nota, ...sinNota } = d; localStorage.setItem('invita-cliente', JSON.stringify(sinNota)); } catch { }
      ir(2);
    });
    form.addEventListener('input', () => { if ($('.ck-campo.error', form)) mostrar(validar(leer())); });
  }

  /* ---------- Paso 2: pago ---------- */
  function paso2() {
    const el0 = EL[s.exp.el[0]];
    cont.innerHTML = `
      <section class="ck-sec">
        <h2>¿Cuánto pagás hoy?</h2>
        <div class="ck-opciones">
          ${opcion('pago', 'total', 'Pago completo', 'Dejás todo cubierto.', Q(total()))}
          ${opcion('pago', 'anticipo', 'Reservá con el 50%', 'El resto lo pagás el día de la salida.', Q(anticipo()))}
        </div>
      </section>
      <section class="ck-sec">
        <h2>Método de pago</h2>
        <div class="ck-opciones">
          ${opcion('metodo', 'tarjeta', 'Tarjeta de crédito o débito', 'Visa, Mastercard', ICO.tarjeta)}
          ${opcion('metodo', 'transferencia', 'Transferencia o depósito', 'Te pedimos la boleta por WhatsApp', ICO.banco)}
        </div>
        <div id="ckMetodo">${detalleMetodo()}</div>
      </section>
      <section class="ck-sec ck-acepto" id="ckAcepto">
        ${casilla('terminos', 'Acepto los <a href="#">Términos y condiciones</a> y la <a href="#">Política de privacidad</a>.')}
        ${casilla('riesgos', `Entiendo los riesgos de una experiencia de <b>${el0.nombre}</b> y declaro estar en condiciones de hacerla.`)}
        <p class="ck-error" id="ckAceptoError"></p>
      </section>`;
    pintarPie2();
  }
  function opcion(grupo, valor, titulo, desc, lado) {
    return `<label class="ck-opcion${s[grupo] === valor ? ' on' : ''}"><input type="radio" name="${grupo}" value="${valor}" ${s[grupo] === valor ? 'checked' : ''}>
      <span class="ck-radio"></span><span class="ck-opcion-txt"><b>${titulo}</b><small>${desc}</small></span><span class="ck-opcion-lado">${lado}</span></label>`;
  }
  function casilla(n, html) {
    return `<label class="ck-chk"><input type="checkbox" name="${n}" ${s[n] ? 'checked' : ''}><span class="ck-chk-caja"><svg viewBox="0 0 16 16"><path d="m3.5 8.5 3 3 6-7"/></svg></span><span>${html}</span></label>`;
  }
  function detalleMetodo() {
    if (s.metodo === 'tarjeta') return `
      <div class="ck-tarjeta">
        <div class="ck-campo"><label for="ck-num">Número de tarjeta</label><input id="ck-num" inputmode="numeric" autocomplete="off" placeholder="0000 0000 0000 0000" maxlength="19" data-formato="num"></div>
        <div class="ck-fila">
          <div class="ck-campo"><label for="ck-ven">Vencimiento</label><input id="ck-ven" inputmode="numeric" autocomplete="off" placeholder="MM/AA" maxlength="5" data-formato="ven"></div>
          <div class="ck-campo"><label for="ck-cvc">CVC</label><input id="ck-cvc" inputmode="numeric" autocomplete="off" placeholder="123" maxlength="4"></div>
        </div>
        <p class="ck-demo"><span>Demostración</span>Esta versión no procesa pagos: los campos son solo visuales.</p>
      </div>`;
    return `<div class="ck-cuenta"><div><small>Cuenta de custodia INVITÁ · Monetaria GTQ</small><b>000-000000-0</b></div><button type="button" class="btn btn-ghost btn-sm" data-copiar="000-000000-0">Copiar</button></div>
      <p class="ck-demo"><span>Ejemplo</span>Número de cuenta de muestra.</p>`;
  }
  const aceptoTodo = () => s.terminos && s.riesgos;
  function pintarPie2() {
    pie.innerHTML = `<div class="ck-pie-total"><small>${s.pago === 'anticipo' ? 'Pagás hoy' : 'Total'}</small><b>${Q(aPagar())}</b></div>
      <button class="btn btn-naranja${aceptoTodo() ? '' : ' apagado'}" type="button" data-ck-pagar>${s.metodo === 'tarjeta' ? `Pagar ${Q(aPagar())}` : 'Confirmar reserva'}</button>`;
  }

  /* ---------- Confirmación ---------- */
  function paso3() {
    if (!s.codigo) s.codigo = 'INV-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    const x = s.exp;
    const msg = `¡Hola! Reservé "${x.titulo}" con ${x.anfitrion} para el ${fechaLarga(s.fecha)} (${s.personas} ${s.personas === 1 ? 'persona' : 'personas'}). Código ${s.codigo}.`;
    cont.innerHTML = `
      <section class="ck-sec ck-ok">
        <span class="ck-ok-ico"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="m15 27 8 8 15-17"/></svg></span>
        <h2>¡Ya sos parte de la mara, ${esc(s.cliente.nombre)}!</h2>
        <p class="ck-sub">${s.metodo === 'tarjeta' ? 'Tu pago quedó resguardado por INVITÁ.' : 'Tu lugar queda apartado mientras confirmamos tu boleta.'} Te enviamos los detalles a <b>${esc(s.cliente.correo)}</b>.</p>
        <div class="ck-codigo"><small>Código de reserva</small><b>${s.codigo}</b><button type="button" class="btn btn-ghost btn-sm" data-copiar="${s.codigo}">Copiar</button></div>
      </section>
      <section class="ck-sec">
        <h2>Lo que sigue</h2>
        <ol class="ck-pasos">
          ${s.metodo === 'transferencia' ? '<li><b>Enviá tu boleta</b><span>Transferí y mandanos la foto por WhatsApp con tu código.</span></li>' : ''}
          <li><b>Te sumamos al grupo</b><span>Tu anfitrión te escribe por WhatsApp 48 h antes.</span></li>
          <li><b>Buscá el banderín naranja</b><span>En ${esc(s.punto.nombre)}, a la hora indicada.</span></li>
          <li><b>Viví la aventura</b><span>Después liberamos el pago a tu anfitrión.</span></li>
        </ol>
      </section>`;
    pie.innerHTML = `<a class="btn btn-ghost" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Compartir por WhatsApp</a><button class="btn btn-naranja" type="button" data-ck-cerrar>Listo</button>`;
  }

  /* ---------- Eventos ---------- */
  ck.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-ck-cerrar]')) return cerrar();
    if (t.closest('#ckAtras')) { if (s.paso === 2) ir(1); else if (s.paso === 1) cerrar(); return; }
    const c = t.closest('[data-copiar]'); if (c) { navigator.clipboard?.writeText(c.dataset.copiar); window.toast && toast('Copiado'); return; }
    if (t.closest('[data-ck-pagar]')) {
      if (!aceptoTodo()) {
        $('#ckAceptoError').textContent = !s.terminos ? 'Para continuar, aceptá los términos.' : 'Para continuar, confirmá que entendés los riesgos.';
        const a = $('#ckAcepto'); a.classList.remove('error'); void a.offsetWidth; a.classList.add('error');
        a.scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
      }
      const b = t.closest('[data-ck-pagar]'); b.classList.add('cargando'); b.innerHTML = '<span class="giro"></span>Procesando…';
      setTimeout(() => ir(3), 1200);
    }
  });
  ck.addEventListener('change', e => {
    const t = e.target;
    if (t.name === 'pago' || t.name === 'metodo') {
      s[t.name] = t.value;
      $$(`input[name="${t.name}"]`, ck).forEach(i => i.closest('.ck-opcion').classList.toggle('on', i.checked));
      if (t.name === 'metodo') $('#ckMetodo').innerHTML = detalleMetodo();
      resumen(); pintarPie2();
    }
    if (t.name === 'terminos' || t.name === 'riesgos') {
      s[t.name] = t.checked;
      if (aceptoTodo()) { $('#ckAceptoError').textContent = ''; $('#ckAcepto').classList.remove('error'); }
      pintarPie2();
    }
  });
  ck.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.formato === 'num') { const d = t.value.replace(/\D/g, '').slice(0, 16); t.value = d.replace(/(.{4})/g, '$1 ').trim(); }
    if (t.dataset.formato === 'ven') { const d = t.value.replace(/\D/g, '').slice(0, 4); t.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; }
  });
  document.addEventListener('keydown', e => {
    if (!ck.classList.contains('abierto')) return;
    if (e.key === 'Escape') cerrar();
    if (e.key === 'Tab') {
      const f = $$('button, a[href], input, select, textarea', ck).filter(n => n.offsetParent !== null && !n.disabled);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  return { abrir, cerrar };
})();
