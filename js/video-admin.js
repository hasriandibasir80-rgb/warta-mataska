(async function(){
'use strict';const api=window.WartaAdmin,form=document.getElementById('form'),msg=document.getElementById('message');
const platformNote=document.getElementById('platformNote'),videoList=document.getElementById('videoList');
let original=null,videos=[];
const show=(t,bad=false)=>{msg.textContent=t;msg.className='status'+(bad?' error':'')};
const detectVideo=value=>{
let url;try{url=new URL(String(value||'').trim());}catch(e){return null;}
const host=url.hostname.replace(/^www\.|^m\./,'').toLowerCase();
if(host==='youtube.com'||host==='youtu.be'||host==='youtube-nocookie.com'){
const id=host==='youtu.be'?url.pathname.split('/')[1]:(url.searchParams.get('v')||url.pathname.match(/^\/(?:shorts|live|embed)\/([\w-]{6,})/)?.[1]);
return id?{platform:'youtube',label:'YouTube'}:{platform:'youtube',label:'YouTube',error:'URL YouTube ini tidak memuat ID video. Gunakan URL watch, youtu.be, Shorts, atau Live.'};
}
if(host==='facebook.com'||host==='fb.watch')return{platform:'facebook',label:'Facebook'};
if(host==='instagram.com'){
return /^\/(?:reel|reels|p|tv)\/[\w-]+/.test(url.pathname)?{platform:'instagram',label:'Instagram'}:{platform:'instagram',label:'Instagram',error:'URL Instagram harus berupa URL Reels atau postingan, bukan URL profil.'};
}
if(host==='tiktok.com'){
return /\/video\/\d+/.test(url.pathname)?{platform:'tiktok',label:'TikTok'}:{platform:'tiktok',label:'TikTok',error:'URL TikTok harus URL panjang yang memuat /video/ diikuti nomor.'};
}
if(host==='vt.tiktok.com'||host==='vm.tiktok.com')return{platform:'tiktok',label:'TikTok',error:'Ini URL pendek TikTok. Buka dulu videonya di browser, lalu salin URL panjang yang memuat /video/ diikuti nomor.'};
return null;
};
const updatePlatformNote=()=>{
const value=document.getElementById('videoUrl').value.trim();
if(!value){platformNote.textContent='';return;}
const detected=detectVideo(value);
platformNote.textContent=!detected?'Platform tidak dikenal. Gunakan URL YouTube, Facebook, Instagram, atau TikTok.':detected.error||('Platform terdeteksi: '+detected.label+'.');
};
const renderList=()=>{
videoList.innerHTML=videos.length?videos.map(video=>{
const detected=detectVideo(video.video_url);
return `<div class="field" style="border:1px solid #dce4eb;border-radius:8px;padding:12px"><strong>${api.esc(video.title)}</strong><br><span class="muted">${api.esc(detected?detected.label:'Platform tidak dikenal')} · ${video.status==='published'?'Terbit':'Draf'}</span><br><span class="muted" style="overflow-wrap:anywhere">${api.esc(video.video_url)}</span><div class="actions"><button type="button" class="btn secondary" data-video-edit="${api.esc(video.id)}">Edit</button></div></div>`;
}).join(''):'<p class="muted">Belum ada video tersimpan.</p>';
};
const loadVideos=async()=>{
videos=await api.rest('videos',{query:'?select=*&order=created_at.desc'});
renderList();
};
const resetForm=()=>{
original=null;form.reset();document.getElementById('heading').textContent='Video Baru';updatePlatformNote();
};
try{
await api.guard();api.bindLogout();await loadVideos();
show('Halaman video siap. Tempel URL video dari YouTube, Facebook, Instagram, atau TikTok.');
}catch(e){show(e.message,true);form.querySelector('button[type=submit]').disabled=true;}
document.getElementById('videoUrl').addEventListener('input',updatePlatformNote);
videoList.addEventListener('click',e=>{
const id=e.target.dataset?.videoEdit;if(!id)return;
const video=videos.find(item=>item.id===id);if(!video)return;
original=video;
form.elements.title.value=video.title||'';
form.elements.video_url.value=video.video_url||'';
form.elements.description.value=video.description||'';
form.elements.status.value=video.status||'draft';
document.getElementById('heading').textContent='Edit Video';
updatePlatformNote();
window.scrollTo({top:0,behavior:'smooth'});
});
document.getElementById('newBtn').addEventListener('click',()=>{resetForm();show('Formulir dikosongkan. Siap menambah video baru.');});
form.addEventListener('submit',async e=>{
e.preventDefault();const button=form.querySelector('button[type=submit]');button.disabled=true;
try{
const fd=new FormData(form);
const title=String(fd.get('title')||'').trim();
const videoUrl=String(fd.get('video_url')||'').trim();
const detected=detectVideo(videoUrl);
if(!detected)throw Error('Platform tidak dikenal. Gunakan URL YouTube, Facebook, Instagram, atau TikTok.');
if(detected.error)throw Error(detected.error);
const body={title,video_url:videoUrl,description:String(fd.get('description')||'').trim(),status:fd.get('status')};
if(body.status==='published'&&(!original||original.status!=='published'))body.published_at=new Date().toISOString();
const rows=await api.rest('videos',{method:original?'PATCH':'POST',query:original?'?id=eq.'+encodeURIComponent(original.id):'',body});
const saved=rows?.[0];
if(saved){original=saved;document.getElementById('heading').textContent='Edit Video';}
await loadVideos();
show('Video berhasil disimpan.');
}catch(err){show('Gagal menyimpan: '+err.message,true);}
finally{button.disabled=false;}
});
document.getElementById('deleteBtn').addEventListener('click',async()=>{
if(!original){show('Pilih dulu video dari daftar di bawah bila mau menghapus.',true);return;}
if(!confirm('Hapus video ini secara permanen?'))return;
try{
await api.rest('videos',{method:'DELETE',query:'?id=eq.'+encodeURIComponent(original.id),returnRows:false});
resetForm();await loadVideos();show('Video berhasil dihapus.');
}catch(e){show(e.message,true);}
});
})();
