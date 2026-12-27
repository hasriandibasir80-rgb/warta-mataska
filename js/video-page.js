(async function () {
  const box = document.getElementById('video');
  const id = new URLSearchParams(location.search).get('id');
  if (!id || !/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(id)) { box.innerHTML='<p class="error">Alamat video tidak valid.</p>'; return; }
  try {
    const [v] = await window.WartaArticles.getVideo(id);
    if (!v) { box.innerHTML='<p class="error">Video tidak ditemukan atau belum diterbitkan.</p>'; return; }
    const {esc,formatDate,detectVideo} = window.WartaArticles;
    document.title = `${v.title} | WARTA MATASKA`;
    const detected = detectVideo(v.video_url);
    const player = detected
      ? `<div class="video-player${detected.portrait ? ' portrait' : ''}"><iframe src="${esc(detected.embedUrl)}" title="Pemutar video: ${esc(v.title)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>`
      : `<p class="error">URL video ini tidak dikenali. <a href="${esc(v.video_url)}" target="_blank" rel="noopener">Buka video di platform asalnya</a></p>`;
    const description = String(v.description || '').trim();
    const shareUrl = 'https://warta-mataska-og.hasriandibasir80.workers.dev/?video=' + encodeURIComponent(id);
    const waUrl = 'https://wa.me/?text=' + encodeURIComponent(v.title + '\n' + shareUrl);
    const shareSection = `<section class="share-actions"><span>Bagikan video ini:</span><a class="share-wa" href="${esc(waUrl)}" target="_blank" rel="noopener">Bagikan ke WhatsApp</a><button class="share-copy" type="button" id="copyLink">Salin Link</button><span class="share-note" id="copyNote" role="status"></span></section>`;
    box.innerHTML = `<span class="eyebrow">Video${detected ? ' · ' + esc(detected.label) : ''}</span><h1>${esc(v.title)}</h1><p class="meta">${esc(formatDate(v.published_at))}</p>${player}${description ? `<div class="video-description">${esc(description)}</div>` : ''}${shareSection}`;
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
  } catch (err) { console.error(err); box.innerHTML='<p class="error">Gagal memuat video. Periksa koneksi dan konfigurasi Supabase.</p>'; }
})();
