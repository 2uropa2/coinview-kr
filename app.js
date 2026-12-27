'use strict';

const ko = document.documentElement.lang === 'ko';
const byId = id => document.getElementById(id);

// Enable the store link only after the new production app is publicly available.
const playAvailable = false;
if (playAvailable) {
  const link = document.createElement('a');
  link.href = 'https://play.google.com/store/apps/details?id=com.korea.hell.fuckingkimchi';
  link.textContent = ko ? 'Google Play에서 설치하기 ↗' : 'Get it on Google Play ↗';
  byId('release').replaceChildren(link);
  byId('install').textContent = ko
    ? 'Android 8.0 이상에서 이용할 수 있습니다. 무료이며 회원가입이 필요 없고 하단에 배너 광고가 표시됩니다. '
    : 'CoinView is free for Android 8.0 and later, with no sign-up and a banner ad. ';
  byId('install').append(link.cloneNode(true));
}

const gallery = [
  ['01-markets', ko ? '비트코인 시세 비교' : 'Bitcoin prices'],
  ['03-ethereum', ko ? '이더리움 김프 차트' : 'Ethereum chart'],
  ['02-alerts', ko ? '거래소별 알림 설정' : 'Alert settings']
];
const dialog = document.querySelector('dialog');
const shot = byId('slide');
let current = 0;

function showShot(i) {
  current = (i + gallery.length) % gallery.length;
  const [file, label] = gallery[current];
  shot.src = 'assets/' + file + '.png';
  shot.alt = label + (ko ? ' 앱 화면' : ' (Korean app screenshot)');
  byId('caption').textContent = label + '  ·  ' + (current + 1) + ' / ' + gallery.length;
}
for (const id of ['phone', 'preview']) {
  byId(id).addEventListener('click', event => {
    if (!dialog.showModal || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    showShot(0);
    dialog.showModal();
  });
}
byId('close').onclick = () => dialog.close();
byId('prev').onclick = () => showShot(current - 1);
byId('next').onclick = () => showShot(current + 1);
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showShot(current - 1);
  if (event.key === 'ArrowRight') showShot(current + 1);
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
let touch;
shot.addEventListener('touchstart', event => {
  touch = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
shot.addEventListener('touchend', event => {
  if (!touch) return;
  const dx = event.changedTouches[0].clientX - touch.clientX;
  const dy = event.changedTouches[0].clientY - touch.clientY;
  if (Math.abs(dx) > Math.max(45, Math.abs(dy))) showShot(current + (dx < 0 ? 1 : -1));
  touch = null;
});

const fields = ['domestic', 'spot', 'fx', 'peg'].map(byId);
function parse(input) {
  const raw = input.value.trim();
  const valid = /^(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)$/.test(raw);
  const value = valid ? Number(raw.replaceAll(',', '')) : NaN;
  input.setAttribute('aria-invalid', String(!(value > 0)));
  return value;
}

function updateCalculator() {
  const [domestic, spot, fx, peg] = fields.map(parse);
  const reference = spot * peg * fx;
  const gap = 100 * (domestic - reference) / reference;
  const valid = domestic > 0 && reference > 0 && Number.isFinite(gap);
  const pct = Math.abs(gap) < .005 ? 0 : gap;
  const fmt = (value, options) => value.toLocaleString(ko ? 'ko-KR' : 'en-US', options);
  byId('hint').hidden = valid;
  byId('converted').textContent = valid
    ? '₩' + fmt(reference, reference < 1 ? { maximumSignificantDigits: 6 } : { maximumFractionDigits: 2 }) : '—';
  byId('premium').textContent = valid
    ? fmt(pct, { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'exceptZero' }) + '%' : '—';
  byId('premium').classList.toggle('negative', valid && pct < 0);
}
fields.forEach(field => field.addEventListener('input', updateCalculator));
// Promotional links can load just this fixed, illustrative example.
const demo = byId('fx-demo');
if (new URLSearchParams(location.search).get('demo') === 'fx') {
  demo.hidden = false;
  const rates = demo.querySelectorAll('button[data-rate]');
  const applyRate = rate => {
    const example = ['70000000', '50000', rate, '1'];
    fields.forEach((field, i) => { field.value = example[i]; });
    rates.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.rate === rate)));
    updateCalculator();
  };
  rates.forEach(button => button.addEventListener('click', () => applyRate(button.dataset.rate)));
  fields.forEach(field => field.addEventListener('input', () => {
    rates.forEach(button => button.setAttribute('aria-pressed', 'false'));
  }));
  byId('reset').onclick = () => applyRate('1350');
  applyRate('1350');
  const language = document.querySelector('.lang');
  language.href += '?demo=fx#calculator';
} else {
  byId('reset').onclick = () => {
    fields.forEach(field => field.value = field.defaultValue);
    updateCalculator();
  };
  updateCalculator();
}
