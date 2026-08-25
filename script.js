/* ══════════════════════════════════════════════════════════════════
   ЗАМЕНИТЕ ЭТИ ДАННЫЕ НА СВОИ — больше нигде править ничего не нужно
   ══════════════════════════════════════════════════════════════════ */
const CONFIG = {
  company:    'Global Pass',
  phone:      '+7 776 135 74 84',
  whatsapp:   '77761357484',                              // только цифры, для ссылки wa.me
  email:      'islamr2d2@gmail.com',
  address:    'г. Алматы, ул. Каныша Сатпаева, 30/8, ЖК «Тенгиз Тауэрс», офис 137, 4 этаж',
  hours:      'Ежедневно 10:00–19:00, без выходных',
  map2gisUrl: 'https://2gis.kz/almaty/firm/70000001114973052',
  logo:       'logo.png',                                 // файл рядом с index.html; нет файла — покажем векторный знак
};

/* ── Подстановка данных из CONFIG в разметку ─────────────────────── */
const waLink = (text) =>
  `https://wa.me/${CONFIG.whatsapp}` + (text ? `?text=${encodeURIComponent(text)}` : '');

document.querySelectorAll('[data-cfg]').forEach((el) => {
  const val = CONFIG[el.dataset.cfg];
  if (val) el.textContent = val;
});

document.querySelectorAll('[data-cfg-tel]').forEach((el) => {
  el.textContent = CONFIG.phone;
  el.href = 'tel:' + CONFIG.phone.replace(/[^\d+]/g, '');
});

document.querySelectorAll('[data-cfg-mail]').forEach((el) => {
  el.textContent = CONFIG.email;
  el.href = 'mailto:' + CONFIG.email;
});

document.querySelectorAll('[data-wa]').forEach((el) => {
  el.href = waLink('Здравствуйте! Хочу проконсультироваться по оформлению визы.');
  el.target = '_blank';
  el.rel = 'noopener';
});

const map2gisLink = document.getElementById('map2gisLink');
if (map2gisLink) map2gisLink.href = CONFIG.map2gisUrl;

document.getElementById('year').textContent = new Date().getFullYear();

const ld = document.getElementById('ldjson');
if (ld) {
  const data = JSON.parse(ld.textContent);
  data.name = CONFIG.company;
  data.telephone = CONFIG.phone;
  data.email = CONFIG.email;
  // address не трогаем: в разметке он уже разложен на улицу, город и страну
  ld.textContent = JSON.stringify(data);
}

/* ── Логотип: свой файл, иначе запасной векторный знак ───────────── */
/* Пробуем загрузить файл один раз и только при успехе проставляем src.
   Иначе в консоли было бы по 404 на каждую картинку, а пользователь
   успел бы увидеть иконку «битое изображение». */
(() => {
  const imgs = document.querySelectorAll('[data-logo]');
  if (!imgs.length || !CONFIG.logo) return;

  const probe = new Image();
  probe.onload = () => {
    imgs.forEach((el) => { el.src = CONFIG.logo; el.removeAttribute('hidden'); });
    // Именно setAttribute, а не el.hidden: свойство hidden есть у HTML-элементов,
    // но не у SVG — присваивание молча создало бы JS-свойство, и запасной
    // знак остался бы на экране рядом с настоящим логотипом.
    document.querySelectorAll('[data-logo-fb]').forEach((el) => el.setAttribute('hidden', ''));
  };
  probe.src = CONFIG.logo;
})();

/* ── Шапка: тень при скролле ─────────────────────────────────────── */
const hdr = document.getElementById('hdr');
const onScroll = () => hdr.classList.toggle('is-stuck', window.scrollY > 8);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ── Мобильное меню ──────────────────────────────────────────────── */
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');

const setMenu = (open) => {
  nav.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
};

burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (e) => { if (e.target.tagName === 'A') setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

/* ── Фильтр стран ────────────────────────────────────────────────── */
const chips = document.querySelectorAll('.chip');
const ctryItems = document.querySelectorAll('#ctryList li');
const ctryNone = document.getElementById('ctryNone');

chips.forEach((chip) => {
  chip.addEventListener('click', () => {
    chips.forEach((c) => c.classList.toggle('is-on', c === chip));

    const filter = chip.dataset.filter;
    let shown = 0;
    ctryItems.forEach((li) => {
      const match = filter === 'all' || li.dataset.reg === filter;
      li.hidden = !match;
      if (match) shown++;
    });
    ctryNone.hidden = shown > 0;
  });
});

/* ── Маска телефона ──────────────────────────────────────────────── */
const phoneInput = document.getElementById('f-phone');

phoneInput.addEventListener('input', () => {
  let d = phoneInput.value.replace(/\D/g, '');
  if (d.startsWith('8')) d = '7' + d.slice(1);
  if (!d.startsWith('7')) d = '7' + d;
  d = d.slice(0, 11);

  let out = '+7';
  if (d.length > 1) out += ' (' + d.slice(1, 4);
  if (d.length >= 5) out += ') ' + d.slice(4, 7);
  if (d.length >= 8) out += '-' + d.slice(7, 9);
  if (d.length >= 10) out += '-' + d.slice(9, 11);

  phoneInput.value = out;
});

/* ── Валидация формы ─────────────────────────────────────────────── */
const form = document.getElementById('leadForm');
const fcard = document.getElementById('fcard');
const thanks = document.getElementById('thanks');
const thanksWa = document.getElementById('thanksWa');
const againBtn = document.getElementById('againBtn');

const RULES = {
  name: (v) => (v.trim().length >= 2 ? '' : 'Напишите, как к вам обращаться'),
  phone: (v) => (v.replace(/\D/g, '').length === 11 ? '' : 'Введите телефон полностью — 11 цифр'),
  country: (v) => (v ? '' : 'Выберите страну или пункт «Пока не определился»'),
};

const showError = (input, msg) => {
  const field = input.closest('.field') || input.closest('.check');
  const err = document.getElementById('err-' + input.name);
  field.classList.toggle('is-bad', Boolean(msg));
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  if (err) {
    err.textContent = msg;
    err.hidden = !msg;
    input.setAttribute('aria-describedby', msg ? err.id : '');
  }
};

const validateField = (input) => {
  const msg = RULES[input.name] ? RULES[input.name](input.value) : '';
  showError(input, msg);
  return !msg;
};

Object.keys(RULES).forEach((name) => {
  const input = form.elements[name];
  input.addEventListener('blur', () => validateField(input));
  input.addEventListener('input', () => {
    if (input.closest('.field').classList.contains('is-bad')) validateField(input);
  });
});

const agree = form.elements.agree;
agree.addEventListener('change', () => showError(agree, agree.checked ? '' : 'Без согласия мы не можем принять заявку'));

form.addEventListener('submit', (e) => {
  e.preventDefault();

  let firstBad = null;
  Object.keys(RULES).forEach((name) => {
    const input = form.elements[name];
    if (!validateField(input) && !firstBad) firstBad = input;
  });

  if (!agree.checked) {
    showError(agree, 'Без согласия мы не можем принять заявку');
    if (!firstBad) firstBad = agree;
  } else {
    showError(agree, '');
  }

  if (firstBad) {
    firstBad.focus();
    return;
  }

  const note = form.elements.note.value.trim();
  const message =
    `Здравствуйте! Меня зовут ${form.elements.name.value.trim()}.\n` +
    `Нужна виза: ${form.elements.country.value}.\n` +
    `Телефон: ${form.elements.phone.value}.` +
    (note ? `\nСитуация: ${note}` : '');

  const url = waLink(message);

  /* Отправляем заявку себе до открытия WhatsApp. Намеренно без await:
     если дождаться ответа, window.open уйдёт из-под пользовательского клика
     и его срежет блокировщик всплывающих окон. keepalive досылает запрос,
     даже когда вкладка уже переключилась на WhatsApp. */
  fetch('/api/lead', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    keepalive: true,
    body: JSON.stringify({
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value,
      country: form.elements.country.value,
      note,
      website: form.elements.website ? form.elements.website.value : '',
    }),
  }).catch(() => { /* заявка всё равно уйдёт через WhatsApp */ });

  // window.open вызывается синхронно в обработчике — иначе блокировщик всплывающих окон его срежет
  window.open(url, '_blank', 'noopener');

  thanksWa.href = url;
  form.hidden = true;
  fcard.querySelector('.fcard__head').hidden = true;
  thanks.hidden = false;
  thanks.querySelector('h3').setAttribute('tabindex', '-1');
  thanks.querySelector('h3').focus();
});

againBtn.addEventListener('click', () => {
  form.reset();
  Object.keys(RULES).forEach((name) => showError(form.elements[name], ''));
  showError(agree, '');
  thanks.hidden = true;
  form.hidden = false;
  fcard.querySelector('.fcard__head').hidden = false;
  form.elements.name.focus();
});

/* ── Scroll reveal ───────────────────────────────────────────────── */
const reveals = document.querySelectorAll('.reveal');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Намеренно на обработчике скролла, а не на IntersectionObserver.
   У наблюдателя есть неприятный режим отказа: если он замолчит после
   первого срабатывания, блоки навсегда останутся с opacity: 0 — то есть
   контент просто исчезнет. Проверка геометрии по скроллу такого не умеет. */
if (reduced) {
  reveals.forEach((el) => el.classList.add('is-in'));
} else {
  let pending = false;

  const paint = () => {
    pending = false;
    reveals.forEach((el) => {
      if (el.classList.contains('is-in')) return;
      // Только верхняя граница: если блок уже проехал линию появления
      // и ушёл вверх, он всё равно должен остаться показанным
      if (el.getBoundingClientRect().top < innerHeight - 60) el.classList.add('is-in');
    });
  };

  const queue = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(paint);
  };

  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue, { passive: true });
  paint();
}

/* ── Липкая панель прячется, пока форма на экране ────────────────── */
const mbar = document.querySelector('.mbar');
const barIo = new IntersectionObserver(
  (entries) => mbar.classList.toggle('is-off', entries[0].isIntersecting),
  { threshold: 0.35 }
);
barIo.observe(fcard);

/* ── Ленивая загрузка карты 2ГИС ─────────────────────────────────── */
/* Если вы вставили свой <iframe> в блок .map — он подгрузится только
   при подходе к секции, чтобы не тормозить первую отрисовку страницы. */
const map = document.getElementById('map');
const mapFrame = map && map.querySelector('iframe[data-src]');

if (mapFrame) {
  const mapPh = document.getElementById('mapPh');
  mapFrame.addEventListener('load', () => { if (mapPh) mapPh.hidden = true; });

  const loadMap = () => {
    if (mapFrame.src) return;
    mapFrame.src = mapFrame.dataset.src;
  };

  if (!('IntersectionObserver' in window)) {
    loadMap();
  } else {
    let fired = false;
    const mapIo = new IntersectionObserver((entries) => {
      fired = true;
      if (!entries[0].isIntersecting) return;
      loadMap();
      mapIo.disconnect();
    }, { rootMargin: '300px' });
    mapIo.observe(map);

    // Страховка: если наблюдатель молчит, отдаём загрузку нативному
    // loading="lazy" — карта всё равно не грузится, пока далеко от экрана.
    setTimeout(() => { if (!fired) loadMap(); }, 1200);
  }
}
