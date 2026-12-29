export type Field={name:string;label:string;type?:string;options?:{value:string;label:string}[];value?:string|number;required?:boolean;full?:boolean;min?:number;max?:number;step?:string};
function validDate(s:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
 const d=new Date(s+'T12:00:00Z');
 return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;
}
export function validateFields(fields:Field[],values:Record<string,string>,today:string){
 const errors:Record<string,string>={};
 for(const field of fields){
  const value=(values[field.name]??'').trim();
  if(!value){if(field.required)errors[field.name]='Заповніть це поле.';continue}
  if(field.type==='select'&&!field.options?.some(o=>o.value===value))errors[field.name]='Оберіть значення зі списку.';
  if(field.type==='number'){
   const n=Number(value);
   if(!Number.isFinite(n)||field.min!==undefined&&n<field.min||field.max!==undefined&&n>field.max)
    errors[field.name]='Вкажіть число'+(field.min!==undefined?' від '+field.min:'')+(field.max!==undefined?' до '+field.max:'')+'.';
   else if(field.step==='1'&&!Number.isInteger(n))errors[field.name]='Вкажіть ціле число.';
   else if(field.step==='0.01'&&Math.abs(n*100-Math.round(n*100))>0.000001)errors[field.name]='Використайте не більше двох десяткових знаків.';
  }
  if(field.type==='date'&&(!validDate(value)||field.name==='birth'&&value>today))errors[field.name]=field.name==='birth'?'Вкажіть дату народження не пізніше сьогодні.':'Вкажіть коректну дату.';
  if(field.type==='time'&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value))errors[field.name]='Вкажіть коректний час.';
 }
 return errors;
}
export function perioError(teeth:Record<string,Record<string,string>>){
 for(const [tooth,values] of Object.entries(teeth)){
  for(const key of ['0','1','2','3','4','5','mobility']){
   const value=values[key];if(value===undefined||value==='')continue;
   const n=Number(value),max=key==='mobility'?3:20;
   if(!Number.isInteger(n)||n<0||n>max)return 'Перевірте вимірювання зуба '+tooth+'.';
  }
 }
 return '';
}
