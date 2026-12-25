/* Avícola Picar · menú, galerías, cantidades y formularios de WhatsApp */
(() => {
  const WA = '573142323346';

  /* Menú móvil */
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#main-nav');
  if (menuButton && nav) {
    const setOpen = open => {
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      nav.classList.toggle('is-open', open);
    };
    menuButton.addEventListener('click', () => setOpen(menuButton.getAttribute('aria-expanded') !== 'true'));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  }

  /* Año del pie de página */
  document.querySelectorAll('[data-year]').forEach(el => (el.textContent = new Date().getFullYear()));

  /* Formularios que preparan un mensaje de WhatsApp */
  const INTERESES = { gallinas: 'Gallinas ponedoras', huevos: 'Huevos', asesoria: 'Orientación avícola', curso: 'PICAR MÁSTER' };
  const CAMPOS = [
    ['Nombre', 'nombre'], ['Interés', 'interes'], ['Línea o tamaño', 'linea'], ['Tamaño de huevo', 'tamano'],
    ['Cantidad', 'cantidad'], ['Tipo de compra', 'destino'], ['Departamento', 'departamento'],
    ['Municipio o destino', 'municipio'], ['Zona de entrega', 'ubicacion'], ['Fecha deseada', 'fecha'],
    ['Comentarios', 'comentarios']
  ];
  document.querySelectorAll('[data-wa-form]').forEach(form => {
    /* Rellena el formulario con los datos del enlace (?interes=huevos&tamano=AA&cantidad=2) */
    for (const [key, value] of new URLSearchParams(location.search)) {
      const field = form.elements.namedItem(key);
      if (field) { field.value = value; continue; }
      if (key === 'tamano' && form.elements.namedItem('linea')) form.elements.namedItem('linea').value = 'Huevos · Tamaño ' + value;
    }
    /* Campos que cambian según lo que se necesita */
    const sel = form.elements.namedItem('interes');
    const fecha = form.elements.namedItem('fecha');
    if (fecha && fecha.type === 'date') {
      const d = new Date();
      fecha.min = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    const update = () => {
      const v = sel ? sel.value : '';
      form.querySelectorAll('[data-for]').forEach(el => {
        const show = !v || el.dataset.for.split(' ').includes(v);
        el.hidden = !show;
        el.querySelectorAll('input,select,textarea').forEach(c => { c.disabled = !show; });
      });
      form.querySelectorAll('[data-only]').forEach(el => { el.hidden = v !== el.dataset.only; });
      form.querySelectorAll('[data-delivery]').forEach(el => {
        const need = !v || v === 'gallinas' || v === 'huevos';
        el.querySelectorAll('input').forEach(c => { c.required = need; });
        el.querySelectorAll('.q-required').forEach(m => { m.hidden = !need; });
      });
      form.querySelectorAll('[data-label-gallinas]').forEach(span => {
        const text = span.dataset['label' + v.charAt(0).toUpperCase() + v.slice(1)] || 'Cantidad';
        const mark = span.querySelector('.q-required');
        span.firstChild.textContent = text + ' ';
        if (mark && mark !== span.firstChild) span.appendChild(mark);
      });
    };
    if (sel && sel.type !== 'hidden') { sel.addEventListener('change', update); update(); }
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const lines = ['Hola, Avícola Picar. Quiero consultar/cotizar:'];
      for (let [label, key] of CAMPOS) {
        let value = String(data.get(key) || '').trim();
        if (key === 'interes') value = INTERESES[value] || value;
        if (key === 'fecha' && /^\d{4}-\d{2}-\d{2}$/.test(value)) value = value.split('-').reverse().join('/');
        if (key === 'cantidad') label = data.get('interes') === 'huevos' ? 'Cantidad de cubetas (30 huevos)' : data.get('interes') === 'gallinas' ? 'Cantidad de aves' : label;
        if (value) lines.push(label + ': ' + value);
      }
      const link = document.createElement('a');
      link.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
    });
  });

  /* Galería PICAR: panel central con vistas laterales */
  document.querySelectorAll('[data-farm-carousel]').forEach(carousel => {
    const slides = [...carousel.querySelectorAll('[data-farm-slide]')];
    const dots = [...carousel.querySelectorAll('[data-farm-dot]')];
    const pause = carousel.querySelector('[data-farm-pause]');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let active = 1, timer = null, paused = reduced;
    const show = index => {
      active = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.classList.remove('is-prev', 'is-active', 'is-next');
        if (i === active) slide.classList.add('is-active');
        else if (i === (active + slides.length - 1) % slides.length) slide.classList.add('is-prev');
        else if (i === (active + 1) % slides.length) slide.classList.add('is-next');
      });
      dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === active)));
    };
    const stop = () => { clearInterval(timer); timer = null; };
    const start = () => { stop(); if (!paused && slides.length > 1) timer = setInterval(() => show(active + 1), 5000); };
    const setPaused = value => {
      paused = value;
      pause.setAttribute('aria-pressed', String(value));
      pause.setAttribute('aria-label', value ? 'Reanudar carrusel' : 'Pausar carrusel');
      start();
    };
    carousel.querySelector('[data-farm-prev]').addEventListener('click', () => { show(active - 1); start(); });
    carousel.querySelector('[data-farm-next]').addEventListener('click', () => { show(active + 1); start(); });
    dots.forEach((dot, i) => dot.addEventListener('click', () => { show(i); start(); }));
    pause.addEventListener('click', () => setPaused(!paused));
    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', start);
    carousel.addEventListener('focusin', stop);
    carousel.addEventListener('focusout', start);
    show(active);
    setPaused(paused);
  });

  /* Carrusel de la portada */
  document.querySelectorAll('[data-carousel]').forEach(c => {
    const slides = [...c.querySelectorAll('.hc-slide')];
    const dots = [...c.querySelectorAll('[data-hc-dot]')];
    const pauseBtn = c.querySelector('[data-hc-pause]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let active = 0, timer = null, userPaused = reduce;
    const show = n => {
      active = (n + slides.length) % slides.length;
      slides.forEach((s, i) => { s.classList.toggle('is-active', i === active); s.setAttribute('aria-hidden', String(i !== active)); });
      dots.forEach((d, i) => d.setAttribute('aria-current', String(i === active)));
    };
    const stop = () => { clearInterval(timer); timer = null; };
    const start = () => { stop(); if (!userPaused && slides.length > 1) timer = setInterval(() => show(active + 1), 6000); };
    const setPaused = p => {
      userPaused = p;
      pauseBtn.setAttribute('aria-pressed', String(p));
      pauseBtn.setAttribute('aria-label', p ? 'Reanudar carrusel' : 'Pausar carrusel');
      start();
    };
    c.querySelector('[data-hc-prev]').addEventListener('click', () => { show(active - 1); start(); });
    c.querySelector('[data-hc-next]').addEventListener('click', () => { show(active + 1); start(); });
    dots.forEach((d, i) => d.addEventListener('click', () => { show(i); start(); }));
    pauseBtn.addEventListener('click', () => setPaused(!userPaused));
    c.addEventListener('mouseenter', stop); c.addEventListener('mouseleave', start);
    c.addEventListener('focusin', stop); c.addEventListener('focusout', start);
    show(0); setPaused(userPaused);
  });
})();
// Continuar en el formulario central, conservando los datos.
document.addEventListener('DOMContentLoaded', () => { const form = document.getElementById('gp-form'); if (!form) return; const line = document.getElementById('gp-line'); form.addEventListener('submit', e => { e.preventDefault(); if (!form.reportValidity()) return; const q = new URLSearchParams({ interes: line.value === 'Necesito orientación' ? 'asesoria' : 'gallinas', linea: line.value === 'Necesito orientación' ? '' : line.value, cantidad: document.getElementById('gp-count').value, departamento: document.getElementById('gp-dept').value.trim(), municipio: document.getElementById('gp-city').value.trim() }); location.href = 'cotizar.html?' + q.toString() }) });
