import {spawn} from 'node:child_process';
export function run(mode){
 const npm=process.platform==='win32'?'npm.cmd':'npm';
 const children=['backend','frontend'].map(app=>spawn(npm,['run',mode,'--workspace','@dental-clinic/'+app],{stdio:'inherit',shell:process.platform==='win32'}));
 let stopping=false;
 const stop=(code=0)=>{if(stopping)return;stopping=true;for(const child of children)child.kill('SIGTERM');process.exitCode=code};
 for(const child of children){child.on('error',()=>stop(1));child.on('exit',code=>stop(code??1))}
 process.on('SIGINT',()=>stop());process.on('SIGTERM',()=>stop());
}
