import { heading, esc } from './views.js';
import { icon } from './art.js';

const sources=[
  {name:'Natural Earth',text:['Public-domain 1:110m land polygons provide the globe and regional map backgrounds.',
    'Poligon daratan 1:110m domain publik menjadi latar globe dan peta regional.'],
    url:'https://www.naturalearthdata.com/about/terms-of-use/'},
  {name:'OBIS',text:['Regional maps show small samples of occurrence records. Coordinates are rounded for display. Each record links to its dataset and license.',
    'Peta regional menampilkan sampel kecil catatan observasi. Koordinat dibulatkan untuk tampilan. Setiap catatan tertaut ke dataset dan lisensinya.'],
    url:'https://manual.obis.org/'},
  {name:'NOAA Coral Reef Watch',text:['Regional virtual stations provide satellite-derived heat stress and temperature series. Monthly values are aggregated from daily data.',
    'Stasiun virtual regional menyediakan deret stres panas dan suhu dari satelit. Nilai bulanan diringkas dari data harian.'],
    url:'https://coralreefwatch.noaa.gov/product/vs/description.php'},
  {name:'Neritic field collection',text:['Species notes use linked scientific sources. Original illustrations and colony diagrams are interpretive learning aids.',
    'Catatan spesies menggunakan sumber ilmiah tertaut. Ilustrasi dan diagram koloni asli merupakan bantuan belajar interpretatif.'],
    url:'#/species'}
];
export function aboutPage(t,lang) {
  return '<section class="wrap inner-page">'+heading(t.eyebrow,t.method,t.methodIntro)+
    '<div class="lesson-grid">'+sources.map(s=>'<article class="paper-panel lesson"><h2>'+esc(s.name)+'</h2><p>'+esc(s.text[lang])+'</p>'+
      '<a class="text-link" href="'+s.url+'" '+(s.url.startsWith('https:')?'target="_blank" rel="noreferrer"':'')+'>'+
      (s.url.startsWith('https:')?t.readSource:t.browseSpecies)+icon(s.url.startsWith('https:')?'diagonal':'arrow')+'</a></article>').join('')+'</div></section>';
}
