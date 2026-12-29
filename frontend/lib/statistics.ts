export type StatsPeriod='all'|'year'|'month'|'day';
export type TrendBucket={key:string;label:string;detail:string;count:number};
export function inStatsPeriod(date:string,period:StatsPeriod,anchor:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return false;
 if(period==='all')return true;
 const length=period==='year'?4:period==='month'?7:10;
 return date.slice(0,length)===anchor.slice(0,length);
}
export function appointmentTrend(items:{date:string;time:string;status:string}[],period:StatsPeriod,anchor:string):TrendBucket[]{
 const list=items.filter(a=>a.status!=='Скасовано'&&inStatsPeriod(a.date,period,anchor));
 const [year,month]=anchor.split('-').map(Number);
 const pad=(n:number)=>String(n).padStart(2,'0');
 if(period==='all'){
  const years=[...new Set(list.map(a=>a.date.slice(0,4)))].sort();
  return years.map(y=>({key:y,label:y,detail:y+' рік',count:list.filter(a=>a.date.startsWith(y+'-')).length}));
 }
 if(period==='year')return Array.from({length:12},(_,i)=>{
  const key=year+'-'+pad(i+1),d=new Date(year,i,1,12);
  return {key,label:d.toLocaleDateString('uk-UA',{month:'short'}),detail:d.toLocaleDateString('uk-UA',{month:'long',year:'numeric'}),count:list.filter(a=>a.date.startsWith(key)).length};
 });
 if(period==='month'){
  const days=new Date(year,month,0).getDate();
  return Array.from({length:days},(_,i)=>{
   const key=anchor.slice(0,7)+'-'+pad(i+1);
   return {key,label:pad(i+1),detail:key,count:list.filter(a=>a.date===key).length};
  });
 }
 return Array.from({length:24},(_,i)=>{
  const hour=pad(i),key=anchor+'T'+hour;
  return {key,label:hour+':00',detail:hour+':00–'+(i===23?'24':pad(i+1))+':00',count:list.filter(a=>a.time.slice(0,2)===hour).length};
 });
}
