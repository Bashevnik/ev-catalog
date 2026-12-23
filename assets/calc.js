/* Розрахунок митних платежів за легкове авто. Ставки: Митний тариф України (8703),
   ПКУ 190.1, 193.1, 215.3.5-1; Порядок КМУ № 1740, п. 12-13.
   Один файл для сторінки і для збірки таблиць з прикладами. */
(function (root) {
  'use strict';
  var PM = { 2026: 3328, 2027: 3691 }; // прожитковий мінімум на 1 січня

  function age(made, year) { return Math.max(1, Math.min(15, year - made - 1)); }

  /* i: value USD (митна вартість), fuel petrol|diesel|electric, cc, kwh, made, year, usd, eur */
  function duties(i) {
    var ev = i.fuel === 'electric';
    var k = age(i.made, i.year);
    var duty = ev ? 0 : i.value * 0.1;
    var base = i.fuel === 'diesel' ? (i.cc > 3500 ? 150 : 75) : (i.cc > 3000 ? 100 : 50);
    var exciseEur = ev ? i.kwh : base * i.cc / 1000 * k;
    var excise = exciseEur * i.eur / i.usd;
    var vat = (i.value + duty + excise) * 0.2;
    var customs = duty + excise + vat;
    var uah = i.value * i.usd;
    var pm = PM[i.year] || PM[2027];
    var rate = ev ? 0 : uah <= pm * 165 ? 3 : uah <= pm * 290 ? 4 : 5;
    var pension = uah * rate / 100 / i.usd;
    return { k: k, duty: duty, exciseEur: exciseEur, excise: excise, vat: vat, customs: customs, rate: rate, pension: pension, total: customs + pension };
  }

  if (typeof module === 'object' && module.exports) { module.exports = { duties: duties, age: age }; return; }

  root.avtoDuties = duties; // для turnkey.js
  var f = root.document.querySelector('[data-duty-calc]');
  if (!f) return;
  var ru = root.document.documentElement.lang === 'ru'; // сторінки /ru/
  var t = function (uk, r) { return ru ? r : uk; };
  var out = root.document.querySelector('[data-duty-out]');
  var $ = function (n) { return f.elements[n]; };
  var usdf = function (n) { return '$' + Math.round(n).toLocaleString('uk-UA'); };
  var num = function (n) { var v = parseFloat(String($(n).value).replace(/\s/g, '').replace(',', '.')); return isFinite(v) && v >= 0 ? v : NaN; };
  var set = function (k, v) { var el = out.querySelector('[data-o="' + k + '"]'); if (el) el.textContent = v; };

  /* авто, куплене сьогодні, перетне кордон приблизно за 2,5 місяці */
  var arrive = new Date(Date.now() + 75 * 864e5).getFullYear();
  if (arrive > 2027) arrive = 2027;
  if ($('year').querySelector('option[value="' + arrive + '"]')) $('year').value = String(arrive);

  function run() {
    var ev = $('fuel').value === 'electric';
    f.querySelector('[data-cc]').hidden = ev;
    f.querySelector('[data-kwh]').hidden = !ev;
    var i = {
      value: num('price') + num('ship'), fuel: $('fuel').value, cc: num('cc'), kwh: num('kwh'),
      made: num('made'), year: num('year'), usd: num('usd'), eur: num('eur')
    };
    var ok = i.value > 0 && i.made >= 1950 && i.made <= i.year && i.usd > 0 && i.eur > 0 && (ev ? i.kwh > 0 : i.cc > 0);
    out.classList.toggle('is-empty', !ok);
    var send = out.querySelector('[data-duty-send]');
    if (!ok) {
      ['customs', 'duty', 'excise', 'vat', 'pension', 'sum'].forEach(function (k) { set(k, '—'); });
      set('hint', t('Заповніть ціну, рік випуску й двигун.', 'Укажите цену, год выпуска и двигатель.'));
      send.href = 'https://t.me/akim0905';
      return;
    }
    var r = duties(i);
    set('customs', usdf(r.customs));
    set('duty', usdf(r.duty));
    set('excise', usdf(r.excise));
    set('vat', usdf(r.vat));
    set('pension', r.rate ? usdf(r.pension) : '$0');
    set('prate', r.rate ? r.rate + '%' : t('звільнено', 'освобождён'));
    set('sum', usdf(i.value + r.total));
    set('hint', ev ? t('Акциз: 1 € за кожну кВт·год батареї.', 'Акциз: 1 € за каждый кВт·ч батареи.') : t('Коефіцієнт віку: ', 'Коэффициент возраста: ') + r.k + '. Акциз: ' + Math.round(r.exciseEur).toLocaleString('uk-UA') + ' €.');
    var msg = t('Вітаю! Порахував розмитнення на avtoshop.store.\n', 'Здравствуйте! Посчитал растаможку на avtoshop.store.\n') +
      'Авто: ' + { petrol: 'бензин', hybrid: t('гібрид', 'гибрид'), diesel: 'дизель', electric: t('електро', 'электро') }[i.fuel] + ', ' + i.made + t(' р., ', ' г., ') + (ev ? i.kwh + t(' кВт·год', ' кВт·ч') : i.cc + ' см³') +
      t('\nЦіна зі збором і доставкою до кордону: ', '\nЦена со сбором и доставкой до границы: ') + usdf(i.value) + t('\nМитні платежі: ', '\nТаможенные платежи: ') + usdf(r.customs) + t('\nХочу точний розрахунок. Лот: ', '\nХочу точный расчёт. Лот: ');
    send.href = 'https://t.me/akim0905?text=' + encodeURIComponent(msg);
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
        var el = f.querySelector('[data-rate-date]');
        if (d && el) el.textContent = 'Курс НБУ на ' + d;
        run();
      }).catch(function () {});
  }
}(typeof window === 'undefined' ? globalThis : window));
