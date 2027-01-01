import { invoiceItemsError } from './invoice-items.js';
import { clinicRooms, type CollectionName } from './types.js';

const requiredText:Record<CollectionName,string[]>={
 doctors:['name','specialty'],patients:['name','birth','phone'],services:['name'],
 appointments:['patient','doctor','date','time','service','status'],
 records:['patient','doctor','date','title'],plans:['patient','doctor','date','description'],
 invoices:['patient','doctor','service','date','description'],perio:['patient'],
 stock:['name','unit','warehouse'],movements:['date','name','type','warehouse']
};
const requiredNumber:Partial<Record<CollectionName,string[]>>={
 services:['price'],appointments:['duration'],records:['amount'],plans:['amount'],
 invoices:['amount'],stock:['quantity'],movements:['quantity']
};
const fieldNames:Record<string,string>={name:'Назва / ПІБ',specialty:'Спеціалізація',birth:'Дата народження',phone:'Телефон',patient:'Пацієнт',doctor:'Лікар',date:'Дата',time:'Час',service:'Послуга',status:'Статус',title:'Назва процедури',text:'Опис лікування',description:'Опис',unit:'Одиниця',warehouse:'Склад',type:'Тип операції',price:'Вартість',amount:'Сума',quantity:'Кількість',duration:'Тривалість'};
export function localDate(d=new Date()){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
export function validDate(value:unknown):value is string{
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const d=new Date(value+'T12:00:00Z');
 return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;
}
export function validationError(name:CollectionName,data:Record<string,unknown>,today=localDate()):string|null{
 if(!data||typeof data!=='object'||Array.isArray(data))return 'Некоректні дані';
 for(const key of requiredText[name]){
  if(typeof data[key]!=='string'||!String(data[key]).trim())return 'Заповніть поле «'+(fieldNames[key]||key)+'».';
 }
 for(const key of requiredNumber[name]||[]){
  const value=data[key];
  if(typeof value!=='number'||!Number.isFinite(value)||value<0)return 'Поле «'+(fieldNames[key]||key)+'» має містити невід’ємне число.';
 }
 if(data.date!==undefined&&!validDate(data.date))return 'Вкажіть коректну дату.';
 if(name==='records'&&data.text!==undefined&&typeof data.text!=='string')return 'Опис лікування має бути текстом.';
 if(name==='records'&&data.procedures!==undefined){
  if(!Array.isArray(data.procedures)||!data.procedures.length||data.procedures.length>100)return 'Вкажіть від 1 до 100 процедур.';
  let cents=0;
  for(const p of data.procedures){
   if(!p||typeof p!=='object'||typeof p.title!=='string'||!p.title.trim()||(p.amount!==undefined&&(typeof p.amount!=='number'||!Number.isFinite(p.amount)||p.amount<0||!Number.isSafeInteger(Math.round(p.amount*100))||Math.abs(p.amount*100-Math.round(p.amount*100))>0.000001)))return 'Перевірте назви та вартість процедур.';
   cents+=Math.round((p.amount??0)*100);
  }
  if(!Number.isSafeInteger(cents)||data.title!==data.procedures[0].title||Math.abs(Number(data.amount)-cents/100)>0.000001)return 'Загальна вартість процедур не збігається.';
 }
 if(name==='records'&&data.appointment!==undefined&&(typeof data.appointment!=='string'))return 'Некоректний прийом.';
 if(name==='patients'&&data.address!==undefined&&(typeof data.address!=='string'||data.address.length>500))return 'Домашня адреса має містити до 500 символів.';
 if(name==='patients'&&data.sex!==undefined&&(typeof data.sex!=='string'||!['','Жіноча','Чоловіча'].includes(data.sex)))return 'Оберіть коректне значення поля «Стать».';
 if(name==='patients'&&(!validDate(data.birth)||data.birth>today))return 'Вкажіть коректну дату народження, не пізніше сьогодні.';
 if(data.paidAt!==undefined&&data.paidAt!==''&&!validDate(data.paidAt))return 'Вкажіть коректну дату оплати.';
 if(name==='appointments'){
  if(data.room!==undefined&&data.room!==''&&!clinicRooms.some(room=>room===data.room))return 'Оберіть коректний кабінет.';
  if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(String(data.time)))return 'Вкажіть час у форматі ГГ:ХХ.';
  const duration=Number(data.duration),[h,m]=String(data.time).split(':').map(Number);
  if(!Number.isInteger(duration)||duration<5||duration>480||h*60+m+duration>1440)return 'Тривалість має бути від 5 до 480 хвилин, із завершенням до кінця дня.';
  if(!['Підтверджено','Очікує','Завершено','Скасовано'].includes(String(data.status)))return 'Оберіть статус прийому.';
 }
 if(name==='invoices'){const error=invoiceItemsError(data.items,data.service);if(error)return error;}
 if(name==='invoices'&&data.status!==undefined&&!['Очікує','Сплачено'].includes(String(data.status)))return 'Оберіть статус оплати.';
 if(name==='movements'&&!['Оприбуткування','Списання','Переміщення'].includes(String(data.type)))return 'Оберіть тип операції.';
 if(name==='perio'){
  if(!data.teeth||typeof data.teeth!=='object'||Array.isArray(data.teeth))return 'Некоректна пародонтальна карта.';
  for(const [tooth,raw] of Object.entries(data.teeth as Record<string,unknown>)){
   if(!/^[1-4][1-8]$/.test(tooth)||!raw||typeof raw!=='object'||Array.isArray(raw))return 'Некоректний номер зуба або вимірювання.';
   const values=raw as Record<string,unknown>;
   for(const key of ['0','1','2','3','4','5','mobility']){
    const value=values[key];if(value===undefined||value==='')continue;
    const n=Number(value),max=key==='mobility'?3:20;
    if(!Number.isInteger(n)||n<0||n>max)return 'Перевірте вимірювання зуба '+tooth+'.';
   }
  }
 }
 return null;
}
