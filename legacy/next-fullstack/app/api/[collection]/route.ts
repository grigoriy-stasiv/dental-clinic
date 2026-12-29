import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { database } from '@/lib/mongodb';
import { collectionName, failure, unavailable, validData } from '@/lib/api';
type Context={params:Promise<{collection:string}>};
export async function POST(request:Request,{params}:Context) {
 const {collection}=await params;
 if(!collectionName(collection)) return failure('Розділ не знайдено',404);
 let data:Record<string,unknown>;
 try {data=await request.json();} catch {return failure('Некоректні дані');}
 if(!data || !validData(collection,data)) return failure('Заповніть обов’язкові поля');
 try {
  const db=await database();
  if(collection==='appointments') {
   const minutes=(t:string)=>{const [h,m]=t.split(':').map(Number);return h*60+m};
   const start=minutes(String(data.time)), end=start+Number(data.duration);
   if(!Number.isFinite(start)||Number(data.duration)<5||end>1440) return failure('Некоректний час прийому');
   const others=await db.collection('appointments').find({doctor:data.doctor,date:data.date,status:{$ne:'Скасовано'}}).toArray();
   if(data.status!=='Скасовано' && others.some(a=>start<minutes(a.time)+Number(a.duration)&&end>minutes(a.time))) return failure('У лікаря вже є запис на цей час');
  }
  const doc={...data,id:randomUUID()};
  if(collection==='invoices') {
   const counter=await db.collection<{_id:string;value:number}>('counters').findOneAndUpdate(
    {_id:'invoice'},{$inc:{value:1}},{upsert:true,returnDocument:'after'});
   Object.assign(doc,{number:'РХ-'+String(counter?.value || 1).padStart(4,'0'),status:'Очікує'});
  }
  await db.collection(collection).insertOne(doc);
  return NextResponse.json(doc,{status:201});
 } catch {return unavailable();}
}
