/* События Rometto. Подключается ПОСЛЕ основного <script> в rometto_list.html. */
(() => {
'use strict';

// Путь к тизеру: страница может лежать как внутри Rometto/, так и уровнем выше
const TEASER_URL = (/\/rometto\//i.test(location.pathname) ? '' : 'Rometto/') + 'The_Demon_Lion_Son.html';
const ABSENCE_DAYS = 30;
const MERCY_DELAY_SEC = 30; // через сколько секунд в аду появится окно мольбы
const SECRET_WORD = 'demonson';
const PHRASES = { ru: 'Прости меня, Принц Ада Рометторитор', en: 'Forgive me, Prince of Hell Romettoritor' };

const $ = (s) => document.querySelector(s);
const lang = () => (document.body.dataset.lang === 'en' ? 'en' : 'ru');
const t = (ru, en) => (lang() === 'en' ? en : ru);
const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
};
const shake = (node) => { if (!calm) node.animate(
    [0, -12, 10, -8, 6, 0].map((x) => ({ translate: x + 'px 0' })), { duration: 400 }); };
const goTeaser = () => { location.href = TEASER_URL; };

/* ---------- стили ---------- */
const svgCursor = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}") 16 16, pointer`;
const TONGUE = svgCursor('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><path d="M8 4h16v14a8 10 0 0 1-16 0z" fill="#e8607a" stroke="#7a1f35" stroke-width="2"/><path d="M16 6v16" stroke="#7a1f35" stroke-width="2"/></svg>');
const HAND = svgCursor('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><text y="25" font-size="26">✋</text></svg>');

document.head.append(el('style', { textContent: `
.rom-overlay{position:fixed;inset:0;z-index:30010;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.92)}
.rom-box{width:100%;max-width:460px;box-sizing:border-box;padding:24px;border:2px solid #e67e22;border-radius:10px;background:#151515;color:#d2b48c;text-align:center}
.rom-box button,#rom-bar button,#rom-mercy button{margin:6px;padding:10px 16px;border:1px solid #e67e22;border-radius:20px;background:transparent;color:#e67e22;font:bold 14px Arial;cursor:pointer}
.rom-box button{display:block;width:100%;margin:8px 0}
body .rom-final{background:#000;color:#ff6a3d;font:900 clamp(28px,7vw,72px)/1.3 Arial;text-align:center}
#rom-mercy{position:fixed;left:50%;top:14vh;transform:translateX(-50%);z-index:9500;width:min(92vw,520px);box-sizing:border-box;padding:18px;border:2px solid #ff3300;border-radius:10px;background:rgba(15,0,0,.95);color:#ffd0b0;text-align:center}
body.hell-mode #rom-mercy,body.hell-mode #rom-mercy *{pointer-events:auto!important}
#rom-mercy .phrase{user-select:none;font-weight:bold;color:#ff6a3d}
#rom-mercy input{width:100%;box-sizing:border-box;padding:12px;font-size:16px;background:#111;color:#fff;border:2px solid #663322;border-radius:6px}
#rom-mercy input.bad{border-color:#ff1a1a;background:#3a0000}
#rom-bar{position:fixed;right:16px;bottom:16px;z-index:30005;display:flex;flex-direction:column;gap:8px;align-items:flex-end;pointer-events:none}
#rom-bar button{pointer-events:auto;margin:0;padding:8px 14px;font-size:13px}
#rom-phrase{position:fixed;inset:0;z-index:40050;display:flex;align-items:center;justify-content:center;padding:clamp(16px,5vw,48px);box-sizing:border-box;pointer-events:none;text-align:center;color:#ffb36a;font:900 clamp(36px,8vw,120px)/1.12 Arial,sans-serif;text-shadow:0 4px 20px #000,0 0 60px rgba(230,126,34,.8);opacity:0;transition:opacity .45s ease;user-select:none;background:rgba(0,0,0,.35);max-width:100vw;max-height:100dvh;overflow-wrap:break-word;word-break:break-word}
#rom-phrase.show{opacity:1!important}
#rom-phrase.scratch{color:#ff4d4d;text-shadow:0 4px 20px #000,0 0 50px rgba(255,40,40,.85)}
body.rom-sulk #lightbox{z-index:35000!important}
html:has(body.rom-sulk), body.rom-sulk{overflow:hidden!important;height:100vh!important;touch-action:none!important}
body.rom-sulk #page-content > *:not(#refmap-wrapper):not(#particleCanvas),
body.rom-sulk .back-btn, body.rom-sulk #sfw-toggle, body.rom-sulk .toggle-particles,
body.rom-sulk #music-player, body.rom-sulk #hamburgerBtn, body.rom-sulk #backToTop{
    opacity:0.12!important;filter:grayscale(1)!important;pointer-events:none!important;
    transition:opacity .4s ease,filter .4s ease}
body.rom-sulk #refmap-wrapper{position:relative;z-index:20;opacity:1!important;filter:none!important;pointer-events:auto!important}
body.rom-sulk #langToggle, body.rom-sulk .lang-switch{opacity:1!important;filter:none!important;pointer-events:auto!important;z-index:30050!important}
body.rom-sulk #box-paws, body.rom-sulk #box-paws2{cursor:${HAND}!important;border-radius:12px;z-index:5;pointer-events:auto;animation:pawPulse 1.6s ease-in-out infinite}
body.rom-sulk:not(.sfw) #box-paws, body.rom-sulk:not(.sfw) #box-paws2{cursor:${TONGUE}!important}
body.rom-sulk:not(.sfw) #box-genitals{z-index:6;pointer-events:auto}
@keyframes pawPulse{
  0%,100%{box-shadow:0 0 12px 2px rgba(230,126,34,.35);outline:2px solid rgba(230,126,34,.4)}
  50%{box-shadow:0 0 28px 8px rgba(230,126,34,.75);outline:3px solid rgba(255,160,50,.8)}
}
.rom-float{position:fixed;pointer-events:none;z-index:30030;font-size:28px;animation:floatUp 1.1s ease-out forwards;text-shadow:0 0 8px #000}
@keyframes floatUp{to{transform:translateY(-80px) scale(1.4);opacity:0}}
#rom-claws{position:fixed;inset:0;width:100%;height:100%;z-index:30020;pointer-events:none;opacity:0;transition:opacity .4s}
#rom-claws path{stroke:#ff2a2a;stroke-width:2.2;fill:none;stroke-linecap:round;stroke-dasharray:200;animation:romClaw .55s ease-out}
@keyframes romClaw{from{stroke-dashoffset:200;opacity:0}to{stroke-dashoffset:0;opacity:1}}
` }));

/* ---------- пасхалки: консоль, клавиатура, F12 ---------- */
window.demon = () => { goTeaser(); return '🔥'; };


let typed = '';
document.addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input, textarea')) return;
    if (e.altKey && e.shiftKey && e.code === 'KeyD') { e.preventDefault(); goTeaser(); return; }
    // e.code не зависит от раскладки: слово сработает и на русской клавиатуре
    if (!/^Key[A-Z]$/.test(e.code)) return;
    typed = (typed + e.code.slice(3).toLowerCase()).slice(-SECRET_WORD.length);
    if (typed === SECRET_WORD) goTeaser();
});

let lastSeen = 0;
window.onDevtoolsOpen = () => {
    if (Date.now() - lastSeen < 3500) return;
    lastSeen = Date.now();
    if (document.body.classList.contains('hell-mode')) spawnSeen();
    if (document.body.classList.contains('rom-sulk')) {
        showPhrase('В коде ищешь выход? Его там нет.', 'Looking for a way out in the code? There isn\'t one.');
        hidePhraseSoon(2800);
    }
};

/* ---------- режим ада: мольба о пощаде ---------- */
// Та же блокировка мыши, что и раньше, но окно с мольбой остаётся доступным
window.blockMouse = () => {
    ['click', 'mousedown', 'mouseup', 'pointerdown', 'touchstart', 'touchend', 'contextmenu'].forEach((type) => {
        document.addEventListener(type, (e) => {
            if (!document.body.classList.contains('hell-mode')) return;
            if (e.target.closest && e.target.closest('#rom-mercy')) return;
            e.preventDefault();
            e.stopPropagation();
        }, true);
    });
};

const originalStartHell = window.startHell;
window.startHell = () => {
    originalStartHell();
    store.set('romHell', '1'); // останется, если закрыть вкладку без извинений
    setTimeout(showMercy, MERCY_DELAY_SEC * 1000);
};

function showMercy() {
    const mine = lang(), other = mine === 'ru' ? 'en' : 'ru';
    const input = el('input', { type: 'text', autocomplete: 'off', spellcheck: false });
    input.setAttribute('aria-label', t('Фраза извинения', 'Apology phrase'));
    const note = el('p', { role: 'status' });
    const send = el('button', { type: 'button', textContent: t('Молить о пощаде', 'Beg for mercy') });
    const box = el('div', { id: 'rom-mercy' },
        el('p', { textContent: t('Напиши слово в слово:', 'Type it word for word:') }),
        el('p', { className: 'phrase', textContent: PHRASES[mine] }),
        input, send, note);

    ['paste', 'drop'].forEach((type) => input.addEventListener(type, (e) => e.preventDefault()));

    const submit = () => {
        const value = input.value.trim();
        if (value !== PHRASES[mine] && value !== PHRASES[other]) {
            input.classList.add('bad');
            note.textContent = t('Даже извиниться без ошибок не можешь? Ещё раз. Слово в слово.',
                                 'You can’t even apologize without mistakes? Again. Word for word.');
            shake(box);
            return;
        }
        const swapped = value === PHRASES[other];
        store.del('romHell');
        input.classList.remove('bad');
        input.disabled = send.disabled = true;
        note.textContent = swapped
            ? t('Ты от страха вспомнил другой язык или решил „проверить, что будет“? Смешной смертный. Ладно, на этот раз ты свободен.',
                'Did fear make you recall another tongue, or did you just decide to “test what happens”? Funny mortal. Fine, you’re free… this time.')
            : t('Хорошо… Ты прощён и свободен.', 'Very well… You are forgiven and free.');
        // та же фраза крупно на весь экран
        document.body.append(el('div', { className: 'rom-overlay rom-final', textContent: note.textContent }));
        setTimeout(() => {
            if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
            location.reload(); // обычная страница Rometto, уже без ада
        }, swapped ? 6000 : 3500);
    };
    send.addEventListener('click', submit);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    document.body.append(box);
    input.focus();
}

/* ---------- долгое отсутствие / побег из ада ---------- */
function checkReturn() {
    const last = Number(store.get('lastVisit'));
    const now = Date.now();
    if (store.get('romHell')) store.set('romDemand', 'escape');
    else if (last && now - last > ABSENCE_DAYS * 864e5) store.set('romDemand', 'absence');
    // повторный визит в тот же день (5 мин – 4 часа)
    if (last && now - last > 5 * 60 * 1000 && now - last < 4 * 3600 * 1000) {
        store.set('romRevisit', '1');
    }
    store.del('romHell');
    store.set('lastVisit', String(now));
}

function showDemand(reason, excuses = 0) {
    const text = el('p', { textContent: excuses
        ? t('И это всё? Попробуй ещё раз. И подумай хорошенько.', 'Is that all? Try again. And think carefully.')
        : reason === 'escape'
            ? t('Сбежал из моего ада, даже не извинившись? Объяснись.', 'Fled my hell without even apologizing? Explain yourself.')
            : t('И где тебя носило так долго? Объяснись.', 'And where have you been all this time? Explain yourself.') });
    const box = el('div', { className: 'rom-box' }, text);
    const overlay = el('div', { className: 'rom-overlay' }, box);
    overlay.setAttribute('role', 'dialog');
    const option = (label, action) => box.append(el('button', { type: 'button', textContent: label,
        onclick: () => { overlay.remove(); action(); } }));

    option(t('Прости, о великий. Больше не повторится.', 'Forgive me, great one. It won’t happen again.'), () => {
        store.del('romDemand');
        const ok = el('div', { className: 'rom-overlay' }, el('div', { className: 'rom-box' },
            el('p', { textContent: t('Хмф. Ладно, проходи. Но я запомнил.', 'Hmph. Fine, come in. But I’ll remember this.') })));
        document.body.append(ok);
        setTimeout(() => ok.remove(), 2500);
    });
    option(t('Интернет кончился… и собака съела роутер.', 'The internet ran out… and my dog ate the router.'),
        () => (excuses ? startSulk() : showDemand(reason, 1)));
    option(t('А что, соскучился, котик?', 'Why, did you miss me, kitty?'), startSulk);
    document.body.append(overlay);
}

/* ---------- режим «Обиженный лев» ---------- */
const LICK_LINES = [
    ['Хм.', 'Hm.'],
    ['Ещё.', 'More.'],
    ['Ещё раз.', 'Again.'],
    ['Продолжай.', 'Keep going.'],
    ['Не останавливайся.', 'Don’t stop.'],
    ['Хм… кажется, мы нашли тебе подходящее место.', 'Hm… looks like we found the right place for you.'],
    ['...Ладно, это почти приятно.', '...Fine, that’s almost pleasant.'],
    ['Ты начинаешь понимать.', 'You’re starting to understand.'],
    ['Так-то лучше.', 'That’s better.'],
    ['Ещё чуть-чуть.', 'Just a little more.'],
    ['Неплохо.', 'Not bad.'],
    ['Продолжай лизать.', 'Keep licking.'],
    ['Мои лапы это заслужили.', 'My paws deserve this.'],
    ['Хмф… ладно.', 'Hmph… fine.'],
    ['Ты на правильном пути.', 'You’re on the right path.']
];
const FINAL_LINE = ['Так и быть, прощён. Больше не пропадай.', 'Very well, you’re forgiven. Don’t disappear again.'];
const SCRATCH_LINES = [
    ['Эй, не смей! Твоё место у лап.', 'Hey, don’t you dare! Your place is at the paws.'],
    ['Руки прочь!', 'Hands off!'],
    ['Туда нельзя.', 'Not there.'],
    ['Слишком рано.', 'Too soon.'],
    ['Сначала заслужи прощение.', 'Earn forgiveness first.'],
    ['Не наглей.', 'Don’t get cocky.'],
    ['Лапы. Только лапы.', 'Paws. Only the paws.'],
    ['Ещё раз так сделаешь — и всё сначала.', 'Do that again and we start over.'],
    ['Кто разрешил?', 'Who gave you permission?'],
    ['Убери лапы.', 'Get your paws off.']
];
let sulking = false, licks = 0, needed = 5, phraseEl, phraseTimer, lastScratch = 0;

function randNeeded() { return 5 + Math.floor(Math.random() * 8); } // 5–12

function showPhrase(ru, en, isScratch = false) {
    if (!phraseEl) {
        phraseEl = el('div', { id: 'rom-phrase' });
        document.body.append(phraseEl);
    }
    clearTimeout(phraseTimer);
    phraseEl.textContent = t(ru, en);
    phraseEl.classList.toggle('scratch', isScratch);
    phraseEl.classList.add('show');
    fitPhraseFont();
}

function fitPhraseFont() {
    if (!phraseEl || !phraseEl.classList.contains('show')) return;
    const el = phraseEl;
    let size = Math.min(120, Math.max(36, window.innerWidth * 0.08));
    el.style.fontSize = size + 'px';
    // Shrink until it fits
    for (let i = 0; i < 30 && (el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth); i++) {
        size = Math.max(18, size * 0.92);
        el.style.fontSize = size + 'px';
    }
}

window.addEventListener('resize', () => {
    if (phraseEl && phraseEl.classList.contains('show')) fitPhraseFont();
});

function hidePhraseSoon(ms = 2800) {
    if (!phraseEl) return;
    clearTimeout(phraseTimer);
    phraseTimer = setTimeout(() => phraseEl && phraseEl.classList.remove('show'), ms);
}

function startSulk() {
    store.del('romDemand');
    store.set('romSulk', '1');
    sulking = true;
    licks = 0;
    needed = randNeeded();

    const ref = $('#refmap-wrapper');
    if (ref) {
        ref.scrollIntoView({ block: 'center', behavior: 'instant' });
    }

    document.body.classList.add('rom-sulk');

    showPhrase(
        'Лев обижен. Заслужи прощение у его лап.',
        'The lion is offended. Earn forgiveness at his paws.'
    );
    hidePhraseSoon(3200);
}

function lick(e) {
    if (!sulking) return;
    const isSfw = document.body.classList.contains('sfw');
    const emoji = isSfw ? '🐾' : '👅';
    const floater = el('div', { className: 'rom-float', textContent: emoji });
    const x = (e && e.clientX) || window.innerWidth / 2;
    const y = (e && e.clientY) || window.innerHeight * 0.7;
    floater.style.left = (x - 14) + 'px';
    floater.style.top = (y - 20) + 'px';
    document.body.append(floater);
    setTimeout(() => floater.remove(), 1100);

    licks++;
    const isLast = licks >= needed;
    let ru, en;
    if (isLast) {
        [ru, en] = FINAL_LINE;
    } else {
        [ru, en] = LICK_LINES[Math.floor(Math.random() * LICK_LINES.length)];
    }
    showPhrase(ru, en);
    hidePhraseSoon(isLast ? 3200 : 1800);

    if (!isLast) return;
    sulking = false;
    store.del('romSulk');
    store.set('romForgiven', String(Date.now()));
    const sulkN = (Number(store.get('romSulkCount')) || 0) + 1;
    store.set('romSulkCount', String(sulkN));
    if (sulkN >= 2) {
        setTimeout(() => showPhrase(
            sulkN === 2 ? 'Опять ты? Заведи себе будильник.' : 'Снова? Я уже сбился со счёта.',
            sulkN === 2 ? 'You again? Set yourself an alarm.' : 'Again? I’ve lost count already.'
        ), 400);
        setTimeout(() => hidePhraseSoon(3200), 500);
    }
    document.body.classList.remove('rom-sulk');

}

function scratch() {
    if (Date.now() - lastScratch < 1400) return;
    lastScratch = Date.now();
    licks = 0;
    needed = randNeeded();
    const [sru, sen] = SCRATCH_LINES[Math.floor(Math.random() * SCRATCH_LINES.length)];
    showPhrase(sru, sen, true);
    hidePhraseSoon(2200);
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.id = 'rom-claws';
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('preserveAspectRatio', 'none');
    for (const x of [12, 28, 44, 60, 76]) {
        const p = document.createElementNS(ns, 'path');
        p.setAttribute('d', `M${x} 8 Q${x + 18} 40 ${x + 22} 92`);
        svg.append(p);
    }
    document.body.append(svg);
    requestAnimationFrame(() => svg.style.opacity = '1');
    if (!calm) {
        const ref = $('#refmap-wrapper');
        if (ref) ref.animate(
            [{translate: '0 0'}, {translate: '-6px 2px'}, {translate: '8px -3px'}, {translate: '-4px 1px'}, {translate: '0 0'}],
            {duration: 380, easing: 'ease-out'}
        );
    }
    setTimeout(() => { svg.style.opacity = '0'; setTimeout(() => svg.remove(), 400); }, 700);
}


const MOUTH_LINES = [
    ['Сейчас укушу.', 'I\'ll bite you now.'],
    ['Не надо.', 'Don\'t.'],
    ['Поранишься о зубы.', 'You\'ll cut yourself on the teeth.'],
    ['Наглый смертный… глупый смертный… *клац*', 'Bold mortal… stupid mortal… *clack*'],
    ['*клац зубами*', '*clacks teeth*'],
    ['Осторожнее.', 'Careful.'],
    ['Ещё ближе — и без пальцев останешься.', 'Any closer and you lose the fingers.'],
    ['Не суй туда ничего.', 'Don\'t stick anything in there.'],
    ['Зубы острые.', 'The teeth are sharp.'],
    ['*рычит и щёлкает*', '*growls and snaps*'],
    ['Хочешь проверить?', 'Want to test it?'],
    ['Я предупредил.', 'I warned you.']
];
let lastMouth = 0;
function onMouth(e) {
    return e.target.closest && e.target.closest('#box-mouth');
}
const onGenitals = (e) => sulking && !document.body.classList.contains('sfw') &&
    e.target.closest && e.target.closest('#box-genitals');

document.addEventListener('pointerover', (e) => {
    if (onGenitals(e)) scratch();
    else if (onMouth(e) && Date.now() - lastMouth > 1200) {
        lastMouth = Date.now();
        const [mru, men] = MOUTH_LINES[Math.floor(Math.random() * MOUTH_LINES.length)];
        showPhrase(mru, men);
        hidePhraseSoon(1800);
    }
});

function isOnRef(e) {
    return e.target.closest && (
        e.target.closest('#refmap-wrapper') ||
        e.target.closest('#refmap-img') ||
        e.target.closest('#lightbox') ||
        e.target.closest('.lb-box')
    );
}
const ALLOWED = '#langToggle, .lang-switch, #rom-phrase';

['click', 'auxclick', 'pointerdown', 'mousedown', 'touchstart', 'keydown', 'contextmenu'].forEach((type) => {
    window.addEventListener(type, (e) => {
        if (!sulking || !e.target.closest) return;
        // разрешаем только смену языка, плашку и закрытие лайтбокса
        if (e.target.closest(ALLOWED)) return;
        if (type === 'keydown') {
            e.preventDefault();
            e.stopImmediatePropagation();
            return;
        }
        const inGen = onGenitals(e);
        const onRef = isOnRef(e);
        e.preventDefault();
        e.stopImmediatePropagation();
        if (type !== 'click') return;
        if (inGen) { scratch(); return; }
        if (onMouth(e)) {
            if (Date.now() - lastMouth < 900) return;
            lastMouth = Date.now();
            const [mru, men] = MOUTH_LINES[Math.floor(Math.random() * MOUTH_LINES.length)];
            showPhrase(mru, men);
            hidePhraseSoon(2000);
            return;
        }
        if (onRef || e.target.closest('#box-paws') || e.target.closest('#box-paws2')) lick(e);
    }, true);
});


['wheel', 'touchmove'].forEach((type) => {
    window.addEventListener(type, (e) => {
        if (!sulking) return;
        e.preventDefault();
    }, { passive: false, capture: true });
});

/* ==================== ОБЫЧНЫЙ РЕЖИМ: реакции и фразы ==================== */
const isNormalMode = () =>
    !sulking &&
    !document.body.classList.contains('rom-sulk') &&
    !document.body.classList.contains('hell-mode') &&
    $('#page-content')?.style.display === 'flex';

const PAW_HOVER_LINES = [
    ['Мрррр… льву нравится, когда ты их трогаешь.', 'Mrrrr… the lion likes it when you touch them.'],
    ['Хорошо знаешь, куда тянуть руки.', 'You know exactly where to put your hands.'],
    ['Мягкие? Не обманывайся, когти всё ещё на месте.', 'Soft? Don’t be fooled, the claws are still there.'],
    ['Так-то лучше. Продолжай.', 'That’s better. Keep going.'],
    ['Мрр… задержись ещё немного.', 'Mrr… stay there a little longer.'],
    ['Ты не первый, кто залипает на мои лапы.', 'You’re not the first to get stuck on my paws.'],
    ['Смело. А если я их сожму?', 'Bold. What if I clench them?'],
    ['Удобное место выбрал, а?', 'Picked a nice spot, didn’t you?'],
    ['Тёплые, правда? Можешь не отпускать.', 'Warm, aren’t they? You don’t have to let go.'],
    ['Мрр… ладно, сегодня разрешаю.', 'Mrr… fine, I’ll allow it today.'],
    ['Осторожнее с подушками, я ведь могу и замурчать.', 'Careful with the pads, I might actually purr.'],
    ['Наконец-то кто-то проявляет должное уважение.', 'Finally, someone shows proper respect.'],
    ['Если не уберёшь курсор — придётся остаться тут навсегда.', 'If you don’t move that cursor, you’re staying here forever.'],
    ['Мррр… ниже, ближе к когтям.', 'Mrrr… lower, closer to the claws.'],
    ['Думаешь, я не замечаю? Замечаю всё.', 'Think I don’t notice? I notice everything.'],
    ['Вот так. Хороший смертный.', 'Just like that. Good mortal.'],
    ['Нравится смотреть… или хочется поближе?', 'Like looking… or want to get closer?'],
    ['Мои лапы заслуживают всего твоего внимания.', 'My paws deserve all your attention.'],
    ['Мрр… чуть не заснул от твоего наведения.', 'Mrr… almost fell asleep from that hover.'],
    ['Правильный выбор зоны.', 'Good choice of zone.']
];

const MOUTH_HOVER_LINES = [
    ['Осторожнее, пальцы не отрастут.', 'Careful, fingers don’t grow back.'],
    ['Проверяешь, острые ли? Можешь не сомневаться.', 'Checking if they’re sharp? Don’t doubt it.'],
    ['Заглядываешь? Думаешь, там есть выход?', 'Peeking inside? Think there’s a way out in there?'],
    ['Один неверный клик — и кусь.', 'One wrong click — and chomp.'],
    ['Не суй курсор туда, откуда его не достанешь.', 'Don’t stick your cursor where you can’t pull it back.'],
    ['Красивые клыки, да? Любуйся на расстоянии.', 'Nice fangs, huh? Admire from a distance.'],
    ['Зеваю я… или примеряюсь?', 'Am I yawning… or sizing you up?'],
    ['Слишком близко. Лев не любит, когда ему считают зубы.', 'Too close. The lion doesn’t like having his teeth counted.'],
    ['Сейчас укушу.', 'I’ll bite you now.'],
    ['Не надо.', 'Don’t.'],
    ['Поранишься о зубы.', 'You’ll cut yourself on the teeth.'],
    ['Наглый смертный… глупый смертный… *клац*', 'Bold mortal… stupid mortal… *clack*'],
    ['*клац зубами*', '*clacks teeth*'],
    ['Осторожнее.', 'Careful.'],
    ['Зубы острые.', 'The teeth are sharp.'],
    ['Я предупредил.', 'I warned you.']
];

const HEIGHT_HOVER_LINES = [
    ['И ты вот такой рядом со мной?', 'And that’s really you next to me?'],
    ['417 сантиметров. Ты мне даже до плеча не достаёшь.', '417 cm. You don’t even reach my shoulder.'],
    ['Осторожнее, не наступи сам на себя. А лучше — я не наступлю.', 'Careful, don’t trip over yourself. Better yet — I’ll try not to step on you.'],
    ['Удобно там, снизу?', 'Comfortable down there?'],
    ['С такого ракурса тебе лучше всего видны именно лапы. Случайность?', 'From that angle, the paws are right in your view. Coincidence?'],
    ['Карманный формат.', 'Pocket-sized.'],
    ['Если подпрыгнешь — может, рассмотришь колено.', 'If you jump, maybe you’ll see my knee.'],
    ['Ну ничего, мелкие обычно быстрее бегают.', 'Oh well, the small ones usually run faster.'],
    ['Смотри не задирай голову слишком сильно — шею свернёшь.', 'Don’t tilt your head back too far — you’ll strain your neck.'],
    ['Маленький человечек.', 'Tiny little human.'],
    ['Даже моя лапа больше тебя.', 'Even my paw is bigger than you.']
];

const GENITALS_HOVER_LINES = [
    ['Мррр… смелый. Прямо сразу туда?', 'Mrrrr… bold. Straight to the point?'],
    ['Хм… а ты не стесняешься, смотрю.', 'Hm… not shy at all, are you?'],
    ['Мрр… хорошо, что я сегодня в настроении.', 'Mrr… lucky for you I’m in a good mood today.'],
    ['Ого, прямо без прелюдий?', 'Whoa, skipping the warm-up?'],
    ['Мррр… ну-ну, продолжай, раз начал.', 'Mrrr… go on then, since you started.'],
    ['Неплохо. Лев это одобряет.', 'Not bad. The lion approves.'],
    ['Слишком уверенно для того, кто даже не поздоровался.', 'Pretty confident for someone who didn’t even say hi.'],
    ['Мрр… знаешь, как правильно подластиться.', 'Mrr… you know how to get on my good side.'],
    ['Вот так. Никаких запретов, пока я добрый.', 'Just like that. No rules while I’m being nice.'],
    ['Интересно, ты всегда такой любопытный?', 'I wonder, are you always this curious?'],
    ['Мррр… не торопись, наслаждайся моментом.', 'Mrrr… don’t rush, enjoy the moment.'],
    ['Повезло тебе, что я добрый — иначе без царапин не обошлось бы.', 'Lucky for you I’m kind — otherwise you wouldn’t get off without scratches.'],
    ['Хмф… ладно, тебе можно.', 'Hmph… fine, you’re allowed.'],
    ['Мрр… кажется, лапы отошли на второй план.', 'Mrr… looks like the paws just dropped to second place.'],
    ['Продолжай в том же духе — может, и вовсе отсюда не уйдёшь.', 'Keep that up — you might never leave this place.'],
    ['Мррр… тёплый взгляд. Мне нравится.', 'Mrrr… warm look. I like it.'],
    ['Не спеши. У нас есть время.', 'Don’t rush. We have time.'],
    ['Хм… любопытный смертный.', 'Hm… curious mortal.'],
    ['Мрр… можешь смотреть дольше.', 'Mrr… you can look longer.'],
    ['Смело и приятно.', 'Bold and pleasant.'],
    ['Мррр… продолжай, я не против.', 'Mrrr… keep going, I don’t mind.'],
    ['Хорошо, что не боишься.', 'Good that you’re not afraid.'],
    ['Мрр… тебе можно потрогать взглядом.', 'Mrr… you’re allowed to touch with your eyes.'],
    ['Ладно, сегодня я добрый.', 'Fine, I’m kind today.'],
    ['Мррр… нравится?', 'Mrrr… like it?'],
    ['Не стесняйся. Я тоже не стесняюсь.', 'Don’t be shy. I’m not either.'],
    ['Мрр… приятно, когда замечают.', 'Mrr… it’s nice to be noticed.'],
    ['Хмф… продолжай в том же духе.', 'Hmph… keep that energy.'],
    ['Мррр… ты мне нравишься таким.', 'Mrrr… I like you like this.'],
    ['Спокойно. Я никуда не денусь.', 'Easy. I’m not going anywhere.']
];

let lastNormalHover = 0;
function triggerZonePhrase(lines) {
    if (!isNormalMode()) return;
    if (Date.now() - lastNormalHover < 1800) return;
    lastNormalHover = Date.now();
    const [ru, en] = lines[Math.floor(Math.random() * lines.length)];
    showPhrase(ru, en);
    hidePhraseSoon(2200);
}

document.addEventListener('pointerover', (e) => {
    if (!isNormalMode() || !e.target.closest) return;
    if (e.target.closest('#box-paws') || e.target.closest('#box-paws2')) {
        triggerZonePhrase(PAW_HOVER_LINES);
    } else if (e.target.closest('#box-mouth')) {
        triggerZonePhrase(MOUTH_HOVER_LINES);
    } else if (e.target.closest('#box-size')) {
        triggerZonePhrase(HEIGHT_HOVER_LINES);
    } else if (e.target.closest('#box-genitals') && !document.body.classList.contains('sfw')) {
        triggerZonePhrase(GENITALS_HOVER_LINES);
    }
});

/* --- спам языком --- */
let langClicks = [];
document.addEventListener('click', (e) => {
    if (!isNormalMode() || !e.target.closest('#langToggle, .lang-switch')) return;
    const now = Date.now();
    langClicks = langClicks.filter(t => now - t < 2500);
    langClicks.push(now);
    if (langClicks.length >= 4) {
        langClicks = [];
        showPhrase('Определись уже, на каком языке со мной говорить.', 'Make up your mind on what language you want to speak with me.');
        hidePhraseSoon(2800);
    }
}, true);

/* --- SFW / 18+ --- */
const sfwBtn = $('#sfw-toggle');
if (sfwBtn) {
    sfwBtn.addEventListener('click', () => {
        if (!isNormalMode()) return;
        setTimeout(() => {
            const isSfwNow = document.body.classList.contains('sfw');
            const toSfw = [
                ['Испугался? Ну-ну.', 'Got scared? Sure, sure.'],
                ['Что такое, боишься смотреть на настоящего „большого“ льва или комплексы сработали?', 'What’s wrong, afraid to look at a real “big” lion, or did your insecurities kick in?'],
                ['Что такое? Родители подошли?', 'What’s wrong? Did your parents walk in?']
            ];
            const toNsfw = [
                ['Вот так лучше.', 'That’s better.'],
                ['Мама ушла? Не бойся, я не скажу.', 'Mom left? Don’t worry, I won’t tell.'],
                ['Решил узреть настоящего льва во всей его красе?', 'Decided to behold a real lion in all his glory?'],
                ['Вот так, смертный, так ведь более „естественно“, чем будто кастрированные львы из Disney.', 'That’s it, mortal — much more “natural” than those seemingly neutered lions from Disney.']
            ];
            const pool = isSfwNow ? toSfw : toNsfw;
            const [ru, en] = pool[Math.floor(Math.random() * pool.length)];
            showPhrase(ru, en);
            hidePhraseSoon(3000);
        }, 50);
    });
}

/* --- музыка --- */
let lastMusicReact = 0;
const music = $('#bg-music');
if (music) {
    const reactMusic = () => {
        if (!isNormalMode() || Date.now() - lastMusicReact < 12000) return;
        if (music.paused || music.muted) {
            lastMusicReact = Date.now();
            showPhrase('Не нравится? Хмф, ладно…', 'Don’t like it? Hmph, fine…');
            hidePhraseSoon(2500);
        }
    };
    music.addEventListener('pause', reactMusic);
    music.addEventListener('volumechange', reactMusic);
}

/* --- быстрый скролл + удар после 3 нарушений --- */
let lastScrollReact = 0, scrollAccum = 0, scrollTimer, scrollStrikes = 0;
function screenShake() {
    if (calm) return;
    const body = document.body;
    body.animate(
        [
            { transform: 'translate(0, 0)' },
            { transform: 'translate(-10px, 6px)' },
            { transform: 'translate(12px, -8px)' },
            { transform: 'translate(-8px, 4px)' },
            { transform: 'translate(6px, -3px)' },
            { transform: 'translate(-3px, 2px)' },
            { transform: 'translate(0, 0)' }
        ],
        { duration: 480, easing: 'ease-out' }
    );
}
window.addEventListener('wheel', (e) => {
    if (!isNormalMode()) return;
    scrollAccum += Math.abs(e.deltaY);
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => { scrollAccum = 0; }, 250);
    if (scrollAccum > Math.max(280, window.innerHeight * 0.5) && Date.now() - lastScrollReact > 8000) {
        lastScrollReact = Date.now();
        scrollAccum = 0;
        scrollStrikes++;
        if (scrollStrikes < 3) {
            // мягкое предупреждение на 1–2 раз
            showPhrase('Куда так несёшься? Читай внимательно.', 'Where are you rushing off to? Read carefully.');
            hidePhraseSoon(2200);
        } else {
            // 3-й раз — удар
            scrollStrikes = 0;
            screenShake();
            showPhrase('Перестань носиться как зебра в панике.', 'Stop running around like a zebra in panic.');
            hidePhraseSoon(3200);
        }
    }
}, { passive: true });

/* --- смена вкладки --- */
let savedTitle = '';
document.addEventListener('visibilitychange', () => {
    if (!isNormalMode() && !document.body.classList.contains('rom-sulk')) return;
    if (document.hidden) {
        savedTitle = document.title;
        document.title = lang() === 'en' ? 'Where did you go? 👀' : 'Куда ушёл? 👀';
    } else if (savedTitle) {
        document.title = savedTitle;
        savedTitle = '';
    }
});

/* --- AFK --- */
let afkTimer;
function resetAfk() {
    clearTimeout(afkTimer);
    if (!isNormalMode() || document.hidden) return;
    afkTimer = setTimeout(() => {
        if (isNormalMode() && !document.hidden) {
            showPhrase('Уснул там?', 'Did you fall asleep?');
            hidePhraseSoon(2800);
        }
    }, 90000);
}
['mousemove', 'keydown', 'click', 'scroll', 'touchstart'].forEach(ev =>
    document.addEventListener(ev, resetAfk, { passive: true }));
resetAfk();

/* --- копирование --- */
document.addEventListener('copy', (e) => {
    if (!isNormalMode()) return;
    if (e.target.closest && e.target.closest('input, textarea')) return;
    showPhrase('Куда это ты моё описание тащишь?', 'Where do you think you’re dragging my description off to?');
    hidePhraseSoon(2800);
});

/* --- повторный визит (после возрастного экрана) --- */
function maybeRevisit() {
    if (store.get('romRevisit') && isNormalMode()) {
        store.del('romRevisit');
        setTimeout(() => {
            showPhrase(
                'Соскучился? Ты ведь только что был тут. Или так сильно понравилось смотреть, как большой кот отдыхает? Или… тебе нравятся мои лапы? А может хвост?',
                'Missed me? You were just here. Or did you really like watching a big cat rest? Or… his paws?'
            );
            hidePhraseSoon(4500);
        }, 1200);
    }
}

/* ---------- запуск: ждём, пока пройден возрастной экран ---------- */
window.addEventListener('load', () => {
    checkReturn();
    const wait = setInterval(() => {
        const content = $('#page-content'), birthday = $('#birthday-popup');
        if (content.style.display !== 'flex' || (birthday && birthday.style.display === 'flex')) return;
        clearInterval(wait);
        if (store.get('romSulk')) startSulk();
        else if (store.get('romDemand')) showDemand(store.get('romDemand'));
        else maybeRevisit();
    }, 400);
});
})();
