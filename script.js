'use strict';

// Menu HP, tanggal, dan tahun footer.
// Daftar berita ditangani js/home-news.js dari Supabase.

const toggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');

if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

const now = new Date();

const tanggal = document.getElementById('tanggal');
if (tanggal) {
  tanggal.textContent = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(now);
}

const year = document.getElementById('year');
if (year) {
  year.textContent = now.getFullYear();
}
