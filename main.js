// ---------- Pestañas (cada una tiene su propia URL: #proyectos, #formacion...) ----------
const views = [...document.querySelectorAll('.view')];
const links = [...document.querySelectorAll('.top nav a')];
const baseTitle = document.title;
const langLink = document.querySelector('.lang a');
const langPage = langLink.getAttribute('href');
const en = document.documentElement.lang === 'en';

function show(moveFocus) {
  const id = location.hash.slice(1);
  if (id === 'contenido') return; // enlace "saltar al contenido"
  const view = views.find(v => v.id === id) || views[0];
  views.forEach(v => v.classList.toggle('on', v === view));
  links.forEach(a => {
    if (a.hash === '#' + view.id) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.title = view === views[0] ? baseTitle : `${view.dataset.title} | Sergio Quesada`;
  langLink.href = `${langPage}#${view.dataset.alt}`; // el otro idioma se abre en la misma pestaña
  if (moveFocus) document.getElementById('contenido').focus({ preventScroll: true });
  scrollTo(0, 0);
}
addEventListener('hashchange', () => show(true));
show(false);
if (!views.some(v => v.classList.contains('on'))) views[0].classList.add('on');

document.getElementById('imprimir').addEventListener('click', () => print());

// ---------- Diagrama temporal del pipeline ----------
// "*" marca una etapa detenida. start = ciclo en que la instrucción entra en IF.
const program = [
  { asm: 'lw  x5, 0(x10)', start: 1, stages: ['IF', 'ID', 'EX', 'MEM', 'WB'] },
  { asm: 'add x6, x5, x7', start: 2, stages: ['IF', 'ID', 'ID*', 'EX', 'MEM', 'WB'] },
  { asm: 'sub x8, x6, x9', start: 3, stages: ['IF', 'IF*', 'ID', 'EX', 'MEM', 'WB'] },
  { asm: 'sw  x8, 0(x11)', start: 5, stages: ['IF', 'ID', 'EX', 'MEM', 'WB'] },
];
const notes = en ? [
  'The lw instruction enters the pipeline.',
  'lw is decoded while add enters.',
  'add needs x5, but lw is still computing its address: the hazard unit detects the conflict.',
  'One-cycle stall: add stays in ID and sub in IF. lw accesses memory.',
  'x5 is now available: it is forwarded from MEM/WB to EX without waiting for the register file.',
  'x6 is forwarded from EX/MEM so sub does not have to wait.',
  'x8 is forwarded from EX/MEM: it is the value sw will store.',
  'sw writes x8 to memory and sub completes its write to the register file.',
  'Four instructions in 9 cycles: 8 plus the stall.',
] : [
  'La instrucción lw entra en el pipeline.',
  'lw se decodifica mientras entra add.',
  'add necesita x5, pero lw todavía está calculando la dirección: la unidad de riesgos detecta el conflicto.',
  'Parada de un ciclo: add se queda en ID y sub en IF. lw accede a memoria.',
  'x5 ya está disponible: se adelanta desde MEM/WB hasta EX sin esperar al banco de registros.',
  'x6 se adelanta desde EX/MEM para que sub no tenga que esperar.',
  'x8 se adelanta desde EX/MEM: es el dato que sw va a guardar.',
  'sw escribe x8 en memoria y sub completa su escritura en el banco de registros.',
  'Cuatro instrucciones en 9 ciclos: 8 más el de la parada.',
];
const table = document.getElementById('pipe');
const prev = document.getElementById('prev');
const next = document.getElementById('next');
const label = en ? { cycle: 'Cycle', stall: 'stall' } : { cycle: 'Ciclo', stall: 'espera' };
let cycle = 5;

function draw() {
  const cycles = notes.map((_, i) => i + 1);
  const head = cycles.map(c => `<th scope="col" class="${c === cycle ? 'now' : ''}">${c}</th>`).join('');
  const rows = program.map(({ asm, start, stages }) => {
    const cells = cycles.map(c => {
      const s = stages[c - start];
      if (!s) return '<td></td>';
      const stalled = s.endsWith('*');
      return `<td class="${stalled ? 'w' : 's'}${c > cycle ? ' f' : ''}">${stalled ? label.stall : s}</td>`;
    }).join('');
    return `<tr><th scope="row"><code>${asm}</code></th>${cells}</tr>`;
  }).join('');
  table.innerHTML = `<thead><tr><th scope="col">${label.cycle}</th>${head}</tr></thead><tbody>${rows}</tbody>`;
  document.getElementById('pipe-note').textContent = `${label.cycle} ${cycle}. ${notes[cycle - 1]}`;
  prev.disabled = cycle === 1;
  next.disabled = cycle === notes.length;
}
prev.addEventListener('click', () => { cycle--; draw(); });
next.addEventListener('click', () => { cycle++; draw(); });
draw();
