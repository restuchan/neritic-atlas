import { normalizeScenario, scenarioSummary } from './lab-simulation.js';

const l=(en,id)=>[en,id];
export const foodWebs={
  reef:{
    nodes:[l('Algae','Alga'),l('Plankton','Plankton'),l('Grazing fish','Ikan pemakan alga'),l('Small reef fish','Ikan karang kecil'),l('Large predators','Predator besar')],
    links:[[0,2],[1,3],[2,4],[3,4]]
  },
  mangrove:{
    nodes:[l('Mangrove litter','Serasah mangrove'),l('Algae','Alga'),l('Detritivores','Pemakan detritus'),l('Grazing snails','Siput pemakan alga'),l('Predatory fish','Ikan predator')],
    links:[[0,2],[1,3],[2,4],[3,4]]
  },
  seagrass:{
    nodes:[l('Seagrass','Lamun'),l('Leaf algae','Alga pada daun'),l('Dugong','Dugong'),l('Small grazers','Pemakan alga kecil'),l('Predatory fish','Ikan predator')],
    links:[[0,2],[1,3],[3,4]]
  }
};
// Links point from a food source to a consumer. Only direct and indirect
// dependents in this simplified web are returned.
export function downstream(web,start) {
  if (!web.nodes[start]) return [];
  const seen=new Set([start]), queue=[start];
  while (queue.length) {
    const current=queue.shift();
    for (const [from,to] of web.links) if (from===current&&!seen.has(to)) {
      seen.add(to); queue.push(to);
    }
  }
  seen.delete(start);
  return [...seen];
}
export const challenges=[
  {level:0, question:l('What does an arrow show in the food web?','Apa arti panah pada jaring makanan?'),
    options:[l('Energy moves from food to consumer','Energi berpindah dari makanan ke konsumen'),l('The animals move north','Hewan bergerak ke utara'),l('The species share a habitat','Spesies berbagi habitat')],answer:0,
    reason:l('The arrow follows the food source toward the consumer.','Panah mengarah dari sumber makanan menuju konsumen.')},
  {level:0, question:l('Which change increases the illustrative heat exposure most?','Perubahan mana paling meningkatkan paparan panas ilustratif?'),
    options:[l('Two more weeks at 2 °C','Dua minggu tambahan pada 2 °C'),l('One more week at 1 °C','Satu minggu tambahan pada 1 °C'),l('One week at 0 °C','Satu minggu pada 0 °C')],answer:0,
    reason:l('Two weeks at 2 °C add 4 °C·weeks.','Dua minggu pada 2 °C menambah 4 °C·minggu.')},
  {level:1, question:l('Two regions have different numbers of OBIS records. What can you conclude?','Dua wilayah memiliki jumlah catatan OBIS berbeda. Apa kesimpulannya?'),
    options:[l('The region with more records has more animals','Wilayah dengan lebih banyak catatan memiliki lebih banyak hewan'),l('The samples may reflect different sampling effort','Sampel dapat mencerminkan upaya pengamatan berbeda'),l('The smaller sample has no biodiversity','Sampel kecil tidak memiliki keanekaragaman')],answer:1,
    reason:l('Occurrence records alone do not measure abundance.','Catatan keberadaan saja tidak mengukur kelimpahan.')},
  {level:1, question:l('A food source declines. What should you examine next?','Sumber makanan berkurang. Apa yang perlu diperiksa berikutnya?'),
    options:[l('Only the water color','Hanya warna air'),l('Whether consumers have other food sources','Apakah konsumen memiliki sumber makanan lain'),l('Whether all predators disappear immediately','Apakah semua predator langsung hilang')],answer:1,
    reason:l('Alternative pathways can change how a decline propagates.','Jalur alternatif dapat mengubah dampak penurunan sumber makanan.')},
  {level:2, question:l('A simulated index rises after pressure falls. What does that establish?','Indeks simulasi naik setelah tekanan berkurang. Apa yang dapat disimpulkan?'),
    options:[l('A real population will recover at that rate','Populasi nyata akan pulih dengan laju itu'),l('The model responds to its assumptions','Model merespons asumsi yang digunakan'),l('Recovery is guaranteed everywhere','Pemulihan terjamin di semua tempat')],answer:1,
    reason:l('The teaching model has illustrative rates and needs field evidence for real forecasts.','Model pembelajaran memakai laju ilustratif dan memerlukan bukti lapangan untuk prediksi nyata.')},
  {level:2, question:l('How would you test a hypothesis about warming at two reef stations?','Bagaimana menguji hipotesis pemanasan di dua stasiun terumbu?'),
    options:[l('Compare matched dates and inspect missing observations','Bandingkan tanggal yang sama dan periksa pengamatan yang hilang'),l('Compare different years without checking coverage','Bandingkan tahun berbeda tanpa memeriksa cakupan'),l('Use the highest single reading as proof','Gunakan satu nilai tertinggi sebagai bukti')],answer:0,
    reason:l('Matching time periods and checking coverage makes comparisons more informative.','Menyamakan periode dan memeriksa cakupan membuat perbandingan lebih bermakna.')}
];

export const RESEARCH_KEY='neritic-research-notebook-v1';
export function normalizeResearch(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(0,100).filter(x=>x&&typeof x.id==='string'&&typeof x.question==='string').map(x=>{
    const scenario=normalizeScenario(x.scenario);
    return {id:x.id.slice(0,100),question:x.question.slice(0,300),prediction:String(x.prediction??'').slice(0,500),
      notes:String(x.notes??'').slice(0,2000),created:String(x.created??'').slice(0,40),scenario,summary:scenarioSummary(scenario)};
  });
}
export function researchMarkdown(entries,lang=0) {
  const title=lang?'Buku riset Neritic':'Neritic research notebook';
  return '# '+title+'\n\n'+entries.map(e=>{
    const s=e.scenario, m=e.summary;
    return '## '+e.question+'\n\n'+(lang?'Tanggal':'Date')+' '+e.created+'\n\n'+
      (lang?'Habitat':'Habitat')+' '+s.habitat+' · '+(lang?'Tekanan':'Pressure')+' '+s.pressure+' · '+
      (lang?'Pemulihan':'Recovery')+' '+s.recovery+' · '+(lang?'Makanan':'Food')+' '+s.food+'\n\n'+
      (lang?'Prediksi':'Prediction')+' '+(e.prediction||'—')+'\n\n'+
      (lang?'Indeks bulan 24':'Month 24 indices')+' '+[m.resource,m.consumer,m.predator].join(' / ')+'\n\n'+
      (lang?'Catatan':'Notes')+' '+(e.notes||'—')+'\n';
  }).join('\n');
}
