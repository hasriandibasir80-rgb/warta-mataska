(async function(){
'use strict';const api=window.WartaAdmin;const box=document.getElementById('rows');const status=document.getElementById('message');
function notice(t,bad=false){status.textContent=t;status.className='status'+(bad?' error':'')}
try{await api.guard();api.bindLogout();const rows=await api.rest('articles',{query:'?select=id,title,status,created_at,categories(name)&order=created_at.desc&limit=200'});
box.innerHTML=rows.map(a=>`<tr><td>${api.esc(a.title)}</td><td>${api.esc(a.categories?.name||'-')}</td><td><span class="badge ${a.status==='draft'?'draft':''}">${api.esc(a.status)}</span></td><td><a href="editor.html?id=${encodeURIComponent(a.id)}">Edit</a></td></tr>`).join('')||'<tr><td colspan="4">Belum ada artikel. Pilih Tulis Artikel.</td></tr>';notice(`${rows.length} artikel ditampilkan (maksimum 200).`)}catch(e){notice(e.message,true)}
})();
