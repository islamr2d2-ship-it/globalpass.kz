/* Приёмник заявок: принимает данные формы и пересылает их в Telegram.
   Токен бота живёт в переменных окружения Vercel и в репозиторий не попадает —
   положи его в script.js, и любой посетитель смог бы забрать бота себе. */

const LIMITS = { name: 100, phone: 40, country: 60, note: 800 };

/* Управляющие символы ломают отображение в Telegram — вычищаем их */
const clean = (value, max) =>
  String(value ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);

export default {
  async fetch(request) {
    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!token || !chatId) {
      console.error('Не заданы TELEGRAM_BOT_TOKEN или TELEGRAM_CHAT_ID');
      return Response.json({ ok: false }, { status: 500 });
    }

    /* Принимаем только со своего сайта: адрес функции публичный,
       без этой проверки в чат можно слать что угодно откуда угодно */
    const origin = request.headers.get('origin') || '';
    const allowed = ['https://globalpass.kz', 'https://www.globalpass.kz'];
    const isPreview = /^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(origin);
    if (origin && !allowed.includes(origin) && !isPreview) {
      return Response.json({ ok: false }, { status: 403 });
    }

    let data;
    try {
      data = await request.json();
    } catch {
      return Response.json({ ok: false }, { status: 400 });
    }

    /* Ловушка для ботов: поле скрыто от людей, автозаполнялки его заполняют.
       Отвечаем успехом, чтобы бот не начал подбирать обход. */
    if (clean(data.website, 50)) return Response.json({ ok: true });

    const name = clean(data.name, LIMITS.name);
    const phone = clean(data.phone, LIMITS.phone);
    const country = clean(data.country, LIMITS.country);
    const note = clean(data.note, LIMITS.note);

    if (!name || !phone) return Response.json({ ok: false }, { status: 400 });

    /* Без parse_mode: угловая скобка в комментарии клиента сломала бы разметку,
       Telegram отклонил бы сообщение, и заявка потерялась бы */
    const text =
      'Новая заявка с сайта\n\n' +
      'Имя: ' + name + '\n' +
      'Телефон: ' + phone + '\n' +
      'Страна: ' + (country || 'не указана') +
      (note ? '\n\nСитуация: ' + note : '');

    try {
      const tg = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
      });

      if (!tg.ok) {
        console.error('Telegram ответил', tg.status, await tg.text());
        return Response.json({ ok: false }, { status: 502 });
      }
      return Response.json({ ok: true });
    } catch (err) {
      console.error('Не удалось достучаться до Telegram:', err);
      return Response.json({ ok: false }, { status: 502 });
    }
  },
};
