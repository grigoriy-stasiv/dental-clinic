import { MongoClient } from 'mongodb';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { loadEnvFile } from 'node:process';
try { loadEnvFile('.env.local'); } catch {}
const data = JSON.parse(await readFile(new URL('./seed-data.json',import.meta.url),'utf8'));
const key = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const now=new Date(), tomorrow=new Date(now);tomorrow.setDate(tomorrow.getDate()+1);
const client=new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017',{serverSelectionTimeoutMS:4000});
try {
 await client.connect();
 const db=client.db(process.env.MONGODB_DB || 'dental_clinic');
 for (const name of ['doctors','patients','services','appointments','records','plans','invoices','files','perio','stock','movements']) {
   const docs=data[name] || [];
   if(docs.length) await db.collection(name).bulkWrite(docs.map(d=>({updateOne:{filter:{id:d.id},update:{$setOnInsert:{...d,date:d.date==='TODAY'?key(now):d.date==='TOMORROW'?key(tomorrow):d.date}},upsert:true}})));
 }
 await db.collection('settings').updateOne({id:'clinic'},{$setOnInsert:{id:'clinic',name:'Dental Clinic'}},{upsert:true});
 console.log('Демонстраційні дані додано.');
} finally {await client.close()}
