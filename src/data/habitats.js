export const habitatLabels = {
  reef:['Coral reefs','Terumbu karang'],
  seagrass:['Seagrass meadows','Padang lamun'],
  mangrove:['Mangroves','Mangrove'],
  coastal:['Coastal waters','Perairan pesisir'],
  ocean:['Open ocean','Laut terbuka'],
  rocky:['Rocky shores','Pesisir berbatu']
};

// Broad editorial habitat associations for discovery, not distribution records.
const associations = {
  staghorn:['reef'], elkhorn:['reef'], brain:['reef'],
  manta:['ocean','coastal'], 'green-turtle':['ocean','seagrass','coastal'],
  dugong:['seagrass','coastal'], 'marine-iguana':['rocky','coastal'],
  clownfish:['reef'], 'whale-shark':['ocean','coastal'], 'reef-manta':['reef','coastal'],
  'humphead-wrasse':['reef'], hawksbill:['reef','coastal'],
  'giant-clam':['reef'], 'day-octopus':['reef','rocky'], 'blue-sea-star':['reef'],
  'mud-crab':['mangrove','coastal']
};
export const habitatsFor = id => associations[id] || [];

export function relatedSpecies(current,collection) {
  const habitats=habitatsFor(current.id);
  return collection.filter(s=>s.id!==current.id)
    .map(s=>({species:s, shared:habitatsFor(s.id).filter(h=>habitats.includes(h)).length}))
    .filter(x=>x.shared>0)
    .sort((a,b)=>b.shared-a.shared||Number(b.species.group===current.group)-Number(a.species.group===current.group))
    .map(x=>x.species);
}
