import { NextResponse } from 'next/server';
import { database } from '@/lib/mongodb';
import { collectionName, failure, unavailable, validData } from '@/lib/api';
type Context={params:Promise<{collection:string;id:string}>};
export async function PATCH(request:Request,{params}:Context) {
 const {collection,id}=await params;
 if(!collectionName(collection)) return failure('Розділ не знайдено',404);
 let data:Record<string,unknown>;
 try {data=await request.json();} catch {return failure('Некоректні дані');}
 if(!data || typeof data!=='object') return failure('Некоректні дані');
 try {
  const db=await database(), col=db.collection(collection);
  const current=await col.findOne({id});
  if(!current) return failure('Запис не знайдено',404);
  const {_id:unused,id:ignored,...changes}=data;
  const merged={...current,...changes};
  if(!validData(collection,merged)) return failure('Заповніть обов’язкові поля');
  if(collection==='appointments' && merged.status!=='Скасовано') {
   const minutes=(t:string)=>{const [h,m]=t.split(':').map(Number);return h*60+m};
   const start=minutes(String(merged.time)),end=start+Number(merged.duration);
   if(!Number.isFinite(start)||Number(merged.duration)<5||end>1440) return failure('Некоректний час прийому');
   const others=await col.find({id:{$ne:id},doctor:merged.doctor,date:merged.date,status:{$ne:'Скасовано'}}).toArray();
   if(others.some(a=>start<minutes(a.time)+Number(a.duration)&&end>minutes(a.time))) return failure('У лікаря вже є запис на цей час');
  }
  await col.updateOne({id},{$set:changes});
  return NextResponse.json({...merged,id,_id:undefined});
 } catch {return unavailable();}
}
