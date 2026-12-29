import { database } from '@/lib/mongodb';
import { failure, unavailable } from '@/lib/api';
import { Binary } from 'mongodb';
type Context={params:Promise<{id:string}>};
export const runtime='nodejs';
export async function GET(_:Request,{params}:Context) {
 const {id}=await params;
 try {
  const db=await database(), file=await db.collection('files').findOne({id});
  if(!file) return failure('Файл не знайдено',404);
  const content=file.content instanceof Binary ? file.content.buffer : file.content;
  return new Response(new Uint8Array(content),{headers:{'Content-Type':'application/octet-stream','Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(String(file.name))}});
 } catch {return unavailable();}
}
export async function DELETE(_:Request,{params}:Context) {
 const {id}=await params;
 try {const db=await database();const result=await db.collection('files').deleteOne({id});return result.deletedCount ? Response.json({ok:true}) : failure('Файл не знайдено',404);}
 catch {return unavailable();}
}
