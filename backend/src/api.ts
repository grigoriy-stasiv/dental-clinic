import { collections, type CollectionName } from './types.js';
import type { Response } from 'express';
import { MongoError } from 'mongodb';
export function collectionName(s:string):s is CollectionName {return (collections as readonly string[]).includes(s)}
export function failure(res:Response,message:string,status=400){return res.status(status).json({error:message})}
export function unavailable(res:Response){return failure(res,'Не вдалося виконати операцію з MongoDB. Перевірте підключення.',503)}

export function operationFailure(res:Response,error:unknown){
 if(error instanceof MongoError)return unavailable(res);
 return failure(res,'Не вдалося виконати операцію. Оновіть список і спробуйте ще раз.',500);
}
