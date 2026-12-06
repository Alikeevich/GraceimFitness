// ===== Настройки сайта — поменяйте здесь =====
const CONFIG = {
  // Номер WhatsApp в международном формате, только цифры (например 77011234567)
  whatsapp: '77008202002',
  phoneLabel: '+7 700 820 2002',
  instagram: 'https://www.instagram.com/graceimfitness/',
  // Актуальные «Отзывы» в профиле
  instagramReviews: 'https://www.instagram.com/stories/highlights/17916700521413272/',
  // Позиции LOVE-FIT. Добавьте ещё 3 — заголовок сам станет «19 позиций. 19 состояний»
  positions: [
    'Стоя', 'Slow', 'На носках', 'Наездница',
    'Низ', 'Четвереньки', 'На локтях', 'Base',
    'Leg Up', 'Belly', 'Столик', 'Паучок',
    'Горка', 'Triangle 45°', 'Прогиб', 'Треугольник',
  ],
};

// Подбор направления на главной: «Что ты хочешь изменить в своей жизни?»
const CHOOSER = {
  body: {
    title: 'Камасутра LOVE-FIT',
    text: 'Женский фитнес под музыку в группе, с элементами камасутры.',
    price: 'от 40 000 ₸ за 8 занятий',
    href: 'lovefit.html',
    img: 'lovefit.jpg',
    points: ['Подвижный таз и гибкая спина', 'Пластика и выносливость', 'Интимная гимнастика в каждой тренировке'],
    wa: 'Здравствуйте, Назина! Хочу прийти на тренировку Камасутра LOVE-FIT',
  },
  sensual: {
    title: '«Чувственная»',
    text: 'Программа о женственности, желаниях и искусстве близости.',
    price: 'от 120 000 ₸ за 8 встреч',
    href: 'chuvstvennaya.html',
    img: 'chuvstvennaya.jpg',
    points: ['8 встреч в женском кругу', 'Телесные практики и работа с психологом', 'Желания, границы, близость'],
    wa: 'Здравствуйте, Назина! Хочу узнать о программе «Чувственная»',
  },
  health: {
    title: 'Интимная гимнастика',
    text: 'Осознанная работа с мышцами тазового дна, один на один или курсом.',
    price: 'от 30 000 ₸ за занятие',
    href: 'intimate.html',
    img: 'intimate.jpg',
    points: ['Чувствовать мышцы тазового дна и управлять ими', 'Дыхание и диафрагма', 'При жалобах — сначала гинеколог'],
    wa: 'Здравствуйте, Назина! Хочу узнать об интимной гимнастике',
  },
  inner: {
    title: 'Психология',
    text: 'Консультации КПТ-психолога один на один.',
    price: 'от 20 000 ₸ за час',
    href: 'psychology.html',
    img: 'psychology.jpg',
    points: ['Отношения, измена, треугольники', 'Самооценка и внутренняя опора', 'Встреча на час или на три часа'],
    wa: 'Здравствуйте, Назина! Хочу записаться на психологическую консультацию',
  },
  career: {
    title: 'Обучение тренеров',
    text: 'Авторская методика Kamasutra Fitness и запуск своей практики.',
    price: 'от 1 500 000 ₸',
    href: 'training.html',
    img: 'training.jpg',
    points: ['6 недель, онлайн или офлайн', 'Женское здоровье и психология клиенток', 'Сертификат по окончании'],
    wa: 'Здравствуйте, Назина! Хочу узнать об обучении на тренера',
  },
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
};
const waHref = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

// WhatsApp-ссылки с готовым текстом сообщения
function bindWhatsApp(root = document) {
  $$('[data-wa]', root).forEach((a) => {
    a.href = waHref(a.dataset.wa);
    a.target = '_blank';
    a.rel = 'noopener';
  });
}
bindWhatsApp();
$$('[data-phone]').forEach((a) => { a.href = 'tel:+' + CONFIG.whatsapp; a.textContent = CONFIG.phoneLabel; });
$$('[data-wa-label]').forEach((a) => { a.textContent = CONFIG.phoneLabel; });
$$('[data-ig]').forEach((a) => { a.href = CONFIG.instagram; });
$$('[data-ig-reviews]').forEach((a) => { a.href = CONFIG.instagramReviews; });
$$('[data-year]').forEach((s) => { s.textContent = new Date().getFullYear(); });

// Мобильное меню
const burger = $('#burger');
const nav = $('#nav');
burger.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  burger.setAttribute('aria-expanded', open);
});
nav.addEventListener('click', (e) => {
  if (e.target.tagName === 'A') {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  }
});

// Замочки с позициями (страница LOVE-FIT)
const locks = $('#locks');
if (locks) {
  const lockSvg = '<svg class="lock__icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1a5 5 0 0 0-5 5v4H5v13h14V10h-2V6a5 5 0 0 0-5-5Zm-3 5a3 3 0 0 1 6 0v4H9V6Zm3 8a2 2 0 0 1 1 3.7V20h-2v-2.3A2 2 0 0 1 12 14Z"/></svg>';
  const reveal = $('#lockReveal');
  const pad = (n) => String(n).padStart(2, '0');
  $$('[data-pos-count]').forEach((s) => { s.textContent = CONFIG.positions.length; });
  CONFIG.positions.forEach((name, i) => {
    const btn = el('button', 'lock');
    btn.type = 'button';
    btn.setAttribute('aria-label', `Открыть позицию ${i + 1}`);
    btn.innerHTML = `<span class="lock__n">${pad(i + 1)}</span>${lockSvg}<span class="lock__name">${name}</span>`;
    btn.addEventListener('click', () => {
      btn.classList.add('is-open');
      $$('.is-current', locks).forEach((b) => b.classList.remove('is-current'));
      btn.classList.add('is-current');
      $('#lockRevealN').textContent = `Позиция ${pad(i + 1)} открыта`;
      $('#lockRevealName').textContent = name;
      reveal.hidden = false;
      reveal.style.animation = 'none';
      void reveal.offsetWidth;
      reveal.style.animation = '';
    });
    locks.appendChild(btn);
  });
}

// Подбор направления (главная)
const chooser = $('#chooser');
if (chooser) {
  const show = (key) => {
    const c = CHOOSER[key];
    $$('[data-choice]', chooser).forEach((b) => {
      const on = b.dataset.choice === key;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on);
    });
    $('#chooserTitle').textContent = c.title;
    $('#chooserText').textContent = c.text;
    const img = $('#chooserImg');
    if (img && !img.src.endsWith(c.img)) {
      img.src = `assets/photos/${c.img}`;
      img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
    }
    $('#chooserPoints').replaceChildren(...c.points.map((t) => {
      const li = el('li');
      li.innerHTML = '<svg aria-hidden="true"><use href="#i-check"/></svg>';
      li.append(el('span', '', t));
      return li;
    }));
    $('#chooserPrice').textContent = c.price;
    $('#chooserMore').href = c.href;
    const wa = $('#chooserWa');
    wa.dataset.wa = c.wa;
    bindWhatsApp(chooser);
  };
  chooser.addEventListener('click', (e) => {
    const b = e.target.closest('[data-choice]');
    if (b) show(b.dataset.choice);
  });
  show('body');
}

// Плашка 18+ (запоминаем ответ в браузере)
const age = $('#age');
let ageOk = false;
try { ageOk = localStorage.getItem('age18') === '1'; } catch (e) {}
if (!ageOk) age.hidden = false;
$('#ageOk').addEventListener('click', () => {
  age.hidden = true;
  try { localStorage.setItem('age18', '1'); } catch (e) {}
});

// Отзывы: карточки из reviews.js в любом блоке [data-reviews]
// data-type — направление (train, psy, live), data-limit — сколько показать сразу,
// data-step — сколько добавлять по кнопке «Показать ещё» (только на странице отзывов)
const shot = $('#shot');
const shotImgs = $('#shotImgs');

function openShot(r) {
  const head = el('div', 'shot__text');
  head.append(el('p', 'review__tag', r.tag));
  head.append(el('p', 'shot__full', r.text));
  if (r.note) head.append(el('p', 'review__note', r.note));
  head.append(el('p', 'review__who', r.name));
  const imgs = r.shots.map((name, i) => {
    const img = el('img');
    img.src = `assets/reviews/rv-${name}.jpg`;
    img.alt = `Скриншот отзыва${r.shots.length > 1 ? `, часть ${i + 1}` : ''}`;
    img.loading = 'lazy';
    return img;
  });
  shotImgs.replaceChildren(head, el('p', 'shot__label', 'Скриншот из чата'), ...imgs);
  shot.showModal();
  shot.scrollTop = 0;
}
$('#shotClose').addEventListener('click', () => shot.close());
shot.addEventListener('click', (e) => { if (e.target === shot) shot.close(); });

// Короткая цитата на карточке: поле quote, а если его нет — начало текста
const shortQuote = (r) => {
  if (r.quote) return r.quote;
  const t = r.text.split('\n')[0];
  return t.length > 160 ? t.slice(0, t.lastIndexOf(' ', 150)) + '…' : t;
};

function reviewCard(r) {
  const card = el('article', 'review');
  card.append(el('p', 'review__tag', r.tag));
  card.append(el('blockquote', 'review__quote', shortQuote(r)));
  const foot = el('div', 'review__foot');
  const [who, sub] = r.name.split(' · ');
  const name = el('p', 'review__who', who);
  if (sub) name.append(el('span', '', sub));
  const more = el('button', 'review__link', 'Читать целиком →');
  more.type = 'button';
  more.addEventListener('click', () => openShot(r));
  foot.append(name, more);
  card.append(foot);
  return card;
}

$$('[data-reviews]').forEach((list) => {
  const step = Number(list.dataset.step) || 0;
  let shown = Number(list.dataset.limit) || REVIEWS.length;
  let type = list.dataset.type || 'all';
  const moreBtn = list.parentElement.querySelector('[data-reviews-more]');
  const filters = list.parentElement.querySelector('[data-reviews-filters]');

  const render = () => {
    const items = REVIEWS.filter((r) => type === 'all' || r.type === type);
    list.replaceChildren(...items.slice(0, shown).map(reviewCard));
    list.scrollLeft = 0;
    if (moreBtn) moreBtn.hidden = items.length <= shown;
    if (nav) updateNav();
  };

  // Карусель на главной: стрелки листают на ширину видимой области
  const nav = list.classList.contains('reviews--carousel') && list.parentElement.querySelector('[data-carousel-nav]');
  const count = nav && nav.querySelector('[data-carousel-count]');
  function updateNav() {
    const cards = list.children;
    if (!cards.length) return;
    const w = cards[0].getBoundingClientRect().width + 12;
    const first = Math.round(list.scrollLeft / w) + 1;
    const perView = Math.max(1, Math.floor((list.clientWidth + 12) / w));
    const last = Math.min(cards.length, first + perView - 1);
    count.textContent = `${first === last ? first : `${first}–${last}`} из ${cards.length}`;
    nav.querySelector('[data-dir="-1"]').disabled = list.scrollLeft < 4;
    nav.querySelector('[data-dir="1"]').disabled = list.scrollLeft + list.clientWidth > list.scrollWidth - 4;
  }
  if (nav) {
    nav.addEventListener('click', (e) => {
      const b = e.target.closest('[data-dir]');
      if (b) list.scrollBy({ left: Number(b.dataset.dir) * list.clientWidth * 0.9, behavior: 'smooth' });
    });
    list.addEventListener('scroll', () => requestAnimationFrame(updateNav), { passive: true });
    window.addEventListener('resize', updateNav);
  }

  if (moreBtn) moreBtn.addEventListener('click', () => { shown += step; render(); });
  if (filters) filters.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    type = btn.dataset.filter;
    shown = Number(list.dataset.limit) || REVIEWS.length;
    $$('[data-filter]', filters).forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-pressed', b === btn);
    });
    render();
  });
  render();
});

// Нижняя панель на телефоне — появляется после первого экрана
const bar = $('#stickyBar');
const onScroll = () => bar.classList.toggle('is-shown', window.scrollY > window.innerHeight * 0.7);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Видео без звука играют по кругу; при «уменьшить движение» остаются на первом кадре
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  $$('video[autoplay]').forEach((v) => { v.removeAttribute('autoplay'); v.pause(); });
}
