/* Розшифровка VIN: контрольна цифра рахується тут, дані про авто — відкритий сервіс NHTSA (vPIC). */
(function () {
  'use strict';
  var f = document.querySelector('[data-vin-form]');
  if (!f) return;
  var out = document.querySelector('[data-vin-out]'), box = out.querySelector('[data-v="list"]');
  var MAP = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9 };
  var W = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
  var UA = {
    'Gasoline': 'Бензин', 'Diesel': 'Дизель', 'Electric': 'Електро', 'Flexible Fuel Vehicle (FFV)': 'Бензин / етанол',
    'AWD/All-Wheel Drive': 'Повний (AWD)', '4WD/4-Wheel Drive/4x4': 'Повний (4WD)', 'FWD/Front-Wheel Drive': 'Передній', 'RWD/Rear-Wheel Drive': 'Задній', '4x2': '4×2'
  };
  var C = { 'UNITED STATES (USA)': 'США', 'CANADA': 'Канада', 'MEXICO': 'Мексика', 'JAPAN': 'Японія', 'GERMANY': 'Німеччина', 'SOUTH KOREA': 'Південна Корея', 'UNITED KINGDOM (UK)': 'Велика Британія', 'SWEDEN': 'Швеція', 'ITALY': 'Італія', 'AUSTRIA': 'Австрія', 'SLOVAKIA': 'Словаччина', 'HUNGARY': 'Угорщина', 'CHINA': 'Китай', 'SPAIN': 'Іспанія' };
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
    out.querySelector('[data-vin-send]').href = 'https://t.me/akim0905' + (v ? '?text=' + encodeURIComponent('Вітаю! Прошу перевірити авто за VIN: ' + v) : '');
    if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(v)) {
      set('name', 'Перевірте номер'); set('hint', 'VIN має 17 символів: цифри й латинські літери, крім I, O та Q. Зараз символів: ' + v.length + '.'); return;
    }
    var ok = check(v), c = ['Контрольна цифра', ok ? 'Сходиться' : 'Не сходиться'];
    set('name', 'Шукаємо…'); set('hint', '');
    get('https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/' + v + '?format=json').then(function (j) {
      if (my !== turn) return;
      var r = j.Results[0], cap = function (s) { return s ? s.charAt(0) + s.slice(1).toLowerCase() : ''; };
      if (!r.Make) { set('name', 'Авто не знайдено'); rows([c]); set('hint', 'У базі NHTSA є авто, випущені для ринку США. Для інших ринків даних може не бути.'); return; }
      var make = r.Make.length > 3 ? cap(r.Make) : r.Make;
      set('name', [make, r.Model, r.ModelYear].filter(Boolean).join(' '));
      var eng = r.DisplacementL ? (+r.DisplacementL).toFixed(1) + ' л' + (r.EngineCylinders ? ', ' + r.EngineCylinders + ' цил.' : '') : '';
      var fuel = (UA[r.FuelTypePrimary] || r.FuelTypePrimary || '') + (/HEV/.test(r.ElectrificationLevel || '') ? ', гібрид' : '');
      var list = [c, ['Комплектація', [r.Series, r.Trim].filter(Boolean).join(' ')], ['Двигун', eng], ['Паливо', fuel], ['Привід', UA[r.DriveType] || r.DriveType], ['Завод', [cap(r.PlantCity), C[r.PlantCountry] || cap(r.PlantCountry)].filter(Boolean).join(', ')]];
      rows(list);
      set('hint', ok ? 'Це паспортні дані моделі. Аварії, пробіг і тип документа тут не показано: для них потрібен звіт про історію.' : 'Контрольна цифра не сходиться: найчастіше це помилка в одному символі. Звірте номер із фото лота.');
      if (r.Model && r.ModelYear) get('https://api.nhtsa.gov/recalls/recallsByVehicle?make=' + encodeURIComponent(r.Make) + '&model=' + encodeURIComponent(r.Model) + '&modelYear=' + r.ModelYear).then(function (q) {
        if (my === turn) rows(list.concat([['Відкличні кампанії моделі', String(q.Count || 0)]]));
      }).catch(function () {});
    }).catch(function () { if (my !== turn) return; set('name', 'База не відповідає'); rows([c]); set('hint', 'Сервіс NHTSA зараз недоступний. Спробуйте пізніше або надішліть VIN нам.'); });
  });
}());
