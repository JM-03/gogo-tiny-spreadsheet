import f from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const D=['#DIV/0!'],V=['#VALUE!'],F=['#REF!'],G=['#NAME?'],A=['#N/A'],U=['#NUM!'],C=['#CIRC!'];
const E=v=>Array.isArray(v)&&typeof v[0]==='string';
let m;
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function P(src){
const ts=[];TOK.lastIndex=0;
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
let i=0;
const op=v=>ts[i]?.[5]===v;
const bin=(nx,ops)=>()=>{let a=nx();while(ops.includes(ts[i]?.[5]))a=[6,ts[i++][5],a,nx()];return a};
const prim=()=>{
const t=ts[i++];
if(t[1])return[0,+t[1]];
if(t[2])return[0,t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[p,q]=t[3].replaceAll('$','').split(':'),a=at(p);if(q===undefined)return[2,a[0],a[1],a[0],a[1],1];const b=at(q);return[2,Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]}
if(t[4]){const w=t[4].toUpperCase();if(op('(')){const a=[];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return[1,w,a]}if(w==='TRUE'||w==='FALSE')return[0,w==='TRUE'];return[3,w]}
const e=cmp();i++;return e;
};
const un=()=>(op('-')||op('+')?[4,ts[i++][5],un()]:prim());
const pct=()=>{let a=un();for(;op('%');i++)a=[5,0,a];return a};
let cmp=pct;for(const o of[['^'],['*','/'],['+','-'],['&'],['=','<>','<','>','<=','>=']])cmp=bin(cmp,o);
return cmp();
}
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const NUMRE=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>typeof v==='number'?v:v===null?0:E(v)?v:typeof v==='boolean'?+v:(m=NUMRE.exec(v))?m[2]==='%'?+m[1]/100:+m[1]:V;
const S=v=>typeof v==='string'?v:v===null?'':E(v)?v:typeof v==='boolean'?(v?'TRUE':'FALSE'):+v.toPrecision(15)+'';
const B=v=>typeof v==='boolean'?v:E(v)?v:v===null?false:typeof v==='number'?v!==0:({TRUE:true,FALSE:false}[v.toUpperCase()]??V);
const T=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const d=v=>v===0?0:v===1?'':false;
const o=(a,b)=>{
if(a===null)a=d(T(b));
if(b===null)b=d(T(a));
const q=T(a)-T(b);
if(q)return q<0?-1:1;
if(T(a)===1)return(a=a.toLowerCase())<(b=b.toLowerCase())?-1:a>b?1:0;
const x=Number(a),y=Number(b);
return x<y?-1:x>y?1:0;
};
const Z=x=>Number.isFinite(x)?x:U;
const X=v=>E(v)?v:Math.trunc(v);
function W(text){
const cells=new Map(),order=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=at(ref),x={k:r*32+c};
if(s[0]==='='){x.ast=P(s.slice(1));order.push([ref,c,r])}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(x.k,x);
}
const forms=[...cells.values()].filter(x=>x.ast);
forms.forEach((x,i)=>x.i=i);
const deps=forms.map(f=>{
const out=new Set();
const walk=n=>{
if(n[0]===2){for(let r=n[2];r<=n[4];r++)for(let c=n[1];c<=n[3];c++){const g=cells.get(r*32+c);if(g&&g.ast)out.add(g.i)}}
else if(n[0]===6){walk(n[2]);walk(n[3])}
else if(n[0]===4||n[0]===5)walk(n[2]);
else if(n[0]===1)for(const a of n[2])walk(a);
};
walk(f.ast);
return[...out];
});
const circ=new Set();
{
const ix=[],lo=[],st=[],on=[];
let n=0;
const visit=v=>{
ix[v]=lo[v]=n++;st.push(v);on[v]=true;
for(const w of deps[v]){const u=ix[w]===undefined?(visit(w),lo[w]):ix[w];if(on[w])lo[v]=Math.min(lo[v],u)}
if(lo[v]===ix[v]){
let w;const c=[];
do{w=st.pop();on[w]=false;c.push(w)}while(w!==v);
if(c.length>1||deps[v].includes(v))for(const x of c)circ.add(forms[x].k);
}
};
for(let v=0;v<forms.length;v++)if(ix[v]===undefined)visit(v);
}
const $=(c,r)=>{
const x=cells.get(r*32+c);
if(!x)return null;
if(!x.ast)return x.v;
if(circ.has(x.k))return C;
if(x.v===undefined){const v=e(x.ast);x.v=v===null?0:v}
return x.v;
};
const Q=n=>{const o=[];for(let r=n[2];r<=n[4];r++)for(let c=n[1];c<=n[3];c++)o.push($(c,r));return o};
const M=a=>{
const o=[];
for(const x of a){
if(x[0]===2){for(const v of Q(x)){if(E(v))return v;if(typeof v==='number')o.push(v)}}
else{const v=N(e(x));if(E(v))return v;o.push(v)}
}
return o;
};
const K=(v,l,t)=>{
let f=-1;
for(let k=0;k<l.length;k++){
const x=l[k];
if(x==null||E(x)||E(v)||T(x)!==T(v))continue;
const q=o(x,v);
if(t===0){if(q===0)return k}
else if(t===1?q<=0:q>=0)f=k;
else break;
}
return f;
};
const sm=(a,d)=>{const x=M(a);if(E(x))return x;const s=x.reduce((s,v)=>s+v,0);return d?x.length?Z(s/x.length):D:Z(s)};
const ex=(a,h)=>{const x=M(a);return E(x)?x:x.reduce((m,v)=>h?v>m?v:m:v<m?v:m,x.length?x[0]:0)};
const ck=(a,l,h,f)=>a.length<l||a.length>h?V:f(a);
const side=(a,l)=>{
const t=S(e(a[0]));if(E(t))return t;
const n=a.length===2?X(N(e(a[1]))):1;
if(E(n))return n;
if(n<0)return V;
return l?t.slice(0,n):n===0?'':t.slice(-n);
};
const part=(a,k)=>{
let n=N(e(a[0]));if(E(n))return n;
if((n=Math.floor(n))<61||n>2958465)return U;
const t=new Date((n-25569)*864e5);
return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()][k];
};
const Fn={
SUM:a=>sm(a,0),
AVERAGE:a=>sm(a,1),
MIN:a=>ex(a,0),
MAX:a=>ex(a,1),
COUNT(a){let n=0;for(const x of a){if(x[0]===2){for(const v of Q(x))if(typeof v==='number')n++;continue}const v=e(x);n+=typeof v==='number'||typeof v==='boolean'||typeof v==='string'&&!E(N(v))?1:0}return n},
IF:a=>ck(a,2,3,a=>{const c=B(e(a[0]));if(E(c))return c;if(c)return e(a[1]);return a.length===3?e(a[2]):false}),
VLOOKUP:a=>ck(a,3,4,a=>{
const v=e(a[0]);if(E(v))return v;if(v===null)return A;
const q=a[1];if(q[0]!==2)return V;
const col=X(N(e(a[2])));if(E(col))return col;
const ap=a.length===4?B(e(a[3])):true;if(E(ap))return ap;
if(col<1)return V;
if(col>q[3]-q[1]+1)return F;
const k=K(v,Q([0,q[1],q[2],q[1],q[4]]),ap?1:0);
if(k<0)return A;
return $(q[1]+col-1,q[2]+k);
}),
INDEX:a=>ck(a,2,3,a=>{
const q=a[0];if(q[0]!==2)return V;
let row=X(N(e(a[1])));if(E(row))return row;
let col=1;
if(a.length===3){col=X(N(e(a[2])));if(E(col))return col}
else if(q[2]===q[4]&&q[3]>q[1]){col=row;row=1}
if(row<1||col<1)return V;
if(row>q[4]-q[2]+1||col>q[3]-q[1]+1)return F;
return $(q[1]+col-1,q[2]+row-1);
}),
MATCH:a=>ck(a,2,3,a=>{
const v=e(a[0]);if(E(v))return v;if(v===null)return A;
const q=a[1];if(q[0]!==2)return V;
let t=1;
if(a.length===3){t=X(N(e(a[2])));if(E(t))return t;t=Math.sign(t)}
if(q[2]!==q[4]&&q[1]!==q[3])return A;
const k=K(v,Q(q),t);
return k<0?A:k+1;
}),
CONCAT(a){let s='';for(const x of a){for(const v of x[0]===2?Q(x):[e(x)]){const t=S(v);if(E(t))return t;s+=t}}return s},
LEFT:a=>ck(a,1,2,a=>side(a,1)),
RIGHT:a=>ck(a,1,2,a=>side(a,0)),
LEN:a=>ck(a,1,1,a=>{const t=S(e(a[0]));return E(t)?t:t.length}),
DATE:a=>ck(a,3,3,a=>{
const p=a.map(x=>X(N(e(x))));for(const v of p)if(E(v))return v;
const[y,m,d]=p;
if(y<1900||y>9999)return U;
const s=Date.UTC(y,m-1,1)/864e5+25568+d;
if(!(s>=61&&s<=2958465))return U;
return s;
}),
YEAR:a=>ck(a,1,1,a=>part(a,0)),
MONTH:a=>ck(a,1,1,a=>part(a,1)),
DAY:a=>ck(a,1,1,a=>part(a,2)),
};
function e(n){
const k=n[0];
if(k===0)return n[1];
if(k===2)return n[5]?$(n[1],n[2]):V;
if(k===3)return G;
if(k===4){const v=e(n[2]);if(n[1]==='+')return v;const x=N(v);return E(x)?x:x===0?0:-x}
if(k===5){const x=N(e(n[2]));return E(x)?x:x/100}
if(k===1)return Object.hasOwn(Fn,n[1])?Fn[n[1]](n[2]):G;
const op=n[1],a=e(n[2]),b=e(n[3]);
if(op==='&'){const s=S(a),t=S(b);return E(s)?s:E(t)?t:s+t}
if('<=>'.includes(op[0])){
if(E(a))return a;if(E(b))return b;
const q=o(a,b);
return op==='='?q===0:op==='<>'?q!==0:op==='<'?q<0:op==='>'?q>0:op==='<='?q<=0:q>=0;
}
const x=N(a);if(E(x))return x;
const y=N(b);if(E(y))return y;
if(op==='^'){if(x===0&&y===0)return U;if(x===0&&y<0)return D;const p=Math.pow(x,y);return Number.isNaN(p)?U:Z(p)}
return{'+':Z(x+y),'-':Z(x-y),'*':Z(x*y),'/':y===0?D:Z(x/y)}[op];
}
return order.map(([f,c,r])=>{const v=$(c,r);return f+'\t'+(E(v)?v[0]:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):v+'')+'\n'}).join('');
}
for(const id of f.readdirSync(I).sort())f.mkdirSync(O+'/'+id,{recursive:true}),f.writeFileSync(O+'/'+id+'/values.txt',W(f.readFileSync(I+'/'+id+'/workbook.txt','utf8')));
