/* INVITÁ — datos de demostración (elementos y experiencias).
   Las experiencias son de ejemplo para el diseño; luego vendrán de la base de datos. */

const ICONOS = {
  fuego:  '<svg viewBox="0 0 24 24"><path d="M2.5 21 9 10h6l6.5 11z"/><path d="M12 8.2c-1.9-1.2-2.2-3.3-.6-5.7.4 1.8 1.7 2.3 2.3 3.5.6 1.2-.1 2.2-1.7 2.2z"/><path d="M9 10l1.6 2.4 1.4-1.4 1.4 1.4L15 10"/></svg>',
  aire:   '<svg viewBox="0 0 24 24"><path d="M3 8.5h10.5a3 3 0 1 0-3-3"/><path d="M3 12.5h15a3 3 0 1 1-3 3"/><path d="M3 16.5h7"/></svg>',
  agua:   '<svg viewBox="0 0 24 24"><path d="M2 7.5c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0"/><path d="M2 12.5c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0"/><path d="M2 17.5c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0"/></svg>',
  tierra: '<svg viewBox="0 0 24 24"><path d="M2 20 8.5 10l4 5.5L15.5 12 22 20z"/><path d="M12 4c3 0 5 2 5 5-3 0-5-2-5-5z"/><path d="M12 4c-.3 2.5.4 4.2 2 5.5"/></svg>',
  eter:   '<svg viewBox="0 0 24 24"><path d="M12 2.5c.6 4.4 2.3 6.1 6.7 6.7-4.4.6-6.1 2.3-6.7 6.7-.6-4.4-2.3-6.1-6.7-6.7 4.4-.6 6.1-2.3 6.7-6.7z"/><path d="M18.5 15.5a7.5 7.5 0 0 1-12.6 4.2"/><circle cx="19.5" cy="19" r=".6"/></svg>'
};

const ELEMENTOS = [
  { id: 'fuego',  nombre: 'Fuego',  color: '#F97316', fondo: '#170B06',
    frase: 'Cumbres, lava y campamentos bajo las estrellas.',
    desc: 'Volcanes y ascensos nocturnos. Llama minimalista sobre la silueta de un cono volcánico.',
    acts: ['Ascensos a volcanes', 'Campamentos nocturnos', 'Observación de lava', 'Fogatas'],
    img: 'img/momento7.webp', mini: 'img/fuego2.webp', forma: 'circulo-abajo',
    protocolo: 'Botiquín comprobable, radios en ruta y máximo de exploradores por guía.' },
  { id: 'aire',   nombre: 'Aire',   color: '#38BDF8', fondo: '#081B2A',
    frase: 'Guatemalteco, pero desde las nubes.',
    desc: 'Paracaidismo, parapente y miradores de altura. Líneas de viento en ascenso.',
    acts: ['Paracaidismo', 'Parapente', 'Vuelos panorámicos', 'Miradores de altura'],
    img: 'img/momento1.webp', mini: 'img/santamaria2.webp', forma: 'cortina-arriba',
    protocolo: 'Licencias de vuelo vigentes, bitácora de mantenimiento y póliza contra terceros.' },
  { id: 'agua',   nombre: 'Agua',   color: '#0284C7', fondo: '#031726',
    frase: 'Adrenalina líquida y buenos ratos.',
    desc: 'Surf, kayak, buceo y fiestas en lancha. Tres trazos ondulados paralelos.',
    acts: ['Kayak', 'Surf', 'House parties en lancha', 'Rafting', 'Buceo'],
    img: 'img/momento4.webp', mini: 'img/sanpedro.webp', forma: 'ola',
    protocolo: 'Chalecos salvavidas certificados e inspección mecánica de lanchas y kayaks.' },
  { id: 'tierra', nombre: 'Tierra', color: '#10B981', fondo: '#06170F',
    frase: 'Rutas que no salen en el mapa.',
    desc: 'Senderismo desconocido, cuevas, 4x4 y selva. Sendero trazado entre montañas.',
    acts: ['Senderismo', 'Cuevas', 'Mountain bike', 'Rutas 4x4', 'Selva'],
    img: 'img/momento3.webp', mini: 'img/rony1.webp', forma: 'barrido-izq',
    protocolo: 'Botiquín de primeros auxilios, radios de comunicación y guías por grupo.' },
  { id: 'eter',   nombre: 'Éter',   color: '#8B5CF6', fondo: '#120C26',
    frase: 'Conexión, cultura y buena vibra.',
    desc: 'Gastronomía local, talleres, retiros y eventos sociales. Una constelación abierta.',
    acts: ['Gastronomía local', 'Talleres artesanales', 'Retiros', 'Eventos sociales'],
    img: 'img/momento2.webp', mini: 'img/momento6.webp', forma: 'estrella',
    protocolo: 'Permisos comunitarios en sitios sagrados y estándares de higiene gastronómica.' }
];
const EL = Object.fromEntries(ELEMENTOS.map(e => [e.id, e]));

const EXPERIENCIAS = [
  { id: 'acatenango', titulo: 'Volcán Acatenango: atardecer, amanecer o camping', el: ['fuego', 'tierra'], img: 'img/acatenango.webp',
    anfitrion: 'A La Torre GT', nivel: 'pionero', rating: 4.9, resenas: 812, duracion: '1 a 2 días', precio: 150, anticipo: 75,
    cupos: 14, tomados: 11, lugar: 'Sale de Ciudad de Guatemala' },
  { id: 'pacaya', titulo: 'Volcán de Pacaya: campos de lava y malvaviscos', el: ['fuego'], img: 'img/momento7.webp',
    anfitrion: 'A La Torre GT', nivel: 'pionero', rating: 4.8, resenas: 342, duracion: '1 día', precio: 150, anticipo: 75,
    cupos: 16, tomados: 7, lugar: 'San Vicente Pacaya' },
  { id: 'parapente', titulo: 'Parapente sobre el Lago de Atitlán', el: ['aire', 'agua'], img: 'img/santamaria.webp',
    anfitrion: 'Vuelo Libre Atitlán', nivel: 'verificado', rating: 4.9, resenas: 128, duracion: '25 min de vuelo', precio: 1100, anticipo: 400,
    cupos: 6, tomados: 4, lugar: 'Santa Catarina Palopó' },
  { id: 'avioneta', titulo: 'Vuelo panorámico entre volcanes', el: ['aire'], img: 'img/momento1.webp',
    anfitrion: 'Cielo Abierto GT', nivel: 'elite', rating: 5.0, resenas: 64, duracion: '45 min', precio: 1850, anticipo: 600,
    cupos: 3, tomados: 1, lugar: 'Aeropuerto La Aurora' },
  { id: 'boatparty', titulo: 'Boat party al atardecer en Atitlán', el: ['agua', 'eter'], img: 'img/momento4.webp',
    anfitrion: 'Lancha & Mara', nivel: 'verificado', rating: 4.8, resenas: 203, duracion: '4 horas', precio: 375, anticipo: 125,
    cupos: 20, tomados: 15, lugar: 'Panajachel' },
  { id: 'kayak', titulo: 'Kayak al amanecer en San Pedro', el: ['agua'], img: 'img/sanpedro.webp',
    anfitrion: 'Remo Lento', nivel: 'elite', rating: 4.9, resenas: 157, duracion: '3 horas', precio: 220, anticipo: 80,
    cupos: 10, tomados: 3, lugar: 'San Pedro La Laguna' },
  { id: 'semuc', titulo: 'Ruta oculta a Semuc Champey', el: ['tierra', 'agua'], img: 'img/momento3.webp',
    anfitrion: 'Selva Adentro', nivel: 'verificado', rating: 4.7, resenas: 96, duracion: '3 días · 2 noches', precio: 780, anticipo: 300,
    cupos: 12, tomados: 8, lugar: 'Lanquín, Alta Verapaz' },
  { id: 'antigua', titulo: 'Antigua viva: cocina y cultura', el: ['eter'], img: 'img/momento2.webp',
    anfitrion: 'Casa Comal', nivel: 'verificado', rating: 4.9, resenas: 241, duracion: '5 horas', precio: 280, anticipo: 100,
    cupos: 10, tomados: 6, lugar: 'Antigua Guatemala' },
  { id: 'tikal', titulo: 'Tikal, Flores, Cráter Azul y Río Dulce', el: ['eter', 'tierra'], img: 'img/momento6.webp',
    anfitrion: 'A La Torre GT', nivel: 'pionero', rating: 4.9, resenas: 188, duracion: '4 días · 3 noches', precio: 1450, anticipo: 500,
    cupos: 12, tomados: 9, lugar: 'Flores, Petén' }
];
const EXP = Object.fromEntries(EXPERIENCIAS.map(e => [e.id, e]));

const NIVELES = {
  pionero:    { txt: 'Pionero', clase: 'sello-pionero' },
  verificado: { txt: 'Verificado', clase: 'sello-verde' },
  elite:      { txt: 'Élite', clase: 'sello-elite' }
};

const Q = n => 'Q ' + n.toLocaleString('es-GT');
