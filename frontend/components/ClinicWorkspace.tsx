'use client';
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import Icon from './Icon';
import Image from 'next/image';
import type { IconName } from '@/lib/icons';
import { validateFields, perioError, type Field } from '@/lib/form-validation';
import { previewType } from '@/lib/file-preview';
import { inStatsPeriod, appointmentTrend, type StatsPeriod } from '@/lib/statistics';
import { emptyClinic, dateKey, shiftDate, dateLabel, money, type ClinicData, type CollectionName, type Appointment, type Patient, type Invoice } from '@/lib/types';

const nav: [string,IconName,string][] = [
 ['dashboard','grid','Огляд'],['calendar','calendar','Календар'],['patients','users','Пацієнти'],
 ['plans','clipboard','Плани лікування'],['services','tooth','Послуги'],['billing','wallet','Рахунки'],['doctors','doctor','Лікарі'],
 ['stats','chart','Статистика'],['inventory','box','Склад'],['settings','settings','Налаштування']
];
type ModalState = { kind:string; id?:string; patient?:string; doctor?:string; plan?:string; appointment?:string; tab?:string; title?:string; rows?:[string,string][] };
const initials=(s:string)=>s.trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase();
const Avatar=({name}:{name:string})=><span className="avatar">{initials(name)}</span>;
const Btn=({children,onClick,icon,small=false,primary=false}:{children:ReactNode;onClick:()=>void;icon?:IconName;small?:boolean;primary?:boolean})=>
 <button type="button" className={'btn '+(small?'small ':'')+(primary?'primary':'')} onClick={onClick}>{icon&&<Icon name={icon}/>} {children}</button>;
const Pill=({status}:{status:string})=><span className={'pill '+(status==='Очікує'?'pending':status==='Завершено'||status==='Сплачено'?'done':status==='Скасовано'?'cancel':'')}>{status}</span>;
const Empty=({children}:{children:ReactNode})=><div className="empty">{children}</div>;
const Heading=({title,subtitle,children}:{title:string;subtitle:string;children?:ReactNode})=><div className="heading"><div><p className="eyebrow">Робочий простір клініки</p><h1>{title}</h1><p className="subtitle">{subtitle}</p></div><div className="actions">{children}</div></div>;
const Stat=({title,value,note,icon}:{title:string;value:string|number;note:string;icon:IconName})=><article className="stat"><div className="stat-top"><span>{title}</span><span className="stat-icon"><Icon name={icon}/></span></div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></article>;
const options=(items:{id:string;name:string}[])=>items.map(x=>({value:x.id,label:x.name}));
const f=(name:string,label:string,type='text',value:string|number='',extra:Partial<Field>={}):Field=>({name,label,type,value,required:true,...extra});
const select=(name:string,label:string,items:{id:string;name:string}[],value=''):Field=>f(name,label,'select',value||items[0]?.id||'',{options:options(items)});
const area=(name:string,label:string,value='',required=false):Field=>f(name,label,'textarea',value,{full:true,required});
const num=(name:string,label:string,value:number|string=0,min=0,max?:number):Field=>f(name,label,'number',value,{min,max,step:'0.01'});
function EntryForm({fields,onSubmit,onClose,busy,onChange}:{fields:Field[];onChange?:(name:string,value:string,update:(v:Record<string,string>)=>void)=>void;onSubmit:(data:Record<string,unknown>)=>Promise<void>;onClose:()=>void;busy:boolean}) {
 const [values,setValues]=useState<Record<string,string>>(()=>Object.fromEntries(fields.map(x=>[x.name,String(x.value??'')])));
 const [errors,setErrors]=useState<Record<string,string>>({});
 function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(busy)return;
  const next=validateFields(fields,values,dateKey(new Date()));setErrors(next);
  const first=Object.keys(next)[0];if(first){(e.currentTarget.elements.namedItem(first) as HTMLElement|null)?.focus();return}
  const data:Record<string,unknown>={...values};
  fields.filter(x=>x.type==='number'&&values[x.name]?.trim()!=='').forEach(x=>data[x.name]=Number(values[x.name]));
  void onSubmit(data);
 }
 function change(name:string,value:string){
  setErrors(prev=>{const next={...prev};delete next[name];return next});
  setValues(prev=>({...prev,[name]:value}));onChange?.(name,value,patch=>setValues(prev=>({...prev,...patch})));
 }
 return <form noValidate onSubmit={submit}><div className="form-grid">{fields.map(x=>{
  const props={name:x.name,required:x.required,'aria-invalid':!!errors[x.name],'aria-describedby':errors[x.name]?('error-'+x.name):undefined,value:values[x.name]??'',onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>)=>change(x.name,e.target.value)};
  return <label key={x.name} className={x.full?'full':''}>{x.label}
   {x.type==='select'?<select {...props}>{x.options?.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>:
    x.type==='textarea'?<textarea {...props}/>:<input {...props} type={x.type} min={x.min} max={x.max} step={x.step}/>}
   {errors[x.name]&&<small id={'error-'+x.name} className="field-error">{errors[x.name]}</small>}
  </label>;
 })}</div><div className="form-actions"><Btn onClick={onClose}>Скасувати</Btn><button className="btn primary" disabled={busy} type="submit">{busy?'Збереження…':'Зберегти'}</button></div></form>;
}
async function api(path:string,init?:RequestInit) {
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
 try{
  let r:Response;
  try{r=await fetch('/api/'+path,{...init,cache:'no-store',signal:controller.signal})}
  catch{throw Error('Немає відповіді від сервера. Перед повторенням перевірте список записів.')}
  const data=await r.json().catch(()=>null);
  if(!r.ok||!data)throw Error(data?.error||'Сервер повернув некоректну відповідь.');
  return data;
 }finally{clearTimeout(timer)}
}
const json=(method:string,data:unknown):RequestInit=>({method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});

export default function ClinicWorkspace(){
 const [data,setData]=useState<ClinicData>(emptyClinic);
 const [today,setToday]=useState('');
 const [view,setView]=useState('dashboard');
 const [day,setDay]=useState(''),[month,setMonth]=useState(''),[doctor,setDoctor]=useState('');
 const [showCancelled,setShowCancelled]=useState(false);
 const [showArchivedPatients,setShowArchivedPatients]=useState(false);
 const [search,setSearch]=useState(''),[modal,setModal]=useState<ModalState|null>(null);
 const [serviceSearch,setServiceSearch]=useState(''),[formError,setFormError]=useState('');
 const [refreshError,setRefreshError]=useState(false),[previewError,setPreviewError]=useState(false);
 const [loading,setLoading]=useState(true),[error,setError]=useState(''),[message,setMessage]=useState('');
 const [busy,setBusy]=useState(false),[menu,setMenu]=useState(false),[period,setPeriod]=useState<StatsPeriod>('all'),[statsDate,setStatsDate]=useState('');
 const [perioTooth,setPerioTooth]=useState('18'),[perioDraft,setPerioDraft]=useState<Record<string,Record<string,string>>>({});
 const reload=useCallback(async()=>{const result=await api('clinic');setData(result as ClinicData)},[]);
 const notify=(s:string)=>setMessage(s);
 async function refreshAfterWrite(){
  try{await reload();setRefreshError(false);return true}
  catch{setRefreshError(true);return false}
 }
 function retryRefresh(){void refreshAfterWrite().then(ok=>{if(ok)notify('Список оновлено')})}

 useEffect(()=>{const d=dateKey(new Date());setToday(d);setDay(d);setMonth(d.slice(0,7));
  const hash=location.hash.slice(1);if(nav.some(n=>n[0]===hash))setView(hash);
  reload().catch(e=>setError(e.message)).finally(()=>setLoading(false));
  const onHash=()=>{const v=location.hash.slice(1);if(nav.some(n=>n[0]===v)){setView(v);setModal(null);setMenu(false)}};
  window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash);
 },[reload]);
 useEffect(()=>{if(!message)return;const t=setTimeout(()=>setMessage(''),3000);return()=>clearTimeout(t)},[message]);
 useEffect(()=>{const fn=(e:KeyboardEvent)=>{if(e.key==='Escape'){setModal(null);setMenu(false)}};window.addEventListener('keydown',fn);return()=>window.removeEventListener('keydown',fn)},[]);
 function navigate(v:string){setView(v);setModal(null);setMenu(false);location.hash=v;window.scrollTo(0,0)}
 function open(kind:string,extra:Omit<ModalState,'kind'>={}){setFormError('');setPreviewError(false);setModal({kind,...extra})}
 const patientChoices=(selected?:string)=>data.patients.filter(p=>!p.archivedAt||p.id===selected);
 function archivePatient(p:Patient){
  if(!window.confirm('Видалити пацієнта «'+p.name+'» з активної бази? Картка перейде до архіву. Прийоми, рахунки та файли збережуться.'))return;
  void mutate('patients/'+p.id+'/archive',json('POST',{}));
 }
 function restorePatient(p:Patient){void mutate('patients/'+p.id+'/restore',json('POST',{}))}
 const patientName=(id:string)=>data.patients.find(x=>x.id===id)?.name||'Пацієнт';
 const doctorName=(id:string)=>data.doctors.find(x=>x.id===id)?.name||'Лікар';
 const serviceName=(id:string)=>data.services.find(x=>x.id===id)?.name||'Послуга';
 const appointments=(d:string,doc='',includeCancelled=false)=>data.appointments.filter(a=>a.date===d&&(!doc||a.doctor===doc)&&(includeCancelled||a.status!=='Скасовано')).sort((a,b)=>a.time.localeCompare(b.time));
 const selectedPatient=data.patients.find(p=>p.id===modal?.patient);
 const selectedAppointment=data.appointments.find(a=>a.id===modal?.id);
 const paymentFor=(id:string)=>data.invoices.find(i=>i.appointment===id);
 const isPaid=(id:string)=>paymentFor(id)?.status==='Сплачено';
 function markAppointmentPaid(id:string){void mutate('appointments/'+id+'/payment',json('POST',{date:today}))}
 function deleteAppointment(a:Appointment){
  const linked=paymentFor(a.id)?' Пов’язаний рахунок залишиться в обліку без прив’язки до запису.':'';
  if(!confirm('Видалити запис на '+dateLabel(a.date)+' о '+a.time+'?'+linked+' Цю дію неможливо скасувати.'))return;
  void mutate('appointments/'+a.id,{method:'DELETE'});
 }

 function appointmentTable(list:Appointment[],compact=false){return list.length?<div className="table-wrap"><table><thead><tr><th>Час</th><th>Пацієнт</th><th>{compact?'Послуга':'Лікар / послуга'}</th><th>Статус прийому</th><th>Оплата</th>{!compact&&<th></th>}</tr></thead><tbody>{list.map(a=><tr key={a.id}>
  <td><button className="link-name time" onClick={()=>open('appointment',{id:a.id})}>{a.time}</button><div className="stat-note">{a.duration} хв</div></td>
  <td><div className="person"><Avatar name={patientName(a.patient)}/><button className="link-name" onClick={()=>open('patient',{patient:a.patient,tab:'history'})}>{patientName(a.patient)}</button></div></td>
  <td><b style={{fontSize:12}}>{serviceName(a.service)}</b>{!compact&&<div className="stat-note">{doctorName(a.doctor)}</div>}</td><td><Pill status={a.status}/></td>
  <td>{isPaid(a.id)?<Pill status="Сплачено"/>:<span className="pill pending">Не сплачено</span>}</td>
  {!compact&&<td><div className="actions"><Btn small onClick={()=>open('appointment',{id:a.id})}>Редагувати</Btn><button type="button" className="btn small danger" onClick={()=>deleteAppointment(a)}>Видалити</button>{a.status!=='Скасовано'&&!isPaid(a.id)&&<Btn small primary onClick={()=>markAppointmentPaid(a.id)}>Позначити сплаченим</Btn>}
   {a.status!=='Скасовано'&&!paymentFor(a.id)&&<Btn small icon="wallet" onClick={()=>open('invoice',{appointment:a.id,patient:a.patient,doctor:a.doctor})}>Створити рахунок</Btn>}</div></td>}
 </tr>)}</tbody></table></div>:<Empty>Записів за цей день немає.</Empty>}
 async function mutate(path:string,init:RequestInit,after?:()=>void){
  if(busy)return;
  setBusy(true);setError('');setFormError('');
  try {await api(path,init);const refreshed=await refreshAfterWrite();setModal(null);after?.();notify(refreshed?'Збережено':'Зміни збережено. Список не оновився.')}
  catch(e){const message=e instanceof Error?e.message:'Помилка збереження';setFormError(message);notify(message)}
  finally{setBusy(false)}
 }
 const collectionMap:Record<string,CollectionName>={patient:'patients','patient-edit':'patients',appointment:'appointments',doctor:'doctors',service:'services',plan:'plans',record:'records',invoice:'invoices',stock:'stock',perio:'perio'};
 async function submitEntry(values:Record<string,unknown>){
  if(!modal)return;
  if(modal.kind==='settings'){await mutate('settings',json('PATCH',values));return}
  if(modal.kind==='form043'&&selectedPatient){
   await mutate('patients/'+selectedPatient.id,json('PATCH',{form043:values}),()=>open('print',{title:'Медична картка стоматологічного хворого · чернетка 043/о',rows:Object.entries(values).map(([k,v])=>[formLabels[k]||k,String(v)])}));return;
  }
  if(modal.kind==='movement'){await mutate('move',json('POST',values));return}
  if(modal.kind==='link-invoice'&&modal.id){await mutate('invoices/'+modal.id,json('PATCH',{appointment:values.appointment}));return}
  const collection=collectionMap[modal.kind];if(!collection)return;
  if(modal.kind==='service'){
   const name=String(values.name||'').trim();
   if(!name){setFormError('Вкажіть назву послуги.');return}
   if(!Number.isFinite(values.price)||Number(values.price)<0){setFormError('Вкажіть коректну вартість.');return}
   values.name=name;
  }
  if(modal.kind==='record')values.patient=modal.patient;
  if(modal.kind==='invoice'){
   if(modal.appointment&&!('appointment' in values))values.appointment=modal.appointment;
   if(modal.id){
    const current=data.invoices.find(i=>i.id===modal.id);
    if(values.status!==current?.status)values.paidAt=values.status==='Сплачено'?today:'';
   }
  }
  await mutate(collection+(modal.id?'/'+modal.id:''),json(modal.id?'PATCH':'POST',values),()=>{if(modal.kind==='record')open('patient',{patient:modal.patient,tab:'history'});if(modal.kind==='invoice'&&modal.tab==='finance')open('patient',{patient:modal.patient,tab:'finance'})});
 }
 const formLabels:Record<string,string>={cardNumber:'Номер картки',name:'ПІБ',birth:'Дата народження',sex:'Стать',address:'Адреса',work:'Місце роботи',family:'Сімейний стан',date:'Дата звернення',doctorName:'Лікар',complaints:'Скарги',anamnesis:'Анамнез',exam:'Огляд / зубна формула',diagnosis:'Діагноз',treatment:'Лікування'};
 function fieldsFor(m:ModalState):Field[]{
  const todayValue=today;
  const p=data.patients.find(x=>x.id===m.id),a=data.appointments.find(x=>x.id===m.id),d=data.doctors.find(x=>x.id===m.id),s=data.services.find(x=>x.id===m.id);
  const plan=data.plans.find(x=>x.id===m.id),r=data.records.find(x=>x.id===m.id);
  switch(m.kind){
   case 'patient-edit':case 'new-patient':case 'edit-patient':
    return [f('name','ПІБ','text',p?.name),f('birth','Дата народження','date',p?.birth),f('phone','Телефон','tel',p?.phone),area('notes','Примітки / анамнез',p?.notes)];
   case 'appointment':
    return [select('patient','Пацієнт',patientChoices(a?.patient||m.patient),a?.patient||m.patient),select('doctor','Лікар',data.doctors,a?.doctor||doctor),select('service','Послуга',data.services,a?.service),f('date','Дата','date',a?.date||(view==='calendar'?day:todayValue)),f('time','Час','time',a?.time||'09:00'),{...num('duration','Тривалість, хв',a?.duration||45,5,480),step:'1'},f('status','Статус','select',a?.status||'Підтверджено',{options:['Підтверджено','Очікує','Завершено','Скасовано'].map(x=>({value:x,label:x}))})];
   case 'doctor':return [f('name','ПІБ','text',d?.name),f('specialty','Спеціалізація','text',d?.specialty)];
   case 'service':return [f('name','Назва','text',s?.name),num('price','Вартість, ₴',s?.price)];
   case 'plan':return [select('patient','Пацієнт',patientChoices(plan?.patient||m.patient),plan?.patient||m.patient),select('doctor','Лікар',data.doctors,plan?.doctor),f('date','Дата','date',plan?.date||todayValue),num('amount','Орієнтовна вартість, ₴',plan?.amount),area('exam','Анамнез і клінічний огляд',plan?.exam),area('description','Етапи лікування',plan?.description,true)];
   case 'record':return [select('doctor','Лікар',data.doctors,r?.doctor),f('date','Дата','date',r?.date||todayValue),f('title','Назва / процедура','text',r?.title),num('amount','Вартість, ₴',r?.amount),area('text','Опис лікування',r?.text,true),area('rx','Рецепт',r?.rx)];
   case 'invoice':{
    const invoice=data.invoices.find(i=>i.id===m.id);
    const linked=invoice?.appointment||m.appointment||'';
    const appointment=data.appointments.find(a=>a.id===linked);
    const service=data.services.find(s=>s.id===(invoice?.service||appointment?.service))||data.services[0];
    return [f('appointment','Запис у календарі','select',linked,{required:false,options:[{value:'',label:'Без запису'},...data.appointments.filter(a=>a.status!=='Скасовано'&&(!paymentFor(a.id)||a.id===linked)).map(a=>({value:a.id,label:dateLabel(a.date)+ ' '+a.time+' · '+patientName(a.patient)+' · '+serviceName(a.service)}))]}),
     select('patient','Пацієнт',patientChoices(invoice?.patient||m.patient||appointment?.patient),invoice?.patient||m.patient||appointment?.patient),
     select('doctor','Лікар',data.doctors,invoice?.doctor||m.doctor||appointment?.doctor),
     select('service','Послуга',data.services,service?.id),f('date','Дата','date',invoice?.date||todayValue),
     num('amount','Сума, ₴',invoice?.amount??data.plans.find(p=>p.id===m.plan)?.amount??service?.price??0),
     f('description','Опис','text',invoice?.description||data.plans.find(p=>p.id===m.plan)?.description||service?.name||''),
     ...(invoice?[f('status','Статус оплати','select',invoice.status,{options:['Очікує','Сплачено'].map(x=>({value:x,label:x}))})]:[])];
   }
   case 'link-invoice':{
    const invoice=data.invoices.find(i=>i.id===m.id);
    const matches=data.appointments.filter(a=>a.status!=='Скасовано'&&a.patient===invoice?.patient&&a.service===invoice?.service&&!paymentFor(a.id));
    return [f('appointment','Запис цього пацієнта','select','',{options:[{value:'',label:matches.length?'Оберіть запис':'Відповідних записів немає'},...matches.map(a=>({value:a.id,label:dateLabel(a.date)+' '+a.time+' · '+doctorName(a.doctor)}))]})];
   }
   case 'stock':return [f('name','Назва'),f('unit','Одиниця','text','шт.'),num('quantity','Кількість'),f('warehouse','Склад','text','Основний')];
   case 'movement':return [select('stock','Товар',data.stock),f('type','Операція','select','Оприбуткування',{options:['Оприбуткування','Списання','Переміщення'].map(x=>({value:x,label:x}))}),num('quantity','Кількість',1,0.01),f('destination','Склад призначення','text','',{required:false}),f('date','Дата','date',todayValue)];
   case 'settings':return [f('clinic','Назва клініки','text',data.clinic)];
   case 'form043':{
    const form=selectedPatient?.form043||{},latest=data.records.filter(x=>x.patient===m.patient).at(-1),lp=data.plans.filter(x=>x.patient===m.patient).at(-1);
    return [f('cardNumber',formLabels.cardNumber,'text',form.cardNumber||selectedPatient?.id),f('name','ПІБ','text',selectedPatient?.name),f('birth',formLabels.birth,'date',selectedPatient?.birth),...['sex','address','work','family'].map(k=>f(k,formLabels[k],'text',form[k]||'',{required:false})),f('date',formLabels.date,'date',form.date||todayValue),f('doctorName',formLabels.doctorName,'text',form.doctorName||(latest?doctorName(latest.doctor):'')),...['complaints','anamnesis','exam','diagnosis','treatment'].map(k=>area(k,formLabels[k],form[k]||(k==='anamnesis'?selectedPatient?.notes:k==='exam'?lp?.exam:k==='treatment'?latest?.text:'')))]}
   default:return [];
  }
 }
 function cardTitle(title:string,sub?:string,action?:ReactNode){return <div className="card-heading"><div><h2>{title}</h2>{sub&&<p>{sub}</p>}</div>{action}</div>}
 const dayList=today?appointments(today):[];
 const textLink=(text:string,fn:()=>void)=><button className="text-button" onClick={fn}>{text} <Icon name="arrow"/></button>;
 function patientTable(list:Patient[],manage=false){return list.length?<div className="table-wrap"><table><thead><tr><th>Пацієнт</th><th>Дата народження</th><th>Телефон</th><th></th></tr></thead><tbody>{list.map(p=><tr key={p.id}><td><div className="person"><Avatar name={p.name}/><button className="link-name" onClick={()=>open('patient',{patient:p.id,tab:'history'})}>{p.name}</button></div></td><td>{dateLabel(p.birth)}</td><td>{p.phone}</td><td><div className="actions">{textLink('Картка',()=>open('patient',{patient:p.id,tab:'history'}))}{manage&&(p.archivedAt?<Btn small onClick={()=>restorePatient(p)}>Відновити</Btn>:<><Btn small onClick={()=>open('patient-edit',{id:p.id,patient:p.id})}>Редагувати</Btn><button type="button" className="btn small danger" onClick={()=>archivePatient(p)}>Видалити</button></>)}</div></td></tr>)}</tbody></table></div>:<Empty>Пацієнтів не знайдено.</Empty>}
 function dashboard(){return <>
  <Heading title="Огляд клініки" subtitle={today?dateLabel(today,{weekday:'long',day:'numeric',month:'long',year:'numeric'}):''}><Btn primary icon="plus" onClick={()=>open('appointment')}>Новий запис</Btn></Heading>
  <section className="hero"><div className="hero-content"><span className="hero-kicker"><Icon name="tooth"/> КАБІНЕТ КЛІНІКИ</span><h2>Усе для роботи з пацієнтами</h2><p>Розклад, картки та плани лікування в одному робочому просторі.</p><Btn icon="calendar" onClick={()=>navigate('calendar')}>Відкрити календар</Btn></div><div className="hero-art"><img src="/tooth-art.svg" alt=""/></div></section>
  <div className="stats"><Stat title="Записи сьогодні" value={dayList.length} note="У розкладі клініки" icon="calendar"/><Stat title="Пацієнти" value={data.patients.filter(p=>!p.archivedAt).length} note="У базі клініки" icon="users"/><Stat title="Лікарі" value={data.doctors.length} note="У команді клініки" icon="doctor"/><Stat title="Оплати сьогодні" value={money(data.invoices.filter(i=>i.status==='Сплачено'&&(i.paidAt||i.date)===today).reduce((s,i)=>s+i.amount,0))} note="За сплаченими рахунками" icon="wallet"/></div>
  <div className="dashboard-grid"><section className="card">{cardTitle('Розклад на сьогодні','Найближчі прийоми клініки',textLink('Календар',()=>navigate('calendar')))}{appointmentTable(dayList,true)}</section>
  <section className="card">{cardTitle('Команда лікарів','Записи на сьогодні',textLink('',()=>navigate('doctors')))}{data.doctors.map(d=><div className="doctor-row" key={d.id}><Avatar name={d.name}/><div className="doctor-info"><b>{d.name}</b><small>{d.specialty}</small></div><span className="count">{appointments(today,d.id).length}</span></div>)}</section></div>
  <p className="footnote">Dental Clinic · Робочий простір клініки</p>
 </>}
 function changeMonth(n:number){const d=new Date(month+'-01T12:00:00');d.setMonth(d.getMonth()+n);const next=dateKey(d);setMonth(next.slice(0,7));setDay(next)}
 function calendar(){
  if(!month)return null;
  const first=new Date(month+'-01T12:00:00'),offset=(first.getDay()+6)%7,days=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
  return <><Heading title="Календар прийомів" subtitle="Розклад за лікарями та днями."><Btn primary icon="plus" onClick={()=>open('appointment')}>Новий запис</Btn></Heading>
   <section className="card"><div className="toolbar"><Btn icon="left" small onClick={()=>changeMonth(-1)}>Назад</Btn><h2 style={{flex:1,textTransform:'capitalize'}}>{dateLabel(month+'-01',{month:'long',year:'numeric'})}</h2><Btn icon="right" small onClick={()=>changeMonth(1)}>Далі</Btn><Btn small onClick={()=>{setDay(today);setMonth(today.slice(0,7))}}>Сьогодні</Btn>
   <select value={doctor} onChange={e=>setDoctor(e.target.value)} aria-label="Лікар"><option value="">Усі лікарі</option>{data.doctors.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
   <div className="calendar">{['Пн','Вт','Ср','Чт','Пт','Сб','Нд'].map(d=><div className="weekday" key={d}>{d}</div>)}{Array.from({length:offset},(_,i)=><div key={'empty'+i}/>)}
   {Array.from({length:days},(_,i)=>{const d=month+'-'+String(i+1).padStart(2,'0'),list=appointments(d,doctor);return <button key={d} className={'cal-day '+(d===day?'today':'')} onClick={()=>setDay(d)}><b>{i+1}</b>{list.slice(0,2).map(a=><span key={a.id} className="cal-event">{a.time} · {patientName(a.patient)}{isPaid(a.id)&&<b> · Сплачено</b>}</span>)}{list.length>2&&<small>+{list.length-2}</small>}</button>})}</div></section>
   <section className="card section-block">{cardTitle(dateLabel(day),undefined,textLink('Додати',()=>open('appointment')))}<label className="stat-note"><input type="checkbox" checked={showCancelled} onChange={e=>setShowCancelled(e.target.checked)}/> Показати скасовані</label>{appointmentTable(appointments(day,doctor,showCancelled))}</section></>
 }
 function patients(){return <><Heading title="База пацієнтів" subtitle="Картки, історія лікування та документи."><Btn primary icon="plus" onClick={()=>open('patient-edit')}>Додати пацієнта</Btn></Heading><section className="card"><div className="toolbar"><input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Пошук за ім’ям або телефоном"/><label className="stat-note"><input type="checkbox" checked={showArchivedPatients} onChange={e=>setShowArchivedPatients(e.target.checked)}/> Архів пацієнтів</label></div>{patientTable(data.patients.filter(p=>Boolean(p.archivedAt)===showArchivedPatients&&(p.name+' '+p.phone).toLowerCase().includes(search.toLowerCase())),true)}</section></>}
 function planCards(patient?:string){const list=data.plans.filter(p=>!patient||p.patient===patient);return list.length?<div className="stack">{list.map(p=><article className="record" key={p.id}><div className="record-head"><div><h3>{patientName(p.patient)}</h3><small>{dateLabel(p.date)} · {doctorName(p.doctor)}</small></div><b>{money(p.amount)}</b></div>{p.exam&&<p>{p.exam}</p>}<p>{p.description}</p><div className="actions section-block"><Btn small onClick={()=>open('plan',{id:p.id,patient:p.patient})}>Редагувати</Btn><Btn small icon="wallet" onClick={()=>open('invoice',{patient:p.patient,doctor:p.doctor,plan:p.id})}>Створити рахунок</Btn></div></article>)}</div>:<Empty>Планів ще немає.</Empty>}
 function plans(){return <><Heading title="Плани лікування" subtitle="Етапи лікування та запланована вартість."><Btn primary icon="plus" onClick={()=>open('plan')}>Створити план</Btn></Heading><section className="card">{planCards()}</section></>}
 function services(){
  const list=data.services.filter(s=>s.name.toLocaleLowerCase('uk-UA').includes(serviceSearch.trim().toLocaleLowerCase('uk-UA')));
  return <><Heading title="Послуги клініки" subtitle="Прайс стоматологічних послуг для записів і рахунків."><Btn primary icon="plus" onClick={()=>open('service')}>Додати послугу</Btn></Heading>
   <section className="card"><div className="toolbar"><input type="search" aria-label="Пошук послуг" placeholder="Пошук послуги" value={serviceSearch} onChange={e=>setServiceSearch(e.target.value)}/></div>
   {list.length?<div className="table-wrap"><table><thead><tr><th>Послуга</th><th>Вартість</th><th></th></tr></thead><tbody>{list.map(s=><tr key={s.id}><td>{s.name}</td><td>{money(s.price)}</td><td><Btn small onClick={()=>open('service',{id:s.id})}>Змінити</Btn></td></tr>)}</tbody></table></div>:<Empty>{serviceSearch?'Послуг за цим запитом не знайдено.':'У прайсі ще немає послуг.'}</Empty>}</section></>
 }
 function deleteInvoice(i:Invoice,returnPatient=false){
  const detail=i.appointment?' Статус оплати пов’язаного запису в календарі також зміниться.':'';
  if(!confirm('Видалити рахунок '+i.number+'?'+detail+' Цю дію неможливо скасувати.'))return;
  void mutate('invoices/'+i.id,{method:'DELETE'},()=>{if(returnPatient)open('patient',{patient:i.patient,tab:'finance'})});
 }
 function editInvoice(i:Invoice,returnPatient=false){open('invoice',{id:i.id,patient:i.patient,tab:returnPatient?'finance':undefined})}
 function billing(){return <><Heading title="Рахунки та послуги" subtitle="Вартість послуг і облік оплат."><Btn primary icon="plus" onClick={()=>open('invoice')}>Новий рахунок</Btn></Heading>
  <div className="stats"><Stat title="Сплачено" value={money(data.invoices.filter(i=>i.status==='Сплачено').reduce((s,i)=>s+i.amount,0))} note="Усі рахунки" icon="wallet"/><Stat title="До оплати" value={money(data.invoices.filter(i=>i.status!=='Сплачено').reduce((s,i)=>s+i.amount,0))} note="Неоплачені рахунки" icon="clock"/><Stat title="Рахунки" value={data.invoices.length} note="Усього" icon="file"/></div>
  <section className="card">{cardTitle('Рахунки')}{data.invoices.length?<div className="table-wrap"><table><thead><tr><th>№ / дата</th><th>Пацієнт</th><th>Послуга</th><th>Сума</th><th>Статус</th><th></th></tr></thead><tbody>{data.invoices.map(i=><tr key={i.id}><td>{i.number}<div className="stat-note">{dateLabel(i.date)}</div></td><td>{patientName(i.patient)}</td><td>{i.description}</td><td>{money(i.amount)}</td><td><Pill status={i.status}/></td><td><div className="actions"><Btn small onClick={()=>editInvoice(i)}>Редагувати</Btn><button type="button" className="btn small danger" onClick={()=>deleteInvoice(i)}>Видалити</button>{!i.appointment&&<Btn small onClick={()=>open('link-invoice',{id:i.id})}>Прив’язати запис</Btn>}{i.status!=='Сплачено'&&<Btn small onClick={()=>void mutate('invoices/'+i.id,json('PATCH',{status:'Сплачено',paidAt:today}))}>Сплачено</Btn>}<Btn small icon="print" onClick={()=>open('print',{title:'Рахунок '+i.number,rows:[['Пацієнт',patientName(i.patient)],['Дата',dateLabel(i.date)],['Лікар',doctorName(i.doctor)],['Послуга',i.description],['Сума',money(i.amount)],['Статус',i.status]]})}>Друк</Btn></div></td></tr>)}</tbody></table></div>:<Empty>Рахунків поки немає.</Empty>}</section>
  <section className="card section-block">{cardTitle('Прайс послуг',undefined,<Btn small icon="plus" onClick={()=>open('service')}>Додати послугу</Btn>)}<div className="table-wrap"><table><thead><tr><th>Послуга</th><th>Вартість</th><th></th></tr></thead><tbody>{data.services.map(s=><tr key={s.id}><td>{s.name}</td><td>{money(s.price)}</td><td><Btn small onClick={()=>open('service',{id:s.id})}>Змінити</Btn></td></tr>)}</tbody></table></div></section></>}
 function doctors(){return <><Heading title="Лікарі клініки" subtitle="Команда та індивідуальні календарі."><Btn primary icon="plus" onClick={()=>open('doctor')}>Додати лікаря</Btn></Heading><section className="card">{data.doctors.map(d=><div className="doctor-row" key={d.id}><Avatar name={d.name}/><div className="doctor-info"><b>{d.name}</b><small>{d.specialty} · {appointments(today,d.id).length} записів сьогодні</small></div><div className="actions"><Btn small onClick={()=>open('doctor-patients',{id:d.id})}>Пацієнти</Btn><Btn small icon="calendar" onClick={()=>{setDoctor(d.id);navigate('calendar')}}>Календар</Btn><Btn small onClick={()=>open('doctor',{id:d.id})}>Змінити</Btn></div></div>)}</section></>}
 function stats(){
  const anchor=statsDate||today;
  const inPeriod=(d:string)=>inStatsPeriod(d,period,anchor);
  const ap=data.appointments.filter(a=>inPeriod(a.date)&&a.status!=='Скасовано');
  const inv=data.invoices.filter(i=>inPeriod(i.paidAt||i.date)&&i.status==='Сплачено');
  const planCount=data.plans.filter(p=>inPeriod(p.date)).length;
  const patientCount=period==='all'?data.patients.filter(p=>!p.archivedAt).length:new Set(ap.map(a=>a.patient)).size;
  const counts=data.doctors.map(d=>({id:d.id,name:d.name,count:ap.filter(a=>a.doctor===d.id).length,paid:inv.filter(i=>i.doctor===d.id).reduce((s,i)=>s+i.amount,0)}));
  const max=Math.max(1,...counts.map(d=>d.count));
  const trend=appointmentTrend(ap,period,anchor),maxTrend=Math.max(1,...trend.map(b=>b.count));
  const caption=period==='all'?'Увесь час':period==='year'?anchor.slice(0,4)+' рік':period==='month'?dateLabel(anchor,{month:'long',year:'numeric'}):dateLabel(anchor);
  return <><Heading title="Статистика клініки" subtitle="Підсумки та динаміка роботи клініки."/>
   <section className="card stats-controls"><label>Період<select value={period} onChange={e=>setPeriod(e.target.value as StatsPeriod)}>
    {([['all','Увесь час'],['year','За рік'],['month','За місяць'],['day','За день']] as const).map(([v,n])=><option key={v} value={v}>{n}</option>)}
   </select></label>
   {period!=='all'&&<label>Дата для вибору періоду<input type="date" value={anchor} onChange={e=>{if(e.target.value)setStatsDate(e.target.value)}}/></label>}
   <b className="stats-caption">{caption}</b></section>
   <div className="stats"><Stat title="Прийоми" value={ap.length} note="Без скасованих" icon="calendar"/>
    <Stat title="Пацієнти" value={patientCount} note={period==='all'?'У базі':'У записах за період'} icon="users"/>
    <Stat title="Оплати" value={money(inv.reduce((s,i)=>s+i.amount,0))} note="За період" icon="wallet"/>
    <Stat title="Плани" value={planCount} note="За період" icon="clipboard"/></div>
   <section className="card">{cardTitle('Динаміка прийомів',caption)}
    {trend.length?<div className="stats-trend-scroll"><div className="trend stats-trend" style={{gridTemplateColumns:'repeat('+trend.length+', minmax(0, 1fr))',minWidth:Math.max(1,trend.length)*42}}>
     {trend.map(b=><div key={b.key} title={b.detail+': '+b.count}><b>{b.count}</b><span style={{height:Math.max(3,b.count/maxTrend*90)}}/><small>{b.label}</small></div>)}
    </div></div>:<Empty>Прийомів за обраний період немає.</Empty>}
   </section>
   <section className="card section-block">{cardTitle('Активність лікарів','Записи за обраний період')}{counts.map(c=><div className="chart-row" key={c.id}><span>{c.name}</span><div className="bar-track"><div className="bar-fill" style={{width:c.count/max*100+'%'}}/></div><b>{c.count}</b></div>)}</section>
   <section className="card section-block">{cardTitle('Фінанси за лікарями',caption)}<div className="table-wrap"><table><thead><tr><th>Лікар</th><th>Записи</th><th>Сплачено</th></tr></thead><tbody>{counts.map(c=><tr key={c.id}><td>{c.name}</td><td>{c.count}</td><td>{money(c.paid)}</td></tr>)}</tbody></table></div></section></>
 }
 async function importStock(file:File){
  if(busy)return;let added=0;
  try{
   const text=(await file.text()).replace(/^\uFEFF/,'');const rows=parseCSV(text);
   if(rows.shift()?.join(',')!=='name,unit,quantity,warehouse')throw Error('Очікується заголовок name,unit,quantity,warehouse');
   const items=rows.map((r,index)=>{
    if(r.length!==4||!r[0].trim()||!r[1].trim()||!r[3].trim()||r[2].trim()===''||!Number.isFinite(Number(r[2]))||Number(r[2])<0)throw Error('Некоректний рядок CSV: '+(index+2));
    return {name:r[0].trim(),unit:r[1].trim(),quantity:Number(r[2]),warehouse:r[3].trim()};
   });
   if(!items.length)throw Error('CSV не містить товарів.');
   setBusy(true);for(const item of items){await api('stock',json('POST',item));added++}
   await refreshAfterWrite();notify('Імпортовано: '+added);
  }catch(e){
   if(added)await refreshAfterWrite();
   notify((added?'Імпортовано '+added+' рядків. ':'')+(e instanceof Error?e.message:'Помилка імпорту'));
  }finally{setBusy(false)}
 }
 function exportStock(){
  const quote=(s:string|number)=>'"'+String(s).replace(/"/g,'""')+'"';
  const csv=['name,unit,quantity,warehouse',...data.stock.map(s=>[s.name,s.unit,s.quantity,s.warehouse].map(quote).join(','))].join('\n');
  const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='stock.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 function inventory(){return <><Heading title="Склад матеріалів" subtitle="Залишки, надходження, списання та переміщення."><Btn primary icon="plus" onClick={()=>open('stock')}>Новий товар</Btn></Heading>
  <section className="card">{cardTitle('Залишки',undefined,<div className="actions"><label className="btn small"><Icon name="upload"/> Імпорт CSV<input className="file-input" type="file" accept=".csv,text/csv" onChange={e=>{const file=e.target.files?.[0];if(file)void importStock(file);e.target.value=''}}/></label><Btn small onClick={exportStock}>Експорт CSV</Btn><Btn small icon="plus" onClick={()=>open('movement')}>Рух товару</Btn></div>)}
  <div className="table-wrap"><table><thead><tr><th>Товар</th><th>Склад</th><th>Залишок</th></tr></thead><tbody>{data.stock.map(s=><tr key={s.id}><td>{s.name}</td><td>{s.warehouse}</td><td>{s.quantity} {s.unit}</td></tr>)}</tbody></table></div></section>
  <section className="card section-block">{cardTitle('Журнал руху')}{data.movements.length?<div className="table-wrap"><table><thead><tr><th>Дата</th><th>Товар</th><th>Операція</th><th>Кількість</th><th>Склад</th></tr></thead><tbody>{[...data.movements].reverse().map(m=><tr key={m.id}><td>{dateLabel(m.date)}</td><td>{m.name}</td><td>{m.type}</td><td>{m.quantity}</td><td>{m.warehouse}</td></tr>)}</tbody></table></div>:<Empty>Операцій ще немає.</Empty>}</section></>}
 function settings(){return <><Heading title="Налаштування" subtitle="Дані робочого простору."/><section className="card">{cardTitle('Клініка',data.clinic,<Btn small onClick={()=>open('settings')}>Змінити</Btn>)}<div className="notice">Дані зберігаються в MongoDB. Перед використанням із реальними медичними даними потрібна окрема підготовка виробничої системи.</div></section></>}
 function patientView(){
  if(!selectedPatient)return null;
  const p=selectedPatient,tab=modal?.tab||'history';
  const tabs=[['history','Історія'],['plans','Плани'],['documents','Документи'],['files','Файли'],['finance','Оплати']];
  return <><div className="tabs">{tabs.map(([v,n])=><button key={v} className={'tab '+(v===tab?'active':'')} onClick={()=>open('patient',{patient:p.id,tab:v})}>{n}</button>)}</div>
  {tab==='history'&&<><div className="details-grid"><div className="detail"><small>Дата народження</small><b>{dateLabel(p.birth)}</b></div><div className="detail"><small>Телефон</small><b>{p.phone}</b></div></div>
   <div className="section-block"><h3>Анамнез</h3><p className="muted">{p.notes||'Не заповнено'}</p></div>
   <div className="section-block">{cardTitle('Історія лікування',undefined,<Btn small icon="plus" onClick={()=>open('record',{patient:p.id})}>Додати</Btn>)}
   <div className="stack">{data.records.filter(r=>r.patient===p.id).map(r=><div className="record" key={r.id}><div className="record-head"><small>{dateLabel(r.date)} · {doctorName(r.doctor)}</small><Btn small onClick={()=>open('record',{id:r.id,patient:p.id})}>Змінити</Btn></div><h3>{r.title}</h3><p>{r.text}</p><p>Рецепт: {r.rx||'—'}</p><p>Вартість: {money(r.amount)}</p></div>)}
   {!data.records.some(r=>r.patient===p.id)&&<Empty>Записів лікування ще немає.</Empty>}</div></div>
   <div className="actions section-block"><Btn small onClick={()=>open('patient-edit',{id:p.id,patient:p.id})}>Редагувати картку</Btn>{p.archivedAt?<Btn small onClick={()=>restorePatient(p)}>Відновити картку</Btn>:<><Btn small icon="calendar" onClick={()=>open('appointment',{patient:p.id})}>Записати на прийом</Btn><button type="button" className="btn small danger" onClick={()=>archivePatient(p)}>Видалити пацієнта</button></>}</div></>}
  {tab==='plans'&&<><div className="card-heading"><h3>Плани лікування</h3><Btn small icon="plus" onClick={()=>open('plan',{patient:p.id})}>Створити</Btn></div>{planCards(p.id)}</>}
  {tab==='documents'&&<div className="stack"><div className="record"><h3>Форма 043/о</h3><p>Медична картка стоматологічного хворого · чернетка</p><div className="section-block"><Btn small icon="print" onClick={()=>open('form043',{patient:p.id})}>Заповнити та друкувати</Btn></div></div>
  <div className="record"><h3>Пародонтальна карта</h3><p>Вимірювання за зубами та ділянками</p><div className="section-block"><Btn small icon="print" onClick={()=>startPerio(p.id)}>Заповнити та друкувати</Btn></div></div></div>}
  {tab==='files'&&<><div className="card-heading"><h3>Прикріплені файли</h3><label className="btn small"><Icon name="upload"/> Додати<input type="file" multiple className="file-input" onChange={e=>{const files=Array.from(e.target.files||[]);void uploadFiles(p.id,files);e.target.value=''}}/></label></div>
   <div className="stack">{data.files.filter(x=>x.patient===p.id).map(x=><div className="record record-head" key={x.id}><div><b>{x.name}</b><small style={{display:'block'}}>{x.size} байт</small></div><div className="actions">{previewType(x.name,x.type)&&<Btn small icon="file" onClick={()=>open('file-preview',{id:x.id,patient:p.id})}>Переглянути</Btn>}<a className="btn small" href={'/api/files/'+x.id}>Завантажити</a><Btn small onClick={()=>{if(confirm('Видалити файл із картки?'))void deleteFile(x.id,p.id)}}>Видалити</Btn></div></div>)}</div>
   {!data.files.some(x=>x.patient===p.id)&&<Empty>Файлів ще немає.</Empty>}</>}
  {tab==='finance'&&<><div className="card-heading"><h3>Рахунки</h3><Btn small icon="plus" onClick={()=>open('invoice',{patient:p.id})}>Новий рахунок</Btn></div>
   {data.invoices.filter(i=>i.patient===p.id).map(i=><div className="record" key={i.id}><div className="record-head"><b>{i.number} · {money(i.amount)}</b><Pill status={i.status}/></div><p>{i.description}</p><div className="actions section-block"><Btn small onClick={()=>editInvoice(i,true)}>Редагувати</Btn><button type="button" className="btn small danger" onClick={()=>deleteInvoice(i,true)}>Видалити</button></div></div>)}{!data.invoices.some(i=>i.patient===p.id)&&<Empty>Рахунків немає.</Empty>}</>}
  </>;
 }
 async function uploadFiles(patient:string,files:File[]){
  if(busy||!files.length)return;
  setFormError('');
  const invalid=files.find(f=>f.size===0||f.size>8*1024*1024);
  if(invalid){setFormError('Файл «'+invalid.name+'» порожній або перевищує 8 МБ.');return}
  setBusy(true);let added=0;
  try{
   for(const file of files){const form=new FormData();form.append('patient',patient);form.append('file',file);await api('files',{method:'POST',body:form});added++}
   const ok=await refreshAfterWrite();notify(ok?'Файли додано':'Файли додано. Список не оновився.');
  }catch(e){
   if(added)await refreshAfterWrite();
   setFormError((added?'Додано '+added+' з '+files.length+'. ':'')+(e instanceof Error?e.message:'Помилка додавання файлів'));
  }finally{setBusy(false)}
 }
 async function deleteFile(id:string,patient:string){
  if(busy)return;setBusy(true);setFormError('');
  try{await api('files/'+id,{method:'DELETE'});const ok=await refreshAfterWrite();open('patient',{patient,tab:'files'});notify(ok?'Файл видалено':'Файл видалено. Список не оновився.')}
  catch(e){setFormError(e instanceof Error?e.message:'Помилка видалення')}finally{setBusy(false)}
 }
 function startPerio(patient:string){setPerioDraft(structuredClone(data.perio.find(x=>x.patient===patient)?.teeth||{}));setPerioTooth('18');open('perio',{patient})}
 const toothNumbers=[18,17,16,15,14,13,12,11,21,22,23,24,25,26,27,28,48,47,46,45,44,43,42,41,31,32,33,34,35,36,37,38];
 function setToothField(name:string,value:string){setPerioDraft(old=>({...old,[perioTooth]:{...old[perioTooth],[name]:value}}))}
 async function savePerio(print=false){
  const patient=modal?.patient;if(!patient)return;
  if(busy)return;
  const invalid=perioError(perioDraft);if(invalid){setFormError(invalid);return}
  setFormError('');const existing=data.perio.find(x=>x.patient===patient);
  setBusy(true);try{await api('perio'+(existing?'/'+existing.id:''),json(existing?'PATCH':'POST',{patient,teeth:perioDraft}));await refreshAfterWrite();
   if(print)open('print',{title:'Пародонтальна карта · '+patientName(patient),rows:Object.entries(perioDraft).map(([n,v])=>['Зуб '+n,'ЩМ / ЩЦ / ЩД / ЯМ / ЯЦ / ЯД: '+[0,1,2,3,4,5].map(i=>v[i]||'—').join(' / ')+' · Рухомість: '+(v.mobility||'—')+' · Кровоточивість: '+(v.bleeding||'—')])});
   else open('patient',{patient,tab:'documents'});notify('Карту збережено')
  }catch(e){setFormError(e instanceof Error?e.message:'Помилка збереження')}finally{setBusy(false)}
 }
 function perioView(){
  const v=perioDraft[perioTooth]||{};
  return <><p className="muted">Вкажіть глибину зондування в мм для кожної ділянки зуба.</p><div className="form-stack section-block"><label>Зуб (FDI)<select value={perioTooth} onChange={e=>setPerioTooth(e.target.value)}>{toothNumbers.map(n=><option key={n}>{n}</option>)}</select></label>
   <div className="perio-grid">{['ЩМ','ЩЦ','ЩД','ЯМ','ЯЦ','ЯД'].map((n,i)=><label key={n}>{n}<input type="number" min="0" max="20" value={v[i]??''} onChange={e=>setToothField(String(i),e.target.value)}/></label>)}</div>
   <p className="footnote">Щ — щічна, Я — язикова / піднебінна. М — медіальна, Ц — центральна, Д — дистальна.</p>
   <div className="form-grid"><label>Рухомість (0–3)<input type="number" min="0" max="3" value={v.mobility||''} onChange={e=>setToothField('mobility',e.target.value)}/></label><label>Кровоточивість<input value={v.bleeding||''} onChange={e=>setToothField('bleeding',e.target.value)}/></label></div></div>
   <div className="form-actions"><Btn icon="print" onClick={()=>void savePerio(true)}>Друк</Btn><Btn primary onClick={()=>void savePerio()}>Зберегти</Btn></div></>
 }
 function filePreview(){
  const file=data.files.find(f=>f.id===modal?.id&&f.patient===modal?.patient);
  if(!file)return <Empty>Файл не знайдено.</Empty>;
  const type=previewType(file.name,file.type),url='/api/files/'+file.id+'/preview';
  return <><div className="actions preview-actions"><Btn small icon="left" onClick={()=>open('patient',{patient:file.patient,tab:'files'})}>До файлів</Btn><a className="btn small" href={'/api/files/'+file.id}>Завантажити</a></div>
   {!type||previewError?<div className="notice">Не вдалося показати файл. Спробуйте завантажити його.</div>:
    type==='application/pdf'?<iframe className="preview-pdf" title={file.name} src={url}/>:
    <div className="preview-image"><img src={url} alt={file.name} onError={()=>setPreviewError(true)}/></div>}
   {type==='application/pdf'&&<p className="footnote">Якщо PDF не відображається у браузері, завантажте файл.</p>}</>;
 }
 function modalContent(){
  if(!modal)return null;
  if(modal.kind==='patient')return patientView();
  if(modal.kind==='file-preview')return filePreview();
  if(modal.kind==='perio')return perioView();
  if(modal.kind==='doctor-patients'){const ids=new Set(data.appointments.filter(a=>a.doctor===modal.id&&a.status!=='Скасовано').map(a=>a.patient));return patientTable(data.patients.filter(p=>ids.has(p.id)))}
  if(modal.kind==='print')return <><div className="no-print actions" style={{marginBottom:15}}><Btn primary icon="print" onClick={()=>window.print()}>Друкувати</Btn></div><div id="print-sheet"><h1 style={{fontSize:22}}>{modal.title}</h1><p className="footnote">{data.clinic} · {dateLabel(today)}</p>{modal.rows?.map(([a,b],i)=><p key={i} style={{margin:'12px 0',whiteSpace:'pre-wrap'}}><b>{a}:</b> {b||'—'}</p>)}<p style={{marginTop:30}}>Підпис лікаря ____________________</p></div></>;
  const fields=fieldsFor(modal);
  if(!fields.length)return <Empty>Немає доступних полів.</Empty>;
  return <><EntryForm key={modal.kind+'-'+(modal.id||'')+'-'+(modal.patient||'')} fields={fields} onClose={()=>setModal(null)} onSubmit={submitEntry} busy={busy}
   onChange={(name,value,update)=>{
    if(modal.kind!=='invoice')return;
    if(name==='appointment'&&value){
     const a=data.appointments.find(x=>x.id===value),s=data.services.find(x=>x.id===a?.service);
     if(a)update({patient:a.patient,doctor:a.doctor,service:a.service,...(s?{amount:String(s.price),description:s.name}:{})});
    }
    if(name==='patient'||name==='doctor'||name==='service')update({appointment:''});
    if(name==='service'){const s=data.services.find(x=>x.id===value);if(s)update({amount:String(s.price),description:s.name})}
   }}/>{modal.kind==='appointment'&&selectedAppointment&&<div className="form-actions"><button type="button" className="btn small danger" onClick={()=>deleteAppointment(selectedAppointment)}>Видалити запис</button></div>}</>;
 }
 const modalTitles:Record<string,string>={appointment:modal?.id?'Редагувати запис':'Запис на прийом','patient-edit':'Картка пацієнта',doctor:'Лікар',service:'Послуга',plan:'План лікування',record:'Запис лікування',invoice:modal?.id?'Редагувати рахунок':'Новий рахунок','link-invoice':'Прив’язати рахунок до запису',stock:'Новий товар',movement:'Рух товару',settings:'Налаштування',form043:'Форма 043/о · чернетка',perio:'Пародонтальна карта',print:'Попередній перегляд','doctor-patients':'Пацієнти лікаря'};
 function currentView(){switch(view){case 'dashboard':return dashboard();case 'calendar':return calendar();case 'patients':return patients();case 'plans':return plans();case 'services':return services();case 'billing':return billing();case 'doctors':return doctors();case 'stats':return stats();case 'inventory':return inventory();case 'settings':return settings();default:return dashboard()}}
 return <div className="shell"><aside className={'sidebar '+(menu?'open':'')}><a className="brand logo-brand" href="#dashboard" aria-label="Dental Clinic — огляд" onClick={()=>navigate('dashboard')}><Image src="/clinic-logo.jpeg" width={480} height={370} alt="Оксани Стасів — стоматологія" priority/></a>
 <div className="clinic"><span className="clinic-icon"><Icon name="clinic"/></span><div><small>ВАША КЛІНІКА</small><strong>{data.clinic}</strong></div></div>
 <div className="nav-caption">РОБОЧИЙ ПРОСТІР</div><nav aria-label="Навігація">{nav.map(([v,i,n])=><a href={'#'+v} key={v} className={'nav-item '+(view===v?'active':'')} onClick={e=>{e.preventDefault();navigate(v)}}><Icon name={i}/><span>{n}</span></a>)}</nav>
 <div className="side-footer"><span className="avatar">DC</span><div><b>Dental Clinic</b><small>Робочий простір</small></div></div></aside>
 <div className="workspace"><header className="topbar"><button className="menu-button" aria-label="Меню" onClick={()=>setMenu(!menu)}><Icon name="menu"/></button><div className="breadcrumb">Робочий простір <span>/</span><b>{nav.find(n=>n[0]===view)?.[2]}</b></div>
 <div className="top-actions"><span className="demo-pill"><i/> MongoDB</span><button className="round-button" aria-label="Пошук пацієнта" onClick={()=>{setSearch('');navigate('patients')}}><Icon name="search"/></button><span className="avatar top-avatar">DC</span></div></header>
 <main>{refreshError&&<div className="notice" role="alert">Зміни збережено, але список не оновився. <button type="button" className="text-button" onClick={retryRefresh}>Оновити список</button></div>}{loading?<Empty>Завантаження робочого простору…</Empty>:error?<section className="card"><h2>Не вдалося завантажити дані</h2><p className="notice">{error}</p><p className="muted">Перевірте доступність MongoDB та налаштування MONGODB_URI.</p><div className="section-block"><Btn onClick={()=>{setLoading(true);setError('');reload().catch(e=>setError(e.message)).finally(()=>setLoading(false))}}>Повторити</Btn></div></section>:currentView()}</main></div>
 {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(null)}}><section role="dialog" aria-modal="true" aria-labelledby="dialog-title" className={'modal '+(['patient','perio','print','doctor-patients','file-preview'].includes(modal.kind)?'wide':'')}>
 <div className="modal-head"><h2 id="dialog-title">{modal.kind==='patient'?selectedPatient?.name:modal.kind==='file-preview'?data.files.find(f=>f.id===modal.id)?.name:modalTitles[modal.kind]}</h2><button className="round-button" aria-label="Закрити" onClick={()=>setModal(null)}><Icon name="close"/></button></div>{formError&&<p className="notice" role="alert">{formError}</p>}{modalContent()}</section></div>}
 {message&&<div id="toast" role="status" style={{display:'block'}}>{message}</div>}
 </div>
}
function parseCSV(s:string){const rows:string[][]=[];let row:string[]=[],cell='',quoted=false;
 for(let i=0;i<s.length;i++){const c=s[i];if(c==='"'){if(quoted&&s[i+1]==='"'){cell+='"';i++}else quoted=!quoted}
 else if(c===','&&!quoted){row.push(cell);cell=''}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&s[i+1]==='\n')i++;row.push(cell);if(row.some(Boolean))rows.push(row);row=[];cell=''}else cell+=c}
 if(quoted)throw Error('Незакриті лапки CSV');row.push(cell);if(row.some(Boolean))rows.push(row);return rows
}
