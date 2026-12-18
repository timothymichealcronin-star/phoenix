const fs=require('fs');
const vm=require('vm');
const file=process.argv[2]||'cheats/cheats.js';
const code=fs.readFileSync(file,'utf8');
function makeStub(){
  const f=function(){return stub};
  const stub=new Proxy(f,{
    get(t,p){ if(p===Symbol.toPrimitive)return()=>''; if(p==='then')return undefined; if(p==='length')return 0; if(p===Symbol.iterator)return function*(){}; if(p===Symbol.toStringTag)return'Object'; return stub;},
    set(){return true},apply(){return stub},construct(){return stub},has(){return true}
  });
  return stub;
}
const stub=makeStub();
const sandbox={
  console,setTimeout,clearTimeout,setInterval,clearInterval,setImmediate,clearImmediate,
  Promise,JSON,Math,Object,Array,String,Number,Boolean,Date,RegExp,Error,TypeError,RangeError,SyntaxError,ReferenceError,EvalError,URIError,AggregateError,Symbol,Map,Set,WeakMap,WeakSet,Proxy,Reflect,
  Uint8Array,Int8Array,Uint16Array,Int16Array,Uint32Array,Int32Array,Float32Array,Float64Array,BigInt64Array,BigUint64Array,ArrayBuffer,DataView,SharedArrayBuffer,Atomics,BigInt,
  TextEncoder,TextDecoder,URL,URLSearchParams,Intl,
  requestAnimationFrame:f=>setTimeout(f,0),cancelAnimationFrame:clearTimeout,
  queueMicrotask:f=>Promise.resolve().then(f),structuredClone:o=>o,parseInt,parseFloat,isNaN,isFinite,
  atob:s=>Buffer.from(s,'base64').toString('binary'),btoa:s=>Buffer.from(s,'binary').toString('base64'),
  innerWidth:1920,innerHeight:1080,devicePixelRatio:1,
  performance:{now:()=>Date.now()},crypto:require('crypto').webcrypto,
  addEventListener(){},removeEventListener(){},dispatchEvent(){return true},
  alert(){},prompt(){return null},confirm(){return false},open(){return stub},close(){},focus(){},blur(){},
  EventTarget:function(){},
  NodeFilter:{SHOW_TEXT:4,SHOW_ELEMENT:1,SHOW_ALL:-1,SHOW_COMMENT:128,SHOW_DOCUMENT:256,SHOW_DOCUMENT_FRAGMENT:1024,SHOW_DOCUMENT_TYPE:512,SHOW_CDATA_SECTION:8,SHOW_PROCESSING_INSTRUCTION:64,SHOW_ENTITY_REFERENCE:16},
};
for(const k of ['window','self','top','parent']) sandbox[k]=sandbox;
const ctx=vm.createContext(sandbox);
for(let i=0;i<60;i++){
  try{ vm.runInContext(code,ctx,{timeout:20000}); console.log('ran ok at iter',i); break; }
  catch(e){
    const m=/([A-Za-z_$][\w$]*) is not defined/.exec((e&&e.message)||'');
    if(m){ sandbox[m[1]]=stub; ctx[m[1]]=stub; continue; }
    console.log('ERR:',(e&&e.name),'|',String(e&&e.message||e).slice(0,300));
    if(e&&e.stack)console.log(e.stack.split('\n').slice(0,4).join('\n'));
    break;
  }
}
const c=sandbox.__cheats;
console.log('__cheats:',c?('keys:'+Object.keys(c)):'none');
if(process.argv[3]==='dump'&&c){
  const seen=new Set();
  const dump=(o,path,depth)=>{
    if(depth>3||!o||(typeof o!=='object'&&typeof o!=='function')||seen.has(o))return;
    seen.add(o);
    for(const k of Object.getOwnPropertyNames(o)){
      try{
        const v=o[k];
        const t=typeof v;
        if(t==='function')console.log(path+'.'+k,'= fn');
        else if(t==='object'&&v)dump(v,path+'.'+k,depth+1);
        else console.log(path+'.'+k,'=',JSON.stringify(v)?.slice(0,120));
      }catch(e){}
    }
  };
  dump(c,'__cheats',0);
}
