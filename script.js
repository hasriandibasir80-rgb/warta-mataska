'use strict';
// Data contoh. Nantinya daftar ini diganti hasil pembacaan Supabase.
const articles = [
  {id:1,category:'Berita Sekolah',date:'Contoh berita',title:'Semangat Literasi Tumbuh di Lingkungan Sekolah',summary:'Beragam kegiatan membaca dan menulis dapat menjadi bagian dari budaya belajar yang menyenangkan.',body:'Ini merupakan artikel demonstrasi untuk menguji tampilan Warta Mataska. Redaksi nantinya dapat mengganti tulisan ini dengan laporan kegiatan sekolah yang sudah diverifikasi.',symbol:'✦',color:''},
  {id:2,category:'Prestasi',date:'Contoh berita',title:'Ruang Apresiasi untuk Setiap Prestasi Siswa',summary:'Setiap pencapaian patut mendapat tempat untuk diapresiasi dan menjadi inspirasi bersama.',body:'Halaman ini adalah contoh tampilan berita prestasi. Informasi tentang siswa, kegiatan, dan hasil perlombaan hanya akan ditampilkan setelah redaksi memasukkan data yang benar dan memiliki izin publikasi.',symbol:'★',color:'gold'},
  {id:3,category:'Karya Siswa',date:'Contoh berita',title:'Karya Kreatif Siswa, Cerita dari Ruang Kelas',summary:'Puisi, cerita pendek, dan karya seni dapat diterbitkan sebagai bagian dari penguatan literasi.',body:'Tulisan ini hanya contoh konten. Di versi berikutnya, redaksi dapat mengunggah karya siswa dan memilih kategori yang sesuai.',symbol:'✎',color:'green'},
  {id:4,category:'Ruang Guru',date:'Contoh berita',title:'Berbagi Praktik Baik Pembelajaran',summary:'Ruang guru menjadi tempat berbagi pengalaman dan ide untuk pembelajaran yang lebih bermakna.',body:'Artikel demonstrasi ini memperlihatkan bagaimana opini atau praktik baik guru nantinya dibaca oleh pengunjung.',symbol:'▣',color:''}
];
const grid=document.getElementById('newsGrid');
const search=document.getElementById('search');
const category=document.getElementById('category');
const dialog=document.getElementById('articleDialog');
const content=document.getElementById('articleContent');
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(){
  const q=search.value.trim().toLocaleLowerCase('id');const cat=category.value;
  const filtered=articles.filter(a=>(cat==='semua'||a.category===cat)&&`${a.title} ${a.summary} ${a.body}`.toLocaleLowerCase('id').includes(q));
  grid.innerHTML=filtered.map(a=>`<article class="news-card"><div class="card-art ${a.color}" aria-hidden="true">${a.symbol}</div><div class="card-body"><span class="card-meta">${escapeHtml(a.category)} · ${escapeHtml(a.date)}</span><h3>${escapeHtml(a.title)}</h3><p>${escapeHtml(a.summary)}</p><button type="button" class="read-more" data-id="${a.id}">Baca selengkapnya →</button></div></article>`).join('');
  document.getElementById('emptyState').hidden=filtered.length>0;
}
grid.addEventListener('click',e=>{const btn=e.target.closest('[data-id]');if(!btn)return;const a=articles.find(item=>item.id===Number(btn.dataset.id));if(!a)return;content.innerHTML=`<span class="eyebrow">${escapeHtml(a.category)} · ${escapeHtml(a.date)}</span><h2>${escapeHtml(a.title)}</h2><p>${escapeHtml(a.body)}</p><p><small>Konten demonstrasi, bukan berita faktual sekolah.</small></p>`;dialog.showModal();});
document.getElementById('closeDialog').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
search.addEventListener('input',render);category.addEventListener('change',render);
const toggle=document.getElementById('menuToggle');const nav=document.getElementById('nav');toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');}});
const now=new Date();document.getElementById('tanggal').textContent=new Intl.DateTimeFormat('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(now);document.getElementById('year').textContent=now.getFullYear();render();
