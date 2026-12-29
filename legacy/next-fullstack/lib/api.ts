import { NextResponse } from 'next/server';
import { collections, type CollectionName } from './types';
export function collectionName(s: string): s is CollectionName { return (collections as readonly string[]).includes(s); }
export function failure(message: string, status=400) { return NextResponse.json({error:message},{status}); }
export function unavailable() { return failure('Не вдалося виконати операцію з MongoDB. Перевірте підключення.',503); }
const required: Record<CollectionName,string[]> = {
 doctors:['name','specialty'], patients:['name','birth','phone'], services:['name','price'],
 appointments:['patient','doctor','date','time','duration','service','status'],
 records:['patient','doctor','date','title','text','amount'], plans:['patient','doctor','date','amount','description'],
 invoices:['patient','doctor','service','date','amount','description'], perio:['patient','teeth'],
 stock:['name','unit','quantity','warehouse'], movements:['date','name','type','quantity','warehouse']
};
export function validData(name:CollectionName, data:Record<string,unknown>) {
 return required[name].every(k => data[k] !== undefined && data[k] !== null && data[k] !== '') &&
 ['price','amount','quantity','duration'].every(k => data[k] === undefined || (typeof data[k]==='number' && Number.isFinite(data[k]) && Number(data[k])>=0));
}
