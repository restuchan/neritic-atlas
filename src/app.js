import { makeCoral, createRenderer } from './coral.js';

const specimens = [
  {
    en: 'Staghorn coral', id: 'Karang tanduk rusa', latin: 'Acropora cervicornis',
    form: ['Branching colony', 'Koloni bercabang'],
    description: [
      'Slender, antler-like branches form dense thickets that shelter fish and other reef animals.',
      'Cabang ramping menyerupai tanduk membentuk rumpun rapat yang menjadi tempat berlindung ikan dan hewan karang lainnya.'
    ],
    source: 'https://www.fisheries.noaa.gov/species/staghorn-coral'
  },
  {
    en: 'Elkhorn coral', id: 'Karang tanduk elk', latin: 'Acropora palmata',
    form: ['Broad branching colony', 'Koloni bercabang lebar'],
    description: [
      'Thick, flattened branches grow in shallow, wave-exposed reefs, creating complex habitat.',
      'Cabang tebal dan pipih tumbuh di terumbu dangkal yang terpapar ombak, membentuk habitat yang kompleks.'
    ],
    source: 'https://www.fisheries.noaa.gov/species/elkhorn-coral'
  },
  {
    en: 'Grooved brain coral', id: 'Karang otak beralur', latin: 'Diploria labyrinthiformis',
    form: ['Massive boulder colony', 'Koloni berbentuk bongkah'],
    description: [
      'A rounded colony with winding ridges and deep, interconnected valleys across its surface.',
      'Koloni membulat dengan punggung berkelok dan lembah dalam yang saling terhubung di permukaannya.'
    ],
    source: 'https://www.floridamuseum.ufl.edu/southflorida/habitats/corals/species-profiles/'
  }
];

const translations = {
  id: {
    atlas: 'Atlas', notes: 'Catatan lapangan', about: 'Tentang',
    eyebrow: 'ATLAS LAPANGAN LAUT', title1: 'Atlas hidup', title2: 'terumbu karang.',
    intro: 'Panduan interaktif tentang pembangun terumbu Karibia. Jelajahi bentuk karang, habitat, dan kehidupan yang ditopangnya.',
    explore: 'Jelajahi spesimen', meta: 'KOLEKSI SEJARAH ALAM DIGITAL', drag: 'Geser untuk memutar',
    pause: 'Jeda gerakan', play: 'Putar gerakan', collection: 'Koleksi spesimen', count: '3 SPESIMEN',
    notesTitle: 'Terumbu adalah kota yang hidup.',
    notesBody: 'Hewan kecil bernama polip membangun kerangka keras selama beberapa generasi. Struktur ini menyediakan tempat berlindung dan mencari makan bagi beragam kehidupan laut.',
    polypTitle: 'Mengenal polip', polypBody: 'Koloni karang terdiri dari banyak hewan. Tentakelnya menangkap makanan, sementara banyak karang terumbu juga memperoleh energi dari alga simbiotik.',
    bleachTitle: 'Saat karang memutih', bleachBody: 'Stres, termasuk suhu air yang terlalu hangat, dapat membuat karang kehilangan alga simbiotiknya. Pemutihan berkepanjangan dapat mengancam kelangsungan hidup karang.',
    source: 'Baca sumber NOAA ↗',
    aboutBody: 'Neritic adalah atlas pendidikan independen. Model 3D proseduralnya merupakan ilustrasi interpretatif untuk menonjolkan bentuk pertumbuhan. Model ini bukan alat ukur atau identifikasi.',
    footer: 'ATLAS LAPANGAN LAUT INDEPENDEN', back: 'Ke atas ↑'
  }
};
const english = Object.fromEntries([...document.querySelectorAll('[data-i18n]')].map(el => [el.dataset.i18n, el.textContent]));
let language = 0, selected = 0;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !reduced.matches;
const canvas = document.querySelector('#specimen');
const motion = document.querySelector('#motion');
const tabs = document.querySelector('#specimen-tabs');
const detail = document.querySelector('#specimen-detail');
const modelCache = new Map();
let renderer;
try { renderer = createRenderer(canvas); } catch { renderer = null; }
let yaw = -.18, pitch = .08, targetYaw = yaw, targetPitch = pitch;
let dragging = false, lastX = 0, lastY = 0, lastFrame = 0, visible = true;
let dirty = true;

function thumbnail(kind) {
  const color = ['#eab47a','#e49a70','#c8bb68'][kind];
  if (kind === 2) {
    let lines='';
    for (let i=0;i<11;i++) {
      const y=27+i*4;
      lines += `<path d="M 12 ${y+7} Q 22 ${y-8} 30 ${y+1} T 46 ${y} T 62 ${y+3} T 79 ${y+1}"/>`;
    }
    return `<svg class="thumb" viewBox="0 0 90 90" aria-hidden="true"><defs><clipPath id="brain-clip"><ellipse cx="45" cy="48" rx="34" ry="27"/></clipPath></defs><ellipse cx="45" cy="48" rx="34" ry="27" fill="#5c5831" stroke="${color}"/><g clip-path="url(#brain-clip)" fill="none" stroke="${color}" stroke-width="1.7">${lines}</g></svg>`;
  }
  let paths='';
  function branch(x,y,angle,len,depth) {
    const nx=x+Math.sin(angle)*len, ny=y-Math.cos(angle)*len;
    const width=(depth+1)*(kind===1?2.0:1.3);
    paths+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)} Q${(x+(nx-x)*.35).toFixed(1)} ${ny.toFixed(1)} ${nx.toFixed(1)} ${ny.toFixed(1)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" fill="none"/>`;
    if (depth>0) {
      branch(nx,ny,angle-.46,len*.75,depth-1);
      branch(nx,ny,angle+.49,len*.75,depth-1);
      if (depth===2) branch(nx,ny,angle*.7,len*.68,0);
    }
  }
  branch(45,80,0,21,4);
  return `<svg class="thumb" viewBox="0 0 90 90" aria-hidden="true">${paths}</svg>`;
}

function renderTabs() {
  tabs.innerHTML = specimens.map((s,i) => `
    <button type="button" class="specimen-tab" role="tab" id="tab-${i}" aria-controls="specimen-detail" aria-selected="${i===selected}" tabindex="${i===selected?0:-1}" data-index="${i}">
      <span class="tab-number">SPEC. 0${i+1}</span>
      <span class="tab-title">${language?s.id:s.en}</span>
      <span class="tab-latin">${s.latin}</span>${thumbnail(i)}
    </button>`).join('');
  detail.setAttribute('aria-labelledby', 'tab-'+selected);
  const s=specimens[selected];
  detail.innerHTML=`<span class="detail-label">${s.form[language].toUpperCase()}</span><span>${s.description[language]}</span><a href="${s.source}" target="_blank" rel="noreferrer">${language?'Sumber ↗':'Source ↗'}</a>`;
}

function select(index, focus=false) {
  selected=(index+specimens.length)%specimens.length;
  document.querySelector('#fig-number').textContent='0'+(selected+1);
  if (renderer) {
    if (!modelCache.has(selected)) modelCache.set(selected,makeCoral(selected));
    renderer.setModel(modelCache.get(selected));
  } else {
    canvas.style.display='none';
    let fallback=document.querySelector('.fallback');
    if (!fallback) { fallback=document.createElement('div'); fallback.className='fallback'; document.querySelector('#stage').append(fallback); }
    fallback.innerHTML=thumbnail(selected);
  }
  targetYaw=-.18; targetPitch=.08; yaw=targetYaw; pitch=targetPitch;
  dirty=true;
  renderTabs();
  if (focus) document.querySelector('#tab-'+selected).focus();
}
tabs.addEventListener('click', e => {
  const button=e.target.closest('[data-index]');
  if (button) select(Number(button.dataset.index));
});
tabs.addEventListener('keydown', e => {
  if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
  e.preventDefault();
  select(e.key==='Home'?0:e.key==='End'?2:selected+(e.key==='ArrowRight'?1:-1),true);
});
function updateMotion() {
  const label=language ? (playing?translations.id.pause:translations.id.play) : (playing?'Pause motion':'Play motion');
  motion.querySelector('span:last-child').textContent=label;
  motion.querySelector('.pause-icon').textContent=playing?'Ⅱ':'▶';
  motion.setAttribute('aria-pressed',String(!playing));
}
motion.addEventListener('click', () => { playing=!playing; updateMotion(); dirty=true; });
reduced.addEventListener('change', () => { playing=!reduced.matches; updateMotion(); dirty=true; });
document.querySelector('#language').addEventListener('click', () => {
  language=1-language;
  document.documentElement.lang=language?'id':'en';
  const dict=language?translations.id:english;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    if (['pause','play'].includes(el.dataset.i18n)) return;
    if (dict[el.dataset.i18n]) el.textContent=dict[el.dataset.i18n];
  });
  const lang=document.querySelector('#language');
  lang.querySelectorAll('span').forEach((el,i) => el.classList.toggle('selected',i===(language?2:0)));
  lang.setAttribute('aria-label',language?'Switch language to English':'Switch language to Indonesian');
  renderTabs(); updateMotion();
});
canvas.addEventListener('pointerdown', e => {
  dragging=true; lastX=e.clientX; lastY=e.clientY;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', e => {
  if (!dragging) return;
  targetYaw+=(e.clientX-lastX)*.012;
  targetPitch=Math.max(-1.1,Math.min(1.1,targetPitch+(e.clientY-lastY)*.009));
  lastX=e.clientX; lastY=e.clientY; dirty=true;
});
for (const event of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(event, () => { dragging=false; });
canvas.addEventListener('keydown', e => {
  if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
  e.preventDefault();
  targetYaw+=e.key==='ArrowLeft'?-.18:e.key==='ArrowRight'?.18:0;
  targetPitch=Math.max(-1.1,Math.min(1.1,targetPitch+(e.key==='ArrowUp'?-.14:e.key==='ArrowDown'?.14:0)));
  dirty=true;
});
new ResizeObserver(() => { dirty=true; }).observe(canvas);
new IntersectionObserver(entries => { visible=entries[0].isIntersecting; dirty=true; }).observe(document.querySelector('#stage'));
function frame(time) {
  requestAnimationFrame(frame);
  if (!renderer || !visible || document.hidden || time-lastFrame<30) return;
  const dt=Math.min(50,time-lastFrame); lastFrame=time;
  if (playing && !dragging) { targetYaw+=dt*.000085; dirty=true; }
  const dx=targetYaw-yaw, dy=targetPitch-pitch;
  if (Math.abs(dx)+Math.abs(dy)>.0002) { yaw+=dx*.15; pitch+=dy*.15; dirty=true; }
  if (dirty) { renderer.draw(yaw,pitch); dirty=false; }
}
const links=[...document.querySelectorAll('.nav-link')];
const sectionObserver=new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) {
    links.forEach(link => link.classList.toggle('active',link.hash==='#'+entry.target.id));
  }
}, { rootMargin: '-20% 0px -55% 0px' });
for (const id of ['atlas','notes','about']) sectionObserver.observe(document.getElementById(id));
select(0); updateMotion(); requestAnimationFrame(frame);
