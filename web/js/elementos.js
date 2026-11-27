/* INVITÁ — Sección "Los 5 Elementos"
   1) Lienzo generativo: brasas (Fuego), corrientes de viento (Aire), olas (Agua),
      curvas topográficas (Tierra) y constelaciones (Éter), con fundido entre ellos.
   2) Escena fija (sticky) que cambia de elemento según el avance del scroll. */

const ElLienzo = (() => {
  let cv, ctx, W = 0, H = 0, dpr = 1, modo = 'fuego', previo = null, mezcla = 1, ultimo = 0, corriendo = false, visible = false;
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const st = {};
  const rnd = (a, b) => a + Math.random() * (b - a);
  const suave = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  function construir() {
    const area = W * H;
    // Fuego: brasas
    st.brasas = Array.from({ length: Math.round(Math.min(170, area / 7000)) }, () => nuevaBrasa(true));
    // Aire: rachas
    st.rachas = Array.from({ length: Math.round(Math.min(70, W / 22)) }, () => nuevaRacha(true));
    st.nieblas = Array.from({ length: 6 }, () => ({ x: rnd(0, W), y: rnd(H * .1, H * .9), r: rnd(160, 380), v: rnd(.05, .18) }));
    // Agua: chispas en crestas
    st.chispas = Array.from({ length: 70 }, () => ({ x: rnd(0, W), capa: Math.floor(rnd(0, 6)), f: rnd(0, 6.28) }));
    // Tierra: cerros
    st.cerros = [
      { x: W * .22, y: H * .72, k: 15, s: rnd(0, 9) },
      { x: W * .78, y: H * .3, k: 13, s: rnd(0, 9) },
      { x: W * .62, y: H * 1.02, k: 11, s: rnd(0, 9) }
    ];
    // Éter: estrellas
    st.estrellas = Array.from({ length: Math.round(Math.min(220, area / 5000)) }, (_, i) => ({
      x: rnd(0, W), y: rnd(0, H), r: rnd(.3, 1.5), f: rnd(0, 6.28), v: rnd(.6, 2), brillante: i < 46,
      dx: rnd(-.06, .06), dy: rnd(-.04, .04)
    }));
  }
  function nuevaBrasa(inicio) {
    return { x: rnd(0, W), y: inicio ? rnd(0, H) : H + rnd(0, 40), vy: rnd(.25, 1.1), r: rnd(.6, 2.6), f: rnd(0, 6.28), a: rnd(.35, 1) };
  }
  function nuevaRacha(inicio) {
    return { x: inicio ? rnd(-W * .3, W) : rnd(-W * .5, -40), y: rnd(0, H), v: rnd(1.4, 4.2), largo: rnd(80, 260), fase: rnd(0, 6.28), amp: rnd(8, 40), a: rnd(.12, .5) };
  }

  const dibujar = {
    fuego(t, A) {
      const g = ctx.createRadialGradient(W * .5, H * 1.08, 10, W * .5, H * 1.08, Math.max(W, H) * .75);
      g.addColorStop(0, `rgba(249,115,22,${.32 * A})`); g.addColorStop(.45, `rgba(194,65,12,${.12 * A})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (const b of st.brasas) {
        b.y -= b.vy; b.x += Math.sin(t * .0012 + b.f) * .45 + .12; b.f += .002;
        if (b.y < -20) Object.assign(b, nuevaBrasa(false));
        const vida = Math.min(1, b.y / H + .15), parp = .65 + .35 * Math.sin(t * .006 + b.f * 9);
        const a = b.a * vida * parp * A;
        ctx.fillStyle = `rgba(251,146,60,${a * .18})`; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 4.5, 0, 6.283); ctx.fill();
        ctx.fillStyle = `rgba(255,214,170,${a})`; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.283); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    },
    aire(t, A) {
      for (const n of st.nieblas) {
        n.x += n.v; if (n.x - n.r > W) n.x = -n.r;
        const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
        g.addColorStop(0, `rgba(186,230,253,${.07 * A})`); g.addColorStop(1, 'rgba(186,230,253,0)');
        ctx.fillStyle = g; ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
      }
      ctx.lineCap = 'round';
      for (const r of st.rachas) {
        r.x += r.v; if (r.x - r.largo > W) Object.assign(r, nuevaRacha(false));
        const curva = x => r.y + Math.sin(x * .006 + t * .0007 + r.fase) * r.amp;
        const grad = ctx.createLinearGradient(r.x - r.largo, 0, r.x, 0);
        grad.addColorStop(0, 'rgba(224,242,254,0)'); grad.addColorStop(1, `rgba(224,242,254,${r.a * A})`);
        ctx.strokeStyle = grad; ctx.lineWidth = 1.2; ctx.beginPath();
        for (let x = r.x - r.largo; x <= r.x; x += 8) x === r.x - r.largo ? ctx.moveTo(x, curva(x)) : ctx.lineTo(x, curva(x));
        ctx.stroke();
      }
    },
    agua(t, A) {
      const capas = 6;
      for (let i = 0; i < capas; i++) {
        const base = H * (.5 + i * .085), amp = 14 + i * 5, vel = t * (.00035 + i * .00012), fr = .0035 - i * .00025;
        const y = x => base + Math.sin(x * fr + vel + i) * amp + Math.sin(x * fr * 2.3 - vel * 1.6) * amp * .35;
        ctx.beginPath(); ctx.moveTo(0, H);
        for (let x = 0; x <= W + 10; x += 10) ctx.lineTo(x, y(x));
        ctx.lineTo(W, H); ctx.closePath();
        ctx.fillStyle = `rgba(2,132,199,${(.06 + i * .03) * A})`; ctx.fill();
        ctx.beginPath();
        for (let x = 0; x <= W + 10; x += 10) x === 0 ? ctx.moveTo(x, y(x)) : ctx.lineTo(x, y(x));
        ctx.strokeStyle = `rgba(125,211,252,${(.28 - i * .03) * A})`; ctx.lineWidth = 1; ctx.stroke();
        for (const c of st.chispas) if (c.capa === i) {
          const cx = (c.x + t * .02 * (i + 1)) % W, a = Math.max(0, Math.sin(t * .003 + c.f)) * A;
          ctx.fillStyle = `rgba(224,242,254,${a * .8})`; ctx.fillRect(cx, y(cx) - 2, 2, 2);
        }
      }
    },
    tierra(t, A) {
      ctx.lineWidth = 1;
      for (const c of st.cerros) {
        const esc = Math.min(W, H) * .05;
        for (let k = 1; k <= c.k; k++) {
          ctx.beginPath();
          for (let i = 0; i <= 96; i++) {
            const a = i / 96 * Math.PI * 2;
            const ruido = 1 + Math.sin(a * 3 + k * .55 + c.s + t * .00018) * .14 + Math.sin(a * 5 - k * .3 + c.s * 2 - t * .00011) * .07 + Math.sin(a * 2 + c.s) * .1;
            const r = k * esc * ruido;
            const x = c.x + Math.cos(a) * r * 1.25, y = c.y + Math.sin(a) * r * .8;
            i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          }
          const fuerte = k % 5 === 0;
          ctx.strokeStyle = `rgba(52,211,153,${(fuerte ? .34 : .14) * A})`; ctx.lineWidth = fuerte ? 1.4 : 1;
          ctx.stroke();
        }
      }
      // sendero que avanza
      ctx.setLineDash([6, 9]); ctx.lineDashOffset = -t * .02;
      ctx.strokeStyle = `rgba(249,115,22,${.55 * A})`; ctx.lineWidth = 1.6; ctx.beginPath();
      ctx.moveTo(W * .05, H * .9); ctx.bezierCurveTo(W * .35, H * .55, W * .45, H * .95, W * .7, H * .5); ctx.bezierCurveTo(W * .82, H * .3, W * .9, H * .35, W * .98, H * .12);
      ctx.stroke(); ctx.setLineDash([]);
    },
    eter(t, A) {
      const brill = [];
      for (const s of st.estrellas) {
        s.x += s.dx; s.y += s.dy;
        if (s.x < 0) s.x = W; if (s.x > W) s.x = 0; if (s.y < 0) s.y = H; if (s.y > H) s.y = 0;
        const a = (.35 + .65 * Math.abs(Math.sin(t * .001 * s.v + s.f))) * A;
        ctx.fillStyle = s.brillante ? `rgba(221,214,254,${a})` : `rgba(255,255,255,${a * .55})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.brillante ? s.r + .6 : s.r, 0, 6.283); ctx.fill();
        if (s.brillante) brill.push(s);
      }
      const lim = Math.min(W, H) * .2;
      ctx.lineWidth = .8;
      for (let i = 0; i < brill.length; i++) for (let j = i + 1; j < brill.length; j++) {
        const a = brill[i], b = brill[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < lim) { ctx.strokeStyle = `rgba(167,139,250,${(1 - d / lim) * .45 * A})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      const g = ctx.createRadialGradient(W * .7, H * .35, 0, W * .7, H * .35, Math.max(W, H) * .6);
      g.addColorStop(0, `rgba(139,92,246,${.16 * A})`); g.addColorStop(1, 'rgba(139,92,246,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
  };

  function medir() {
    const r = cv.getBoundingClientRect();
    W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    construir();
  }
  function cuadro(t) {
    const dt = ultimo ? Math.min(64, t - ultimo) : 16; ultimo = t;
    ctx.clearRect(0, 0, W, H);
    if (mezcla < 1) mezcla = Math.min(1, mezcla + dt / 1200);
    const m = suave(mezcla);
    if (previo && mezcla < 1) dibujar[previo](t, 1 - m);
    dibujar[modo](t, previo ? m : 1);
    if (visible && !reducido) requestAnimationFrame(cuadro); else corriendo = false;
  }
  function arrancar() { if (!corriendo) { corriendo = true; ultimo = 0; requestAnimationFrame(cuadro); } }

  return {
    iniciar(canvas) {
      cv = canvas; ctx = cv.getContext('2d');
      medir();
      let to; addEventListener('resize', () => { clearTimeout(to); to = setTimeout(() => { medir(); if (reducido) cuadro(performance.now()); }, 150); });
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) arrancar(); }, { rootMargin: '100px' }).observe(cv);
    },
    poner(m) {
      if (m === modo) return;
      previo = modo; modo = m; mezcla = reducido ? 1 : 0;
      if (reducido || !corriendo) { cuadro(performance.now()); }
    }
  };
})();

/* ---------- Escena de elementos ---------- */
function iniciarElementos() {
  const sec = document.getElementById('elementos');
  if (!sec) return;
  const $ = id => document.getElementById(id);
  const nombre = $('elNombre'), frase = $('elFrase'), desc = $('elDesc'), acts = $('elActs'), num = $('elNum'),
        ico = $('elIco'), marco = $('elMarco'), mini = $('elMini'), riel = $('elRiel'), btn = $('elBtn'), cuenta = $('elCuenta'), chip = $('elChip');
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let actual = -1, cola = null, ocupado = false;

  ElLienzo.iniciar($('elCanvas'));

  riel.innerHTML = ELEMENTOS.map((e, i) => `<li><button type="button" data-i="${i}" style="--c:${e.color}"><span class="riel-ico">${ICONOS[e.id]}</span><span class="riel-txt">${e.nombre}</span></button></li>`).join('');
  riel.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    const i = +b.dataset.i, total = sec.offsetHeight - innerHeight;
    const y = sec.offsetTop + total * ((i + .5) / ELEMENTOS.length);
    window.lenis ? window.lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: 'smooth' });
  });

  const letras = txt => [...txt].map((l, i) => `<span class="letra" style="--i:${i}">${l}</span>`).join('');
  const conCaminos = svg => svg.replace(/<(path|circle)/g, '<$1 pathLength="1"');

  function capa(src, forma, alt) {
    const d = document.createElement('div');
    d.className = 'el-capa forma-' + forma;
    d.innerHTML = `<img src="${src}" alt="${alt}">`;
    return d;
  }

  function mostrar(i) {
    if (ocupado) { cola = i; return; }
    const e = ELEMENTOS[i], dir = i > actual ? 1 : -1, primera = actual === -1;
    actual = i; ocupado = true;

    document.body.dataset.el = e.id;
    sec.style.setProperty('--fondo', e.fondo);
    sec.style.setProperty('--c', e.color);
    ElLienzo.poner(e.id);

    // Imagen principal con transición de forma propia del elemento
    const nueva = capa(e.img, e.forma, `Experiencia de ${e.nombre}`);
    marco.appendChild(nueva);
    const nm = capa(e.mini, 'circulo', '');
    mini.appendChild(nm);
    requestAnimationFrame(() => requestAnimationFrame(() => { nueva.classList.add('on'); nm.classList.add('on'); }));
    setTimeout(() => {
      [...marco.children].slice(0, -1).forEach(n => n.remove());
      [...mini.children].slice(0, -1).forEach(n => n.remove());
    }, 1300);

    // Nombre letra por letra
    const viejo = nombre.querySelector('.nombre-ola');
    if (viejo && !reducido) { viejo.classList.add(dir > 0 ? 'sale-arriba' : 'sale-abajo'); }
    const entrar = () => {
      nombre.innerHTML = `<span class="nombre-ola ${dir > 0 ? 'entra-abajo' : 'entra-arriba'}">${letras(e.nombre)}</span>`;
      ico.innerHTML = conCaminos(ICONOS[e.id]);
      num.textContent = String(i + 1).padStart(2, '0');
    };

    // Textos
    const bloque = [frase, desc, acts, btn.parentElement, chip];
    bloque.forEach(b => b.classList.add('cambiando'));
    setTimeout(() => {
      entrar();
      frase.textContent = e.frase;
      desc.textContent = e.desc;
      acts.innerHTML = e.acts.map((a, k) => `<li style="--k:${k}">${a}</li>`).join('');
      btn.textContent = `Ver experiencias de ${e.nombre}`;
      btn.dataset.filtro = e.id;
      const n = EXPERIENCIAS.filter(x => x.el.includes(e.id)).length;
      cuenta.textContent = `${n} salida${n === 1 ? '' : 's'} abierta${n === 1 ? '' : 's'}`;
      chip.querySelector('span').textContent = e.protocolo;
      bloque.forEach(b => b.classList.remove('cambiando'));
    }, primera || reducido ? 0 : 380);

    riel.querySelectorAll('button').forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('pasado', k < i); });

    setTimeout(() => { ocupado = false; if (cola !== null && cola !== actual) { const c = cola; cola = null; mostrar(c); } else cola = null; }, primera ? 50 : 820);
  }

  function alScroll() {
    const r = sec.getBoundingClientRect(), total = sec.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / total));
    sec.style.setProperty('--p', p.toFixed(4));
    const i = Math.min(ELEMENTOS.length - 1, Math.floor(p * ELEMENTOS.length));
    if (i !== actual && cola !== i) mostrar(i);
  }
  mostrar(0);
  return alScroll;
}
