(async function () {
  const grid = document.getElementById('newsGrid');
  const search = document.getElementById('search');
  const category = document.getElementById('category');
  const empty = document.getElementById('emptyState');
  if (!grid || !search || !category) return;
  const {getArticles,getVideos,detectVideo,esc,formatDate,safeImage} = window.WartaArticles;
  let articles = [];
  function render() {
    const q = search.value.trim().toLocaleLowerCase('id');
    const selected = category.value;
    const rows = articles.filter(a => (selected === 'semua' || a.categories?.name === selected) && `${a.title} ${a.summary}`.toLocaleLowerCase('id').includes(q));
    grid.innerHTML = rows.map(a => { const image=safeImage(a.image_url); return `<article class="news-card">${image ? `<img src="${esc(image)}" alt="Foto pendukung: ${esc(a.title)}" loading="lazy" style="width:100%;height:175px;object-fit:cover">` : '<div class="card-art" aria-hidden="true">WM</div>'}<div class="card-body"><span class="card-meta">${esc(a.categories?.name || 'Umum')} · ${esc(formatDate(a.published_at))}</span><h3>${esc(a.title)}</h3><p>${esc(a.summary)}</p><a class="read-more" href="berita.html?id=${encodeURIComponent(a.id)}">Baca selengkapnya →</a></div></article>`; }).join('');
    empty.hidden = rows.length > 0;
    empty.textContent = articles.length ? 'Tidak ada berita sesuai pencarian.' : 'Belum ada berita yang diterbitkan.';
  }
  const videoGrid = document.getElementById('videoGrid');
  const videoEmpty = document.getElementById('videoEmptyState');
  function renderVideos(videos) {
    const rows = videos.map(video => ({video, detected: detectVideo(video.video_url)})).filter(row => row.detected);
    videoGrid.innerHTML = rows.map(({video,detected}) => `<a class="video-card" href="video.html?id=${encodeURIComponent(video.id)}"><span class="video-thumb">${detected.thumbnail ? `<img src="${esc(detected.thumbnail)}" alt="Sampul video: ${esc(video.title)}" loading="lazy">` : '<span style="color:#fff;font:700 34px Georgia,serif" aria-hidden="true">WM</span>'}<span class="video-platform">${esc(detected.label)}</span><span class="video-play" aria-hidden="true">▶</span></span><span class="video-card-body" style="display:block"><h3>${esc(video.title)}</h3><p class="meta">${esc(formatDate(video.published_at))}</p></span></a>`).join('');
    if (videoEmpty) videoEmpty.hidden = rows.length > 0;
  }
  grid.innerHTML = '<p>Memuat berita dari Supabase...</p>';
  try { articles = await getArticles(); render(); }
  catch(err) { console.error(err); grid.innerHTML='<p role="alert">Gagal mengambil berita dari Supabase. Periksa koneksi, konfigurasi, dan kebijakan RLS.</p>'; empty.hidden=true; }
  search.addEventListener('input',render); category.addEventListener('change',render);
  if (videoGrid && typeof getVideos === 'function' && typeof detectVideo === 'function') {
    videoGrid.innerHTML = '<p>Memuat video dari Supabase...</p>';
    try { renderVideos(await getVideos(6)); }
    catch(err) { console.error(err); videoGrid.innerHTML='<p role="alert">Gagal mengambil video dari Supabase. Periksa koneksi, konfigurasi, dan kebijakan RLS.</p>'; if (videoEmpty) videoEmpty.hidden=true; }
  }
})();
