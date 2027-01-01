import test from 'node:test';
import assert from 'node:assert/strict';
import { validationError, validDate } from '../src/validation.js';
import { validateFields, perioError } from '../../frontend/lib/form-validation.js';

test('calendar dates reject impossible days and accept leap days',()=>{
 assert.equal(validDate('2025-02-29'),false);
 assert.equal(validDate('2024-02-29'),true);
 assert.equal(validDate('2026-13-01'),false);
});
test('patient requires a past or present birth date and a name',()=>{
 const patient={name:'Тест',birth:'2000-01-01',phone:'123'};
 assert.equal(validationError('patients',patient,'2026-12-29'),null);
 assert.equal(validationError('patients',{...patient,address:''},'2026-12-29'),null);
 assert.equal(validationError('patients',{...patient,address:'Київ, вул. Тестова, 1'},'2026-12-29'),null);
 assert.ok(validationError('patients',{...patient,address:123},'2026-12-29'));
 assert.ok(validationError('patients',{...patient,address:'а'.repeat(501)},'2026-12-29'));
 assert.ok(validationError('patients',{...patient,birth:'2030-01-01'},'2026-12-29'));
 assert.ok(validationError('patients',{...patient,name:'   '},'2026-12-29'));
});
test('service price accepts zero and rejects missing, negative and non-numeric values',()=>{
 assert.equal(validationError('services',{name:'Послуга',price:0}),null);
 for(const price of [undefined,-1,NaN,'100'])assert.ok(validationError('services',{name:'Послуга',price}));
});
test('appointments enforce time, duration, status and end of day',()=>{
 const a={patient:'p',doctor:'d',service:'s',date:'2026-12-29',time:'23:30',duration:30,status:'Підтверджено'};
 assert.equal(validationError('appointments',a),null);
 for(const change of [{time:'25:00'},{duration:31},{duration:0},{status:'Невідомо'},{date:'2026-02-30'}])
  assert.ok(validationError('appointments',{...a,...change}));
});
test('invoices and periodontal measurements validate their values',()=>{
 const i={patient:'p',doctor:'d',service:'s',date:'2026-12-29',description:'Послуга',amount:100,status:'Очікує'};
 assert.equal(validationError('invoices',i),null);
 assert.ok(validationError('invoices',{...i,amount:-1}));
 assert.ok(validationError('invoices',{...i,status:'Інше'}));
 assert.equal(validationError('perio',{patient:'p',teeth:{'18':{'0':'3',mobility:'2'}}}),null);
 assert.ok(validationError('perio',{patient:'p',teeth:{'18':{'0':'21'}}}));
 assert.ok(perioError({'18':{mobility:'4'}}));
});
test('form validation does not turn blank numbers into zero',()=>{
 const fields=[{name:'price',label:'Ціна',type:'number',required:true,min:0,step:'0.01'}];
 assert.ok(validateFields(fields,{price:''},'2026-12-29').price);
 assert.deepEqual(validateFields(fields,{price:'0'},'2026-12-29'),{});
 assert.ok(validateFields(fields,{price:'1.001'},'2026-12-29').price);
});
test('form validation reports missing selections and future births',()=>{
 const fields=[{name:'doctor',label:'Лікар',type:'select',required:true,options:[]},{name:'birth',label:'Дата',type:'date',required:true}];
 const errors=validateFields(fields,{doctor:'',birth:'2030-01-01'},'2026-12-29');
 assert.ok(errors.doctor);assert.ok(errors.birth);
});

test('all remaining clinic forms accept valid entries and reject missing required fields',()=>{
 const cases=[
  ['doctors',{name:'Лікар',specialty:'Терапевт'}],
  ['records',{patient:'p',doctor:'d',date:'2026-12-29',title:'Огляд',text:'Опис',amount:0}],
  ['plans',{patient:'p',doctor:'d',date:'2026-12-29',description:'Етапи',amount:100}],
  ['stock',{name:'Матеріал',unit:'шт.',quantity:2,warehouse:'Основний'}],
  ['movements',{date:'2026-12-29',name:'Матеріал',type:'Списання',quantity:1,warehouse:'Основний'}]
 ] as const;
 for(const [name,data] of cases){
  assert.equal(validationError(name,data),null,name);
  const missing={...data} as Record<string,unknown>;delete missing[Object.keys(missing)[0]];
  assert.ok(validationError(name,missing),name);
 }
});
test('optional fields, selections and number bounds behave consistently',()=>{
 const fields=[
  {name:'notes',label:'Примітки',type:'textarea'},
  {name:'service',label:'Послуга',type:'select',required:true,options:[{value:'s1',label:'Огляд'}]},
  {name:'duration',label:'Хвилини',type:'number',required:true,min:5,max:480,step:'1'}
 ];
 assert.deepEqual(validateFields(fields,{notes:'',service:'s1',duration:'45'},'2026-12-29'),{});
 const errors=validateFields(fields,{notes:'',service:'missing',duration:'481'},'2026-12-29');
 assert.ok(errors.service);assert.ok(errors.duration);
});

test('treatment description is optional and procedure totals are validated',()=>{
 const record={patient:'p',doctor:'d',date:'2026-12-29',title:'Огляд',amount:150,procedures:[{title:'Огляд',amount:100},{title:'Знімок',amount:50}]};
 assert.equal(validationError('records',record),null);
 assert.equal(validationError('records',{...record,text:''}),null);
 assert.equal(validationError('records',{...record,amount:0,procedures:[{title:'Огляд'},{title:'Знімок'}]}),null);
 assert.equal(validationError('records',{...record,amount:50,procedures:[{title:'Огляд'},{title:'Знімок',amount:50}]}),null);
 assert.ok(validationError('records',{...record,procedures:[{title:'Огляд',amount:null}]}));
 assert.ok(validationError('records',{...record,amount:100}));
 assert.ok(validationError('records',{...record,procedures:[{title:'Огляд',amount:-1}]}));
 assert.ok(validationError('records',{...record,procedures:[]}));
});
