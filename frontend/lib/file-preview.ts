const supported=new Set(['image/jpeg','image/png','image/webp','image/gif','image/bmp','application/pdf']);
const extensions:Record<string,string>={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',bmp:'image/bmp',pdf:'application/pdf'};
export function previewType(name:string,type?:string):string|null{
 const mime=(type||'').split(';')[0].trim().toLowerCase();
 if(supported.has(mime))return mime;
 if(mime&&mime!=='application/octet-stream')return null;
 const extension=name.includes('.')?name.split('.').at(-1)?.toLowerCase():'';
 return extensions[extension||'']||null;
}
