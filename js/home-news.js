(async function () {
  const grid = document.getElementById('newsGrid');
  const search = document.getElementById('search');
  const category = document.getElementById('category');
  const empty = document.getElementById('emptyState');
  if (!grid || !search || !category) return;
  const {getArticles,esc,formatDate,safeImage} = window.WartaArticles;
  let articles = [];
  function render() {
    const q = search.value.trim().toLocaleLowerCase('id');
    const selected = category.value;
    const rows = articles.filter(a => (selected === 'semua' || a.categories?.name === selected) && `${a.title} ${a.summary}`.toLocaleLowerCase('id').includes(q));
    grid.innerHTML = rows.map(a => { const image=safeImage(a.image_url); return `<article class="news-card">${image ? `<img src="${esc(image)}" alt="Foto pendukung: ${esc(a.title)}" loading="lazy" style="width:100%;height:175px;object-fit:cover">` : '<div class="card-art" aria-hidden="true">WM</div>'}<div class="card-body"><span class="card-meta">${esc(a.categories?.name || 'Umum')} · ${esc(formatDate(a.published_at))}</span><h3>${esc(a.title)}</h3><p>${esc(a.summary)}</p><a class="read-more" href="berita.html?id=${encodeURIComponent(a.id)}">Baca selengkapnya →</a></div></article>`; }).join('');
    empty.hidden = rows.length > 0;
    empty.textContent = articles.length ? 'Tidak ada berita sesuai pencarian.' : 'Belum ada berita yang diterbitkan.';
  }
  grid.innerHTML = '<p>Memuat berita dari Supabase...</p>';
  try { articles = await getArticles(); render(); }
  catch(err) { console.error(err); grid.innerHTML='<p role="alert">Gagal mengambil berita dari Supabase. Periksa koneksi, konfigurasi, dan kebijakan RLS.</p>'; empty.hidden=true; }
  search.addEventListener('input',render); category.addEventListener('change',render);
})();
