/* Калькулятор авто зі США під ключ. Митниця окремо: сторінка kalkulyator-rozmytnennya-avto,
   розбір статей витрат: skilky-koshtuye-pryhnaty-avto-zi-ssha. Тут лише інструмент і суми за ставкою. */
const { estimate, buyerFee, onlineFee, SERVICE, TITLE, IAAI } = require('../assets/turnkey.js');
module.exports = h => {
const { sec, brief, table, link, L, R, $, n, COST, CALC, KEY, AUC, low, high } = h;
const calc = i => estimate({ ship: 3500, year: 2027, ...R, ...i });
const car = { bid: 6000, fuel: 'petrol', cc: 2500, made: 2021 }, x = calc(car);
const about = v => $(Math.round(v / 100) * 100), range = `${about(low)}–${n(Math.round(high / 100) * 100)}`;
const bids = [3000, 5000, 8000, 10000, 15000, 20000].map(b => [b, calc({ bid: b, fuel: 'petrol', cc: 2000, made: 2022 })]);
const kinds = [
  ['Бензин 2.5', { fuel: 'petrol', cc: 2500 }], ['Гібрид 2.5', { fuel: 'hybrid', cc: 2500 }], ['Дизель 3.0', { fuel: 'diesel', cc: 3000 }], ['Електро 75 кВт·год', { fuel: 'electric', kwh: 75 }],
].map(([t, i]) => [t, calc({ ...car, cc: undefined, ...i })]);
const ev = kinds[3][1];
const steps = IAAI.filter(([b]) => b >= 1000);
const span = (from, to) => `$${n(from)}–${n(to - 1)}`;
h.T = { calc, car, x, bids, kinds, steps, span, about, range }; // для ru.cjs
const B10 = '/avto-zi-ssha-do-10000-dolariv/';

return [{
  slug: 'kalkulyator-avto-zi-ssha', rel: ['skilky-koshtuye-pryhnaty-avto-zi-ssha', 'kalkulyator-rozmytnennya-avto', 'avto-zi-ssha-pid-klyuch', 'avto-zi-ssha-do-10000-dolariv'], type: 'WebApplication', crumb: 'Калькулятор авто зі США', turnkey: true,
  title: 'Калькулятор авто зі США під ключ: ставка, доставка, митниця',
  desc: 'Введіть ставку на аукціоні й побачите повну суму в Україні: збір IAAI, доставка, митниця, пенсійний збір. Кожна частина окремим рядком, за курсом НБУ.',
  h1: 'Калькулятор авто зі&nbsp;США під&nbsp;ключ', sub: `Введіть ставку, і калькулятор додасть збір аукціону, доставку й митницю. Приклад: ставка ${$(car.bid)} за бензинове 2.5 2021 року це близько ${about(x.total)} до ремонту.`,
  img: 'media/stock/page-aerial.webp', alt: 'Авто на трасі, вигляд згори',
  cta: ['#calc', 'Порахувати'], cta2: ['#telegram', 'Надіслати лот'],
  card: 'Калькулятор авто зі США', cardText: 'Ставка, доставка й митниця разом',
  body: A => `
<section class="section" id="calc">
  <div class="wrap">
    <div class="tcalc" data-reveal>
      <form class="tcalc__form" data-turnkey novalidate>
        <h2 class="h3">Лот і авто</h2>
        <div class="tcalc__grid">
          <div class="field"><label for="t-bid">Ставка на аукціоні, $</label><input id="t-bid" name="bid" type="text" inputmode="decimal" value="${car.bid}"></div>
          <div class="field"><label for="t-ship">Доставка до кордону України, $</label><input id="t-ship" name="ship" type="text" inputmode="decimal" value="3500"></div>
          <div class="field"><label for="t-auction">Збір аукціону</label><select id="t-auction" name="auction"><option value="iaai">IAAI</option><option value="own">Своя сума</option></select></div>
          <div class="field" data-fee hidden><label for="t-fee">Усі збори аукціону разом, $</label><input id="t-fee" name="fee" type="text" inputmode="decimal"></div>
          <div class="field"><label for="t-fuel">Двигун</label><select id="t-fuel" name="fuel"><option value="petrol">Бензин</option><option value="diesel">Дизель</option><option value="hybrid">Гібрид</option><option value="electric">Електро</option></select></div>
          <div class="field" data-cc><label for="t-cc">Об’єм, см³</label><input id="t-cc" name="cc" type="text" inputmode="numeric" value="${car.cc}"></div>
          <div class="field" data-kwh hidden><label for="t-kwh">Батарея, кВт·год</label><input id="t-kwh" name="kwh" type="text" inputmode="decimal" value="75"></div>
          <div class="field"><label for="t-made">Рік випуску</label><input id="t-made" name="made" type="text" inputmode="numeric" maxlength="4" value="${car.made}"></div>
          <div class="field"><label for="t-year">Рік розмитнення</label><select id="t-year" name="year"><option value="2026">2026</option><option value="2027" selected>2027</option></select></div>
          <div class="field"><label for="t-extra">Інші збори аукціону, $, якщо є</label><input id="t-extra" name="extra" type="text" inputmode="decimal" placeholder="0"></div>
          <div class="field"><label for="t-repair">Ремонт, $, необов’язково</label><input id="t-repair" name="repair" type="text" inputmode="decimal" placeholder="0"></div>
          <div class="field"><label for="t-usd">Курс долара, грн</label><input id="t-usd" name="usd" type="text" inputmode="decimal" value="${R.usd}"></div>
          <div class="field"><label for="t-eur">Курс євро, грн</label><input id="t-eur" name="eur" type="text" inputmode="decimal" value="${R.eur}"></div>
        </div>
        <p class="tcalc__note" data-rate-date>Курс НБУ на 23.12.2026</p>
      </form>
      <div class="tcalc__out" data-turnkey-out aria-live="polite">
        <p class="eyebrow eyebrow--light">Оцінка до ремонту</p>
        <p class="tcalc__sum" data-o="total">${$(x.total)}</p>
        <dl>
          <div><dt>Ставка</dt><dd data-o="bid">${$(car.bid)}</dd></div>
          <div><dt>Збори аукціону</dt><dd data-o="auction">${$(x.auction)}</dd></div>
          <div><dt>Доставка до кордону</dt><dd data-o="ship">${$(3500)}</dd></div>
          <div><dt>Митниця: мито, акциз, ПДВ</dt><dd data-o="customs">${$(x.d.customs)}</dd></div>
          <div><dt>Пенсійний збір, <span data-o="prate">${x.d.rate}%</span></dt><dd data-o="pension">${$(x.d.pension)}</dd></div>
          <div><dt>Сертифікат і реєстрація</dt><dd data-o="papers">${$(x.papers)}</dd></div>
          <div class="tcalc__total" data-repair-row hidden><dt>Разом із ремонтом</dt><dd data-o="repair">—</dd></div>
        </dl>
        <p class="tcalc__hint" data-o="hint">Мито ${$(x.d.duty)}, акциз ${$(x.d.excise)}, ПДВ ${$(x.d.vat)}.</p>
        <a class="btn btn--light" href="https://t.me/akim0905" data-turnkey-send rel="noopener" target="_blank"><span>Надіслати розрахунок у Telegram</span>${A}</a>
      </div>
    </div>
    <p class="tcalc__foot">Це оцінка, а не оферта. Наша послуга в суму не входить: її вартість рахуємо під конкретний лот. Остаточні платежі визначає митниця.</p>
  </div>
</section>` + brief([
    ['Збір аукціону', `За ставки ${$(car.bid)} на IAAI це ${$(buyerFee(car.bid))} плюс ${$(onlineFee(car.bid))} за онлайн-ставку, ${$(SERVICE)} сервісного збору і ${$(TITLE)} за документи.`],
    ['Доставка', `У полі стоїть приклад, $3&nbsp;500. Орієнтир ринку: ${range}.`],
    ['Митниця', 'Рахується від ставки разом зі зборами й доставкою, а не від самої ставки.'],
    ['Не входить', 'Ремонт, послуга компанії, паливна надбавка аукціону, зберігання на майданчику.'],
  ]) + sec('example', 'Приклад', `Ставка ${$(car.bid)}: розрахунок по рядках`, `
      <p>Бензин 2.5, 2021 рік випуску, купівля на IAAI, розмитнення у 2027 році, курс НБУ на 23.12.2026.</p>
      ${table(['Частина', 'Сума'], [
        ['Ставка', $(car.bid)],
        [`Збори IAAI: ${n(buyerFee(car.bid))} + ${onlineFee(car.bid)} + ${SERVICE} + ${TITLE}`, $(x.auction)],
        ['Доставка до кордону, приклад', $(3500)],
        ['Мито, акциз і ПДВ', $(x.d.customs)],
        [`Пенсійний збір ${x.d.rate}%`, $(x.d.pension)],
        ['Сертифікат і реєстрація, орієнтовно', $(x.papers)],
        ['<b>Разом до ремонту</b>', `<b>${$(x.total)}</b>`],
      ], `Авто зі ставкою $6 000 на IAAI`)}
      <p>Чотири числа в зборах IAAI: збір покупця, за онлайн-ставку, сервісний і за документи.</p>
      <p>Ставка тут становить ${Math.round(car.bid / x.total * 100)}% підсумку. Що стоїть за кожною статтею, пояснює сторінка ${link(COST, '«Скільки коштує пригнати авто зі США»')}.</p>`, 'section--paper2')
  + sec('bids', 'За ставкою', 'Скільки вийде за різних ставок', `
      ${table(['Ставка', 'Збори', 'Митниця', 'Разом'], bids.map(([b, r]) => [$(b), $(r.auction), $(r.d.customs), `<b>${$(r.total)}</b>`]), 'Бензин 2.0, 2022 рік, доставка $3 500, оформлення у 2027')}
      <p>«Разом» містить також доставку, пенсійний збір і реєстрацію. Якщо у вас фіксований бюджет, рахуйте від нього до ставки: приклад є на сторінці ${link(B10, 'про авто до $10&nbsp;000')}.</p>
      ${table(['Двигун', 'Митниця', 'Пенсійний збір', 'Разом'], kinds.map(([t, r]) => [t, $(r.d.customs), $(r.d.pension), `<b>${$(r.total)}</b>`]), 'Та сама ставка $6 000 і 2021 рік, різні двигуни')}
      <p>Потрібна лише митна частина або формула акцизу? Для цього є окремий ${link(CALC, 'калькулятор розмитнення')}.</p>`)
  + sec('fee', 'Аукціон', 'Який збір IAAI закладено в розрахунок', `
      <p>Калькулятор бере стандартну шкалу IAAI для покупців з бізнес-ліцензією, які купують небагато авто. Вона діє з 4 листопада 2024 року. Якщо ваш посередник має інший тариф, виберіть «Своя сума» і впишіть його.</p>
      ${table(['Ціна продажу', 'Збір покупця', 'Онлайн-ставка'], steps.map(([b, v], k) => [span(b, steps[k + 1] ? steps[k + 1][0] : 15000), $(v), $(onlineFee(b))]).concat([['від $15&nbsp;000', '7,5% від ціни', $(onlineFee(15000))]]), 'Збори IAAI, до яких додають $105 і $20')}
      <p>Для ставок до $1&nbsp;000 шкала теж врахована. Онлайн-ставка тут означає торги наживо через інтернет, за попередню ставку (proxy) IAAI бере на $10–20 менше. Ще є паливна надбавка: суми в тарифах IAAI немає, тому впишіть її в поле «Інші збори аукціону», коли знатимете.</p>
      <p>Таблиці Copart ми не наводимо, бо не змогли звірити її з першоджерелом. Візьміть збір із розрахунку для вашого акаунта. Чим відрізняються майданчики, читайте в гайді ${link(AUC, 'про купівлю на Copart та IAAI')}.</p>`, 'section--paper2')
  + sec('not', 'Поза сумою', 'Чого в підсумку немає', `
      <ul class="ticks">
        <li><strong>Послуга компанії.</strong> Рахуємо під конкретний лот і називаємо до договору. Що в неї входить: ${link(KEY, 'авто зі США під ключ')}.</li>
        <li><strong>Ремонт.</strong> Для нього є окреме поле. Суму має назвати майстер за фото лота.</li>
        <li><strong>Доставка всередині України.</strong> Поле доставки рахує шлях до кордону, бо саме він входить у митну вартість.</li>
        <li><strong>Простій.</strong> Зберігання на майданчику аукціону чи в порту залежить від того, як швидко заберуть авто.</li>
      </ul>
      <p class="sources">Джерела: ${L.iaai}; ${L.cv}; ${L.tariff}, товарна позиція 8703; ${L.pku}, ст. 190, 193, 215; ${L.mku}, ст. 58; ${L.pf}; ${L.pf27}.</p>`),
  faqTitle: 'Про розрахунок авто зі США',
  faq: [
    ['Як порахувати авто зі США під ключ?', `До ставки додайте збори аукціону й доставку до кордону. Від цієї суми рахують мито, акциз і ПДВ, потім додають пенсійний збір і реєстрацію. Ставка ${$(car.bid)} за бензинове 2.5 2021 року дає близько ${about(x.total)} без ремонту й послуги компанії.`],
    ['Чи є калькулятор доставки авто зі США в Україну?', `Окремого тарифу за штатами тут немає: доставку ви вписуєте самі. Орієнтир за оглядом carVertical: ${range} за весь шлях. Точну суму дає перевізник за адресою майданчика й розміром авто.`],
    ['Чи підходить калькулятор для Copart?', 'Так, якщо вписати збір Copart вручну: виберіть «Своя сума». Доставка й митниця рахуються однаково для обох аукціонів.'],
    ['Скільки коштує під ключ електромобіль зі США?', `За ставки ${$(car.bid)}, батареї 75 кВт·год і 2021 року випуску близько ${about(ev.total)} до ремонту. Мито 0%, пенсійного збору немає, але ПДВ 20% сплачують.`],
    ['Чому підсумок відрізняється від пропозиції компанії?', 'Порівняйте рядки, а не суми. Найчастіше різниця в доставці, послузі компанії, ремонті або в тому, чи враховано пенсійний збір.'],
  ],
}];
};
