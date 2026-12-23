(async function () {
  const box = document.getElementById('article');
  const id = new URLSearchParams(location.search).get('id');
  if (!id || !/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(id)) { box.innerHTML='<p class="error">Alamat artikel tidak valid.</p>'; return; }
  try {
    const [a] = await window.WartaArticles.getArticle(id);
    if (!a) { box.innerHTML='<p class="error">Artikel tidak ditemukan atau belum diterbitkan.</p>'; return; }
    const {esc,formatDate,safeImage} = window.WartaArticles;
    document.title = `${a.title} | WARTA MATASKA`;
    const image = safeImage(a.image_url);
    box.innerHTML = `<span class="eyebrow">${esc(a.categories?.name || 'Berita Sekolah')}</span><h1>${esc(a.title)}</h1><p class="meta">${esc(formatDate(a.published_at))}${a.author_name ? ' · '+esc(a.author_name):''}</p>${image ? `<img src="${esc(image)}" alt="Foto pendukung: ${esc(a.title)}" loading="lazy">` : ''}<p class="lead">${esc(a.summary)}</p><div class="article-body">${esc(a.content)}</div>`;
  } catch (err) { console.error(err); box.innerHTML='<p class="error">Gagal memuat artikel. Periksa koneksi dan konfigurasi Supabase.</p>'; }
})();
