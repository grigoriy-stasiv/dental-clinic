import { NextResponse } from 'next/server';
import { database } from '@/lib/mongodb';
import { failure, unavailable } from '@/lib/api';
export async function PATCH(request:Request) {
 const data=await request.json().catch(()=>null);
 if(typeof data?.clinic!=='string'||!data.clinic.trim()) return failure('Вкажіть назву клініки');
 try {const db=await database();await db.collection('settings').updateOne({id:'clinic'},{$set:{name:data.clinic.trim()}},{upsert:true});return NextResponse.json({clinic:data.clinic.trim()});}
 catch {return unavailable();}
}
