(function () {
  'use strict';
  const config = window.WARTA_SUPABASE;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const formatDate = value => value ? new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'long',year:'numeric'}).format(new Date(value)) : '';
  async function query(path) {
    if (!config?.url || !config?.publishableKey) throw new Error('Konfigurasi Supabase belum lengkap.');
    const response = await fetch(`${config.url}/rest/v1/${path}`, {
      headers: { apikey: config.publishableKey, Accept: 'application/json' }
    });
    if (!response.ok) throw new Error(`Supabase HTTP ${response.status}`);
    return response.json();
  }
  const getArticles = () => query('articles?select=id,title,slug,summary,category_id,image_url,author_name,published_at,categories(name,slug)&status=eq.published&order=published_at.desc&limit=100');
  const getArticle = id => query(`articles?select=id,title,slug,summary,content,image_url,image_caption,gallery,author_name,published_at,categories(name,slug)&status=eq.published&id=eq.${encodeURIComponent(id)}&limit=1`);
  const safeImage = url => { try { const u = new URL(url); return u.protocol === 'https:' ? u.href : ''; } catch { return ''; } };
  window.WartaArticles = {query,getArticles,getArticle,esc,formatDate,safeImage};
})();
