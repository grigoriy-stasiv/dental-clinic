import { NextResponse } from 'next/server';
import { database } from '@/lib/mongodb';
import { collections } from '@/lib/types';
import { unavailable } from '@/lib/api';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET() {
 try {
  const db=await database();
  const entries=await Promise.all([...collections,'files'].map(async name => [
    name, await db.collection(name).find({},{projection:{_id:0,content:0}}).toArray()
  ]));
  const settings=await db.collection('settings').findOne({id:'clinic'});
  return NextResponse.json({...Object.fromEntries(entries),clinic:settings?.name || 'Dental Clinic'});
 } catch { return unavailable(); }
}
