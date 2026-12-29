const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const elements = new Map();
const element = key => {
  if (!elements.has(key)) elements.set(key, {
    innerHTML: '', textContent: '', hidden: false, style: {}, dataset: {},
    classList: { toggle(){}, remove(){}, add(){} },
    addEventListener(){}, focus(){}
  });
  return elements.get(key);
};
const storage = new Map();
const context = vm.createContext({
  document: {
    getElementById: element, querySelector: element, querySelectorAll:()=>[],
    addEventListener(){}
  },
  window: {addEventListener(){},scrollTo(){}},
  location: {hash:''}, history: {replaceState(){}},
  localStorage: {getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  crypto: require('node:crypto').webcrypto,
  Intl, Date, Number, String, Math, JSON, Set, console, setTimeout, clearTimeout
});
vm.runInContext(fs.readFileSync('app.js','utf8'), context);
const run = code => vm.runInContext(code, context);
for (const view of ['dashboard','calendar','patients','plans','billing','doctors','stats','inventory','settings']) {
  run(`navigate('${view}')`);
  assert.match(element('main').innerHTML, /<h1>/, view + ' heading');
}
assert.equal(run('apptsFor(today).length'),4);
assert.equal(run("apptsFor(today,'d1').length"),2);
assert.equal(run("pname('p1')"),'Анна Мельник');
assert.equal(run("parseCSV('name,unit,quantity,warehouse\\n\"Товар, A\",шт.,2,Склад')[1][0]"),'Товар, A');
assert.equal(run("esc('<b>')"),'&lt;b&gt;');
run("state.patients.push({id:'test',name:'Тест',birth:'2000-01-01',phone:'123'}); save(); patientSearch='Тест'; navigate('patients')");
assert.match(element('main').innerHTML,/Тест/);
assert.ok(storage.size);
run("patientModal('p1','documents')");
assert.match(element('modal-body').innerHTML,/Форма 043\/о/);
run("state.invoices.push({id:'i1',patient:'p1',doctor:'d1',amount:600,status:'Сплачено',date:today,description:'Консультація',number:'РХ-0001'}); navigate('billing')");
assert.match(element('main').innerHTML,/РХ-0001/);
run("navigate('stats')");
assert.match(element('main').innerHTML,/Динаміка прийомів/);
console.log('Smoke tests passed');
