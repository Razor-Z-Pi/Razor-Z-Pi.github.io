const PLAYLIST = [
    "DVRST - Close Eyes.mp3",
];

const LOOP_PLAYLIST = true;

const eqBg = document.getElementById('eqBg');
const bars = 48;
for (let i = 0; i < bars; i++) {
    const s = document.createElement('span');
    s.style.animationDelay = (Math.random() * 1.2).toFixed(2) + 's';
    s.style.animationDuration = (0.7 + Math.random() * 0.8).toFixed(2) + 's';
    eqBg.appendChild(s);
}

/* --- Логика аудиоплеера --- */
const playBtn = document.getElementById('playBtn');
const audio = document.getElementById('audio');
let currentIndex = 0;
let started = false;

function playTrack(index) {
    if (index >= PLAYLIST.length) {
        if (LOOP_PLAYLIST) {
            currentIndex = 0;
        } else {
            return;
        }
    } else {
        currentIndex = index;
    }
    audio.src = PLAYLIST[currentIndex];
    audio.play().catch(err => {
        console.warn('Не удалось воспроизвести файл:', PLAYLIST[currentIndex], err);
    });
}

playBtn.addEventListener('click', () => {
    if (!started) {
        started = true;
        playBtn.textContent = 'Играет...';
        playBtn.style.background = 'linear-gradient(120deg,#00e5ff,#ffcc4d)';
        playBtn.disabled = true;

        eqBg.style.transition = 'opacity .6s';
        eqBg.style.opacity = '.35';

        document.body.animate(
            [
                { transform: 'scale(1)' },
                { transform: 'scale(1.008)' },
                { transform: 'scale(1)' }
            ],
            { duration: 300, iterations: 3 }
        );

        playTrack(0);
    }
});

audio.addEventListener('ended', () => {
    if (currentIndex + 1 < PLAYLIST.length) {
        playTrack(currentIndex + 1);
    } else if (LOOP_PLAYLIST) {
        playTrack(0);
    } else {
        playBtn.textContent = 'С днём рождения!!!';
        playBtn.style.background = 'linear-gradient(120deg,#ffcc4d,#ff2d6f)';
    }
});

const observer = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.animate(
                    [
                        { opacity: 0, transform: 'translateY(40px)' },
                        { opacity: 1, transform: 'translateY(0)' }
                    ],
                    { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }
                );
                observer.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.15 }
);

document.querySelectorAll('section > h2, .track, .fact, .congrats').forEach((el) => {
    el.style.opacity = '0';
    observer.observe(el);
});