const paths = {
 tooth:'<path d="M12 5c-2-2-6-3-8 0-2 3 0 7 1 10 1 4 2 6 4 6 2 0 1-7 3-7s1 7 3 7c2 0 3-2 4-6 1-3 3-7 1-10-2-3-6-2-8 0Z"/><path d="M12 5c1 .8 2 1 3 1"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2"/>',
 users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1"/>',
 clipboard:'<rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M8 12h8m-8 4h6"/>',
 wallet:'<rect x="3" y="6" width="18" height="15" rx="3"/><path d="M4 7V5l13-3v4m4 8h-6a2 2 0 0 1 0-4h6m-5 2h.1"/>',
 chart:'<path d="M4 3v18h17M8 16v-4m5 4V8m5 8V5"/>',
 box:'<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 5v9l9 5 9-5V8m-9 5v9M7.5 5.5l9 5"/>',
 doctor:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2M8 13l4 5 4-5m-4 5v3"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>', arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>', menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 clinic:'<path d="M4 21V8l8-5 8 5v13H4Zm5 0v-5h6v5M12 7v5m-2.5-2.5h5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 file:'<path d="M6 3h8l5 5v13H6zM14 3v6h5M9 13h7m-7 4h5"/>',
 settings:'<circle cx="12" cy="12" r="4"/><path d="m9 3-1 3-3 1-2 4 2 2v4l4 2 3 2 3-2 4-2v-4l2-2-2-4-3-1-1-3Z"/>',
 upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5"/>',
 print:'<path d="M7 8V3h10v5M7 17H3V9h18v8h-4M7 14h10v7H7z"/>',
 check:'<path d="m4 12 5 5L20 6"/>', left:'<path d="m15 5-7 7 7 7"/>', right:'<path d="m9 5 7 7-7 7"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || ''}</svg>`;
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateKey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today = dateKey(new Date());
const shiftDate = (s,n) => {const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return dateKey(d)};
const dateLabel = (s,opts={day:'numeric',month:'long',year:'numeric'}) => s ? new Date(s+'T12:00:00').toLocaleDateString('uk-UA',opts) : '—';
const money = n => new Intl.NumberFormat('uk-UA',{maximumFractionDigits:2}).format(Number(n)||0)+' ₴';
const id = () => crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)+Math.random().toString(36).slice(2);
const seed = () => ({
 doctors:[{id:'d1',name:'Олена Коваль',specialty:'Стоматолог-терапевт'},{id:'d2',name:'Андрій Шевченко',specialty:'Ортопед'},{id:'d3',name:'Марія Бондар',specialty:'Пародонтолог'}],
 patients:[{id:'p1',name:'Анна Мельник',birth:'1993-05-14',phone:'+380 67 123 45 67',notes:''},{id:'p2',name:'Максим Романюк',birth:'1987-09-23',phone:'+380 50 234 56 78',notes:''},{id:'p3',name:'Ірина Кравець',birth:'1998-02-11',phone:'+380 63 345 67 89',notes:''},{id:'p4',name:'Дмитро Лисенко',birth:'1990-11-07',phone:'+380 97 456 78 90',notes:''},{id:'p5',name:'Софія Ткаченко',birth:'2001-07-19',phone:'+380 66 567 89 01',notes:''}],
 services:[{id:'s1',name:'Первинна консультація',price:600},{id:'s2',name:'Професійна гігієна',price:1800},{id:'s3',name:'Лікування карієсу',price:2400},{id:'s4',name:'Консультація ортопеда',price:800}],
 appointments:[{id:'a1',patient:'p1',doctor:'d1',date:today,time:'09:00',duration:45,service:'s1',status:'Підтверджено'},{id:'a2',patient:'p2',doctor:'d2',date:today,time:'10:00',duration:60,service:'s4',status:'Підтверджено'},{id:'a3',patient:'p3',doctor:'d3',date:today,time:'11:30',duration:45,service:'s2',status:'Очікує'},{id:'a4',patient:'p4',doctor:'d1',date:today,time:'13:00',duration:60,service:'s3',status:'Підтверджено'},{id:'a5',patient:'p5',doctor:'d3',date:shiftDate(today,1),time:'10:00',duration:45,service:'s1',status:'Підтверджено'}],
 records:[],plans:[],perio:[],invoices:[],files:[],stock:[{id:'st1',name:'Рукавички нітрилові',unit:'уп.',quantity:24,warehouse:'Основний'},{id:'st2',name:'Композитний матеріал',unit:'шт.',quantity:8,warehouse:'Основний'}], movements:[],clinic:'Dental Clinic'
});
const KEY='dental-space-demo-v1';
let state;
try {state=JSON.parse(localStorage.getItem(KEY)) || seed()} catch {state=seed()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{toast('Не вдалося зберегти дані у браузері')}}
const navItems=[['dashboard','grid','Огляд'],['calendar','calendar','Календар'],['patients','users','Пацієнти'],['plans','clipboard','Плани лікування'],['billing','wallet','Рахунки'],['doctors','doctor','Лікарі'],['stats','chart','Статистика'],['inventory','box','Склад'],['settings','settings','Налаштування']];
const label = key => navItems.find(x=>x[0]===key)?.[2] || 'Огляд';
let view='dashboard', selectedDate=today, calMonth=today.slice(0,7), doctorFilter='', patientSearch='', patientTab='history', activePatient='';
const lookup=(collection,key)=>state[collection].find(x=>x.id===key);
const pname=k=>lookup('patients',k)?.name || 'Пацієнт';
const dname=k=>lookup('doctors',k)?.name || 'Лікар';
const sname=k=>lookup('services',k)?.name || 'Послуга';
const initials=n=>String(n).trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase();
const avatar=n=>`<span class="avatar">${esc(initials(n))}</span>`;
const button=(action,title,ico='plus',cls='primary',extra='')=>`<button class="btn ${cls}" data-action="${action}" ${extra}>${ico?icon(ico):''}${esc(title)}</button>`;
const pill=s=>`<span class="pill ${s==='Очікує'?'pending':s==='Завершено'||s==='Сплачено'?'done':s==='Скасовано'?'cancel':''}">${esc(s)}</span>`;
const heading=(title,sub,actions='')=>`<div class="heading"><div><p class="eyebrow">Робочий простір клініки</p><h1>${esc(title)}</h1><p class="subtitle">${esc(sub)}</p></div><div class="actions">${actions}</div></div>`;
const empty=msg=>`<div class="empty">${esc(msg)}</div>`;
function toast(msg){const el=document.getElementById('toast');el.textContent=msg;el.style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.style.display='none',2600)}
function navigate(v){if(!navItems.some(x=>x[0]===v))v='dashboard';view=v;document.getElementById('crumb').textContent=label(v);document.querySelectorAll('.nav-item').forEach(el=>el.classList.toggle('active',el.dataset.nav===v));document.getElementById('sidebar').classList.remove('open');if(location.hash!=='#'+v)history.replaceState(null,'','#'+v);render();window.scrollTo(0,0)}
function render(){document.getElementById('main').innerHTML=({dashboard:dashboard,calendar:calendar,patients:patients,plans:plans,billing:billing,doctors:doctors,stats:stats,inventory:inventory,settings:settings}[view])();}
function apptsFor(day,doctor=''){return state.appointments.filter(a=>a.date===day&&(!doctor||a.doctor===doctor)&&a.status!=='Скасовано').sort((a,b)=>a.time.localeCompare(b.time))}
function appointmentTable(list,compact=false){
 if(!list.length)return empty('Записів за цей день немає.');
 return `<div class="table-wrap"><table><thead><tr><th>Час</th><th>Пацієнт</th><th>${compact?'Послуга':'Лікар / послуга'}</th><th>Статус</th></tr></thead><tbody>${list.map(a=>`<tr><td><button class="link-name time" data-action="edit-appointment" data-id="${esc(a.id)}">${esc(a.time)}</button><div class="stat-note">${esc(a.duration)} хв</div></td><td><div class="person">${avatar(pname(a.patient))}<button class="link-name" data-action="patient" data-id="${esc(a.patient)}">${esc(pname(a.patient))}</button></div></td><td><b style="font-size:12px">${esc(sname(a.service))}</b>${compact?'':`<div class="stat-note">${esc(dname(a.doctor))}</div>`}</td><td>${pill(a.status)}</td></tr>`).join('')}</tbody></table></div>`;
}
const heroArt = `<svg viewBox="0 0 330 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="toothFill" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f1fff2"/><stop offset=".5" stop-color="#b7e8cf"/><stop offset="1" stop-color="#64b69e"/></linearGradient><linearGradient id="ring" x1="0" x2="1"><stop stop-color="#b8efd1" stop-opacity=".12"/><stop offset="1" stop-color="#c9f5dc" stop-opacity=".5"/></linearGradient><filter id="shade"><feGaussianBlur stdDeviation="5"/></filter></defs><g fill="none" stroke="url(#ring)" stroke-width="1"><circle cx="186" cy="100" r="69"/><circle cx="186" cy="100" r="83"/><circle cx="186" cy="100" r="98"/><circle cx="186" cy="100" r="114"/><circle cx="186" cy="100" r="130"/></g><ellipse cx="186" cy="173" rx="44" ry="8" fill="#125b50" opacity=".4" filter="url(#shade)"/><path d="M186 48 C170 37 149 31 139 48 C127 67 143 90 148 108 C153 129 155 159 167 165 C179 170 175 122 187 120 C199 118 197 163 209 161 C222 158 227 127 230 108 C234 87 247 65 235 48 C224 32 201 39 186 48Z" fill="url(#toothFill)" stroke="#d3f4df" stroke-width="2"/><path d="M145 55 Q150 44 166 48 M150 63 Q150 80 159 92" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="5" stroke-linecap="round"/><g fill="#d2f6df"><circle cx="260" cy="39" r="3"/><circle cx="111" cy="132" r="2.5"/><path d="m258 112 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/></g></svg>`;
function stat(title,value,note,ico){return `<article class="stat"><div class="stat-top"><span>${esc(title)}</span><span class="stat-icon">${icon(ico)}</span></div><div class="stat-value">${esc(value)}</div><div class="stat-note">${esc(note)}</div></article>`}
function dashboard(){
 const list=apptsFor(today), paid=state.invoices.filter(i=>i.status==='Сплачено'&&i.date===today).reduce((s,i)=>s+Number(i.amount),0);
 return `${heading('Огляд клініки',dateLabel(today,{weekday:'long',day:'numeric',month:'long',year:'numeric'}),button('new-appointment','Новий запис'))}
 <section class="hero"><div class="hero-content"><span class="hero-kicker">${icon('tooth')} КАБІНЕТ КЛІНІКИ</span><h2>Усе для роботи з пацієнтами</h2><p>Розклад, картки та плани лікування в одному робочому просторі.</p><button class="btn" data-nav="calendar">${icon('calendar')} Відкрити календар</button></div><div class="hero-art">${heroArt}</div></section>
 <div class="stats">${stat('Записи сьогодні',list.length,'У розкладі клініки','calendar')}${stat('Пацієнти',state.patients.length,'У базі клініки','users')}${stat('Лікарі',state.doctors.length,'У команді клініки','doctor')}${stat('Оплати сьогодні',money(paid),'За сплаченими рахунками','wallet')}</div>
 <div class="dashboard-grid"><section class="card"><div class="card-heading"><div><h2>Розклад на сьогодні</h2><p>Найближчі прийоми клініки</p></div><button class="text-button" data-nav="calendar">Календар ${icon('arrow')}</button></div>${appointmentTable(list,true)}</section>
 <section class="card"><div class="card-heading"><div><h2>Команда лікарів</h2><p>Записи на сьогодні</p></div><button class="text-button" data-nav="doctors">${icon('arrow')}</button></div>${state.doctors.map(d=>`<div class="doctor-row">${avatar(d.name)}<div class="doctor-info"><b>${esc(d.name)}</b><small>${esc(d.specialty)}</small></div><span class="count">${apptsFor(today,d.id).length}</span></div>`).join('')||empty('Додайте лікаря.')}</section></div>
 <p class="footnote">Демонстраційний простір · Дані зберігаються у цьому браузері. Не використовуйте реальні медичні дані.</p>`;
}
function selectOptions(items,selected,field='name'){return items.map(x=>`<option value="${esc(x.id)}" ${x.id===selected?'selected':''}>${esc(x[field])}</option>`).join('')}
function doctorSelect(){return `<select id="doctor-filter" aria-label="Лікар"><option value="">Усі лікарі</option>${selectOptions(state.doctors,doctorFilter)}</select>`}
function calendar(){
 const first=calMonth+'-01', firstD=new Date(first+'T12:00:00'), offset=(firstD.getDay()+6)%7, days=new Date(firstD.getFullYear(),firstD.getMonth()+1,0).getDate();
 let cells='';for(let i=0;i<offset;i++)cells+='<div></div>';
 for(let i=1;i<=days;i++){let d=calMonth+'-'+String(i).padStart(2,'0'), list=apptsFor(d,doctorFilter);cells+=`<button class="cal-day ${d===selectedDate?'today':''}" data-action="select-day" data-date="${d}"><b>${i}</b>${list.slice(0,2).map(a=>`<span class="cal-event">${esc(a.time)} · ${esc(pname(a.patient))}</span>`).join('')}${list.length>2?`<span class="stat-note">+ ${list.length-2}</span>`:''}</button>`}
 return `${heading('Календар прийомів','Розклад за лікарями та днями.',button('new-appointment','Новий запис'))}<section class="card"><div class="toolbar"><button class="round-button" data-action="prev-month" aria-label="Попередній місяць">${icon('left')}</button><h2 style="flex:1;text-transform:capitalize">${esc(dateLabel(first,{month:'long',year:'numeric'}))}</h2><button class="round-button" data-action="next-month" aria-label="Наступний місяць">${icon('right')}</button><button class="btn small" data-action="go-today">Сьогодні</button>${doctorSelect()}</div><div class="calendar">${['Пн','Вт','Ср','Чт','Пт','Сб','Нд'].map(d=>`<div class="weekday">${d}</div>`).join('')}${cells}</div></section><section class="card section-block"><div class="card-heading"><h2>${esc(dateLabel(selectedDate))}</h2><button class="text-button" data-action="new-appointment">${icon('plus')} Додати</button></div>${appointmentTable(apptsFor(selectedDate,doctorFilter))}</section>`;
}
function patients(){
 const list=state.patients.filter(p=>(p.name+' '+p.phone).toLowerCase().includes(patientSearch.toLowerCase()));
 return `${heading('База пацієнтів','Картки, історія лікування та документи.',button('new-patient','Додати пацієнта'))}<section class="card"><div class="toolbar"><input type="search" id="patient-search" placeholder="Пошук за ім’ям або телефоном" value="${esc(patientSearch)}" aria-label="Пошук пацієнтів"><span class="stat-note">Знайдено ${list.length}</span></div><div id="patient-results">${patientTable(list)}</div></section>`;
}
function patientTable(list){return list.length?`<div class="table-wrap"><table><thead><tr><th>Пацієнт</th><th>Дата народження</th><th>Телефон</th><th></th></tr></thead><tbody>${list.map(p=>`<tr><td><div class="person">${avatar(p.name)}<button class="link-name" data-action="patient" data-id="${esc(p.id)}">${esc(p.name)}</button></div></td><td>${esc(dateLabel(p.birth))}</td><td>${esc(p.phone)}</td><td><button class="text-button" data-action="patient" data-id="${esc(p.id)}">Картка ${icon('arrow')}</button></td></tr>`).join('')}</tbody></table></div>`:empty('Пацієнтів не знайдено.')}
function plans(){
 return `${heading('Плани лікування','Етапи лікування та запланована вартість.',button('new-plan','Створити план'))}<section class="card">${state.plans.length?state.plans.map(planCard).join(''):empty('Планів ще немає. Створіть перший план лікування.')}</section>`;
}
function planCard(p){return `<article class="record section-block"><div class="record-head"><div><h3>${esc(pname(p.patient))}</h3><small>${esc(dateLabel(p.date))} · ${esc(dname(p.doctor))}</small></div><b>${money(p.amount)}</b></div><p>${esc(p.description)}</p><div class="actions">${button('edit-plan','Редагувати','','small',`data-id="${esc(p.id)}"`)}${button('plan-invoice','Створити рахунок','wallet','small',`data-id="${esc(p.id)}"`)}</div></article>`}
function billing(){
 return `${heading('Рахунки та послуги','Вартість послуг і облік оплат.',button('new-invoice','Новий рахунок'))}<div class="stats">${stat('Сплачено',money(state.invoices.filter(i=>i.status==='Сплачено').reduce((s,i)=>s+Number(i.amount),0)),'Усі рахунки','wallet')}${stat('До оплати',money(state.invoices.filter(i=>i.status!=='Сплачено').reduce((s,i)=>s+Number(i.amount),0)),'Неоплачені рахунки','clock')}${stat('Рахунки',state.invoices.length,'Усього','file')}</div>
 <section class="card"><div class="card-heading"><h2>Рахунки</h2></div>${state.invoices.length?`<div class="table-wrap"><table><thead><tr><th>№ / дата</th><th>Пацієнт</th><th>Послуга</th><th>Сума</th><th>Статус</th><th></th></tr></thead><tbody>${state.invoices.map(i=>`<tr><td>${esc(i.number)}<div class="stat-note">${esc(dateLabel(i.date))}</div></td><td>${esc(pname(i.patient))}</td><td>${esc(i.description)}</td><td>${money(i.amount)}</td><td>${pill(i.status)}</td><td><div class="actions">${i.status!=='Сплачено'?button('pay-invoice','Сплачено','check','small',`data-id="${esc(i.id)}"`):''}${button('print-invoice','Друк','print','small',`data-id="${esc(i.id)}"`)}</div></td></tr>`).join('')}</tbody></table></div>`:empty('Рахунків поки немає.')}</section>
 <section class="card section-block"><div class="card-heading"><h2>Прайс послуг</h2>${button('new-service','Додати','plus','small')}</div><table><thead><tr><th>Послуга</th><th>Вартість</th><th></th></tr></thead><tbody>${state.services.map(s=>`<tr><td>${esc(s.name)}</td><td>${money(s.price)}</td><td>${button('edit-service','Змінити','','small',`data-id="${esc(s.id)}"`)}</td></tr>`).join('')}</tbody></table></section>`;
}
function doctors(){
 return `${heading('Лікарі клініки','Команда та індивідуальні календарі.',button('new-doctor','Додати лікаря'))}<section class="card">${state.doctors.map(d=>`<div class="doctor-row">${avatar(d.name)}<div class="doctor-info"><b>${esc(d.name)}</b><small>${esc(d.specialty)} · ${apptsFor(today,d.id).length} записів сьогодні</small></div><div class="actions">${button('doctor-patients','Пацієнти','users','small',`data-id="${esc(d.id)}`)}${button('doctor-calendar','Календар','calendar','small',`data-id="${esc(d.id)}"`)}${button('edit-doctor','Змінити','','small',`data-id="${esc(d.id)}"`)}</div></div>`).join('')}</section>`;
}
let statsPeriod='all';
function stats(){
 const inPeriod=d=>statsPeriod==='all'||d>=shiftDate(today,-Number(statsPeriod)+1)&&d<=today;
 const appointments=state.appointments.filter(a=>inPeriod(a.date));
 const invoices=state.invoices.filter(i=>inPeriod(i.date));
 const rows=state.doctors.map(d=>({name:d.name,count:appointments.filter(a=>a.doctor===d.id&&a.status!=='Скасовано').length,paid:invoices.filter(i=>i.doctor===d.id&&i.status==='Сплачено').reduce((s,i)=>s+Number(i.amount),0)}));
 const max=Math.max(1,...rows.map(x=>x.count));
 return `${heading('Статистика клініки','Підсумки та динаміка роботи клініки.',`<select id="stats-period" aria-label="Період статистики">${[['all','Увесь час'],['7','Останні 7 днів'],['30','Останні 30 днів'],['90','Останні 90 днів']].map(([v,n])=>`<option value="${v}" ${v===statsPeriod?'selected':''}>${n}</option>`).join('')}</select>`)}<div class="stats">${stat('Прийоми',appointments.filter(a=>a.status!=='Скасовано').length,'Без скасованих','calendar')}${stat('Пацієнти',state.patients.length,'У базі','users')}${stat('Оплати',money(invoices.filter(i=>i.status==='Сплачено').reduce((s,i)=>s+Number(i.amount),0)),'За обраний період','wallet')}${stat('Плани',state.plans.length,'Створені плани','clipboard')}</div>
 <section class="card"><div class="card-heading"><div><h2>Динаміка прийомів</h2><p>Останні 7 днів</p></div></div><div class="trend">${Array.from({length:7},(_,i)=>shiftDate(today,i-6)).map(d=>{const n=state.appointments.filter(a=>a.date===d&&a.status!=='Скасовано').length;const maxDay=Math.max(1,...Array.from({length:7},(_,i)=>state.appointments.filter(a=>a.date===shiftDate(today,i-6)&&a.status!=='Скасовано').length));return `<div><b>${n}</b><span style="height:${Math.max(3,n/maxDay*90)}px"></span><small>${esc(dateLabel(d,{day:'numeric',month:'short'}))}</small></div>`}).join('')}</div></section>
 <section class="card section-block"><div class="card-heading"><div><h2>Активність лікарів</h2><p>Кількість записів за обраний період</p></div></div>${rows.map(r=>`<div class="chart-row"><span>${esc(r.name)}</span><div class="bar-track"><div class="bar-fill" style="width:${r.count/max*100}%"></div></div><b>${r.count}</b></div>`).join('')}</section>
 <section class="card section-block"><h2>Фінанси за лікарями</h2><table><thead><tr><th>Лікар</th><th>Записи</th><th>Сплачено</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.name)}</td><td>${r.count}</td><td>${money(r.paid)}</td></tr>`).join('')}</tbody></table></section>`;
}
function inventory(){
 return `${heading('Склад матеріалів','Залишки, надходження, списання та переміщення.',button('new-stock','Новий товар'))}<section class="card"><div class="card-heading"><h2>Залишки</h2><div class="actions">${button('import-stock','Імпорт CSV','upload','small')}${button('export-stock','Експорт CSV','upload','small')}${button('move-stock','Рух товару','plus','small')}</div></div>
 ${state.stock.length?`<div class="table-wrap"><table><thead><tr><th>Товар</th><th>Склад</th><th>Залишок</th></tr></thead><tbody>${state.stock.map(s=>`<tr><td>${esc(s.name)}</td><td>${esc(s.warehouse)}</td><td>${esc(s.quantity)} ${esc(s.unit)}</td></tr>`).join('')}</tbody></table></div>`:empty('Склад порожній.')}</section>
 <section class="card section-block"><h2>Журнал руху</h2>${state.movements.length?`<div class="table-wrap"><table><thead><tr><th>Дата</th><th>Товар</th><th>Операція</th><th>Кількість</th><th>Склад</th></tr></thead><tbody>${[...state.movements].reverse().map(m=>`<tr><td>${esc(dateLabel(m.date))}</td><td>${esc(m.name)}</td><td>${esc(m.type)}</td><td>${esc(m.quantity)}</td><td>${esc(m.warehouse)}</td></tr>`).join('')}</tbody></table></div>`:empty('Операцій ще немає.')}</section>`;
}
function settings(){return `${heading('Налаштування','Дані робочого простору.')}<section class="card"><form id="settings-form" class="form-stack"><label>Назва клініки<input name="clinic" required value="${esc(state.clinic)}"></label><div><button class="btn primary" type="submit">Зберегти</button></div></form><div class="notice">Це локальний прототип. Дані зберігаються у браузері цього пристрою. Для роботи з реальними медичними даними потрібна окрема виробнича система.</div></section>`}
const field=(title,name,type='text',value='',required=true,extra='')=>`<label>${esc(title)}<input name="${name}" type="${type}" value="${esc(value)}" ${required?'required':''} ${extra}></label>`;
const area=(title,name,value='',required=false)=>`<label class="full">${esc(title)}<textarea name="${name}" ${required?'required':''}>${esc(value)}</textarea></label>`;
const selectField=(title,name,items,selected)=>`<label>${esc(title)}<select name="${name}" required>${selectOptions(items,selected)}</select></label>`;
function modal(title,body,wide=false){document.getElementById('modal-title').textContent=title;document.getElementById('modal-body').innerHTML=body;document.querySelector('.modal').classList.toggle('wide',wide);document.getElementById('backdrop').hidden=false;document.getElementById('close-modal').focus()}
function closeModal(){document.getElementById('backdrop').hidden=true}
function formModal(title,kind,content,key=''){modal(title,`<form id="entry-form" data-kind="${kind}" data-id="${esc(key)}"><div class="form-grid">${content}</div><div class="form-actions"><button type="button" class="btn" data-action="close">Скасувати</button><button class="btn primary" type="submit">Зберегти</button></div></form>`)}
function openPatientForm(key=''){const p=lookup('patients',key)||{};formModal(key?'Редагувати пацієнта':'Новий пацієнт','patient',field('ПІБ','name','text',p.name)+field('Дата народження','birth','date',p.birth,true,`max="${today}"`)+field('Телефон','phone','tel',p.phone)+area('Примітки / анамнез','notes',p.notes),key)}
function openAppointment(key=''){const a=lookup('appointments',key)||{};if(!state.patients.length||!state.doctors.length||!state.services.length){toast('Спочатку додайте пацієнта, лікаря та послугу.');return}
 formModal(key?'Редагувати запис':'Новий запис','appointment',selectField('Пацієнт','patient',state.patients,a.patient||activePatient)+selectField('Лікар','doctor',state.doctors,a.doctor||doctorFilter)+selectField('Послуга','service',state.services,a.service)+field('Дата','date','date',a.date||(view==='calendar'?selectedDate:today))+field('Час','time','time',a.time||'09:00')+field('Тривалість, хв','duration','number',a.duration||45,true,'min="5" max="480"')+`<label>Статус<select name="status">${['Підтверджено','Очікує','Завершено','Скасовано'].map(s=>`<option ${s===a.status?'selected':''}>${s}</option>`).join('')}</select></label>`,key)
}
function openDoctor(key=''){let d=lookup('doctors',key)||{};formModal(key?'Редагувати лікаря':'Новий лікар','doctor',field('ПІБ','name','text',d.name)+field('Спеціалізація','specialty','text',d.specialty),key)}
function openService(key=''){let s=lookup('services',key)||{};formModal(key?'Редагувати послугу':'Нова послуга','service',field('Назва','name','text',s.name)+field('Вартість, ₴','price','number',s.price,true,'min="0" step="0.01"'),key)}
function openPlan(key=''){let p=lookup('plans',key)||{};if(!state.patients.length||!state.doctors.length){toast('Додайте пацієнта та лікаря.');return}formModal(key?'Редагувати план':'Новий план лікування','plan',selectField('Пацієнт','patient',state.patients,p.patient||activePatient)+selectField('Лікар','doctor',state.doctors,p.doctor)+field('Дата','date','date',p.date||today)+field('Орієнтовна вартість, ₴','amount','number',p.amount||0,true,'min="0" step="0.01"')+area('Анамнез і клінічний огляд','exam',p.exam)+area('Етапи лікування','description',p.description,true),key)}
function openInvoice(patient='',amount='',description='',doctor=''){if(!state.patients.length||!state.doctors.length||!state.services.length){toast('Додайте пацієнта, лікаря та послугу.');return}formModal('Новий рахунок','invoice',selectField('Пацієнт','patient',state.patients,patient||activePatient)+selectField('Лікар','doctor',state.doctors,doctor)+selectField('Послуга','service',state.services,'')+field('Дата','date','date',today)+field('Сума, ₴','amount','number',amount||state.services[0].price,true,'min="0" step="0.01"')+field('Опис','description','text',description||state.services[0].name))}
function patientModal(key,tab='history'){
 const p=lookup('patients',key);if(!p)return;activePatient=key;patientTab=tab;
 const tabs=[['history','Історія'],['plans','Плани'],['documents','Документи'],['files','Файли'],['finance','Оплати']];
 let content='';
 if(tab==='history'){
  const records=state.records.filter(r=>r.patient===key);
  content=`<div class="details-grid"><div class="detail"><small>Дата народження</small><b>${esc(dateLabel(p.birth))}</b></div><div class="detail"><small>Телефон</small><b>${esc(p.phone)}</b></div></div><div class="section-block"><h3>Анамнез</h3><p class="muted">${esc(p.notes||'Не заповнено')}</p></div><div class="section-block"><div class="card-heading"><h3>Історія лікування</h3>${button('new-record','Додати','plus','small')}</div><div class="stack">${records.map(r=>`<div class="record"><small>${esc(dateLabel(r.date))} · ${esc(dname(r.doctor))}</small><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p><p>Рецепт: ${esc(r.rx||'—')}</p><p>Вартість: ${money(r.amount)}</p>${button('edit-record','Редагувати','','small',`data-id="${esc(r.id)}` )}</div>`).join('')||empty('Записів лікування ще немає.')}</div></div><div class="actions section-block">${button('edit-patient','Редагувати картку','','small',`data-id="${esc(key)}"`)}${button('patient-appointment','Записати на прийом','calendar','small')}</div>`;
 }else if(tab==='plans'){
  const list=state.plans.filter(x=>x.patient===key);content=`<div class="card-heading"><h3>Плани лікування</h3>${button('new-plan','Створити','plus','small')}</div>${list.map(planCard).join('')||empty('Планів немає.')}`;
 }else if(tab==='documents'){
  content=`<div class="stack"><div class="record"><h3>Форма 043/о</h3><p>Медична картка стоматологічного хворого</p><div class="actions section-block">${button('form043','Заповнити та друкувати','print','small')}</div></div><div class="record"><h3>Пародонтальна карта</h3><p>Вимірювання за зубами та ділянками.</p><div class="actions section-block">${button('perio','Заповнити та друкувати','print','small')}</div></div></div>`;
 }else if(tab==='files'){
  const files=state.files.filter(f=>f.patient===key);content=`<div class="card-heading"><h3>Прикріплені файли</h3><label class="btn small">${icon('upload')} Додати<input class="file-input" id="attachment-input" type="file" multiple></label></div><div class="stack">${files.map(f=>`<div class="record record-head"><div><b>${esc(f.name)}</b><small style="display:block">${esc(f.size)} байт</small></div><div class="actions">${button('download-file','Завантажити','','small',`data-id="${esc(f.id)}"`)}${button('delete-file','Видалити','','small',`data-id="${esc(f.id)}"`)}</div></div>`).join('')||empty('Файлів ще немає.')}</div>`;
 }else{
  const list=state.invoices.filter(i=>i.patient===key);content=`<div class="card-heading"><h3>Рахунки пацієнта</h3>${button('new-invoice','Новий рахунок','plus','small')}</div>${list.map(i=>`<div class="record record-head"><div><b>${esc(i.number)} · ${money(i.amount)}</b><p>${esc(i.description)}</p></div>${pill(i.status)}</div>`).join('')||empty('Рахунків немає.')}`;
 }
 modal(p.name,`<div class="tabs">${tabs.map(([v,n])=>`<button class="tab ${v===tab?'active':''}" data-action="patient-tab" data-tab="${v}">${n}</button>`).join('')}</div>${content}`,true);
}
function openRecord(key=''){const r=lookup('records',key)||{};formModal('Запис лікування','record',selectField('Лікар','doctor',state.doctors,r.doctor)+field('Дата','date','date',r.date||today)+field('Назва / процедура','title','text',r.title)+field('Вартість, ₴','amount','number',r.amount||0,true,'min="0" step="0.01"')+area('Опис лікування','text',r.text,true)+area('Рецепт','rx',r.rx),key)}
function open043(){
 const p=lookup('patients',activePatient);if(!p)return;const f=p.form043||{};
 const latest=state.records.filter(r=>r.patient===p.id).at(-1);
 const plan=state.plans.filter(r=>r.patient===p.id).at(-1);
 formModal('Форма 043/о · заповнення','form043',field('Номер картки','cardNumber','text',f.cardNumber||p.id)+field('Стать','sex','text',f.sex,false)+field('ПІБ','name','text',p.name)+field('Дата народження','birth','date',p.birth)+field('Адреса','address','text',f.address,false)+field('Місце роботи','work','text',f.work,false)+field('Сімейний стан','family','text',f.family,false)+field('Дата звернення','date','date',f.date||today)+field('Лікар','doctorName','text',f.doctorName||((latest||plan)?dname((latest||plan).doctor):''))+area('Скарги','complaints',f.complaints)+area('Анамнез захворювання та життя','anamnesis',f.anamnesis||p.notes)+area('Об’єктивний огляд / зубна формула','exam',f.exam||plan?.exam)+area('Діагноз','diagnosis',f.diagnosis)+area('План і проведене лікування','treatment',f.treatment||[plan?.description,latest?.text].filter(Boolean).join('\n')));
}
function print043(){
 const p=lookup('patients',activePatient),f=p?.form043;if(!f)return;
 printDoc('Медична картка стоматологічного хворого · чернетка 043/о',[
 ['ПІБ',f.name],['Дата народження',dateLabel(f.birth)],['Адреса',f.address],['Місце роботи',f.work],['Сімейний стан',f.family],['Дата звернення',dateLabel(f.date)],['Скарги',f.complaints],['Анамнез',f.anamnesis],['Об’єктивний огляд / зубна формула',f.exam],['Діагноз',f.diagnosis],['План і проведене лікування',f.treatment],['Лікар',f.doctorName]]);
}
function openPerio(){
 const data=state.perio.find(x=>x.patient===activePatient)?.teeth||{};
 window.perioDraft=JSON.parse(JSON.stringify(data));
 modal('Пародонтальна карта',`<form id="perio-form"><p class="muted">Вкажіть глибину зондування в мм для кожної ділянки зуба.</p><div class="form-stack section-block"><label>Зуб (FDI)<select id="perio-tooth">${[...Array.from({length:8},(_,i)=>18-i),...Array.from({length:8},(_,i)=>21+i),...Array.from({length:8},(_,i)=>48-i),...Array.from({length:8},(_,i)=>31+i)].map(n=>`<option>${n}</option>`).join('')}</select></label><div id="perio-fields"></div></div><div class="form-actions"><button type="button" class="btn" data-action="print-perio">Друк</button><button class="btn primary" type="submit">Зберегти</button></div></form>`,true);
 document.getElementById('perio-tooth').dataset.previous=document.getElementById('perio-tooth').value;
 drawPerio();
}
function drawPerio(){const tooth=document.getElementById('perio-tooth').value, v=window.perioDraft[tooth]||{};document.getElementById('perio-fields').innerHTML=`<div class="perio-grid">${['ЩМ','ЩЦ','ЩД','ЯМ','ЯЦ','ЯД'].map((n,i)=>`<label>${n}<input type="number" min="0" max="20" step="1" data-perio="${i}" value="${esc(v[i]??'')}"></label>`).join('')}</div><p class="footnote">Щ — щічна, Я — язикова / піднебінна. М — медіальна, Ц — центральна, Д — дистальна.</p><div class="form-grid section-block">${field('Рухомість (0–3)','mobility','number',v.mobility,false,'min="0" max="3"')}${field('Кровоточивість (ділянки)','bleeding','text',v.bleeding,false)}</div>`;
}
function storePerioFields(){const select=document.getElementById('perio-tooth');if(!select)return;const v=window.perioDraft[select.dataset.previous||select.value]||{};document.querySelectorAll('[data-perio]').forEach(el=>v[el.dataset.perio]=el.value);v.mobility=document.querySelector('#perio-fields [name=mobility]').value;v.bleeding=document.querySelector('#perio-fields [name=bleeding]').value;if(Object.values(v).some(x=>x!==''))window.perioDraft[select.dataset.previous||select.value]=v}
function savePerio(){storePerioFields();let item=state.perio.find(x=>x.patient===activePatient);if(!item){item={patient:activePatient};state.perio.push(item)}item.teeth=window.perioDraft;save()}
function printPerio(){savePerio();const teeth=window.perioDraft;printDoc('Пародонтальна карта · '+pname(activePatient),Object.entries(teeth).sort((a,b)=>Number(a[0])-Number(b[0])).map(([n,v])=>['Зуб '+n,`ЩМ / ЩЦ / ЩД / ЯМ / ЯЦ / ЯД: ${[0,1,2,3,4,5].map(i=>v[i]||'—').join(' / ')}. Рухомість: ${v.mobility||'—'}. Кровоточивість: ${v.bleeding||'—'}`]))}
function printDoc(title,rows){modal('Попередній перегляд',`<div class="no-print actions" style="margin-bottom:15px"><button class="btn primary" data-action="print-now">${icon('print')} Друкувати</button></div><div id="print-sheet"><h1 style="font-size:22px">${esc(title)}</h1><p class="footnote">${esc(state.clinic)} · ${esc(dateLabel(today))}</p>${rows.map(([a,b])=>`<p style="margin:12px 0;white-space:pre-wrap"><b>${esc(a)}:</b> ${esc(b||'—')}</p>`).join('')}<p style="margin-top:30px">Підпис лікаря ____________________</p></div>`,true)}
const dbOpen=()=>new Promise((resolve,reject)=>{const req=indexedDB.open('dental-demo-files',1);req.onupgradeneeded=()=>req.result.createObjectStore('files');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
async function fileStore(mode,key,value){const db=await dbOpen();return new Promise((resolve,reject)=>{const tx=db.transaction('files',mode==='get'?'readonly':'readwrite'),store=tx.objectStore('files'),req=mode==='put'?store.put(value,key):mode==='delete'?store.delete(key):store.get(key);let result;req.onsuccess=()=>result=req.result;tx.oncomplete=()=>{db.close();resolve(result)};tx.onerror=()=>{db.close();reject(tx.error)};tx.onabort=()=>reject(tx.error)})}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function openStock(){formModal('Новий товар','stock',field('Назва','name')+field('Одиниця','unit','text','шт.')+field('Кількість','quantity','number',0,true,'min="0" step="0.01"')+field('Склад','warehouse','text','Основний'))}
function openMove(){if(!state.stock.length){toast('Спочатку додайте товар');return}formModal('Рух товару','movement',selectField('Товар','stock',state.stock,'')+`<label>Операція<select name="type"><option>Оприбуткування</option><option>Списання</option><option>Переміщення</option></select></label>`+field('Кількість','quantity','number',1,true,'min="0.01" step="0.01"')+field('Склад призначення (для переміщення)','destination','text','',false)+field('Дата','date','date',today))}
function exportStock(){const quote=v=>'"'+String(v).replace(/"/g,'""')+'"';const csv=['name,unit,quantity,warehouse',...state.stock.map(s=>[s.name,s.unit,s.quantity,s.warehouse].map(quote).join(','))].join('\n');downloadBlob(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}),'stock.csv')}
function parseCSV(text){let rows=[],row=[],cell='',quoted=false;const s=text.replace(/^\uFEFF/,'');for(let i=0;i<s.length;i++){let c=s[i];if(c==='"'){if(quoted&&s[i+1]==='"'){cell+='"';i++}else quoted=!quoted}else if(c===','&&!quoted){row.push(cell);cell=''}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&s[i+1]==='\n')i++;row.push(cell);if(row.some(Boolean))rows.push(row);row=[];cell=''}else cell+=c}if(quoted)throw Error('Незакриті лапки');row.push(cell);if(row.some(Boolean))rows.push(row);return rows}
function changeMonth(n){const d=new Date(calMonth+'-01T12:00:00');d.setMonth(d.getMonth()+n);calMonth=dateKey(d).slice(0,7);selectedDate=calMonth+'-01';render()}
async function action(name,key,el){
 switch(name){
 case 'close':closeModal();break;
 case 'new-patient':openPatientForm();break;
 case 'edit-patient':openPatientForm(key);break;
 case 'patient':patientModal(key);break;
 case 'patient-tab':patientModal(activePatient,el.dataset.tab);break;
 case 'new-appointment':openAppointment();break;
 case 'patient-appointment':openAppointment();break;
 case 'edit-appointment':openAppointment(key);break;
 case 'select-day':selectedDate=el.dataset.date;render();break;
 case 'prev-month':changeMonth(-1);break;
 case 'next-month':changeMonth(1);break;
 case 'go-today':selectedDate=today;calMonth=today.slice(0,7);render();break;
 case 'doctor-calendar':doctorFilter=key;navigate('calendar');break;
 case 'doctor-patients':{const ids=new Set(state.appointments.filter(a=>a.doctor===key&&a.status!=='Скасовано').map(a=>a.patient));const list=state.patients.filter(p=>ids.has(p.id));modal('Пацієнти · '+dname(key),patientTable(list),true);break}
 case 'new-doctor':openDoctor();break;
 case 'edit-doctor':openDoctor(key);break;
 case 'new-service':openService();break;
 case 'edit-service':openService(key);break;
 case 'new-plan':openPlan();break;
 case 'edit-plan':openPlan(key);break;
 case 'plan-invoice':{const p=lookup('plans',key);if(p)openInvoice(p.patient,p.amount,p.description,p.doctor);break}
 case 'new-invoice':openInvoice();break;
 case 'pay-invoice':{const i=lookup('invoices',key);if(i){i.status='Сплачено';save();render();toast('Оплату зафіксовано')}break}
 case 'print-invoice':{const i=lookup('invoices',key);if(i)printDoc('Рахунок '+i.number,[['Пацієнт',pname(i.patient)],['Дата',dateLabel(i.date)],['Лікар',dname(i.doctor)],['Послуга',i.description],['Сума',money(i.amount)],['Статус',i.status]]);break}
 case 'edit-record':openRecord(key);break;
 case 'new-record':if(!state.doctors.length){toast('Спочатку додайте лікаря');break}openRecord();break;
 case 'form043':open043();break;
 case 'perio':openPerio();break;
 case 'print-perio':if(document.getElementById('perio-form').reportValidity())printPerio();break;
 case 'print-now':window.print();break;
 case 'new-stock':openStock();break;
 case 'move-stock':openMove();break;
 case 'export-stock':exportStock();break;
 case 'import-stock':{const input=document.createElement('input');input.type='file';input.accept='.csv,text/csv';input.onchange=async()=>{try{const rows=parseCSV(await input.files[0].text());if(rows.shift()?.join(',')!=='name,unit,quantity,warehouse')throw Error('Очікується заголовок name,unit,quantity,warehouse');const items=rows.map(r=>{if(r.length!==4||!r[0].trim()||!r[1].trim()||!r[3].trim()||r[2].trim()===''||!Number.isFinite(Number(r[2]))||Number(r[2])<0)throw Error('Некоректний рядок CSV');return {id:id(),name:r[0],unit:r[1],quantity:Number(r[2]),warehouse:r[3]}});state.stock.push(...items);save();render();toast('Імпортовано: '+items.length)}catch(e){toast(e.message||'Помилка імпорту')}};input.click();break}
 case 'download-file':{try{const f=state.files.find(x=>x.id===key),blob=await fileStore('get',key);if(f&&blob)downloadBlob(blob,f.name);else toast('Файл не знайдено')}catch{toast('Не вдалося відкрити файл')}break}
 case 'delete-file':{if(!confirm('Видалити цей файл із картки?'))break;try{await fileStore('delete',key);state.files=state.files.filter(f=>f.id!==key);save();patientModal(activePatient,'files');toast('Файл видалено')}catch{toast('Не вдалося видалити файл')}break}
 }
}
document.addEventListener('click',e=>{
 const nav=e.target.closest('[data-nav]');if(nav){e.preventDefault();closeModal();activePatient='';navigate(nav.dataset.nav);return}
 const el=e.target.closest('[data-action]');if(el){e.preventDefault();action(el.dataset.action,el.dataset.id||'',el)}
});
document.addEventListener('input',e=>{
 if(e.target.id==='patient-search'){patientSearch=e.target.value;const list=state.patients.filter(p=>(p.name+' '+p.phone).toLowerCase().includes(patientSearch.toLowerCase()));document.getElementById('patient-results').innerHTML=patientTable(list);e.target.nextElementSibling.textContent='Знайдено '+list.length}
});
document.addEventListener('change',async e=>{
 const el=e.target;
 if(el.id==='stats-period'){statsPeriod=el.value;render()}
 if(el.id==='doctor-filter'){doctorFilter=el.value;render()}
 if(el.id==='perio-tooth'){storePerioFields();el.dataset.previous=el.value;drawPerio()}
 if(el.name==='service'&&el.closest('#entry-form')?.dataset.kind==='invoice'){const s=lookup('services',el.value),form=el.form;if(s){form.elements.amount.value=s.price;form.elements.description.value=s.name}}
 if(el.id==='attachment-input'){
  const patient=activePatient;let count=0;
  try{for(const file of el.files){const key=id();await fileStore('put',key,file);state.files.push({id:key,patient,name:file.name,size:file.size});count++}save();patientModal(patient,'files');toast('Додано файлів: '+count)}catch{save();patientModal(patient,'files');toast('Не вдалося зберегти всі файли')}
 }
});
document.addEventListener('submit',e=>{
 const form=e.target;if(form.id==='settings-form'){e.preventDefault();state.clinic=new FormData(form).get('clinic');save();document.querySelector('.clinic strong').textContent=state.clinic;toast('Збережено');return}
 if(form.id==='perio-form'){e.preventDefault();savePerio();patientModal(activePatient,'documents');toast('Карту збережено');return}
 if(form.id!=='entry-form')return;e.preventDefault();
 const data=Object.fromEntries(new FormData(form)),kind=form.dataset.kind,key=form.dataset.id;
 const collections={patient:'patients',appointment:'appointments',doctor:'doctors',service:'services',plan:'plans',record:'records',invoice:'invoices',stock:'stock'};
 if(kind==='form043'){const p=lookup('patients',activePatient);p.form043=data;save();print043();toast('Форму збережено');return}
 if(kind==='movement'){
  const s=lookup('stock',data.stock),q=Number(data.quantity);
  if(!s||q<=0)return;
  if(data.type!=='Оприбуткування'&&q>Number(s.quantity)){toast('Недостатньо товару на складі');return}
  if(data.type==='Переміщення'&&(!data.destination.trim()||data.destination.trim()===s.warehouse)){toast('Вкажіть інший склад призначення');return}
  if(data.type==='Оприбуткування')s.quantity=Number(s.quantity)+q;else s.quantity=Number(s.quantity)-q;
  if(data.type==='Переміщення'){const dest=data.destination.trim();let target=state.stock.find(x=>x.name===s.name&&x.unit===s.unit&&x.warehouse===dest);if(!target){target={id:id(),name:s.name,unit:s.unit,warehouse:dest,quantity:0};state.stock.push(target)}target.quantity=Number(target.quantity)+q}
  state.movements.push({date:data.date,name:s.name,type:data.type,quantity:q,warehouse:s.warehouse+(data.type==='Переміщення'?' → '+data.destination.trim():'')});
 }else{
  const collection=collections[kind];if(!collection)return;
  if(kind==='appointment'){
   const minutes=t=>{const [h,m]=t.split(':').map(Number);return h*60+m},start=minutes(data.time),end=start+Number(data.duration);
   if(end>1440){toast('Прийом має завершитися до кінця дня');return}
   if(data.status!=='Скасовано'&&state.appointments.some(a=>a.id!==key&&a.doctor===data.doctor&&a.date===data.date&&a.status!=='Скасовано'&&start<minutes(a.time)+Number(a.duration)&&end>minutes(a.time))){toast('У лікаря вже є запис на цей час');return}
   data.duration=Number(data.duration);
  }
  if('price' in data)data.price=Number(data.price);
  if('amount' in data)data.amount=Number(data.amount);
  if('quantity' in data)data.quantity=Number(data.quantity);
  if(kind==='record')data.patient=activePatient;
  if(kind==='invoice'){data.number='РХ-'+String(state.invoices.length+1).padStart(4,'0');data.status='Очікує'}
  if(key){const item=lookup(collection,key);if(item)Object.assign(item,data)}else state[collection].push({id:id(),...data});
 }
 save();closeModal();render();toast('Збережено');
 if(kind==='record')patientModal(activePatient,'history');
});
document.getElementById('close-modal').innerHTML=icon('close');
document.getElementById('close-modal').onclick=closeModal;
document.getElementById('backdrop').addEventListener('click',e=>{if(e.target.id==='backdrop')closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeModal();document.getElementById('sidebar').classList.remove('open')}});
document.getElementById('menu-toggle').innerHTML=icon('menu');
document.getElementById('menu-toggle').onclick=()=>document.getElementById('sidebar').classList.toggle('open');
document.querySelector('.workspace').addEventListener('click',e=>{if(!e.target.closest('#menu-toggle'))document.getElementById('sidebar').classList.remove('open')});
document.getElementById('quick-search').innerHTML=icon('search');
document.getElementById('quick-search').onclick=()=>{patientSearch='';activePatient='';navigate('patients');document.getElementById('patient-search').focus()};
document.getElementById('brand-icon').innerHTML=icon('tooth');
document.getElementById('clinic-icon').innerHTML=icon('clinic');
document.querySelector('.clinic strong').textContent=state.clinic;
document.getElementById('navigation').innerHTML=navItems.map(([v,i,n])=>`<a class="nav-item" href="#${v}" data-nav="${v}">${icon(i)}<span>${n}</span></a>`).join('');
window.addEventListener('hashchange',()=>navigate(location.hash.slice(1)));
navigate(location.hash.slice(1)||'dashboard');
