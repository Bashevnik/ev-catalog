/* Розшифровка VIN: контрольна цифра рахується тут, дані про авто — відкритий сервіс NHTSA (vPIC). */
(function () {
  'use strict';
  var f = document.querySelector('[data-vin-form]');
  if (!f) return;
  var ru = document.documentElement.lang === 'ru'; // сторінки /ru/
  var t = function (uk, r) { return ru ? r : uk; };
  var out = document.querySelector('[data-vin-out]'), box = out.querySelector('[data-v="list"]');
  var MAP = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9 };
  var W = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
  var UA = {
    'Gasoline': 'Бензин', 'Diesel': 'Дизель', 'Electric': t('Електро', 'Электро'), 'Flexible Fuel Vehicle (FFV)': t('Бензин / етанол', 'Бензин / этанол'),
    'AWD/All-Wheel Drive': t('Повний (AWD)', 'Полный (AWD)'), '4WD/4-Wheel Drive/4x4': t('Повний (4WD)', 'Полный (4WD)'), 'FWD/Front-Wheel Drive': t('Передній', 'Передний'), 'RWD/Rear-Wheel Drive': t('Задній', 'Задний'), '4x2': '4×2'
  };
  var C = { 'UNITED STATES (USA)': 'США', 'CANADA': 'Канада', 'MEXICO': 'Мексика', 'JAPAN': t('Японія', 'Япония'), 'GERMANY': t('Німеччина', 'Германия'), 'SOUTH KOREA': t('Південна Корея', 'Южная Корея'), 'UNITED KINGDOM (UK)': t('Велика Британія', 'Великобритания'), 'SWEDEN': t('Швеція', 'Швеция'), 'ITALY': t('Італія', 'Италия'), 'AUSTRIA': t('Австрія', 'Австрия'), 'SLOVAKIA': t('Словаччина', 'Словакия'), 'HUNGARY': t('Угорщина', 'Венгрия'), 'CHINA': 'Китай', 'SPAIN': t('Іспанія', 'Испания') };
  function check(v) { var s = 0; for (var i = 0; i < 17; i++) s += W[i] * (MAP[v[i]] || +v[i] || 0); var r = s % 11; return v[8] === (r === 10 ? 'X' : String(r)); }
  function set(k, t) { out.querySelector('[data-v="' + k + '"]').textContent = t; }
  function rows(list) {
    box.textContent = '';
    list.forEach(function (x) {
      if (!x[1]) return;
      var d = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd');
      a.textContent = x[0]; b.textContent = x[1]; d.appendChild(a); d.appendChild(b); box.appendChild(d);
    });
  }
  var turn = 0;
  function get(u) { return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = f.elements.vin.value.toUpperCase().replace(/[\s-]/g, ''), my = ++turn;
    f.elements.vin.value = v; rows([]);
    out.querySelector('[data-vin-send]').href = 'https://t.me/akim0905' + (v ? '?text=' + encodeURIComponent(t('Вітаю! Прошу перевірити авто за VIN: ', 'Здравствуйте! Прошу проверить авто по VIN: ') + v) : '');
    if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(v)) {
      set('name', t('Перевірте номер', 'Проверьте номер')); set('hint', t('VIN має 17 символів: цифри й латинські літери, крім I, O та Q. Зараз символів: ', 'VIN состоит из 17 символов: цифры и латинские буквы, кроме I, O и Q. Сейчас символов: ') + v.length + '.'); return;
    }
    var ok = check(v), c = [t('Контрольна цифра', 'Контрольная цифра'), ok ? t('Сходиться', 'Сходится') : t('Не сходиться', 'Не сходится')];
    set('name', t('Шукаємо…', 'Ищем…')); set('hint', '');
    get('https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/' + v + '?format=json').then(function (j) {
      if (my !== turn) return;
      var r = j.Results[0], cap = function (s) { return s ? s.charAt(0) + s.slice(1).toLowerCase() : ''; };
      if (!r.Make) { set('name', t('Авто не знайдено', 'Авто не найдено')); rows([c]); set('hint', t('У базі NHTSA є авто, випущені для ринку США. Для інших ринків даних може не бути.', 'В базе NHTSA есть авто, выпущенные для рынка США. Для других рынков данных может не быть.')); return; }
      var make = r.Make.length > 3 ? cap(r.Make) : r.Make;
      set('name', [make, r.Model, r.ModelYear].filter(Boolean).join(' '));
      var eng = r.DisplacementL ? (+r.DisplacementL).toFixed(1) + ' л' + (r.EngineCylinders ? ', ' + r.EngineCylinders + ' цил.' : '') : '';
      var fuel = (UA[r.FuelTypePrimary] || r.FuelTypePrimary || '') + (/HEV/.test(r.ElectrificationLevel || '') ? t(', гібрид', ', гибрид') : '');
      var list = [c, [t('Комплектація', 'Комплектация'), [r.Series, r.Trim].filter(Boolean).join(' ')], [t('Двигун', 'Двигатель'), eng], [t('Паливо', 'Топливо'), fuel], [t('Привід', 'Привод'), UA[r.DriveType] || r.DriveType], ['Завод', [cap(r.PlantCity), C[r.PlantCountry] || cap(r.PlantCountry)].filter(Boolean).join(', ')]];
      rows(list);
      set('hint', ok ? t('Це паспортні дані моделі. Аварії, пробіг і тип документа тут не показано: для них потрібен звіт про історію.', 'Это паспортные данные модели. Аварий, пробега и типа документа здесь нет: для них нужен отчёт об истории.') : t('Контрольна цифра не сходиться: найчастіше це помилка в одному символі. Звірте номер із фото лота.', 'Контрольная цифра не сходится: чаще всего это ошибка в одном символе. Сверьте номер с фото лота.'));
      if (r.Model && r.ModelYear) get('https://api.nhtsa.gov/recalls/recallsByVehicle?make=' + encodeURIComponent(r.Make) + '&model=' + encodeURIComponent(r.Model) + '&modelYear=' + r.ModelYear).then(function (q) {
        if (my === turn) rows(list.concat([[t('Відкличні кампанії моделі', 'Отзывные кампании модели'), String(q.Count || 0)]]));
      }).catch(function () {});
    }).catch(function () { if (my !== turn) return; set('name', t('База не відповідає', 'База не отвечает')); rows([c]); set('hint', t('Сервіс NHTSA зараз недоступний. Спробуйте пізніше або надішліть VIN нам.', 'Сервис NHTSA сейчас недоступен. Попробуйте позже или отправьте VIN нам.')); });
  });
}());
