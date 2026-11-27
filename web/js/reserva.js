/* INVITÁ — Flujo de reserva (demostración visual, no cobra nada).
   Basado en la lógica de A La Torre GT: Fecha → Tus datos → Pago → Listo,
   con la promesa de INVITÁ: el dinero queda resguardado hasta que la experiencia se realiza. */

const Reserva = (() => {
  const rv = document.getElementById('rv');
  const cuerpo = document.getElementById('rvCuerpo'), pie = document.getElementById('rvPie'), prog = document.getElementById('rvProg');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const ICO = {
    tarjeta: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="M3 10.5h18M7 15h3"/></svg>',
    banco: '<svg viewBox="0 0 24 24"><path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    escudo: '<svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 4.6-3 8.3-7 10-4-1.7-7-5.4-7-10V6z"/><path d="m8.8 12 2.2 2.2 4.3-4.4"/></svg>'
  };
  let f = null, ultimoFoco = null;

  function salidas(exp) {
    const res = [], d = new Date(); d.setHours(0, 0, 0, 0);
    let semilla = exp.id.length;
    while (res.length < 4) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() === 6 || d.getDay() === 0 || (res.length === 2 && d.getDay() === 5)) {
        semilla = (semilla * 9301 + 49297) % 233280;
        const tomados = res.length === 0 ? exp.tomados : Math.max(1, Math.round(exp.cupos * (semilla / 233280) * .8));
        res.push({ fecha: new Date(d), hora: exp.el.includes('fuego') ? '5:00 a. m.' : exp.el.includes('agua') ? '4:30 p. m.' : '7:00 a. m.', tomados, cupos: exp.cupos });
      }
    }
    return res;
  }

  function abrir(id) {
    const exp = EXP[id] || EXPERIENCIAS[0];
    const lista = salidas(exp);
    f = { paso: 1, exp, salidas: lista, salida: 0, personas: 2, modo: 'pareja', cliente: { prefijo: '+502' }, metodo: 'tarjeta', tipoPago: 'anticipo', terminos: false, riesgos: false, codigo: '' };
    document.getElementById('rvImg').src = exp.img;
    document.getElementById('rvTitulo').textContent = exp.titulo;
    document.getElementById('rvAnf').innerHTML = `con ${esc(exp.anfitrion)} · <span class="${NIVELES[exp.nivel].clase} sello sello-sm">${NIVELES[exp.nivel].txt}</span>`;
    rv.style.setProperty('--c', EL[exp.el[0]].color);
    ultimoFoco = document.activeElement;
    rv.classList.add('abierto'); rv.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('sin-scroll');
    window.lenis && window.lenis.stop();
    ir(1);
    setTimeout(() => rv.querySelector('.rv-cerrar').focus(), 400);
  }
  function cerrar() {
    rv.classList.remove('abierto'); rv.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('sin-scroll');
    window.lenis && window.lenis.start();
    if (ultimoFoco) ultimoFoco.focus({ preventScroll: true });
  }

  const totalPersonas = () => f.exp.precio * f.personas;
  const anticipoTotal = () => f.exp.anticipo * f.personas;
  const aPagar = () => f.tipoPago === 'anticipo' ? anticipoTotal() : totalPersonas();

  function ir(n) {
    const dir = n >= f.paso ? 1 : -1;
    f.paso = n;
    rv.dataset.paso = n;
    prog.querySelectorAll('li').forEach((li, i) => { li.classList.toggle('on', i + 1 === n); li.classList.toggle('hecho', i + 1 < n); });
    cuerpo.classList.remove('entra', 'entra-atras'); void cuerpo.offsetWidth;
    cuerpo.classList.add(dir > 0 ? 'entra' : 'entra-atras');
    ({ 1: paso1, 2: paso2, 3: paso3, 4: paso4 })[n]();
    cuerpo.scrollTop = 0;
  }

  function piePrecio(texto, opts = {}) {
    const etiqueta = f.paso >= 3 ? (f.tipoPago === 'anticipo' ? 'Anticipo a pagar' : 'Total a pagar') : `${f.personas} ${f.personas === 1 ? 'persona' : 'personas'}`;
    const monto = f.paso >= 3 ? aPagar() : totalPersonas();
    pie.innerHTML = `
      <div class="rv-total"><small>${etiqueta}</small><b>${Q(monto)}</b></div>
      <button class="btn btn-naranja rv-sig${opts.bloqueado ? ' bloqueado' : ''}" ${opts.form ? `type="submit" form="${opts.form}"` : 'type="button"'} data-sig>${texto} <span>→</span></button>`;
  }

  // ---------- Paso 1: fecha ----------
  function paso1() {
    const s = f.salidas;
    cuerpo.innerHTML = `
      <h2 class="rv-tit">¿Cuándo salís?</h2>
      <p class="rv-sub">Salidas grupales abiertas. Si vas solo, te sumás a una mara con tu misma energía.</p>
      <div class="rv-fechas" role="radiogroup" aria-label="Fechas disponibles">
        ${s.map((x, i) => {
          const libres = x.cupos - x.tomados;
          return `<button type="button" class="rv-fecha${i === f.salida ? ' on' : ''}" data-salida="${i}" role="radio" aria-checked="${i === f.salida}">
            <span class="rv-dia"><small>${DIAS[x.fecha.getDay()].slice(0, 3)}</small><b>${x.fecha.getDate()}</b><small>${MESES[x.fecha.getMonth()]}</small></span>
            <span class="rv-fecha-txt"><b>${DIAS[x.fecha.getDay()][0].toUpperCase() + DIAS[x.fecha.getDay()].slice(1)} · ${x.hora}</b>
              <small>Van ${x.tomados} exploradores · ${libres <= 3 ? `<em class="rv-pocos">¡Quedan ${libres}!</em>` : `${libres} cupos libres`}</small>
              <span class="rv-cupos"><i style="--p:${x.tomados / x.cupos}"></i></span></span>
            <span class="rv-radio" aria-hidden="true"></span>
          </button>`;
        }).join('')}
      </div>
      <h3 class="rv-sub-tit">¿Cuántos van?</h3>
      <div class="rv-modos">
        ${[['solo', 'Voy solo', 1], ['pareja', 'En pareja', 2], ['mara', 'Con la mara', 4]].map(([v, t, n]) => `<button type="button" class="${f.modo === v ? 'on' : ''}" data-modo="${v}" data-n="${n}">${t}</button>`).join('')}
      </div>
      <div class="rv-contador">
        <div><b>Exploradores</b><small>${Q(f.exp.precio)} por persona</small></div>
        <div class="rv-stepper"><button type="button" data-mas="-1" aria-label="Quitar uno">−</button><output id="rvN">${f.personas}</output><button type="button" data-mas="1" aria-label="Agregar uno">+</button></div>
      </div>
      <ul class="rv-incluye">
        <li>${ICO.check}Guía verificado y equipo de seguridad</li>
        <li>${ICO.check}Cancelación gratis hasta 72 h antes</li>
        <li>${ICO.check}${esc(f.exp.duracion)} · ${esc(f.exp.lugar)}</li>
      </ul>`;
    piePrecio('Continuar');
  }

  // ---------- Paso 2: datos ----------
  function paso2() {
    const c = f.cliente;
    const campo = (n, et, tipo, auto, ayuda = '') => `
      <div class="rv-campo" data-campo="${n}">
        <label for="rv-${n}">${et}</label>
        <input id="rv-${n}" name="${n}" type="${tipo}" value="${esc(c[n])}" autocomplete="${auto}" ${tipo === 'email' ? 'inputmode="email" autocapitalize="off"' : 'autocapitalize="words"'}>
        ${ayuda ? `<p class="rv-ayuda">${ayuda}</p>` : ''}<p class="rv-error" id="e-${n}" role="alert"></p>
      </div>`;
    cuerpo.innerHTML = `
      <h2 class="rv-tit">Tus datos</h2>
      <p class="rv-sub">Te agregamos al grupo de WhatsApp de la salida para coordinar con tu anfitrión.</p>
      <form class="rv-form" id="rvForm" novalidate>
        <div class="rv-fila">${campo('nombre', 'Nombre', 'text', 'given-name')}${campo('apellido', 'Apellido', 'text', 'family-name')}</div>
        <div class="rv-campo" data-campo="telefono">
          <label for="rv-telefono">WhatsApp</label>
          <div class="rv-tel"><input name="prefijo" value="${esc(c.prefijo || '+502')}" inputmode="tel" aria-label="Código de país" maxlength="5"><input id="rv-telefono" name="telefono" type="tel" inputmode="tel" value="${esc(c.telefono)}" autocomplete="tel-national" placeholder="5555 1234"></div>
          <p class="rv-error" id="e-telefono" role="alert"></p>
        </div>
        ${campo('correo', 'Correo electrónico <span class="rv-opc">(opcional)</span>', 'email', 'email', 'Si lo escribís, te mandamos ahí la confirmación.')}
      </form>`;
    piePrecio('Continuar al pago', { form: 'rvForm' });
    const form = document.getElementById('rvForm');
    const validar = d => {
      const e = {};
      if (d.nombre.trim().length < 2) e.nombre = 'Escribí tu nombre.';
      if (d.apellido.trim().length < 2) e.apellido = 'Escribí tu apellido.';
      if (d.telefono.replace(/\D/g, '').length < 8) e.telefono = 'Necesitamos un número de 8 dígitos.';
      if (d.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo)) e.correo = 'Revisá el correo.';
      return e;
    };
    const leer = () => ({ nombre: form.nombre.value, apellido: form.apellido.value, prefijo: form.prefijo.value, telefono: form.telefono.value, correo: form.correo.value });
    form.addEventListener('submit', ev => {
      ev.preventDefault();
      const d = leer(), errs = validar(d);
      ['nombre', 'apellido', 'telefono', 'correo'].forEach(k => {
        form.querySelector(`#e-${k}`).textContent = errs[k] || '';
        form.querySelector(`[data-campo="${k}"]`).classList.toggle('con-error', !!errs[k]);
      });
      const primero = Object.keys(errs)[0];
      if (primero) { form[primero].focus(); return; }
      f.cliente = d; ir(3);
    });
    form.addEventListener('input', ev => {
      const k = ev.target.name === 'prefijo' ? 'telefono' : ev.target.name, cont = form.querySelector(`[data-campo="${k}"]`);
      if (cont && cont.classList.contains('con-error') && !validar(leer())[k]) { cont.classList.remove('con-error'); form.querySelector(`#e-${k}`).textContent = ''; }
    });
  }

  // ---------- Paso 3: pago ----------
  function paso3() {
    const el = f.exp.el.map(x => EL[x]);
    cuerpo.innerHTML = `
      <h2 class="rv-tit">Pago protegido</h2>
      <div class="rv-custodia">
        <span class="rv-custodia-ico">${ICO.escudo}</span>
        <div><b>Tu dinero queda resguardado por INVITÁ</b><small>Lo liberamos al anfitrión hasta que la experiencia se realiza. Sin transferencias a ciegas.</small></div>
      </div>
      <ol class="rv-linea"><li class="on">Pagás</li><li>INVITÁ resguarda</li><li>Vivís la aventura</li><li>Anfitrión recibe</li></ol>

      <h3 class="rv-sub-tit">¿Cuánto pagás ahora?</h3>
      <div class="rv-opciones" role="radiogroup">
        ${opcion('anticipo', 'Solo el anticipo', 'Apartás tu lugar y pagás el resto el día de la salida.', anticipoTotal())}
        ${opcion('total', 'Pago total', 'Dejás todo cubierto desde ya.', totalPersonas())}
      </div>

      <h3 class="rv-sub-tit">Método de pago</h3>
      <div class="rv-metodos">
        <button type="button" class="rv-metodo${f.metodo === 'tarjeta' ? ' on' : ''}" data-metodo="tarjeta">${ICO.tarjeta}<span><b>Tarjeta</b><small>Crédito o débito</small></span></button>
        <button type="button" class="rv-metodo${f.metodo === 'transferencia' ? ' on' : ''}" data-metodo="transferencia">${ICO.banco}<span><b>Transferencia</b><small>Depósito o banca en línea</small></span></button>
      </div>
      <div class="rv-metodo-det" id="rvMetodoDet">${detalleMetodo()}</div>

      <div class="rv-acepto" id="rvAcepto">
        ${casilla('terminos', 'Acepto los <a href="#">Términos y condiciones</a> y la <a href="#">Política de privacidad</a> de INVITÁ.')}
        ${casilla('riesgos', `Entiendo los riesgos propios de una experiencia de ${el.map(e => `<b style="color:${e.color}">${e.nombre}</b>`).join(' + ')}. ${esc(el[0].protocolo)}`)}
        <p class="rv-acepto-error" id="rvAceptoError" role="alert"></p>
      </div>`;
    pieAcepto();
  }
  function opcion(v, t, d, monto) {
    return `<label class="rv-opcion${f.tipoPago === v ? ' on' : ''}"><input type="radio" name="tipoPago" value="${v}" ${f.tipoPago === v ? 'checked' : ''}>
      <span class="rv-radio" aria-hidden="true"></span><span class="rv-opcion-txt"><b>${t}</b><small>${d}</small></span><b class="rv-opcion-monto">${Q(monto)}</b></label>`;
  }
  function casilla(n, html) {
    return `<label class="rv-chk"><input type="checkbox" name="${n}" ${f[n] ? 'checked' : ''}><span class="rv-chk-caja" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="m3.5 8.5 3 3 6-7"/></svg></span><span class="rv-chk-txt">${html}</span></label>`;
  }
  function detalleMetodo() {
    if (f.metodo === 'tarjeta') return `
      <div class="rv-tarjeta-vista" aria-hidden="true">
        <div class="tv-cara">
          <span class="tv-logo">INVIT<span class="logo-a">A<i class="tilde"></i></span></span>
          <span class="tv-chip"></span>
          <span class="tv-num" id="tvNum">•••• •••• •••• ••••</span>
          <span class="tv-pie"><span id="tvNom">${esc((f.cliente.nombre || 'Tu nombre') + ' ' + (f.cliente.apellido || ''))}</span><span id="tvVen">MM/AA</span></span>
        </div>
      </div>
      <div class="rv-campo"><label for="rv-num">Número de tarjeta</label><input id="rv-num" inputmode="numeric" autocomplete="off" placeholder="0000 0000 0000 0000" maxlength="19" data-tarjeta="num"></div>
      <div class="rv-fila">
        <div class="rv-campo"><label for="rv-ven">Vencimiento</label><input id="rv-ven" inputmode="numeric" autocomplete="off" placeholder="MM/AA" maxlength="5" data-tarjeta="ven"></div>
        <div class="rv-campo"><label for="rv-cvc">CVC</label><input id="rv-cvc" inputmode="numeric" autocomplete="off" placeholder="123" maxlength="4"></div>
      </div>
      <p class="rv-demo"><span>Modo demostración</span> Esta versión no procesa pagos reales; los campos son solo visuales.</p>`;
    return `
      <div class="rv-cuenta">
        <div class="rv-cuenta-top"><b>Cuenta de custodia INVITÁ</b><span>Monetaria · GTQ</span></div>
        <div class="rv-cuenta-num"><code>000-000000-0</code><button type="button" class="rv-copiar" data-copiar="000-000000-0">Copiar</button></div>
        <small>Número de ejemplo. Al confirmar te pedimos la foto de tu boleta por WhatsApp.</small>
      </div>`;
  }
  const aceptoTodo = () => f.terminos && f.riesgos;
  function pieAcepto() { piePrecio(f.metodo === 'tarjeta' ? `Pagar ${Q(aPagar())}` : 'Ya transferí, confirmar', { bloqueado: !aceptoTodo() }); }

  // ---------- Paso 4: listo ----------
  function paso4() {
    if (!f.codigo) f.codigo = 'INV-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    const s = f.salidas[f.salida];
    const fecha = `${DIAS[s.fecha.getDay()]} ${s.fecha.getDate()} ${MESES[s.fecha.getMonth()]}`;
    const msg = `¡Hola! Reservé "${f.exp.titulo}" con ${f.exp.anfitrion} para el ${fecha} (${f.personas} ${f.personas === 1 ? 'persona' : 'personas'}). Código ${f.codigo}.`;
    cuerpo.innerHTML = `
      <div class="rv-ok" aria-hidden="true"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="m15 27 8 8 15-17"/></svg></div>
      <h2 class="rv-tit rv-centro">¡Ya sos parte de la mara!</h2>
      <p class="rv-sub rv-centro">${f.metodo === 'tarjeta' ? 'Tu pago quedó resguardado por INVITÁ.' : 'Tu lugar queda apartado mientras confirmamos tu boleta.'}</p>
      <div class="rv-boleto">
        <div class="rv-boleto-top"><span>Código</span><button type="button" class="rv-codigo" data-copiar="${f.codigo}">${f.codigo}</button></div>
        <div class="rv-boleto-filas">
          <div><small>Experiencia</small><b>${esc(f.exp.titulo)}</b></div>
          <div><small>Fecha</small><b>${fecha} · ${s.hora}</b></div>
          <div><small>Exploradores</small><b>${f.personas}</b></div>
          <div><small>${f.tipoPago === 'anticipo' ? 'Anticipo resguardado' : 'Pago resguardado'}</small><b>${Q(aPagar())}</b></div>
        </div>
        <div class="rv-boleto-corte" aria-hidden="true"></div>
        <p class="rv-boleto-nota">El día de la salida buscá el <b>banderín naranja INVITÁ</b> en el punto de encuentro.</p>
      </div>
      <div class="rv-envio">
        <a class="btn btn-verde" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Compartir por WhatsApp</a>
        <button type="button" class="btn btn-ghost" data-toast="Pronto podrás agregarla a tu calendario.">Agregar al calendario</button>
      </div>`;
    pie.innerHTML = `<button class="btn btn-dark rv-sig" data-cerrar type="button">Listo</button>`;
    confeti();
  }

  function confeti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cont = document.createElement('div'); cont.className = 'confeti';
    const colores = ELEMENTOS.map(e => e.color);
    for (let i = 0; i < 46; i++) {
      const p = document.createElement('i');
      p.style.cssText = `--x:${(Math.random() * 2 - 1) * 220}px;--y:${-120 - Math.random() * 220}px;--r:${Math.random() * 720 - 360}deg;--c:${colores[i % 5]};--d:${Math.random() * .25}s;--w:${4 + Math.random() * 6}px`;
      cont.appendChild(p);
    }
    cuerpo.appendChild(cont);
    setTimeout(() => cont.remove(), 2200);
  }

  // ---------- Eventos ----------
  rv.addEventListener('click', ev => {
    const t = ev.target;
    if (t.closest('[data-cerrar]')) return cerrar();
    if (t.closest('#rvAtras')) { if (f.paso > 1 && f.paso < 4) ir(f.paso - 1); return; }
    const sal = t.closest('[data-salida]');
    if (sal) { f.salida = +sal.dataset.salida; cuerpo.querySelectorAll('.rv-fecha').forEach((b, i) => { b.classList.toggle('on', i === f.salida); b.setAttribute('aria-checked', i === f.salida); }); return; }
    const modo = t.closest('[data-modo]');
    if (modo) { f.modo = modo.dataset.modo; f.personas = +modo.dataset.n; paso1(); return; }
    const mas = t.closest('[data-mas]');
    if (mas) {
      const libres = f.salidas[f.salida].cupos - f.salidas[f.salida].tomados;
      f.personas = Math.max(1, Math.min(libres, f.personas + +mas.dataset.mas));
      f.modo = f.personas === 1 ? 'solo' : f.personas === 2 ? 'pareja' : 'mara';
      paso1(); return;
    }
    const met = t.closest('[data-metodo]');
    if (met) {
      f.metodo = met.dataset.metodo;
      cuerpo.querySelectorAll('.rv-metodo').forEach(b => b.classList.toggle('on', b === met));
      const det = document.getElementById('rvMetodoDet');
      det.classList.remove('entra'); void det.offsetWidth; det.innerHTML = detalleMetodo(); det.classList.add('entra');
      pieAcepto(); return;
    }
    const cop = t.closest('[data-copiar]');
    if (cop) { navigator.clipboard?.writeText(cop.dataset.copiar); window.toast?.('Copiado'); return; }
    const sig = t.closest('[data-sig]');
    if (sig && sig.type !== 'submit') {
      if (f.paso === 1) return ir(2);
      if (f.paso === 3) {
        if (!aceptoTodo()) {
          const caja = document.getElementById('rvAcepto');
          document.getElementById('rvAceptoError').textContent = !f.terminos ? 'Para continuar, aceptá los Términos y la Política de privacidad.' : 'Para continuar, confirmá que entendés los riesgos de la actividad.';
          caja.classList.remove('error'); void caja.offsetWidth; caja.classList.add('error');
          caja.scrollIntoView({ block: 'center', behavior: 'smooth' });
          return;
        }
        sig.classList.add('cargando'); sig.innerHTML = '<span class="giro"></span> Resguardando pago…';
        setTimeout(() => ir(4), 1300);
      }
    }
  });
  rv.addEventListener('change', ev => {
    const t = ev.target;
    if (t.name === 'tipoPago') { f.tipoPago = t.value; cuerpo.querySelectorAll('.rv-opcion').forEach(l => l.classList.toggle('on', l.querySelector('input').checked)); pieAcepto(); }
    if (t.name === 'terminos' || t.name === 'riesgos') {
      f[t.name] = t.checked;
      if (aceptoTodo()) { document.getElementById('rvAcepto').classList.remove('error'); document.getElementById('rvAceptoError').textContent = ''; }
      pieAcepto();
    }
  });
  rv.addEventListener('input', ev => {
    const t = ev.target;
    if (t.dataset.tarjeta === 'num') {
      const d = t.value.replace(/\D/g, '').slice(0, 16);
      t.value = d.replace(/(.{4})/g, '$1 ').trim();
      document.getElementById('tvNum').textContent = (d + '•'.repeat(16 - d.length)).replace(/(.{4})/g, '$1 ').trim();
    }
    if (t.dataset.tarjeta === 'ven') {
      const d = t.value.replace(/\D/g, '').slice(0, 4);
      t.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
      document.getElementById('tvVen').textContent = t.value || 'MM/AA';
    }
  });
  document.addEventListener('keydown', ev => {
    if (!rv.classList.contains('abierto')) return;
    if (ev.key === 'Escape') cerrar();
    if (ev.key === 'Tab') {   // mantiene el foco dentro de la ventana
      const foc = [...rv.querySelectorAll('button, a[href], input, [tabindex]:not([tabindex="-1"])')].filter(x => x.offsetParent !== null && !x.disabled);
      if (!foc.length) return;
      const a = foc[0], z = foc[foc.length - 1];
      if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); }
      else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); }
    }
  });

  return { abrir, cerrar };
})();
