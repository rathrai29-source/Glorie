const quotes = [
    "Pokor khaoga aap?",
    "I love you so much my sweet sweet honey pie.",
    "Let’s plan a date and go on one the next time okk.",
    "I wanna kiss those cute dimples of yours.",
    "You have received a free coupon for a massage.",
    "Cheese maggi khaney ka maan ho raha hai?",
    "I hope you always keep smiling my dear Gloria.",
    "When am I teaching Gloria sketching?",
    "A FaceTime movie date how does it sound?",
    "Dekho Dekho Kaisa Laal chaddi pehena hai.",
    "I wanna keep on hugging the next time is see you.",
    "Gloria Rekhung Rai hehehehehehe.",
    "In a room full of art, I’d still stare at you.",
    "Just a reminder: you make my world a whole lot brighter just by being you.",
    "Nga nang ma nook phang.",
    "How about a nice little house in Sikkim with a garden and a swing?",
    "No matter where we go, as long as it's with you, I'm all in.",
    "How about a bowling rematch between us so that someone can win this time.",
    "FYI you are above pokemon and Batman.",
    "Whenever you see this call me and give me lots and lots of kisses.",
    "Any new tea this time to spill or ask me even I might have one.",
    "You are MINE and MINE alone.",
    "I love what we’re building piece by piece.",
    "I’m really grateful that you replied to me back then.",
    "Kya ladki hai iske sath toh bada maza aaega.",
    "Remember our first kiss was really special especially with the Dhurandhar bgm.",
    "Apanga kaisa hai his dad misses him.",
    "Tatti kaisa ho raha aaj kal?",
    "I will always stay by your side so don’t overthink about anything ok and be by my side.",
    "Let’s take more photo booth pictures as itll help with building more memories."
];

// The note changes exactly once a day, at 12:00 (noon).
const NOTE_HOUR = 12;
const NOTE_MINUTE = 0;

// ── Greeting based on time ──────────────────────────────────
function getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return "Good morning, Gloria";
    if (h < 17) return "Good afternoon, Gloria";
    if (h < 21) return "Good evening, Gloria";
    return "Hey, Gloria";
}

// ── Live clock ──────────────────────────────────────────────
function updateClock() {
    const now = new Date();
    const h = now.getHours().toString().padStart(2, '0');
    const m = now.getMinutes().toString().padStart(2, '0');
    const clockEl = document.getElementById('clock');
    if (clockEl) clockEl.textContent = `${h}:${m}`;
}

// ── Daily "period" logic ─────────────────────────────────────
// A new note is assigned at noon each day and stays until the next noon.
// So anything before 12:00 still belongs to "yesterday's" note period.
function getPeriodDayCount(now) {
    const d = new Date(now);
    if (d.getHours() < NOTE_HOUR) {
        d.setDate(d.getDate() - 1);
    }
    d.setHours(0, 0, 0, 0);
    return Math.floor(d.getTime() / 86400000); // whole days since epoch
}

function getIndexForPeriod(periodDayCount) {
    const i = periodDayCount % quotes.length;
    return i < 0 ? i + quotes.length : i;
}

// ── Background cross-fade ───────────────────────────────────
let currentBg = '';

function setBackground(index) {
    const next = `images/${index + 1}.JPG`;
    if (next === currentBg) return;

    const bgEl   = document.getElementById('bg-image');
    const prevEl = document.getElementById('bg-image-prev');

    prevEl.style.backgroundImage = bgEl.style.backgroundImage;
    prevEl.style.opacity = '1';

    bgEl.style.backgroundImage = `url('${next}')`;
    bgEl.style.opacity = '1';

    requestAnimationFrame(() => {
        prevEl.style.transition = 'opacity 1.4s ease';
        prevEl.style.opacity = '0';
    });

    currentBg = next;
}

// ── Bubble-burst particles (plays whenever a new note appears) ──
function spawnBurst() {
    const container = document.getElementById('burst-container');
    if (!container) return;

    const glyphs = ['✨', '💗', '🌸', '✧', '💫', '♡'];
    const count = 12;

    for (let i = 0; i < count; i++) {
        const p = document.createElement('span');
        p.className = 'burst-particle';
        p.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];

        const angle    = (Math.PI * 2 * i) / count + (Math.random() * 0.5 - 0.25);
        const distance = 70 + Math.random() * 90;
        const tx = Math.cos(angle) * distance;
        const ty = Math.sin(angle) * distance;
        const delay = Math.random() * 120;

        p.style.setProperty('--tx', `${tx}px`);
        p.style.setProperty('--ty', `${ty}px`);
        p.style.animationDelay = `${delay}ms`;
        p.style.fontSize = `${12 + Math.random() * 10}px`;

        container.appendChild(p);
        setTimeout(() => p.remove(), 1400 + delay);
    }
}

// ── Note update logic ────────────────────────────────────────
let lastPeriod = null;

function updateAppContent(isTick = false) {
    const now    = new Date();
    const period = getPeriodDayCount(now);

    if (lastPeriod === null) {
        // First load: just show today's note, no animation.
        applyQuote(getIndexForPeriod(period), false);
        lastPeriod = period;
        return;
    }

    if (period !== lastPeriod) {
        // A new noon has arrived since we last checked.
        lastPeriod = period;
        triggerNoteChange(getIndexForPeriod(period));

        // Only fire the notification if we're right at the scheduled
        // moment (avoids a stray notification if the app was simply
        // reopened later in the day after missing the exact minute).
        if (isTick && now.getHours() === NOTE_HOUR && now.getMinutes() === NOTE_MINUTE) {
            sendNotification();
        }
    }
}

function applyQuote(index, withAnimation) {
    const el     = document.getElementById('quote-text');
    const bubble = document.getElementById('quote-bubble');
    if (!el) return;

    if (withAnimation) {
        el.classList.add('fade-out');
        setTimeout(() => {
            el.textContent = quotes[index];
            el.classList.remove('fade-out');
            el.classList.add('fade-in');
        }, 500);
    } else {
        el.textContent = quotes[index];
    }

    if (bubble) {
        bubble.classList.remove('pop');
        void bubble.offsetWidth; // reflow to restart animation
        bubble.classList.add('pop');
    }

    setBackground(index);

    const greetEl = document.getElementById('greeting');
    if (greetEl) greetEl.textContent = getGreeting();
}

function triggerNoteChange(index) {
    applyQuote(index, true);
    spawnBurst();

    const ring = document.getElementById('pulse-ring');
    if (ring) {
        ring.classList.remove('animate');
        void ring.offsetWidth;
        ring.classList.add('animate');
    }
}

// ── Notifications ───────────────────────────────────────────
// The notification is intentionally a surprise — it never reveals the
// note itself, so opening the app is part of the fun.
function sendNotification() {
    if (Notification.permission !== 'granted') return;
    new Notification("For Gloria 🌸", {
        body: "A new message has appeared 💌 open the app to see it",
        icon: "images/app-icon.png",
        badge: "images/app-icon.png",
        silent: false
    });
}

// ── Notify button ───────────────────────────────────────────
const notifyBtn = document.getElementById('notify-btn');

function checkNotifyBtn() {
    if (Notification.permission === 'granted') {
        notifyBtn.classList.add('hidden');
    }
}

notifyBtn.addEventListener('click', () => {
    Notification.requestPermission().then(permission => {
        if (permission === 'granted') notifyBtn.classList.add('hidden');
    });
});

checkNotifyBtn();

// ── Particles ───────────────────────────────────────────────
function spawnParticles() {
    const container = document.getElementById('particles');
    if (!container) return;

    const hearts = ['♡', '✿', '·'];

    for (let i = 0; i < 16; i++) {
        const isHeart = Math.random() < 0.3;
        const p = document.createElement(isHeart ? 'span' : 'div');
        p.className = isHeart ? 'particle particle--heart' : 'particle';
        if (isHeart) p.textContent = hearts[Math.floor(Math.random() * hearts.length)];

        const left     = Math.random() * 100;
        const duration = 12 + Math.random() * 18;
        const delay    = Math.random() * 14;
        const drift    = (Math.random() - 0.5) * 120 + 'px';
        const size     = 2 + Math.random() * 3;

        p.style.cssText = `
            left: ${left}%;
            ${isHeart ? '' : `width: ${size}px; height: ${size}px;`}
            animation-duration: ${duration}s;
            animation-delay: ${delay}s;
            --drift: ${drift};
        `;
        container.appendChild(p);
    }
}

// ── Init ────────────────────────────────────────────────────
updateAppContent(false);
updateClock();
spawnParticles();

// Check every 30s so the exact noon minute isn't missed, and re-render
// the greeting/clock as time passes.
setInterval(() => { updateAppContent(true); }, 30000);
setInterval(updateClock, 10000);

// ── Service Worker ──────────────────────────────────────────
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js');
    });
}
