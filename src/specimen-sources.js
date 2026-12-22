// Smithsonian Open Access, preserved dry specimens. These are not live animals.
export const preservedSpecimens={
  staghorn:{accession:'USNM 1171477',record:'acropora-cervicornis:31d1de41-2c76-46bd-8484-afb32e969431'},
  elkhorn:{accession:'USNM 3968',record:'acropora-palmata:6fd30c79-3345-4d06-b27c-99d5b320ce5f'},
  brain:{accession:'USNM 74947',record:'diploria-labyrinthiformis:87738412-3acd-45d1-bff4-3ab67093470e'},
  'blue-sea-star':{accession:'USNM E15868',record:'linckia-laevigata:aff2c3e5-e909-4c18-87ce-8390bac19186'}
};
export function specimenId(kind) {
  return typeof kind==='number'?['staghorn','elkhorn','brain'][kind]:kind;
}
export function defaultSpecimenVariant(kind) {
  return preservedSpecimens[specimenId(kind)]?'scan':'illustration';
}
export function specimenRecord(id) {
  const record=preservedSpecimens[id]?.record;
  return record?'https://3d.si.edu/object/3d/'+record:'';
}
export function specimenSourcePicker(kind,lang,slot,variant) {
  const id=specimenId(kind), source=preservedSpecimens[id];
  if (!source) return '';
  const tr=(a,b)=>lang?b:a;
  return '<div class="specimen-source"><div class="specimen-source-options" role="group" aria-label="'+
    tr('Specimen source','Sumber spesimen')+'">'+['scan','illustration'].map(v=>
      '<button type="button" data-specimen-source="'+v+'" data-slot="'+slot+'" aria-pressed="'+(variant===v)+'">'+
      (v==='scan'?tr('Museum scan','Pindaian museum'):tr('Living illustration','Ilustrasi hidup'))+'</button>').join('')+'</div>'+
    (variant==='scan'?'<p>'+tr('Preserved dry specimen','Spesimen kering terawetkan')+' · Smithsonian NMNH · '+source.accession+
      ' · <a href="'+specimenRecord(id)+'" target="_blank" rel="noreferrer">'+tr('Collection record','Catatan koleksi')+' ↗</a></p>':
      '<p>'+tr('Original interpretive model with reconstructed living color.','Model interpretatif asli dengan rekonstruksi warna hidup.')+'</p>')+'</div>';
}
