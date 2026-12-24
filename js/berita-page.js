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
    const caption = String(a.image_caption || '').trim();
    const figure = image ? `<figure class="article-figure"><img src="${esc(image)}" alt="${esc(caption || ('Foto pendukung: ' + a.title))}" loading="lazy">${caption ? `<figcaption class="article-caption">${esc(caption)}</figcaption>` : ''}</figure>` : '';
    const gallery = Array.isArray(a.gallery) ? a.gallery.filter(item => item && safeImage(item.url)) : [];
    const galleryFigure = (item, index) => {
      const itemCaption = String(item.caption || '').trim();
      return `<figure class="article-figure"><img src="${esc(safeImage(item.url))}" alt="${esc(itemCaption || ('Foto galeri ' + (index + 1) + ': ' + a.title))}" loading="lazy">${itemCaption ? `<figcaption class="article-caption">${esc(itemCaption)}</figcaption>` : ''}</figure>`;
    };
    const used = new Set();
    const body = esc(a.content).replace(/\[foto:(\d+)\]/gi, (marker, number) => {
      const index = Number(number) - 1;
      if (!gallery[index] || used.has(index)) return '';
      used.add(index);
      return galleryFigure(gallery[index], index);
    });
    const remaining = gallery.map((item, index) => used.has(index) ? '' : galleryFigure(item, index)).join('');
    const gallerySection = remaining ? `<section class="article-gallery"><h2>Galeri Foto</h2>${remaining}</section>` : '';
    const shareUrl = 'https://warta-mataska-og.hasriandibasir80.workers.dev/?id=' + encodeURIComponent(id);
    const waUrl = 'https://wa.me/?text=' + encodeURIComponent(a.title + '\n' + shareUrl);
    const shareSection = `<section class="share-actions"><span>Bagikan artikel ini:</span><a class="share-wa" href="${esc(waUrl)}" target="_blank" rel="noopener">Bagikan ke WhatsApp</a><button class="share-copy" type="button" id="copyLink">Salin Link</button><span class="share-note" id="copyNote" role="status"></span></section>`;
    box.innerHTML = `<span class="eyebrow">${esc(a.categories?.name || 'Berita Sekolah')}</span><h1>${esc(a.title)}</h1><p class="meta">${esc(formatDate(a.published_at))}${a.author_name ? ' · '+esc(a.author_name):''}</p>${figure}<p class="lead">${esc(a.summary)}</p><div class="article-body">${body}</div>${shareSection}${gallerySection}`;
    const copyButton = document.getElementById('copyLink');
    const copyNote = document.getElementById('copyNote');
    copyButton.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(shareUrl);
        copyNote.textContent = 'Tautan tersalin.';
      } catch (err) {
        copyNote.textContent = shareUrl;
      }
    });
  } catch (err) { console.error(err); box.innerHTML='<p class="error">Gagal memuat artikel. Periksa koneksi dan konfigurasi Supabase.</p>'; }
})();
