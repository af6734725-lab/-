const DAYS=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
const fEn=new Intl.DateTimeFormat('en-u-ca-hebrew',{day:'numeric'});
const fHe=new Intl.DateTimeFormat('he-u-ca-hebrew',{month:'long',year:'numeric'});
const fHeD=new Intl.DateTimeFormat('he-u-ca-hebrew',{day:'numeric',month:'long',year:'numeric'});
const O=['','א','ב','ג','ד','ה','ו','ז','ח','ט'],T=['','י','כ','ל','מ','נ','ס','ע','פ','צ'];
function gem(n){let s=n===15?'טו':n===16?'טז':(T[Math.floor(n/10)]||'')+O[n%10];return s.length>1?s.slice(0,-1)+'״'+s.slice(-1):s+'׳'}
const D=s=>new Date(s+'T12:00:00');
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const hday=d=>+fEn.format(d);
function gemYear(y){let n=y%1000,s='';while(n>=400){s+='ת';n-=400}s+=['','ק','ר','ש'][Math.floor(n/100)];n%=100;s+=n===15?'טו':n===16?'טז':(T[Math.floor(n/10)]||'')+O[n%10];return s.length>1?s.slice(0,-1)+'״'+s.slice(-1):s+'׳'}
const fix=s=>s.replace(/\d{4}/,m=>gemYear(+m));
const hmonth=d=>fix(fHe.format(d));
const hfull=d=>gem(hday(d))+' '+fix(fHeD.format(d)).replace(/^\S+\s/,'');
function monthStart(d){while(hday(d)!==1)d=add(d,-1);return d}
function nextMonth(s){let d=add(s,28);while(hday(d)!==1)d=add(d,1);return d}
function prevMonth(s){return monthStart(add(s,-1))}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function normPhone(v){let p=String(v||'').replace(/[\s\-().]/g,'');if(p.startsWith('+972'))p='0'+p.slice(4);else if(p.startsWith('972'))p='0'+p.slice(3);return p}
function validPhone(v){const p=normPhone(v);return /^05[0234589]\d{7}$/.test(p)||/^0(?:[23489]|7[2-9])\d{7}$/.test(p)}
function fmtPhone(v){const p=normPhone(v);return p.length===10?p.slice(0,3)+'-'+p.slice(3):p.length===9?p.slice(0,2)+'-'+p.slice(2):p}
const av=i=>/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(i.photo||'')?`<img class="av" alt="" src="${i.photo}">`:`<span class="av">${esc((i.groom||'?')[0])}</span>`;
