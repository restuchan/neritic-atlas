import { icon } from './art.js';
import { heading, esc } from './views.js';
import { lessons, questions } from './data/learning-content.js';
import { quizScore } from './learning-state.js';

const glossary=[
  [['Polyp','Polip'],['An individual coral animal.','Hewan individu penyusun koloni karang.']],
  [['Symbiosis','Simbiosis'],['A close association between different organisms.','Hubungan erat antara organisme berbeda.']],
  [['Occurrence','Kemunculan'],['A record of an organism at a place and time.','Catatan organisme pada tempat dan waktu tertentu.']],
  [['Seagrass','Lamun'],['A flowering plant adapted to marine environments.','Tumbuhan berbunga yang beradaptasi dengan lingkungan laut.']]
];
export function progressContent(progress,lang) {
  const title=lang?'Progres belajar':'Learning progress';
  return '<div class="learning-progress"><span>'+title+' · '+progress.length+' / '+lessons.length+'</span>'+
    '<progress value="'+progress.length+'" max="'+lessons.length+'" aria-label="'+title+'"></progress></div>';
}
export function lessonButton(id,completed,lang) {
  const label=lang?(completed?'Selesai dipelajari':'Tandai selesai'):(completed?'Completed':'Mark complete');
  return '<button class="small-button lesson-toggle" type="button" data-lesson="'+id+'" aria-pressed="'+completed+'">'+label+'</button>';
}
export function learningPage(t,lang,progress=[]) {
  return '<section class="wrap inner-page">'+heading(t.eyebrow,t.learning,t.learningIntro)+
    '<div class="section-bar"><div class="section-title"><span class="section-number">01 /</span><h2>'+t.lessons+'</h2></div></div>'+
    '<div id="lesson-progress">'+progressContent(progress,lang)+'</div>'+
    '<div class="lesson-grid">'+lessons.map((l,i)=>'<article class="paper-panel lesson"><div class="eyebrow">FIELD NOTE / 0'+(i+1)+'</div><h2>'+esc(l.title[lang])+'</h2><p>'+esc(l.text[lang])+'</p>'+
      '<a class="text-link" href="'+l.source+'" target="_blank" rel="noreferrer">'+t.readSource+icon('diagonal')+'</a>'+
      (l.link?'<a class="text-link" href="'+l.link+'">'+(lang?'Jelajahi di atlas':'Explore in atlas')+icon('arrow')+'</a>':'')+
      '<div class="lesson-action">'+lessonButton(l.id,progress.includes(l.id),lang)+'</div></article>').join('')+'</div>'+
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
export function quizContent(t,lang,state) {
  if (state.complete) return '<div class="quiz-box"><div class="eyebrow">'+(lang?'Selesai':'Complete')+'</div>'+
    '<h3>'+(lang?'Skor':'Score')+' '+quizScore(state)+' / '+questions.length+'</h3>'+
    '<button class="small-button" type="button" data-quiz-restart>'+(lang?'Ulangi kuis':'Restart quiz')+'</button></div>';
  const {index,answers}=state, chosen=answers[index]??-1, q=questions[index];
  return '<div class="quiz-box"><div class="eyebrow">0'+(index+1)+' / 0'+questions.length+'</div><h3>'+esc(q.q[lang])+'</h3>'+
    '<div class="quiz-options">'+q.a.map((a,i)=>'<button type="button" data-answer="'+i+'" aria-pressed="'+(i===chosen)+'">'+esc(a[lang])+'</button>').join('')+'</div>'+
    (chosen>=0?'<p role="status"><b>'+(chosen===q.correct?t.correct:t.incorrect)+'</b> '+esc(q.why[lang])+'</p>':'')+
    '<div class="quiz-navigation"><button class="small-button" type="button" data-quiz-prev '+(index===0?'disabled':'')+'>'+(lang?'Sebelumnya':'Previous')+'</button>'+
    '<button class="small-button" type="button" data-quiz-next '+(chosen<0?'disabled':'')+'>'+(index===questions.length-1?(lang?'Lihat skor':'See score'):t.next)+icon('arrow')+'</button></div></div>';
}
