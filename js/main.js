/* ============================================================
   main.js — общая логика для всех страниц
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- 1. Хедер при скролле ---------- */
  const header = document.getElementById('header');
  const onScroll = () => {
    if (window.scrollY > 40) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 2. Бургер-меню ---------- */
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');

  if (burger && nav) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('open');
      nav.classList.toggle('open');
      document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
    });

    // Закрытие при клике по ссылке
    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        burger.classList.remove('open');
        nav.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---------- 3. Анимация появления (IntersectionObserver) ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    reveals.forEach(el => io.observe(el));
  }

  /* ---------- 4. Плавный переход по якорям (учёт хедера) ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId.length < 2) return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ---------- 5. Фильтрация номеров (только на rooms.html) ---------- */
  const filters = document.getElementById('filters');
  const roomList = document.getElementById('roomList');

  if (filters && roomList) {
    const buttons = filters.querySelectorAll('.filter');
    const rooms = roomList.querySelectorAll('.room');

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;
        rooms.forEach(room => {
          const match = filter === 'all' || room.dataset.category === filter;
          room.classList.toggle('hidden', !match);
        });
      });
    });
  }

  /* ---------- 6. Лайтбокс для галереи (опционально) ---------- */
  const galleryItems = document.querySelectorAll('.gallery__item');
  if (galleryItems.length) {
    galleryItems.forEach(item => {
      item.addEventListener('click', () => {
        const bg = getComputedStyle(item).backgroundImage.slice(5, -2);
        if (!bg) return;

        const overlay = document.createElement('div');
        overlay.className = 'modal open';
        overlay.style.cursor = 'zoom-out';
        overlay.innerHTML = `<img src="${bg}" alt="" style="max-width:90vw;max-height:90vh;object-fit:contain;">`;
        document.body.appendChild(overlay);

        overlay.addEventListener('click', () => overlay.remove());
        document.addEventListener('keydown', function esc(e) {
          if (e.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', esc); }
        });
      });
    });
  }

});