(async function(){
'use strict';const api=window.WartaAdmin, form=document.getElementById('form'),msg=document.getElementById('message');
const id=new URLSearchParams(location.search).get('id');let original=null;
const CLOUD_NAME='warta-mataska',UPLOAD_PRESET='warta_mataska_unsigned';
const imageInput=document.getElementById('image'),imageFile=document.getElementById('imageFile'),imagePreview=document.getElementById('imagePreview'),uploadMessage=document.getElementById('uploadMessage');
const show=(t,bad=false)=>{msg.textContent=t;msg.className='status'+(bad?' error':'')};
const slugify=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,100);
const showPreview=url=>{if(url){imagePreview.src=url;imagePreview.classList.remove('hidden');}else{imagePreview.removeAttribute('src');imagePreview.classList.add('hidden');}};
const optimizedUrl=url=>url.includes('/image/upload/')?url.replace('/image/upload/','/image/upload/f_auto,q_auto,w_1600,c_limit/'):url;
try{await api.guard();api.bindLogout();const cats=await api.rest('categories',{query:'?select=id,name&order=name.asc'});document.getElementById('category').innerHTML='<option value="">Tanpa kategori</option>'+cats.map(c=>`<option value="${api.esc(c.id)}">${api.esc(c.name)}</option>`).join('');
if(id){const rows=await api.rest('articles',{query:'?select=*&id=eq.'+encodeURIComponent(id)+'&limit=1'});original=rows[0];if(!original)throw Error('Artikel tidak ditemukan.');for(const name of ['title','slug','summary','content','author_name','image_url','image_caption','category_id','status']){const el=form.elements.namedItem(name);if(el)el.value=original[name]??'';}document.getElementById('heading').textContent='Edit Artikel';showPreview(original.image_url||'');}show('Editor siap. Pilih gambar untuk mengunggah otomatis ke Cloudinary.');}catch(e){show(e.message,true);form.querySelector('button[type=submit]').disabled=true;}
imageInput.addEventListener('input',()=>showPreview(imageInput.value.trim()));
imageFile.addEventListener('change',async()=>{
const file=imageFile.files[0];if(!file)return;
const button=form.querySelector('button[type=submit]');
try{
if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Format gambar harus JPG, PNG, atau WebP.');
if(file.size>10*1024*1024)throw Error('Ukuran gambar maksimal 10 MB.');
button.disabled=true;uploadMessage.textContent='Mengunggah gambar ke Cloudinary...';
const data=new FormData();data.append('file',file);data.append('upload_preset',UPLOAD_PRESET);
const response=await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,{method:'POST',body:data});
const result=await response.json().catch(()=>({}));
if(!response.ok||!result.secure_url)throw Error(result.error?.message||`Cloudinary HTTP ${response.status}`);
imageInput.value=optimizedUrl(result.secure_url);showPreview(imageInput.value);
uploadMessage.textContent='Gambar berhasil diunggah. URL gambar sudah terisi otomatis.';
}catch(err){uploadMessage.textContent='Gagal mengunggah gambar: '+err.message;imageFile.value='';}
finally{button.disabled=false;}
});
form.addEventListener('submit',async e=>{e.preventDefault();const button=form.querySelector('button[type=submit]');button.disabled=true;
try{const fd=new FormData(form);const title=String(fd.get('title')||'').trim();const slug=String(fd.get('slug')||'').trim()||slugify(title);const image=String(fd.get('image_url')||'').trim();if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))throw Error('Slug harus huruf kecil, angka, dan tanda hubung.');if(image&&!/^https:\/\//i.test(image))throw Error('URL gambar harus HTTPS.');
const body={title,slug,summary:String(fd.get('summary')||'').trim(),content:String(fd.get('content')||'').trim(),author_name:String(fd.get('author_name')||'').trim(),category_id:fd.get('category_id')||null,image_url:image||null,image_caption:String(fd.get('image_caption')||'').trim(),status:fd.get('status')};
if(!body.content)throw Error('Isi berita tidak boleh kosong.');
const rows=await api.rest('articles',{method:original?'PATCH':'POST',query:original?'?id=eq.'+encodeURIComponent(original.id):'',body});
const saved=rows?.[0];show('Artikel berhasil disimpan.');if(saved&&!original)location.replace('editor.html?id='+encodeURIComponent(saved.id));
}catch(err){show('Gagal menyimpan: '+err.message,true)}finally{button.disabled=false}});
document.getElementById('makeSlug').addEventListener('click',()=>{form.elements.slug.value=slugify(form.elements.title.value)});
document.getElementById('deleteBtn').addEventListener('click',async()=>{if(!original||!confirm('Hapus artikel ini secara permanen?'))return;try{await api.rest('articles',{method:'DELETE',query:'?id=eq.'+encodeURIComponent(original.id),returnRows:false});location.replace('artikel.html')}catch(e){show(e.message,true)}});
})();
