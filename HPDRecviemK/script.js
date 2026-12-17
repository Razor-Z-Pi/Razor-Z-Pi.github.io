const cards = document.querySelectorAll('.card');
const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add('show');
            if (e.target.querySelector('.xp-fill')) {
                animateXP();
            }
        }
    });
}, { threshold: 0.2 });
cards.forEach(c => io.observe(c));

let xpDone = false;
function animateXP() {
    if (xpDone) return;
    xpDone = true;
    const fill = document.getElementById('xpFill');
    const label = document.getElementById('xpLabel');
    let p = 0;
    const timer = setInterval(() => {
        p += 2;
        if (p >= 100) {
            p = 100;
            clearInterval(timer);
            label.textContent = 'EXP: 100% — LEVEL UP!';
        } else {
            label.textContent = 'EXP: ' + p + '%';
        }
        fill.style.width = p + '%';
    }, 40);
}

const colors = ['#00ff9c', '#00c2ff', '#ff2e88', '#febc2e', '#ffffff'];
function burst(x, y, count) {
    for (let i = 0; i < count; i++) {
        const c = document.createElement('div');
        c.className = 'confetti';
        c.style.background = colors[Math.floor(Math.random() * colors.length)];
        c.style.left = x + 'px';
        c.style.top = y + 'px';
        c.style.borderRadius = Math.random() > .5 ? '50%' : '0';
        document.body.appendChild(c);

        const angle = Math.random() * Math.PI * 2;
        const dist = 80 + Math.random() * 220;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist;

        c.animate([
            { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
            { transform: `translate(${dx}px, ${dy}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
        ], {
            duration: 1200 + Math.random() * 800,
            easing: 'cubic-bezier(.2,.8,.3,1)'
        }).onfinish = () => c.remove();
    }
}

document.getElementById('celebrate').addEventListener('click', () => {
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            const x = window.innerWidth * (0.15 + Math.random() * 0.7);
            const y = window.innerHeight * (0.2 + Math.random() * 0.5);
            burst(x, y, 30);
        }, i * 150);
    }
});

 
const typedEl = document.getElementById('typedText');
  const fullText = 'Поздравление загружается...';
  let i = 0;
  const typeTimer = setInterval(() => {
    typedEl.textContent = fullText.slice(0, i);
    i++;
    if(i > fullText.length) clearInterval(typeTimer);
}, 55);