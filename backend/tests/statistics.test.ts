import test from 'node:test';
import assert from 'node:assert/strict';
import {inStatsPeriod,appointmentTrend} from '../../frontend/lib/statistics.js';
test('calendar periods include correct boundaries',()=>{
 assert.equal(inStatsPeriod('2025-12-31','year','2026-01-01'),false);
 assert.equal(inStatsPeriod('2026-12-31','year','2026-01-01'),true);
 assert.equal(inStatsPeriod('2026-02-28','month','2026-02-01'),true);
 assert.equal(inStatsPeriod('2026-03-01','month','2026-02-01'),false);
 assert.equal(inStatsPeriod('2026-02-02','day','2026-02-01'),false);
 assert.equal(inStatsPeriod('2020-01-01','all','2026-02-01'),true);
});
test('trends include empty buckets and exclude cancelled appointments',()=>{
 const items=[{date:'2024-02-29',time:'09:30',status:'Підтверджено'},{date:'2024-02-29',time:'10:00',status:'Скасовано'}];
 const month=appointmentTrend(items,'month','2024-02-01');
 assert.equal(month.length,29);assert.equal(month[28].count,1);
 const day=appointmentTrend(items,'day','2024-02-29');
 assert.equal(day.length,24);assert.equal(day[9].count,1);assert.equal(day[10].count,0);
 assert.equal(appointmentTrend(items,'year','2024-01-01').length,12);
 assert.equal(appointmentTrend(items,'all','2024-01-01')[0].count,1);
});
