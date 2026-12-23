/* Калькулятор авто зі США під ключ: ставка + збори IAAI + доставка + платежі державі.
   Митна частина рахується лише функцією duties() з calc.js. Один файл для сторінки і для збірки. */
(function (root) {
  'use strict';
  var node = typeof module === 'object' && module.exports;
  var duties = node ? require('./calc.js').duties : root.avtoDuties;

  /* Standard Volume Buyer Fees, IAAI, з 04.11.2024: [ціна продажу від, збір]; від $15 000 — 7,5% */
  var IAAI = [[0, 25], [50, 45], [100, 80], [200, 130], [300, 137.5], [350, 145], [400, 175], [450, 185], [500, 205], [550, 210], [600, 240], [700, 270], [800, 295], [900, 320], [1000, 375], [1200, 395], [1300, 410], [1400, 430], [1500, 445], [1600, 465], [1700, 485], [1800, 510], [2000, 535], [2400, 570], [2500, 610], [3000, 655], [3500, 705], [4000, 725], [4500, 750], [5000, 775], [5500, 800], [6000, 825], [6500, 845], [7000, 880], [7500, 900], [8000, 925], [8500, 945], [10000, 1000]];
  /* Live Online Bid Fee, IAAI, з 04.11.2024 (на сторінці тарифів це зображення): [ціна продажу від, збір] */
  var ONLINE = [[0, 0], [100, 50], [500, 65], [1000, 85], [1500, 95], [2000, 110], [4000, 125], [6000, 145], [8000, 160]];
  var SERVICE = 105, TITLE = 20; // з 01.10.2026
  var PAPERS_UAH = 4500; // сертифікат і сервісний центр, орієнтовно

  function step(scale, bid) {
    var fee = 0;
    scale.forEach(function (r) { if (bid >= r[0]) fee = r[1]; });
    return fee;
  }
  function buyerFee(bid) {
    return bid >= 15000 ? bid * 0.075 : step(IAAI, bid);
  }
  function onlineFee(bid) { return step(ONLINE, bid); }

  /* збір покупця, за онлайн-ставку, сервісний і за документи; без паливної надбавки й зберігання */
  function auctionFee(bid) { return buyerFee(bid) + onlineFee(bid) + SERVICE + TITLE; }

  /* i: bid, ship, extra, repair USD; fee — свій збір аукціону замість шкали IAAI; решта як у duties() */
  function estimate(i) {
    var fee = i.fee == null ? auctionFee(i.bid) : i.fee;
    var auction = fee + (i.extra || 0);
    var value = i.bid + auction + i.ship;
    var d = duties({ value: value, fuel: i.fuel, cc: i.cc, kwh: i.kwh, made: i.made, year: i.year, usd: i.usd, eur: i.eur });
    var papers = PAPERS_UAH / i.usd;
    var total = value + d.total + papers;
    return { auction: auction, value: value, d: d, papers: papers, total: total, withRepair: total + (i.repair || 0) };
  }

  if (node) { module.exports = { buyerFee: buyerFee, onlineFee: onlineFee, auctionFee: auctionFee, SERVICE: SERVICE, TITLE: TITLE, estimate: estimate, IAAI: IAAI }; return; }

  var f = root.document.querySelector('[data-turnkey]');
  if (!f || !duties) return;
  var ru = root.document.documentElement.lang === 'ru'; // сторінки /ru/
  var t = function (uk, r) { return ru ? r : uk; };
  var out = root.document.querySelector('[data-turnkey-out]');
  var send = out.querySelector('[data-turnkey-send]');
  var $ = function (n) { return f.elements[n]; };
  var usdf = function (n) { return '$' + Math.round(n).toLocaleString('uk-UA'); };
  var set = function (k, v) { out.querySelector('[data-o="' + k + '"]').textContent = v; };
  /* порожнє поле — null, не число — NaN */
  var num = function (n) {
    var s = String($(n).value).replace(/[\s$]/g, '');
    if (!s) return null;
    s = s.replace(',', '.');
    return /^\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN;
  };
  /* суми: «8,000» і «8.000» це вісім тисяч, а не вісім */
  var money = function (n) {
    var s = String($(n).value).replace(/[\s$]/g, '');
    return /^\d{1,3}([.,]\d{3})+$/.test(s) ? parseFloat(s.replace(/[.,]/g, '')) : num(n);
  };
  var within = function (v, a, b) { return v !== null && v >= a && v <= b; };

  /* авто, куплене сьогодні, перетне кордон приблизно за 2,5 місяці */
  var arrive = Math.min(2027, new Date(Date.now() + 75 * 864e5).getFullYear());
  if ($('year').querySelector('option[value="' + arrive + '"]')) $('year').value = String(arrive);

  function problem(i, ev, own) {
    if (!within(i.bid, 1, 1e6)) return t('Вкажіть ставку в доларах.', 'Укажите ставку в долларах.');
    if (own && !within(i.fee, 0, 1e6)) return t('Вкажіть збір аукціону в доларах.', 'Укажите сбор аукциона в долларах.');
    if (!within(i.ship, 0, 1e6)) return t('Вкажіть вартість доставки в доларах.', 'Укажите стоимость доставки в долларах.');
    if (ev && !within(i.kwh, 1, 300)) return t('Вкажіть ємність батареї, від 1 до 300 кВт·год.', 'Укажите ёмкость батареи, от 1 до 300 кВт·ч.');
    if (!ev && !within(i.cc, 300, 9000)) return t('Вкажіть об’єм у см³, наприклад 2000 для двигуна 2.0.', 'Укажите объём в см³, например 2000 для двигателя 2.0.');
    if (!within(i.made, 1950, i.year)) return t('Перевірте рік випуску: він не може бути пізнішим за рік розмитнення.', 'Проверьте год выпуска: он не может быть позже года растаможки.');
    if (!within(i.usd, 1, 1000) || !within(i.eur, 1, 1000)) return t('Перевірте курс валют.', 'Проверьте курс валют.');
    if (i.extra !== null && !within(i.extra, 0, 1e6)) return t('Перевірте поле інших зборів аукціону.', 'Проверьте поле других сборов аукциона.');
    if (i.repair !== null && !within(i.repair, 0, 1e6)) return t('Перевірте суму ремонту.', 'Проверьте сумму ремонта.');
    return '';
  }

  function run() {
    var ev = $('fuel').value === 'electric', own = $('auction').value === 'own';
    f.querySelector('[data-cc]').hidden = ev;
    f.querySelector('[data-kwh]').hidden = !ev;
    f.querySelector('[data-fee]').hidden = !own;
    var i = {
      bid: money('bid'), fee: own ? money('fee') : null, extra: money('extra'), ship: money('ship'), repair: money('repair'),
      fuel: $('fuel').value, cc: money('cc'), kwh: num('kwh'), made: num('made'), year: num('year'), usd: num('usd'), eur: num('eur')
    };
    var bad = problem(i, ev, own);
    var row = out.querySelector('[data-repair-row]');
    out.classList.toggle('is-empty', !!bad);
    if (bad) {
      ['total', 'bid', 'auction', 'ship', 'customs', 'pension', 'papers'].forEach(function (k) { set(k, '—'); });
      row.hidden = true;
      set('hint', bad);
      send.href = 'https://t.me/akim0905';
      return;
    }
    var r = estimate(i);
    set('total', usdf(r.total));
    set('bid', usdf(i.bid));
    set('auction', usdf(r.auction));
    set('ship', usdf(i.ship));
    set('customs', usdf(r.d.customs));
    set('prate', r.d.rate ? r.d.rate + '%' : t('звільнено', 'освобождён'));
    set('pension', usdf(r.d.pension));
    set('papers', usdf(r.papers));
    row.hidden = !i.repair;
    set('repair', usdf(r.withRepair));
    set('hint', t('Мито ', 'Пошлина ') + usdf(r.d.duty) + ', акциз ' + usdf(r.d.excise) + t(', ПДВ ', ', НДС ') + usdf(r.d.vat) + '.');
    send.href = 'https://t.me/akim0905?text=' + encodeURIComponent(t('Вітаю! Порахував авто зі США на avtoshop.store.\n', 'Здравствуйте! Посчитал авто из США на avtoshop.store.\n') +
      'Авто: ' + { petrol: 'бензин', hybrid: t('гібрид', 'гибрид'), diesel: 'дизель', electric: t('електро', 'электро') }[i.fuel] + ', ' + i.made + t(' р., ', ' г., ') + (ev ? i.kwh + t(' кВт·год', ' кВт·ч') : i.cc + ' см³') +
      '\nСтавка: ' + usdf(i.bid) + t('\nЗбори аукціону: ', '\nСборы аукциона: ') + usdf(r.auction) + '\nДоставка: ' + usdf(i.ship) + t('\nМитниця: ', '\nТаможня: ') + usdf(r.d.customs) +
      t('\nРазом до ремонту: ', '\nИтого до ремонта: ') + usdf(r.total) + t('\nХочу точний розрахунок. Лот: ', '\nХочу точный расчёт. Лот: '));
  }

  f.addEventListener('input', run);
  f.addEventListener('change', run);
  f.addEventListener('submit', function (e) { e.preventDefault(); run(); });
  run();

  /* офіційний курс НБУ; якщо недоступний, лишається курс зі сторінки */
  if (root.fetch) {
    root.fetch('https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json')
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var d = '';
        j.forEach(function (x) {
          if (x.cc === 'USD') { $('usd').value = x.rate.toFixed(4); d = x.exchangedate; }
          if (x.cc === 'EUR') $('eur').value = x.rate.toFixed(4);
        });
        if (d) f.querySelector('[data-rate-date]').textContent = 'Курс НБУ на ' + d;
        run();
      }).catch(function () {});
  }
}(typeof window === 'undefined' ? globalThis : window));
