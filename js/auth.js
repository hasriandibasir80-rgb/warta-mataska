/* Warta Mataska: browser-side Supabase Auth and REST client. RLS is the security boundary. */
(function(){
'use strict';
const cfg=window.WARTA_SUPABASE;
const base=cfg?.url, key=cfg?.publishableKey;
const STORE='warta_redaksi_session';
const read=()=>{try{return JSON.parse(sessionStorage.getItem(STORE)||'null')}catch{return null}};
const save=s=>s?sessionStorage.setItem(STORE,JSON.stringify(s)):sessionStorage.removeItem(STORE);
let session=read();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function request(path,{method='GET',body,token,headers={}}={}){
 if(!base||!key)throw Error('Konfigurasi Supabase belum lengkap.');
 const res=await fetch(base+path,{method,headers:{apikey:key,...(token?{Authorization:'Bearer '+token}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{}),...headers},...(body!==undefined?{body:JSON.stringify(body)}:{})});
 const text=await res.text();let data;try{data=text?JSON.parse(text):null}catch{data=text}
 if(!res.ok)throw Error(data?.msg||data?.error_description||data?.message||`HTTP ${res.status}`);
 return data;
}
async function login(email,password){const data=await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}});session=data;save(data);return data}
async function refresh(){if(!session?.refresh_token)throw Error('Sesi login berakhir.');const data=await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.refresh_token}});session=data;save(data);return data}
async function access(){if(!session?.access_token)throw Error('Silakan login terlebih dahulu.');if(session.expires_at&&Date.now()/1000>session.expires_at-60)await refresh();return session.access_token}
async function rest(table,{method='GET',query='',body,returnRows=true}={}){let token=await access();try{return await request('/rest/v1/'+table+query,{method,token,body,headers:method==='GET'?{}:{Prefer:returnRows?'return=representation':'return=minimal'}})}catch(e){if(/JWT expired|invalid JWT|401/i.test(e.message)){await refresh();token=await access();return request('/rest/v1/'+table+query,{method,token,body,headers:method==='GET'?{}:{Prefer:returnRows?'return=representation':'return=minimal'}})}throw e}}
async function profile(){const uid=session?.user?.id;if(!uid)throw Error('Pengguna belum login.');const rows=await rest('profiles',{query:'?select=id,display_name,role&id=eq.'+encodeURIComponent(uid)});if(!rows?.length||!['admin','editor'].includes(rows[0].role))throw Error('Akun belum diberi akses redaksi oleh administrator.');return rows[0]}
async function guard(){try{await access();return await profile()}catch(e){save(null);session=null;location.replace('login.html');throw e}}
async function logout(){try{const token=await access();await request('/auth/v1/logout',{method:'POST',token})}catch{}finally{session=null;save(null);location.replace('login.html')}}
function bindLogout(){document.querySelectorAll('[data-logout]').forEach(el=>el.addEventListener('click',logout))}
window.WartaAdmin={login,logout,guard,profile,rest,esc,bindLogout,hasSession:()=>!!session?.access_token};
})();
