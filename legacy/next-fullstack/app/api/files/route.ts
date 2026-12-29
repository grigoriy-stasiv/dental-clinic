import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { database } from '@/lib/mongodb';
import { failure, unavailable } from '@/lib/api';
export const runtime='nodejs';
export async function POST(request:Request) {
 const form=await request.formData().catch(()=>null), file=form?.get('file'), patient=form?.get('patient');
 if(!(file instanceof File)||typeof patient!=='string'||!patient) return failure('Оберіть файл і пацієнта');
 if(file.size>8*1024*1024) return failure('Максимальний розмір файлу 8 МБ');
 try {
  const db=await database(), meta={id:randomUUID(),patient,name:file.name,size:file.size,type:file.type || 'application/octet-stream'};
  await db.collection('files').insertOne({...meta,content:Buffer.from(await file.arrayBuffer())});
  return NextResponse.json(meta,{status:201});
 } catch {return unavailable();}
}
