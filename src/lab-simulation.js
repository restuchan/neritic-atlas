// Illustrative, dimensionless teaching model. Values are relative indices.
export const habitats={
  reef:{
    name:['Coral reef','Terumbu karang'], specimen:'staghorn',
    guilds:[['Algal resources','Sumber alga'],['Small grazers','Pemakan alga kecil'],['Predators','Predator']],
    source:'https://oceanservice.noaa.gov/education/tutorial_corals/'
  },
  mangrove:{
    name:['Mangrove','Mangrove'], specimen:'mud-crab',
    guilds:[['Organic resources','Sumber organik'],['Small consumers','Konsumen kecil'],['Predators','Predator']],
    source:'https://oceanservice.noaa.gov/facts/mangroves.html'
  },
  seagrass:{
    name:['Seagrass meadow','Padang lamun'], specimen:'dugong',
    guilds:[['Seagrass resources','Sumber lamun'],['Grazers','Pemakan lamun'],['Predators','Predator']],
    source:'https://oceanservice.noaa.gov/facts/seagrass.html'
  }
};
export const defaultScenario=()=>({habitat:'reef',pressure:30,recovery:55,food:75});
const clamp=(n,min=0,max=100)=>Math.max(min,Math.min(max,Number(n)||0));
export function normalizeScenario(s={}) {
  if (!s||typeof s!=='object') s={};
  return {habitat:Object.hasOwn(habitats,s.habitat)?s.habitat:'reef',
    pressure:clamp(s.pressure??30),recovery:clamp(s.recovery??55),food:clamp(s.food??75)};
}
export function simulateEcosystem(input,steps=24) {
  const s=normalizeScenario(input), count=Math.max(0,Math.min(60,Math.floor(Number(steps)||0)));
  const pressure=s.pressure/100, recovery=s.recovery/100, food=s.food/100;
  const rates={reef:[1,1,1],mangrove:[1.12,.88,.9],seagrass:[.92,1.08,1.04]}[s.habitat];
  let resource=65,consumer=45,predator=24;
  const result=[{month:0,resource,consumer,predator}];
  for (let month=1;month<=count;month++) {
    // Bounded illustrative changes, with a one-step lag between guilds.
    const r=clamp(resource+rates[0]*(recovery*.16*(100-resource)*food-pressure*.11*resource-consumer*.025));
    const c=clamp(consumer+rates[1]*(resource*.075*food-consumer*(.045+pressure*.055)-predator*.025));
    const p=clamp(predator+rates[2]*(consumer*.045-predator*(.055+pressure*.045)));
    resource=r; consumer=c; predator=p;
    result.push({month,resource,consumer,predator});
  }
  return result;
}
export function coralExposure(anomaly,weeks) {
  const a=clamp(anomaly,0,4), n=Math.max(0,Math.min(12,Math.floor(Number(weeks)||0)));
  return Array.from({length:n+1},(_,week)=>({week,exposure:a*week}));
}
export function scenarioSummary(s) {
  const rows=simulateEcosystem(s), last=rows.at(-1);
  return {resource:Math.round(last.resource),consumer:Math.round(last.consumer),predator:Math.round(last.predator)};
}
