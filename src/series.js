export function selectSeries(stations,primaryId,comparisonId,key,period=24) {
  const primary=stations.find(s=>s.id===primaryId)||stations[0];
  if (!primary) return {months:[],series:[]};
  const selected=[primary,...stations.filter(s=>s.id===comparisonId&&s.id!==primary.id)];
  const available=selected.flatMap(s=>s.months.map(m=>m.month)).sort();
  const months=[];
  if (available.length) {
    const ordinal=month=>Number(month.slice(0,4))*12+Number(month.slice(5,7))-1;
    const last=ordinal(available.at(-1)), first=Math.max(ordinal(available[0]),last-period+1);
    for (let i=first;i<=last;i++) months.push(Math.floor(i/12)+'-'+String(i%12+1).padStart(2,'0'));
  }
  const series=selected.map(s=>{
    const byMonth=new Map(s.months.map(m=>[m.month,m]));
    return {id:s.id,name:s.name,source:s.source,values:months.map(month=>{
      const m=byMonth.get(month);
      return m?{month,days:m.days,value:m[key]}:null;
    })};
  });
  return {months,series};
}

export function seriesCsv(selection,key) {
  const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"';
  const rows=[['station_id','station_name','month','observed_days','metric','value','source']];
  for (const s of selection.series) for (const v of s.values) {
    if (v) rows.push([s.id,s.name,v.month,v.days,key,v.value,s.source]);
  }
  return rows.map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n';
}
