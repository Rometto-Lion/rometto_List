/* События Rometto. Подключается ПОСЛЕ основного <script> в rometto_list.html. */
(() => {
'use strict';

// Путь к тизеру: страница может лежать как внутри Rometto/, так и уровнем выше
const TEASER_URL = (/\/rometto\//i.test(location.pathname) ? '' : 'Rometto/') + 'The_Demon_Lion_Son.html';
const ABSENCE_DAYS = 30;
const MERCY_DELAY_SEC = 30; // через сколько секунд в аду появится окно мольбы
const SECRET_WORD = 'demonson';
function normalizeBypass(s) {
    return (s || '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim();
}
const BYPASS_PHRASES = {
    kiasi: {
        match: 'это я киаси',
        sulk: ['Привет, крошка… извини, что напугал, иди обниму…', 'Hey, baby… sorry I scared you, come here for a hug…'],
        hell: ['Привет, крошка… извини, что напугал, иди обниму…', 'Hey, baby… sorry I scared you, come here for a hug…'],
        demand: ['Привет, крошка… извини, что напугал, иди обниму…', 'Hey, baby… sorry I scared you, come here for a hug…']
    },
    romka: {
        match: 'это ромка я знаю киаси и тебе нравится закаты',
        sulk: ['Ромка… хорошо. Обида снята.', 'Romka… all right. Sulk lifted.'],
        hell: ['Ромка. Хорошо. Выходи.', 'Romka. All right. Come out.'],
        demand: ['Ромка… хорошо. Обида снята.', 'Romka… all right. Sulk lifted.']
    },
    badd: {
        match: 'это бадд',
        sulk: ['Ой, сэр Бадд, простите, не узнал вас… в темноте)))', 'Oh, Sir Badd, forgive me, didn’t recognize you… in the dark)))'],
        hell: ['Ой, сэр Бадд, простите, не узнал вас… в темноте)))', 'Oh, Sir Badd, forgive me, didn’t recognize you… in the dark)))'],
        demand: ['Ой, сэр Бадд, простите, не узнал вас… в темноте)))', 'Oh, Sir Badd, forgive me, didn’t recognize you… in the dark)))']
    }
};
function getBypassWho(text) {
    const n = normalizeBypass(text);
    for (const [key, data] of Object.entries(BYPASS_PHRASES)) {
        if (n.includes(data.match) || n.endsWith(data.match)) return key;
    }
    return null;
}

const RUDE_WORDS = [
    'блять','бля','хуй','пизд','ебан','ебл','сука','мраз','дебил','идиот','мудак','долбо','говн','залуп','пидор','педик',
    'fuck','shit','bitch','asshole','cunt','dick','bastard','retard','idiot','moron','slut'
];
function isRude(text) {
    const n = (text || '').toLowerCase();
    return RUDE_WORDS.some(w => n.includes(w));
}

const FORGIVE_LINES = [
    ['Ладно, поверю на этот раз…', 'Fine, I’ll believe you this time…'],
    ['Хмф. Убедил. Проходи, но я запомнил.', 'Hmph. You convinced me. Come in, but I’ll remember.'],
    ['Хорошо… на этот раз прощаю.', 'Very well… you’re forgiven this time.'],
    ['Ладно, мелкий. Не пропадай больше.', 'Fine, little one. Don’t disappear again.'],
    ['Хм… убедительно. Проходи.', 'Hm… convincing. Come in.'],
    ['Так и быть. Но я слежу.', 'So be it. But I’m watching.']
];
const ANGRY_LINES = [
    ['Грубость? Тогда лижи лапы.', 'Rudeness? Then lick the paws.'],
    ['Так со мной разговаривать? Заслужил обиду.', 'Talk to me like that? You’ve earned the sulk.'],
    ['Хмф. Значит, режим обиды.', 'Hmph. Sulk mode it is.']
];
const COPY_LINES = [
    ['Куда ты это копируешь?', 'Where are you copying that to?'],
    ['Хм… хочешь с кем-то поделиться?', 'Hm… want to share it with someone?'],
    ['Заинтересовало, решил сохранить? Тогда лучше сделай скриншот или PDF-файл.', 'Caught your interest, decided to save it? Then you’d better take a screenshot or make a PDF.'],
    ['Хм… я всё вижу. Куда ты это понесёшь?', 'Hm… I see everything. Where are you taking that?'],
    ['Хмррф… ходишь, трогаешь тут всё своими лапами…', 'Hmrrph… walking around, touching everything here with your paws…'],
    ['Куда это ты моё описание тащишь?', 'Where do you think you’re dragging my description off to?']
];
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
.rom-box input {
    width: 100%;
    box-sizing: border-box;
    margin: 12px 0 10px;
    padding: 12px 14px;
    border: 1.5px solid #e67e22;
    border-radius: 10px;
    background: #0d0d0d;
    color: #f0d7b5;
    font: 15px Arial, sans-serif;
    outline: none;
    transition: border-color .2s ease, box-shadow .2s ease;
}
.rom-box input::placeholder { color: rgba(210, 180, 140, 0.55); }
.rom-box input:focus {
    border-color: #ff9d42;
    box-shadow: 0 0 12px rgba(230, 126, 34, 0.45);
}
body .rom-final{background:#000;color:#ff6a3d;font:900 clamp(28px,7vw,72px)/1.3 Arial;text-align:center}
#rom-mercy{position:fixed;left:50%;top:14vh;transform:translateX(-50%);z-index:9500;width:min(92vw,520px);box-sizing:border-box;padding:18px;border:2px solid #ff3300;border-radius:10px;background:rgba(15,0,0,.95);color:#ffd0b0;text-align:center}
body.hell-mode #rom-mercy,body.hell-mode #rom-mercy *{pointer-events:auto!important}
#rom-mercy .phrase{user-select:none;font-weight:bold;color:#ff6a3d}
#rom-mercy input{width:100%;box-sizing:border-box;padding:12px;font-size:16px;background:#111;color:#fff;border:2px solid #663322;border-radius:6px}
#rom-mercy input.bad{border-color:#ff1a1a;background:#3a0000}
#rom-bar{position:fixed;right:16px;bottom:16px;z-index:30005;display:flex;flex-direction:column;gap:8px;align-items:flex-end;pointer-events:none}
#rom-bar button{pointer-events:auto;margin:0;padding:8px 14px;font-size:13px}
#rom-phrase{position:fixed;inset:0;z-index:40050;display:flex;align-items:center;justify-content:center;padding:clamp(12px,4vw,48px);box-sizing:border-box;pointer-events:none;text-align:center;color:#ffb36a;font:900 clamp(22px,6.5vw,90px)/1.18 Arial,sans-serif;text-shadow:0 4px 20px #000,0 0 60px rgba(230,126,34,.8);opacity:0;transition:opacity .45s ease;user-select:none;background:rgba(0,0,0,.35);max-width:100vw;max-height:100dvh;overflow-y:auto;overflow-wrap:break-word;word-break:break-word}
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
body:not(.sfw):not(.hell-mode) #box-paws,
body:not(.sfw):not(.hell-mode) #box-paws2 {
    cursor: ${TONGUE}!important;
}
body.rom-sulk:not(.sfw) #box-genitals{z-index:6;pointer-events:auto}
@keyframes pawPulse{
  0%,100%{box-shadow:0 0 12px 2px rgba(230,126,34,.35);outline:2px solid rgba(230,126,34,.4)}
  50%{box-shadow:0 0 28px 8px rgba(230,126,34,.75);outline:3px solid rgba(255,160,50,.8)}
}
.rom-float{position:fixed;pointer-events:none;z-index:40060;font-size:28px;animation:floatUp 1.1s ease-out forwards;text-shadow:0 0 8px #000}
@keyframes floatUp{to{transform:translateY(-80px) scale(1.4);opacity:0}}
#rom-claws{position:fixed;inset:0;width:100%;height:100%;z-index:30020;pointer-events:none;opacity:0;transition:opacity .4s}
#rom-claws path{stroke:#ff2a2a;stroke-width:2.2;fill:none;stroke-linecap:round;stroke-dasharray:200;animation:romClaw .55s ease-out}
@keyframes romClaw{from{stroke-dashoffset:200;opacity:0}to{stroke-dashoffset:0;opacity:1}}
` }));

/* ---------- пасхалки: консоль, клавиатура, F12 ---------- */
window.demon = () => { goTeaser(); return '🔥'; };


let typed = '';
let secretBuffer = '';
window.addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input, textarea')) return;
    // Секретное слово demonson (любая раскладка через e.code)
    if (e.altKey && e.shiftKey && e.code === 'KeyD') { e.preventDefault(); goTeaser(); return; }
    if (/^Key[A-Z]$/.test(e.code)) {
        typed = (typed + e.code.slice(3).toLowerCase()).slice(-SECRET_WORD.length);
        if (typed === SECRET_WORD) goTeaser();
    }
    // Скрытый буфер для обхода обиды/ада
    if (!document.body.classList.contains('rom-sulk') && !document.body.classList.contains('hell-mode')) return;
    if (e.key.length === 1 || e.key === ' ') {
        secretBuffer = (secretBuffer + e.key).slice(-80);
        if (getBypassWho(secretBuffer)) {
            const who = getBypassWho(secretBuffer);
            secretBuffer = '';
            if (document.body.classList.contains('rom-sulk')) {
                sulking = false;
                store.del('romSulk');
                document.body.classList.remove('rom-sulk');
                const [ru, en] = BYPASS_PHRASES[who].sulk;
                showPhrase(ru, en);
                hidePhraseSoon(3000);
            } else if (document.body.classList.contains('hell-mode')) {
                store.del('romHell');
                const [ru, en] = BYPASS_PHRASES[who].hell;
                document.body.append(el('div', { className: 'rom-overlay rom-final', textContent: t(ru, en) }));
                setTimeout(() => location.reload(), 2500);
            }
        }
    }
}, true);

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

const REBIRTH_18_EYES = ['зелён', 'зелен', 'green', 'изумруд', 'emerald'];
let awaitingFriendProof = false;

function showMercy() {
    const mine = lang(), other = mine === 'ru' ? 'en' : 'ru';
    const input = el('input', { type: 'text', autocomplete: 'off', spellcheck: false });
    input.setAttribute('aria-label', t('Фраза извинения', 'Apology phrase'));
    const note = el('p', { role: 'status' });
    const send = el('button', { type: 'button', textContent: t('Молить о пощаде', 'Beg for mercy') });
    const question = el('p', { className: 'phrase', textContent: PHRASES[mine] });
    const box = el('div', { id: 'rom-mercy' },
        el('p', { textContent: t('Напиши слово в слово:', 'Type it word for word:') }),
        question,
        input, send, note);

    ['paste', 'drop'].forEach((type) => input.addEventListener(type, (e) => e.preventDefault()));

    const submit = () => {
        const value = input.value.trim();
        const n = normalizeBypass(value);

        if (getBypassWho(value)) {
            const who = getBypassWho(value);
            store.del('romHell');
            const [ru, en] = BYPASS_PHRASES[who].hell;
            document.body.append(el('div', { className: 'rom-overlay rom-final', textContent: t(ru, en) }));
            setTimeout(() => location.reload(), 2500);
            return;
        }

        if (awaitingFriendProof) {
            const correct = REBIRTH_18_EYES.some(w => n.includes(w));
            if (correct) {
                store.del('romHell');
                document.body.append(el('div', { className: 'rom-overlay rom-final', textContent: t(
                    'Хм… и правда знаешь. Ладно, ради Ромки — свободен.',
                    'Hm… you really do know. Fine, for Romka’s sake — you’re free.'
                ) }));
                setTimeout(() => {
                    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
                    location.reload();
                }, 3000);
            } else {
                showPhrase('Лгун!', 'Liar!', true);
                hidePhraseSoon(2500);
                box.remove();
                awaitingFriendProof = false;
                setTimeout(showMercy, MERCY_DELAY_SEC * 1000);
            }
            return;
        }

        if (n.includes('я друг ромы')) {
            awaitingFriendProof = true;
            question.textContent = t(
                'Да? Докажи… напиши ему и спроси, какие были глаза у меня в 18 перерождении…?',
                'Oh really? Prove it… message him and ask what color my eyes were in my 18th rebirth…?'
            );
            input.value = '';
            input.classList.remove('bad');
            note.textContent = '';
            input.focus();
            return;
        }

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
        document.body.append(el('div', { className: 'rom-overlay rom-final', textContent: note.textContent }));
        setTimeout(() => {
            if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
            location.reload();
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
    const input = el('input', { type: 'text', placeholder: t('Ответь…', 'Answer…'), autocomplete: 'off' });
    const send = el('button', { type: 'button', textContent: t('Ответить', 'Answer') });
    const box = el('div', { className: 'rom-box' }, text, input, send);
    const overlay = el('div', { className: 'rom-overlay' }, box);
    overlay.setAttribute('role', 'dialog');

    const submit = () => {
        const value = input.value.trim();
        if (!value) return;
        overlay.remove();
        if (getBypassWho(value)) {
            const who = getBypassWho(value);
            store.del('romDemand');
            const [ru, en] = BYPASS_PHRASES[who].demand;
            showPhrase(ru, en);
            hidePhraseSoon(3000);
            return;
        }
        if (isRude(value)) {
            store.del('romDemand');
            const [ru, en] = ANGRY_LINES[Math.floor(Math.random() * ANGRY_LINES.length)];
            showPhrase(ru, en);
            hidePhraseSoon(2200);
            setTimeout(startSulk, 600);
            return;
        }
        store.del('romDemand');
        const [ru, en] = FORGIVE_LINES[Math.floor(Math.random() * FORGIVE_LINES.length)];
        showPhrase(ru, en);
        hidePhraseSoon(2800);
    };
    send.addEventListener('click', submit);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    document.body.append(overlay);
    input.focus();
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
    let size = Math.min(90, Math.max(22, window.innerWidth * 0.065));
    el.style.fontSize = size + 'px';
    for (let i = 0; i < 30 && (el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth); i++) {
        size = Math.max(15, size * 0.92);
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
    if (!sulking) return; // не мешать обычному режиму с задержкой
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
    !pawsModalOpen &&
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
const HOVER_DELAY_MS = 1000;
let hoverDelayTimer = null;
let activeHoverZone = null;

function triggerZonePhrase(lines) {
    if (!isNormalMode()) return;
    if (Date.now() - lastNormalHover < 1800) return;
    lastNormalHover = Date.now();
    const [ru, en] = lines[Math.floor(Math.random() * lines.length)];
    showPhrase(ru, en);
    hidePhraseSoon(2200);
}

function getHoverZone(target) {
    if (!target || !target.closest) return null;
    if (target.closest('#box-paws') || target.closest('#box-paws2')) return { key: 'paws', lines: PAW_HOVER_LINES, sel: '#box-paws, #box-paws2' };
    if (target.closest('#box-mouth')) return { key: 'mouth', lines: MOUTH_HOVER_LINES, sel: '#box-mouth' };
    if (target.closest('#box-size')) return { key: 'size', lines: HEIGHT_HOVER_LINES, sel: '#box-size' };
    if (target.closest('#box-genitals') && !document.body.classList.contains('sfw')) return { key: 'genitals', lines: GENITALS_HOVER_LINES, sel: '#box-genitals' };
    return null;
}

document.addEventListener('pointerover', (e) => {
    if (!isNormalMode()) return;
    const zone = getHoverZone(e.target);
    if (!zone) return;
    if (activeHoverZone === zone.key) return;
    clearTimeout(hoverDelayTimer);
    activeHoverZone = zone.key;
    hoverDelayTimer = setTimeout(() => {
        if (activeHoverZone === zone.key) triggerZonePhrase(zone.lines);
    }, HOVER_DELAY_MS);
});

const ASSETS_PREFIX = /\/rometto\//i.test(location.pathname) ? '../' : '';
const PAWS_CLOSEUP_URL = ASSETS_PREFIX + 'assets/rometto_paws_l.jpg';
const NORMAL_LICK_PRAISE_LINES = [
    ['Мррр… хороший смертный. Продолжай.', 'Mrrr… good mortal. Keep going.'],
    ['Вот так. Мои лапы это заслужили.', 'Just like that. My paws deserve this.'],
    ['Мрр… молодец, знаешь своё место.', 'Mrr… good job, you know your place.'],
    ['Одобряю. Не останавливайся.', 'Approved. Don’t stop.'],
    ['Мррр… приятно. Можешь ещё.', 'Mrrr… nice. You can do more.'],
    ['Умница. Тёплые, правда?', 'Good one. Warm, aren’t they?'],
    ['Хм… а ты старательный. Мне нравится.', 'Hm… diligent, aren’t you? I like it.'],
    ['Так-то лучше. Проявляй уважение.', 'That’s better. Show some respect.']
];
let normalLickCount = 0;
let pawsModalOpen = false;
let pawsModalRound = Number(store.get('romPawsRound')) || 0;

document.head.append(el('style', { textContent: `
#rom-paws-modal {
    position: fixed;
    inset: 0;
    z-index: 40030;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20px;
    box-sizing: border-box;
    background: rgba(0, 0, 0, 0.94);
    opacity: 0;
    transition: opacity 0.35s ease;
    user-select: none;
}
#rom-paws-modal.show { opacity: 1; }
#rom-paws-modal .paws-stage {
    position: relative;
    display: inline-block;
    max-width: 92vw;
    max-height: 78dvh;
    line-height: 0;
}
#rom-paws-modal .paws-stage img {
    display: block;
    max-width: 92vw;
    max-height: 78dvh;
    width: auto;
    height: auto;
    border-radius: 12px;
    box-shadow: 0 0 40px rgba(230, 126, 34, 0.35);
}
#rom-paws-modal .paws-hitmap {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
}
#rom-paws-poly {
    fill: transparent;
    pointer-events: all;
    cursor: ${HAND};
}
body:not(.sfw) #rom-paws-poly {
    cursor: ${TONGUE};
}
#rom-paws-poly:active { filter: brightness(1.15); }
#rom-paws-modal .paws-mouth-line {
    position: absolute;
    left: 31%;
    top: 16%;
    max-width: 36%;
    padding: 10px 16px;
    border-radius: 16px;
    background: rgba(16, 11, 6, 0.88);
    border: 2px solid rgba(230, 126, 34, 0.85);
    color: #ffb36a;
    font: 700 clamp(13px, 1.9vw, 21px)/1.3 Arial, sans-serif;
    text-shadow: 0 2px 6px #000;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.75);
    pointer-events: none;
    opacity: 0;
    transform: translateY(5px) scale(0.96);
    transition: opacity 0.25s ease, transform 0.25s ease;
    z-index: 5;
    line-height: 1.3;
    text-align: center;
}
#rom-paws-modal .paws-mouth-line.show {
    opacity: 1;
    transform: translateY(0) scale(1);
}
` }));

const decks = new WeakMap();
function drawFromDeck(arr) {
    let deck = decks.get(arr);
    if (!deck || !deck.length) {
        deck = arr.slice();
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
        decks.set(arr, deck);
    }
    return deck.pop();
}

const PAWS_MODAL_START_LINES = [
    ['Продолжай… мне нравится.', 'Keep going… I like it.'],
    ['Хм… знаешь своё дело.', 'Hm… you know what you’re doing.'],
    ['Вот так… не останавливайся.', 'Just like that… don’t stop.'],
    ['Ну давай, покажи, как стараешься.', 'Go on then, show me how hard you try.'],
    ['Приятно… работай-работай.', 'Pleasant… keep working.'],
    ['Хмрр… хорошее начало.', 'Hmrr… good start.'],
    ['Смелее. Лапы сами себя не обласкают.', 'Bolder. Paws won’t pamper themselves.'],
    ['Вот так, пониже…', 'Just like that, a bit lower…'],
    ['Мрр… чувствуешь, какие тёплые?', 'Mrr… feel how warm they are?'],
    ['Разомни подушечки как следует.', 'Knead the pads properly.'],
    ['Не стесняйся. Лев позволяет.', 'Don’t be shy. The lion allows it.'],
    ['Умница. Знай своё место.', 'Good one. Know your place.']
];

const PAWS_MODAL_REPEAT_LINES = [
    ['Ммм… тебе понравилось… Ну хорошо, продолжай.', 'Mmm… you liked it… Alright then, keep going.'],
    ['Опять? Не можешь удержаться… ладно, подольше посидишь.', 'Again? Can’t hold back… fine, you’ll stay longer.'],
    ['Хм… распробовал? Теперь так просто не отделаешься.', 'Hm… got a taste for it? You won’t get off that easily now.'],
    ['Снова у моих лап? Работай усерднее, раз так просишь.', 'Back at my paws? Work harder, since you insist.'],
    ['Ненасытный смертный… ладно, но теперь кликать придётся дольше.', 'Insatiable mortal… fine, but now it’ll take longer.'],
    ['Мррр… кажется, кому-то мало было. Приступай.', 'Mrrr… looks like someone couldn’t get enough. Get to work.'],
    ['Что, лапы Рометто манят сильнее всего?', 'What, Rometto’s paws lure you the most?'],
    ['Вернулся… Хмрр, льстит твоё усердие. Лижи.', 'Returned… Hmrr, flattered by your diligence. Lick.'],
    ['Да ты, я вижу, вошёл во вкус.', 'You’ve developed quite a taste, I see.'],
    ['Хмф, неужели так сложно оторваться?', 'Hmph, is it really that hard to tear yourself away?'],
    ['Ну давай, отрабатывай за прошлый раз.', 'Go on, make up for last time.']
];

const PAWS_MODAL_CLICK_LINES = [
    ['Мррр… вот так.', 'Mrrr… just like that.'],
    ['Хороший смертный…', 'Good mortal…'],
    ['Ещё… пониже.', 'More… lower.'],
    ['Тёплые, правда?', 'Warm, aren’t they?'],
    ['Не останавливайся.', 'Don’t stop.'],
    ['Мрр… молодец.', 'Mrr… good job.'],
    ['Одобряю.', 'Approved.'],
    ['Вот так и надо.', 'That’s how it’s done.'],
    ['Хм… хорошо пошло.', 'Hm… going well.'],
    ['Мррр… щекотно.', 'Mrrr… tickles.'],
    ['Старайся лучше.', 'Try harder.'],
    ['Кажется, тебе действительно нравится.', 'Seems you truly like this.'],
    ['Так приятно…', 'So pleasant…'],
    ['Подушечки… мрр…', 'The pads… mrr…'],
    ['Вот здесь, у когтей.', 'Right here, by the claws.'],
    ['Да, продолжай…', 'Yes, keep going…'],
    ['Мрррф… хорошо.', 'Mrrrph… good.'],
    ['Не ленись.', 'Don’t slack off.'],
    ['Твоё лучшее занятие, а?', 'Your best activity, huh?'],
    ['Хм… аккуратнее.', 'Hm… careful.'],
    ['О-о-о… вот это место.', 'O-o-oh… that’s the spot.'],
    ['Не сбавляй темп.', 'Don’t slow down.'],
    ['Мягкие? Это только снаружи.', 'Soft? Only on the outside.'],
    ['Вот так, не торопись.', 'Just like that, take your time.'],
    ['Ты прямо создан для этого.', 'You were practically made for this.'],
    ['Мрр… чуть-чуть сильнее.', 'Mrr… just a little firmer.'],
    ['Даже рычать не хочется… почти.', 'I don’t even feel like growling… almost.'],
    ['Хмф… неплохо для человека.', 'Hmph… not bad for a human.'],
    ['Слушай, а у тебя талант.', 'Hey, you’ve got a talent for this.'],
    ['Мои лапы тебя благодарят.', 'My paws thank you.'],
    ['И не думай уходить.', 'Don’t even think about leaving.'],
    ['Ещё разок. И ещё.', 'One more time. And again.'],
    ['Вот сюда, поближе к центру.', 'Right here, closer to the center.'],
    ['Мррр… аж глаза закрываются.', 'Mrrr… makes my eyes want to close.'],
    ['Когти сегодня убраны. Пока.', 'Claws are in today. For now.'],
    ['Какой послушный.', 'So obedient.'],
    ['Ты точно никуда не спешишь?', 'Sure you’re not in a hurry?'],
    ['Пятка тоже ждёт внимания.', 'The heel’s waiting for attention too.'],
    ['Мрр… у тебя получается лучше всех.', 'Mrr… you’re doing better than anyone.'],
    ['Осторожно, я могу привыкнуть.', 'Careful, I might get used to this.'],
    ['Ну-ка, повтори-ка это.', 'Come on, do that one again.'],
    ['Да-а-а… именно там.', 'Yeees… right there.'],
    ['Хм… даже лучше, чем я думал.', 'Hm… even better than I thought.'],
    ['Люблю, когда всё по-моему.', 'Love it when things go my way.'],
    ['Не отвлекайся.', 'Don’t get distracted.'],
    ['Видишь? Не так уж и страшно.', 'See? Not that scary after all.'],
    ['Мрр… лев сегодня добрый.', 'Mrr… the lion’s in a kind mood today.'],
    ['Второй пальчик пропустил.', 'You missed the second toe.'],
    ['Заслужил ещё минуту моего терпения.', 'You earned another minute of my patience.'],
    ['Как же хорошо…', 'That feels so good…'],
    ['Ты знаешь, чем задобрить зверя.', 'You know how to please the beast.'],
    ['Хмрр… продолжаем.', 'Hmrr… keep it going.'],
    ['Не жалей сил.', 'Don’t hold back.'],
    ['Я слежу за каждым кликом.', 'I’m watching every single click.'],
    ['Ого… а ты настойчивый.', 'Whoa… you’re persistent, aren’t you?'],
    ['Мррр… аж мурашки.', 'Mrrr… gives me chills.'],
    ['Вот за это я тебя и терплю.', 'That’s the only reason I put up with you.'],
    ['Идеальное послушание.', 'Perfect obedience.'],
    ['Между пальцами не забывай.', 'Don’t forget between the toes.'],
    ['Тёплый, тяжёлый… твой.', 'Warm, heavy… all yours.'],
    ['Мрр… мне нравится этот ритм.', 'Mrr… I like this rhythm.'],
    ['Ещё немного… не бросай.', 'Just a little more… don’t quit now.'],
    ['Смотри, не усни у меня тут.', 'Careful you don’t fall asleep on me.'],
    ['Вот так… по-королевски.', 'Just like that… fit for a king.'],
    ['Ты сам сюда пришёл, помнишь?', 'You came here on your own, remember?'],
    ['Хм… ладно, хвалю.', 'Hm… fine, I’ll praise you.'],
    ['Почти идеально.', 'Almost perfect.'],
    ['Мррр… продолжай, смертный.', 'Mrrr… keep going, mortal.'],
    ['Можешь и помедленнее.', 'You can go even slower.'],
    ['Думаешь, уже всё? Нет.', 'Think you’re done? Nope.'],
    ['Прямо как по нотам.', 'Smooth as clockwork.'],
    ['О-о-о… не двигай курсор далеко.', 'O-o-oh… don’t move that cursor far.'],
    ['Настоящий фанат, да?', 'A true fan, huh?'],
    ['Ладно-ладно, ты молодец.', 'Alright, alright, you’re doing great.'],
    ['Мрр… низко урчу специально для тебя.', 'Mrr… rumbling low just for you.'],
    ['Больше усердия.', 'More effort.'],
    ['Эта лапа ещё не закончила.', 'This paw isn’t done yet.'],
    ['Ну кто тут хороший?', 'Well, who’s being a good one?'],
    ['Хмф… даже спорить не хочется.', 'Hmph… don’t even feel like arguing.'],
    ['Ты делаешь мой вечер лучше.', 'You’re making my evening better.'],
    ['Аккуратнее с большим пальцем.', 'Careful with the big toe.'],
    ['Мррр… тепло разливается.', 'Mrrr… warmth is spreading.'],
    ['У тебя отлично выходит.', 'You’re doing amazingly well.'],
    ['Я бы так весь день лежал.', 'I could lie here like this all day.'],
    ['Не останавливайся на полпути.', 'Don’t stop halfway.'],
    ['Похоже, ты нашёл свою слабость.', 'Looks like you found your weakness.'],
    ['И снова туда же. Умница.', 'Right back to the same spot. Clever.'],
    ['Мрр… заслуживает уважения.', 'Mrr… worthy of respect.'],
    ['Коготки так и просятся, чтобы их не задевали.', 'My claws are just asking not to be bumped.'],
    ['Просто наслаждайся моментом.', 'Just enjoy the moment.'],
    ['Хм… а ты не боишься.', 'Hm… not afraid at all, are you?'],
    ['Правильно. Работай.', 'Right. Keep working.'],
    ['Мне нравится, как ты стараешься.', 'I like how hard you’re trying.'],
    ['Мррр… почти растаял.', 'Mrrr… almost melted.'],
    ['Вот это я понимаю — сервис.', 'Now that’s what I call service.'],
    ['Ещё чуть-чуть до моей милости.', 'Just a little more to earn my mercy.'],
    ['Лапа довольна. Лев тоже.', 'The paw is pleased. The lion is too.'],
    ['Продолжай в том же духе.', 'Keep up that energy.'],
    ['Мррр… вот это кайф.', 'Mrrr… pure bliss.'],
    ['Не зря ты сюда заглянул.', 'Glad you stopped by, weren’t you?']
];

const PAWS_MODAL_FINISH_LINES = [
    ['Ну всё, хватит… *довольно мурчит*', 'Alright, that’s enough… *purrs contentedly*'],
    ['Хорошо поработал языком. *низко мурчит*', 'Good work with that tongue. *purrs deeply*'],
    ['Хорошая работа, смертный. *довольно прищуривается*', 'Good job, mortal. *narrows eyes contentedly*'],
    ['Мррр… на сегодня хватит. Отличное старание.', 'Mrrr… that’s enough for today. Great effort.'],
    ['Хмф… даже лучше, чем я ожидал. *мурчит*', 'Hmph… even better than I expected. *purrs*'],
    ['Молодец. Теперь мои лапы блестят… *довольный рык*', 'Good one. Now my paws are spotless… *contented rumble*'],
    ['Мррр… заслужил перерыв. Неплохо вышло.', 'Mrrr… you earned a break. Not bad at all.'],
    ['Всё, отпускаю… пока. *тихо урчит*', 'Alright, I’ll let you go… for now. *rumbles softly*'],
    ['Вот это усердие. Лев доволен… *мурчит*', 'Now that’s dedication. The lion is pleased… *purrs*'],
    ['Ладно, хватит на этот раз. А то я совсем размурчусь.', 'Fine, enough for this time. Or I’ll start purring nonstop.'],
    ['Всё, довольно. Дай коту отдохнуть.', 'Alright, that’s plenty. Let the cat rest.'],
    ['Хмрр… свободен. Пока свободен.', 'Hmrr… you’re free. Free for now.'],
    ['Ну хватит, а то зацелуешь совсем.', 'Enough, or you’ll overdo it.'],
    ['Достаточно. Уважил льва.', 'That’s enough. Honored the lion.'],
    ['*довольно потягивается* Ладно, отдыхай.', '*stretches contentedly* Alright, take a rest.']
];

const PAWS_MODAL_IDLE_LINES = [
    {
        sfw: ['Ты сам этого хотел, а теперь просто смотришь? Странный…', 'You asked for this, and now you’re just staring? Weird…'],
        nsfw: ['Ты сам этого хотел, а теперь просто смотришь? Странный…', 'You asked for this, and now you’re just staring? Weird…']
    },
    {
        sfw: ['Можешь просто смотреть, если нравится, но лапами тоже надо поработать.', 'You can just stare if you like, but you gotta work with your paws too.'],
        nsfw: ['Можешь просто смотреть, если нравится, но языком тоже надо поработать.', 'You can just stare if you like, but you gotta work with your tongue too.']
    },
    {
        sfw: ['Завис? Лапы сами себя не обласкают.', 'Frozen up? Paws won’t pamper themselves.'],
        nsfw: ['Завис? Лапы сами себя не погладят языком.', 'Frozen up? Paws won’t lick themselves.']
    },
    {
        sfw: ['Оцениваешь масштаб? Ну так действуй, не стой столбом.', 'Sizing up the scale? Well, move then — don’t just stand there.'],
        nsfw: ['Оцениваешь? Не стесняйся, я же не кусаюсь… почти.', 'Sizing it up? Don’t be shy, I don’t bite… almost.']
    },
    {
        sfw: ['Хм… и долго ты собираешься молчать?', 'Hm… how long are you planning to stay silent?'],
        nsfw: ['Хм… испугался собственного усердия?', 'Hm… scared of your own enthusiasm?']
    },
    {
        sfw: ['Я тут не музейный экспонат. Трогай аккуратно.', 'I’m not a museum exhibit. Touch carefully.'],
        nsfw: ['Я тут не статуя. Ну же, покажи, на что способен.', 'I’m not a statue. Come on, show what you can do.']
    },
    {
        sfw: ['Подушечки ждут. Хоть один клик сделай.', 'The pads are waiting. Give at least one click.'],
        nsfw: ['Подушечки уже ждут. Не заставляй льва скучать.', 'The pads are waiting. Don’t make the lion bored.']
    },
    {
        sfw: ['Странный смертный… пришёл и замер.', 'Strange mortal… came here and froze.'],
        nsfw: ['Что, дар речи пропал от такого вида?', 'Cat got your tongue from the view?']
    }
];

function openPawsCloseup() {
    if (pawsModalOpen) return;
    pawsModalOpen = true;
    clearTimeout(phraseTimer);
    if (phraseEl) phraseEl.classList.remove('show');

    const modal = el('div', { id: 'rom-paws-modal' });
    const stage = el('div', { className: 'paws-stage' });
    const img = el('img', { src: PAWS_CLOSEUP_URL, alt: 'Paws' });
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'paws-hitmap');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('preserveAspectRatio', 'none');
    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    poly.id = 'rom-paws-poly';
    poly.setAttribute('points', '19,63 23,50 38,45 51,49 56,38 65,37 79,41 100,55 100,77 85,84 65,94 55,93 51,83 48,80 36,84 23,83 19,74');
    svg.append(poly);
    const mouthLine = el('div', { className: 'paws-mouth-line' });
    stage.append(img, svg, mouthLine);
    modal.append(stage);
    document.body.append(modal);
    requestAnimationFrame(() => modal.classList.add('show'));

    const startArr = pawsModalRound > 0 ? PAWS_MODAL_REPEAT_LINES : PAWS_MODAL_START_LINES;
    const [sRu, sEn] = drawFromDeck(startArr);
    mouthLine.textContent = t(sRu, sEn);
    mouthLine.classList.add('show');
    let mouthHideTimer = setTimeout(() => mouthLine.classList.remove('show'), pawsModalRound > 0 ? 4000 : 3500);

    let modalLicks = 0;
    let closing = false;
    let idleTimer = null;
    let idleStarted = false;
    const extra = Math.min(pawsModalRound * 4, 20);
    const needed = 5 + extra + Math.floor(Math.random() * 4);

    img.onerror = () => {
        if (closing) return;
        closing = true;
        clearTimeout(idleTimer);
        modal.classList.remove('show');
        setTimeout(() => { modal.remove(); pawsModalOpen = false; }, 350);
    };

    function showIdlePhrase() {
        if (closing || !modal.isConnected) return;
        const isSfw = document.body.classList.contains('sfw');
        const entry = drawFromDeck(PAWS_MODAL_IDLE_LINES);
        const [ru, en] = isSfw ? entry.sfw : entry.nsfw;
        mouthLine.textContent = t(ru, en);
        mouthLine.classList.add('show');
        clearTimeout(mouthHideTimer);
        mouthHideTimer = setTimeout(() => mouthLine.classList.remove('show'), 3200);
    }

    function scheduleIdlePrompt() {
        clearTimeout(idleTimer);
        if (closing || !modal.isConnected) return;
        const delay = idleStarted ? 6500 : 4500;
        idleStarted = true;
        idleTimer = setTimeout(() => {
            if (closing || !modal.isConnected) return;
            showIdlePhrase();
            scheduleIdlePrompt();
        }, delay);
    }

    setTimeout(() => {
        if (!closing && modal.isConnected) scheduleIdlePrompt();
    }, 3600);

    const onKey = (e) => {
        if (e.key === 'Escape' && !closing) {
            closing = true;
            clearTimeout(idleTimer);
            clearTimeout(mouthHideTimer);
            modal.classList.remove('show');
            setTimeout(() => { modal.remove(); pawsModalOpen = false; }, 350);
            document.removeEventListener('keydown', onKey);
        }
    };
    document.addEventListener('keydown', onKey);

    poly.addEventListener('click', (e) => {
        if (closing) return;
        const isSfw = document.body.classList.contains('sfw');
        const emoji = isSfw ? '🐾' : '👅';
        const floater = el('div', { className: 'rom-float', textContent: emoji });
        floater.style.left = (e.clientX - 14) + 'px';
        floater.style.top = (e.clientY - 20) + 'px';
        document.body.append(floater);
        setTimeout(() => floater.remove(), 1100);

        modalLicks++;
        clearTimeout(idleTimer);
        if (modalLicks >= needed) {
            closing = true;
            clearTimeout(idleTimer);
            pawsModalRound++;
            store.set('romPawsRound', String(pawsModalRound));
            document.removeEventListener('keydown', onKey);
            const [ru, en] = drawFromDeck(PAWS_MODAL_FINISH_LINES);
            mouthLine.textContent = t(ru, en);
            mouthLine.classList.add('show');
            clearTimeout(mouthHideTimer);
            setTimeout(() => {
                modal.classList.remove('show');
                setTimeout(() => { modal.remove(); pawsModalOpen = false; }, 350);
            }, 2800);
            return;
        }

        const [ru, en] = drawFromDeck(PAWS_MODAL_CLICK_LINES);
        mouthLine.textContent = t(ru, en);
        mouthLine.classList.add('show');
        clearTimeout(mouthHideTimer);
        mouthHideTimer = setTimeout(() => mouthLine.classList.remove('show'), 1800);
        scheduleIdlePrompt();
    });
}

document.addEventListener('pointerout', (e) => {
    if (!activeHoverZone) return;
    const zone = getHoverZone(e.target);
    if (!zone || zone.key !== activeHoverZone) return;
    const stillInside = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(zone.sel);
    if (!stillInside) {
        clearTimeout(hoverDelayTimer);
        activeHoverZone = null;
    }
});

document.addEventListener('click', (e) => {
    if (!isNormalMode() || !e.target.closest) return;
    const zone = getHoverZone(e.target);
    if (!zone) return;
    clearTimeout(hoverDelayTimer);
    activeHoverZone = null;
    if (zone.key === 'paws') {
        const isSfw = document.body.classList.contains('sfw');
        const emoji = isSfw ? '🐾' : '👅';
        const floater = el('div', { className: 'rom-float', textContent: emoji });
        floater.style.left = (e.clientX - 14) + 'px';
        floater.style.top = (e.clientY - 20) + 'px';
        document.body.append(floater);
        setTimeout(() => floater.remove(), 1100);
        normalLickCount++;
        if (normalLickCount >= 6) {
            normalLickCount = 0;
            openPawsCloseup();
        } else {
            const [ru, en] = NORMAL_LICK_PRAISE_LINES[Math.floor(Math.random() * NORMAL_LICK_PRAISE_LINES.length)];
            showPhrase(ru, en);
            hidePhraseSoon(2200);
        }
    } else {
        triggerZonePhrase(zone.lines);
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
let wasMusicOff = false;
const music = $('#bg-music');
if (music) {
    const reactMusicOff = () => {
        if (!isNormalMode() || Date.now() - lastMusicReact < 12000) return;
        if (music.paused || music.muted) {
            wasMusicOff = true;
            lastMusicReact = Date.now();
            showPhrase('Не нравится? Хмф, ладно…', 'Don’t like it? Hmph, fine…');
            hidePhraseSoon(2500);
        }
    };
    const reactMusicOn = () => {
        if (!isNormalMode()) return;
        if (!music.paused && !music.muted && wasMusicOff) {
            wasMusicOff = false;
            showPhrase(
                'Хм… всё же хочешь узнать историю demon son?',
                'Hm… so you do want to learn the story of the demon son?'
            );
            hidePhraseSoon(3500);
        }
    };
    music.addEventListener('pause', reactMusicOff);
    music.addEventListener('volumechange', () => {
        if (music.muted) reactMusicOff();
        else reactMusicOn();
    });
    music.addEventListener('play', reactMusicOn);
}

/* --- быстрый скролл + удар после 3 нарушений --- */
let lastScrollReact = 0, scrollAccum = 0, scrollTimer, scrollStrikes = 0, lastTouchY = null;
const FAST_SCROLL_WARN_LINES = [
    ['Куда так несёшься? Читай внимательно.', 'Where are you rushing off to? Read carefully.'],
    ['Помедленнее, смертный. Я не успеваю за тобой следить.', 'Slow down, mortal. I can’t keep up with you.'],
    ['Эй, ты вообще читаешь или просто экран крутишь?', 'Hey, are you even reading, or just spinning the screen?'],
    ['Не торопись. Я никуда не сбегу.', 'No rush. I’m not running anywhere.'],
    ['Так быстро листаешь, будто от меня убегаешь.', 'Scrolling that fast like you’re running from me.'],
    ['Потише. У меня от твоего мельтешения глаза разбегаются.', 'Easy. All that flashing is making my eyes twitch.']
];
const FAST_SCROLL_SHAKE_LINES = [
    ['Перестань носиться как зебра в панике.', 'Stop running around like a zebra in panic.'],
    ['Я сказал — помедленнее! *трясёт экран*', 'I said slow down! *shakes the screen*'],
    ['Хватит дёргать страницу, сейчас лапой придавлю.', 'Stop jerking the page around before I pin it with a paw.'],
    ['Угомонись уже. Читай нормально!', 'Calm down already. Read properly!'],
    ['Последнее предупреждение. Ещё рывок — и я разозлюсь.', 'Last warning. One more jerk and I’ll get angry.']
];
function screenShake() {
    if (calm) return;
    let fx = document.getElementById('rom-shake-fx');
    if (!fx) {
        fx = el('div', { id: 'rom-shake-fx' });
        document.head.append(el('style', { textContent: `
#rom-shake-fx {
    position: fixed;
    inset: 0;
    z-index: 40040;
    pointer-events: none;
    opacity: 0;
    background: radial-gradient(circle, transparent 22%, rgba(0, 0, 0, 0.72) 68%, rgba(0, 0, 0, 0.96) 100%);
    backdrop-filter: blur(2px);
}
` }));
        document.body.append(fx);
    }
    fx.animate(
        [
            { opacity: 0 },
            { opacity: 1, offset: 0.15 },
            { opacity: 0.55, offset: 0.4 },
            { opacity: 0.9, offset: 0.6 },
            { opacity: 0 }
        ],
        { duration: 950, easing: 'ease-out' }
    );
    document.body.animate(
        [
            { transform: 'translate(0, 0) rotate(0deg)', filter: 'brightness(1) blur(0px)' },
            { transform: 'translate(-22px, 14px) rotate(-1.5deg)', filter: 'brightness(0.65) blur(1px)', offset: 0.25 },
            { transform: 'translate(24px, -16px) rotate(1.5deg)', filter: 'brightness(0.7) blur(0.8px)' },
            { transform: 'translate(-18px, 12px) rotate(-1.1deg)', filter: 'brightness(0.75) blur(0.6px)' },
            { transform: 'translate(16px, -10px) rotate(1deg)', filter: 'brightness(0.85) blur(0.4px)' },
            { transform: 'translate(-12px, 8px) rotate(-0.6deg)', filter: 'brightness(0.92) blur(0.2px)' },
            { transform: 'translate(8px, -5px) rotate(0.4deg)', filter: 'brightness(0.97) blur(0.1px)' },
            { transform: 'translate(-4px, 2px) rotate(-0.2deg)', filter: 'brightness(1) blur(0px)' },
            { transform: 'translate(0, 0) rotate(0deg)', filter: 'brightness(1) blur(0px)' }
        ],
        { duration: 650, easing: 'ease-out' }
    );
    if (navigator.vibrate) navigator.vibrate([90, 40, 140]);
}
function handleFastScroll(delta) {
    if (!isNormalMode()) return;
    scrollAccum += delta;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => { scrollAccum = 0; }, 250);
    if (scrollAccum > Math.max(280, window.innerHeight * 0.5) && Date.now() - lastScrollReact > 8000) {
        lastScrollReact = Date.now();
        scrollAccum = 0;
        scrollStrikes++;
        if (scrollStrikes < 3) {
            const [ru, en] = FAST_SCROLL_WARN_LINES[Math.floor(Math.random() * FAST_SCROLL_WARN_LINES.length)];
            showPhrase(ru, en);
            hidePhraseSoon(2200);
        } else {
            scrollStrikes = 0;
            screenShake();
            const [ru, en] = FAST_SCROLL_SHAKE_LINES[Math.floor(Math.random() * FAST_SCROLL_SHAKE_LINES.length)];
            showPhrase(ru, en);
            hidePhraseSoon(3200);
        }
    }
}
window.addEventListener('wheel', (e) => handleFastScroll(Math.abs(e.deltaY)), { passive: true });
document.addEventListener('touchstart', (e) => { lastTouchY = e.touches[0]?.clientY ?? null; }, { passive: true });
document.addEventListener('touchmove', (e) => {
    if (!isNormalMode() || lastTouchY == null) return;
    const y = e.touches[0]?.clientY;
    if (y == null) return;
    handleFastScroll(Math.abs(y - lastTouchY));
    lastTouchY = y;
}, { passive: true });
document.addEventListener('touchend', () => { lastTouchY = null; }, { passive: true });
document.addEventListener('touchcancel', () => { lastTouchY = null; }, { passive: true });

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
const IDLE_20_LINES = [
    ['Я вижу, как ты моргнул.', 'I saw you blink.'],
    ['Вижу твои глаза… хм… красивые.', 'I see your eyes… hm… pretty.'],
    ['Смотрю на тебя и хочу определить твой пол… но Ромка пока не дал возможности… *разочарованно рычит*', 'Looking at you and trying to tell what you are… but Romka hasn’t given me the eyes for that yet… *growls in disappointment*']
];
let afkTimer, idle20Timer;
function resetAfk() {
    clearTimeout(afkTimer);
    clearTimeout(idle20Timer);
    if (!isNormalMode() || document.hidden) return;
    idle20Timer = setTimeout(() => {
        if (isNormalMode() && !document.hidden) {
            const [ru, en] = IDLE_20_LINES[Math.floor(Math.random() * IDLE_20_LINES.length)];
            showPhrase(ru, en);
            hidePhraseSoon(4000);
        }
    }, 20000);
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

/* --- Фоновые звуки --- */
const AMBIENT_SOUNDS = [
    ['*тяжёлые шаги*', '*heavy footsteps*'],
    ['*низкое рычание*', '*low growl*'],
    ['*глухой выдох*', '*deep exhale*'],
    ['*скрежет когтей*', '*claws scraping*'],
    ['*тихое урчание*', '*soft rumble*'],
    ['*шаги приближаются*', '*footsteps getting closer*'],
    ['*лёгкий рык в темноте*', '*soft snarl in the dark*'],
    ['*хвост хлестнул по полу*', '*tail thumps the floor*']
];
document.head.append(el('style', { textContent: `
.rom-ambient {
    position: fixed;
    z-index: 40;
    pointer-events: none;
    user-select: none;
    color: rgba(230, 140, 60, 0.55);
    font: italic 600 clamp(14px, 1.25vw, 19px)/1.3 Arial, sans-serif;
    text-shadow: 0 2px 10px rgba(0, 0, 0, 0.9), 0 0 18px rgba(230, 126, 34, 0.35);
    max-width: 190px;
    text-align: center;
    opacity: 0;
    transform: translateY(8px);
    transition: opacity 1.1s ease, transform 1.1s ease;
}
.rom-ambient.show {
    opacity: 1;
    transform: translateY(0);
}
.rom-ambient.narrow {
    left: 50%;
    bottom: 11vh;
    max-width: 85vw;
    transform: translateX(-50%) translateY(8px);
}
.rom-ambient.narrow.show {
    transform: translateX(-50%) translateY(0);
}
` }));
setInterval(() => {
    if (!isNormalMode() || document.hidden) return;
    const [ru, en] = AMBIENT_SOUNDS[Math.floor(Math.random() * AMBIENT_SOUNDS.length)];
    const node = el('div', { className: 'rom-ambient', textContent: t(ru, en) });
    if (window.innerWidth >= 1180) {
        const side = Math.random() < 0.5 ? 'left' : 'right';
        const top = (side === 'left' ? 18 + Math.random() * 58 : 18 + Math.random() * 42) + 'vh';
        node.style.top = top;
        if (side === 'left') node.style.left = (2 + Math.random() * 7) + 'vw';
        else node.style.right = (2 + Math.random() * 7) + 'vw';
    } else {
        node.classList.add('narrow');
    }
    document.body.append(node);
    requestAnimationFrame(() => node.classList.add('show'));
    setTimeout(() => node.classList.remove('show'), 3500);
    setTimeout(() => node.remove(), 4700);
}, 10000);

const SCREENSHOT_LINES = [
    ['Повесишь на стеночку, чтобы любоваться?', 'Gonna hang it on the wall to admire?'],
    ['Хм… сохраняешь меня на память?', 'Hm… saving me as a keepsake?'],
    ['Только не ставь на обои без спроса… ладно, ставь.', 'Just don’t set me as your wallpaper without asking… fine, do it.'],
    ['О, фотосессия? Предупреждать надо, я бы гриву поправил.', 'Oh, a photoshoot? You should warn me, I’d have fixed my mane.'],
    ['Куда это ты меня щёлкаешь? Надеюсь, ракурс удачный.', 'What are you snapping me for? Hope the angle’s good.'],
    ['Надеюсь, ты поймал меня с лучшей стороны… хотя у меня все лучшие.', 'Hope you caught my good side… though all my sides are good.'],
    ['Скриншот? Мрр… польщён. Но подпись не обрезай.', 'A screenshot? Mrr… flattered. Just don’t crop the credit.'],
    ['Хмф… решил унести меня с собой в галерею?', 'Hmph… decided to take me home to your gallery?'],
    ['Не забудь сохранить в папку с самым важным.', 'Don’t forget to save it in your favorites folder.'],
    ['Щёлк! И я теперь у тебя навсегда.', 'Snap! And now I’m yours forever.']
];
let lastScreenshot = 0;
function onScreenshotAttempt() {
    if (Date.now() - lastScreenshot < 3000) return;
    if (!isNormalMode() && !document.body.classList.contains('rom-sulk')) return;
    lastScreenshot = Date.now();
    const [ru, en] = SCREENSHOT_LINES[Math.floor(Math.random() * SCREENSHOT_LINES.length)];
    showPhrase(ru, en);
    hidePhraseSoon(3200);
}
['keydown', 'keyup'].forEach(type => {
    document.addEventListener(type, (e) => {
        if (e.key === 'PrintScreen') onScreenshotAttempt();
        if (e.shiftKey && e.metaKey && e.code === 'KeyS') onScreenshotAttempt();
        if (e.metaKey && e.shiftKey && ['Digit3', 'Digit4', 'Digit5'].includes(e.code)) onScreenshotAttempt();
    });
});
document.addEventListener('copy', (e) => {
    if (!isNormalMode()) return;
    if (e.target.closest && e.target.closest('input, textarea')) return;
    const selected = window.getSelection().toString();
    if (!selected) return;
    e.preventDefault();
    e.clipboardData.setData('text/plain', selected + '\n\nСобственность Rometto Nature de Paw');
    const [ru, en] = COPY_LINES[Math.floor(Math.random() * COPY_LINES.length)];
    showPhrase(ru, en);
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
        else if (store.get('romRevisit')) maybeRevisit();
        else if (!store.get('romWelcomed')) {
            store.set('romWelcomed', '1');
            setTimeout(() => {
                const isSfw = document.body.classList.contains('sfw');
                if (isSfw) {
                    showPhrase(
                        '*принюхался и наклонился мордой* Ну привет, мелкий, я Рометто, рад познакомиться. Тут ты узнаешь обо мне.',
                        '*sniffs and leans down* Well hey there, little one, I’m Rometto, nice to meet you. Here you’ll learn about me.'
                    );
                } else {
                    showPhrase(
                        '*обнюхивает* Хмм… Новичок… Хорошо, добро пожаловать, тебе открыто больше, чем… мелюзге. Моё имя Рометторитор, но ты можешь звать Рометто, а то сломаешь язык.',
                        '*sniffs* Hmm… A newcomer… Very well, welcome — you’re allowed to see more than the… small fry. My name is Romettoritor, though you can call me Rometto before you break your tongue.'
                    );
                }
                hidePhraseSoon(5500);
            }, 800);
        }
    }, 400);
});
})();
