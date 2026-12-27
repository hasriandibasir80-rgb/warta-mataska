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
  const detectVideo = value => {
    let url; try { url = new URL(String(value || '').trim()); } catch { return null; }
    if (url.protocol !== 'https:') return null;
    const host = url.hostname.replace(/^www\.|^m\./, '').toLowerCase();
    if (host === 'youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com') {
      const id = host === 'youtu.be' ? url.pathname.split('/')[1] : (url.searchParams.get('v') || url.pathname.match(/^\/(?:shorts|live|embed)\/([\w-]{6,})/)?.[1]);
      if (!id || !/^[\w-]{6,}$/.test(id)) return null;
      return {platform:'youtube', label:'YouTube', id, embedUrl:'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?rel=0', thumbnail:'https://i.ytimg.com/vi/' + encodeURIComponent(id) + '/hqdefault.jpg', portrait:false};
    }
    if (host === 'facebook.com' || host === 'fb.watch') {
      return {platform:'facebook', label:'Facebook', id:'', embedUrl:'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(url.href) + '&show_text=false', thumbnail:'', portrait:false};
    }
    if (host === 'instagram.com') {
      const match = url.pathname.match(/^\/(reel|reels|p|tv)\/([\w-]+)/);
      if (!match) return null;
      const type = match[1] === 'reels' ? 'reel' : match[1];
      return {platform:'instagram', label:'Instagram', id:match[2], embedUrl:'https://www.instagram.com/' + type + '/' + encodeURIComponent(match[2]) + '/embed/', thumbnail:'', portrait:true};
    }
    if (host === 'tiktok.com') {
      const match = url.pathname.match(/\/video\/(\d+)/);
      if (!match) return null;
      return {platform:'tiktok', label:'TikTok', id:match[1], embedUrl:'https://www.tiktok.com/player/v1/' + encodeURIComponent(match[1]) + '?music_info=1&description=1', thumbnail:'', portrait:true};
    }
    return null;
  };
  const getVideos = (limit = 6) => query(`videos?select=id,title,video_url,description,published_at&status=eq.published&order=published_at.desc&limit=${encodeURIComponent(limit)}`);
  const getVideo = id => query(`videos?select=id,title,video_url,description,published_at&status=eq.published&id=eq.${encodeURIComponent(id)}&limit=1`);
  window.WartaArticles = {query,getArticles,getArticle,esc,formatDate,safeImage,detectVideo,getVideos,getVideo};
})();
