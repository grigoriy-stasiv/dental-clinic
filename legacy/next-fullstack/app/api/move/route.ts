import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { database } from '@/lib/mongodb';
import { failure, unavailable } from '@/lib/api';
export async function POST(request:Request) {
 const data=await request.json().catch(()=>null);
 if(!data || !['Оприбуткування','Списання','Переміщення'].includes(data.type) || !Number.isFinite(data.quantity) || data.quantity<=0 || !data.stock || !data.date) return failure('Некоректна операція');
 try {
  const db=await database(), stock=db.collection('stock');
  const item=await stock.findOne({id:data.stock});
  if(!item) return failure('Товар не знайдено',404);
  if(data.type==='Переміщення' && (!data.destination?.trim()||data.destination.trim()===item.warehouse)) return failure('Вкажіть інший склад');
  const result=await stock.updateOne(
   data.type==='Оприбуткування'?{id:data.stock}:{id:data.stock,quantity:{$gte:data.quantity}},
   {$inc:{quantity:data.type==='Оприбуткування'?data.quantity:-data.quantity}});
  if(!result.matchedCount) return failure('Недостатньо товару');
  if(data.type==='Переміщення') {
   const target={name:item.name,unit:item.unit,warehouse:data.destination.trim()};
   await stock.updateOne(target,{$inc:{quantity:data.quantity},$setOnInsert:{id:randomUUID(),...target}},{upsert:true});
  }
  const movement={id:randomUUID(),date:data.date,name:item.name,type:data.type,quantity:data.quantity,warehouse:item.warehouse+(data.type==='Переміщення'?' → '+data.destination.trim():'')};
  await db.collection('movements').insertOne(movement);
  return NextResponse.json(movement,{status:201});
 } catch {return unavailable();}
}
