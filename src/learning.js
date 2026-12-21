import { icon } from './art.js';
import { heading, esc } from './views.js';

const lessons=[
  {
    title:['Coral polyps','Polip karang'],
    text:['A coral colony is made of small animals called polyps. Reef-building corals produce hard calcium carbonate skeletons. Many receive energy from algae living in their tissues.',
      'Koloni karang terdiri dari hewan kecil bernama polip. Karang pembangun terumbu menghasilkan kerangka kalsium karbonat. Banyak karang memperoleh energi dari alga di jaringannya.'],
    source:'https://coralreef.noaa.gov/digital-corals/visual-media/infographics/what-makes-coral-reef'
  },
  {
    title:['Seagrass meadows','Padang lamun'],
    text:['Seagrasses are flowering plants that live underwater. Their meadows provide shelter and feeding grounds for marine animals, including dugongs.',
      'Lamun adalah tumbuhan berbunga yang hidup di bawah air. Padangnya menyediakan tempat berlindung dan makan bagi hewan laut, termasuk dugong.'],
    source:'https://www.worldwildlife.org/species/dugong/'
  },
  {
    title:['Coral bleaching','Pemutihan karang'],
    text:['Heat stress can cause corals to lose their symbiotic algae. A bleached coral may survive, but prolonged stress can threaten its health.',
      'Stres panas dapat membuat karang kehilangan alga simbiotiknya. Karang yang memutih dapat bertahan hidup, tetapi stres berkepanjangan dapat mengancam kesehatannya.'],
    source:'https://oceanservice.noaa.gov/education/tutorial_corals/coral02_zooxanthellae.html'
  }
];
const questions=[
  { q:['What are coral polyps?','Apa itu polip karang?'], a:[['Small animals','Hewan kecil'],['Marine plants','Tumbuhan laut'],['Mineral crystals','Kristal mineral']], correct:0 },
  { q:['Which animal grazes on seagrass?','Hewan mana yang memakan lamun?'], a:[['Giant manta ray','Pari manta raksasa'],['Dugong','Dugong'],['Staghorn coral','Karang tanduk rusa']], correct:1 },
  { q:['What can cause coral bleaching?','Apa yang dapat menyebabkan pemutihan karang?'], a:[['Heat stress','Stres panas'],['Normal growth alone','Pertumbuhan normal saja'],['A change of name','Perubahan nama']], correct:0 }
];
const glossary=[
  [['Polyp','Polip'],['An individual coral animal.','Hewan individu penyusun koloni karang.']],
  [['Symbiosis','Simbiosis'],['A close association between different organisms.','Hubungan erat antara organisme berbeda.']],
  [['Occurrence','Kemunculan'],['A record of an organism at a place and time.','Catatan organisme pada tempat dan waktu tertentu.']],
  [['Seagrass','Lamun'],['A flowering plant adapted to marine environments.','Tumbuhan berbunga yang beradaptasi dengan lingkungan laut.']]
];
export function learningPage(t,lang) {
  return '<section class="wrap inner-page">'+heading(t.eyebrow,t.learning,t.learningIntro)+
    '<div class="section-bar"><div class="section-title"><span class="section-number">01 /</span><h2>'+t.lessons+'</h2></div></div>'+
    '<div class="lesson-grid">'+lessons.map((l,i)=>'<article class="paper-panel lesson"><div class="eyebrow">FIELD NOTE / 0'+(i+1)+'</div><h2>'+esc(l.title[lang])+'</h2><p>'+esc(l.text[lang])+'</p><a class="text-link" href="'+l.source+'" target="_blank" rel="noreferrer">'+t.readSource+icon('diagonal')+'</a></article>').join('')+'</div>'+
    '<section class="learning-block"><div class="section-title"><span class="section-number">02 /</span><h2>'+t.ecosystems+'</h2></div><p class="subtle">'+t.ecosystemIntro+'</p>'+
    '<div class="filters" role="group" aria-label="'+t.habitats+'">'+['reef','mangrove','seagrass'].map((key,i)=>'<button type="button" data-ecosystem="'+key+'" aria-pressed="'+(i===0)+'">'+t[key]+'</button>').join('')+'</div><div id="ecosystem-content"></div></section>'+
    '<section class="learning-block"><div class="section-title"><span class="section-number">03 /</span><h2>'+t.quiz+'</h2></div><div id="quiz-content"></div></section>'+
    '<section class="learning-block"><div class="section-title"><span class="section-number">04 /</span><h2>'+t.glossary+'</h2></div>'+
    '<dl class="glossary">'+glossary.map(([term,definition])=>'<div><dt>'+esc(term[lang])+'</dt><dd>'+esc(definition[lang])+'</dd></div>').join('')+'</dl></section></section>';
}
const ecosystems={
  reef:[
    ['Reef-building corals create complex structures. Fish and invertebrates use the spaces for shelter and feeding.',
     'Karang pembangun terumbu membentuk struktur kompleks. Ikan dan invertebrata memanfaatkan celahnya untuk berlindung dan mencari makan.'],
    'https://oceanservice.noaa.gov/education/tutorial_corals/'
  ],
  mangrove:[
    ['Mangrove roots create sheltered coastal habitat for fish and crustaceans, while trapping sediment among the roots.',
     'Akar mangrove membentuk habitat pesisir yang terlindung bagi ikan dan krustasea, serta menangkap sedimen di antara akar.'],
    'https://oceanservice.noaa.gov/facts/mangroves.html'
  ],
  seagrass:[
    ['Seagrass meadows provide food for grazers such as dugongs and shelter for small marine animals.',
     'Padang lamun menyediakan makanan bagi pemakan lamun seperti dugong dan perlindungan bagi hewan laut kecil.'],
    'https://oceanservice.noaa.gov/facts/seagrass.html'
  ]
};
export function ecosystemContent(key,t,lang) {
  const [text,source]=ecosystems[key];
  return '<article class="paper-panel ecosystem-panel"><div class="eyebrow">'+t.habitats+'</div><h3>'+t[key]+'</h3><p>'+esc(text[lang])+'</p>'+
    '<a class="text-link" href="'+source+'" target="_blank" rel="noreferrer">'+t.readSource+icon('diagonal')+'</a></article>';
}
export function quizContent(t,lang,index,chosen=-1) {
  const q=questions[index];
  return '<div class="quiz-box"><div class="eyebrow">0'+(index+1)+' / 0'+questions.length+'</div><h3>'+esc(q.q[lang])+'</h3>'+
    '<div class="quiz-options">'+q.a.map((a,i)=>'<button type="button" data-answer="'+i+'" aria-pressed="'+(i===chosen)+'">'+esc(a[lang])+'</button>').join('')+'</div>'+
    (chosen>=0?'<p role="status">'+(chosen===q.correct?t.correct:t.incorrect)+'</p>':'')+
    '<button class="small-button" type="button" data-next>'+t.next+icon('arrow')+'</button></div>';
}
