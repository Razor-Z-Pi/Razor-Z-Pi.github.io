const particlesContainer = document.getElementById('particles');
const colors = ['#e8b4ff', '#ffb4d9', '#b4d9ff', '#a855f7'];
for (let i = 0; i < 45; i++) {
    const p = document.createElement('div');
    p.classList.add('particle');
    p.style.left = Math.random() * 100 + 'vw';
    p.style.animationDuration = (8 + Math.random() * 12) + 's';
    p.style.animationDelay = (-Math.random() * 20) + 's';
    const size = 2 + Math.random() * 4;
    p.style.width = p.style.height = size + 'px';
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    p.style.opacity = 0.4 + Math.random() * 0.5;
    particlesContainer.appendChild(p);
}

const progressBar = document.getElementById('progressBar');
function updateProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = (scrollTop / docHeight * 100) + '%';
}
window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

const cursorDot = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');
let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX; mouseY = e.clientY;
    cursorDot.style.left = mouseX + 'px';
    cursorDot.style.top = mouseY + 'px';
});

function animateRing() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top = ringY + 'px';
    requestAnimationFrame(animateRing);
}
animateRing();

document.querySelectorAll('a, button, .card, .candle, .theme-toggle').forEach(el => {
    el.addEventListener('mouseenter', () => cursorRing.classList.add('hover'));
    el.addEventListener('mouseleave', () => cursorRing.classList.remove('hover'));
});

const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
let theme = 'dark';
themeToggle.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    themeIcon.innerHTML = theme === 'dark'
        ? '<path d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z"/>'
        : '<path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0-5v2m0 18v2M4.2 4.2l1.4 1.4m12.8 12.8l1.4 1.4M2 12h2m18 0h2M4.2 19.8l1.4-1.4m12.8-12.8l1.4-1.4"/>';
});

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
    });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const rotX = ((y - cy) / cy) * -10;
        const rotY = ((x - cx) / cx) * 10;
        card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-8px)`;
        card.style.setProperty('--mx', x + 'px');
        card.style.setProperty('--my', y + 'px');
    });
    card.addEventListener('mouseleave', () => {
        card.style.transform = '';
    });
});

const heroTitle = document.getElementById('heroTitle');
window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y < window.innerHeight) {
        heroTitle.style.transform = `translateY(${y * 0.3}px) scale(${1 - y * 0.0004})`;
        heroTitle.style.opacity = 1 - y / (window.innerHeight * 1.1);
    }
}, { passive: true });

function spawnHeart(x, y) {
    const h = document.createElement('div');
    h.classList.add('heart-pop');
    h.style.left = x + 'px';
    h.style.top = y + 'px';
    const hue = 300 + Math.random() * 60;
    h.style.setProperty('--c', `hsl(${hue}, 90%, 75%)`);
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 1200);
}

document.addEventListener('click', (e) => {
    if (e.target.closest('button, a, .card, .candle, .theme-toggle')) return;
    spawnHeart(e.clientX, e.clientY);
});

const blowBtn = document.getElementById('blowBtn');
const cakeStatus = document.getElementById('cakeStatus');
let blown = false;

blowBtn.addEventListener('click', () => {
    if (blown) return;
    blown = true;
    blowBtn.disabled = true;
    const candles = document.querySelectorAll('.candle');
    candles.forEach((c, i) => {
        setTimeout(() => c.classList.add('blown'), i * 220);
    });
    setTimeout(() => {
        cakeStatus.textContent = 'Желание загадано) Пусть оно обязательно сбудется)';
        burstConfetti();
    }, 800);
});

function burstConfetti(count = 80) {
    const confColors = ['#e8b4ff', '#ffb4d9', '#b4d9ff', '#ffd56b', '#ff8a3d', '#a855f7'];
    for (let i = 0; i < count; i++) {
        const c = document.createElement('div');
        c.classList.add('confetti');
        c.style.left = Math.random() * 100 + 'vw';
        c.style.top = '-20px';
        c.style.background = confColors[Math.floor(Math.random() * confColors.length)];
        c.style.animationDuration = (2 + Math.random() * 2) + 's';
        c.style.animationDelay = (Math.random() * 0.5) + 's';
        c.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
        c.style.width = (4 + Math.random() * 8) + 'px';
        c.style.height = (4 + Math.random() * 10) + 'px';
        document.body.appendChild(c);
        setTimeout(() => c.remove(), 4500);
    }
}

const finalBtn = document.getElementById('finalBtn');
finalBtn.addEventListener('click', (e) => {
    e.preventDefault();
    burstConfetti(120);
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            spawnHeart(
                Math.random() * window.innerWidth,
                Math.random() * window.innerHeight * 0.6 + window.innerHeight * 0.1
            );
        }, i * 60);
    }
});

const shareBtn = document.getElementById('shareBtn');
shareBtn.addEventListener('click', async () => {
    const data = {
        title: 'С Днём Рождения, сестра',
        text: 'Открой — там поздравление для тебя.',
        url: window.location.href
    };
    try {
        if (navigator.share) {
            await navigator.share(data);
        } else {
            await navigator.clipboard.writeText(data.url);
            shareBtn.textContent = 'Ссылка скопирована';
            setTimeout(() => shareBtn.textContent = 'Поделиться', 2000);
        }
    } catch (err) { }
});

document.addEventListener('mousemove', (e) => {
    const orbs = document.querySelectorAll('.orb');
    const dx = (e.clientX / window.innerWidth - 0.5) * 30;
    const dy = (e.clientY / window.innerHeight - 0.5) * 30;
    orbs.forEach((orb, i) => {
        const factor = (i + 1) * 0.4;
        orb.style.translate = `${dx * factor}px ${dy * factor}px`;
    });
});