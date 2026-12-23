(async function(){
'use strict';const api=window.WartaAdmin;const msg=document.getElementById('message');
function show(text,error=false){msg.textContent=text;msg.className='status'+(error?' error':'')}
try{const p=await api.guard();api.bindLogout();document.getElementById('welcome').textContent=p.display_name||p.role;
const rows=await api.rest('articles',{query:'?select=id,status,created_at&order=created_at.desc&limit=1000'});
document.getElementById('total').textContent=rows.length;
document.getElementById('published').textContent=rows.filter(x=>x.status==='published').length;
document.getElementById('draft').textContent=rows.filter(x=>x.status==='draft').length;
show('Dashboard siap digunakan.');}catch(e){show(e.message,true)}
})();
