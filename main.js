// ---------- Pestañas (cada una tiene su propia URL: #proyectos, #formacion...) ----------
const views = [...document.querySelectorAll('.view')];
const links = [...document.querySelectorAll('.top nav a')];
const baseTitle = document.title;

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
const notes = [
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
let cycle = 5;

function draw() {
  const cycles = notes.map((_, i) => i + 1);
  const head = cycles.map(c => `<th scope="col" class="${c === cycle ? 'now' : ''}">${c}</th>`).join('');
  const rows = program.map(({ asm, start, stages }) => {
    const cells = cycles.map(c => {
      const s = stages[c - start];
      if (!s) return '<td></td>';
      const stalled = s.endsWith('*');
      return `<td class="${stalled ? 'w' : 's'}${c > cycle ? ' f' : ''}">${stalled ? 'espera' : s}</td>`;
    }).join('');
    return `<tr><th scope="row"><code>${asm}</code></th>${cells}</tr>`;
  }).join('');
  table.innerHTML = `<thead><tr><th scope="col">Ciclo</th>${head}</tr></thead><tbody>${rows}</tbody>`;
  document.getElementById('pipe-note').textContent = `Ciclo ${cycle}. ${notes[cycle - 1]}`;
  prev.disabled = cycle === 1;
  next.disabled = cycle === notes.length;
}
prev.addEventListener('click', () => { cycle--; draw(); });
next.addEventListener('click', () => { cycle++; draw(); });
draw();
