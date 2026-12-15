const NAME = "Русланчик";

document.getElementById('nameEl').textContent = NAME;
document.getElementById('nameInGreeting').textContent = NAME;
document.title = `С Днём Рождения, ${NAME}!!!`;

(function makeStars() {
  const container = document.getElementById('stars');
  const count = 140;
  let html = '';
  for (let i = 0; i < count; i++) {
    const size = Math.random() * 2.2 + 0.6;
    const left = Math.random() * 100;
    const top = Math.random() * 100;
    const dur = (Math.random() * 3 + 1.5).toFixed(2);
    const delay = (Math.random() * 4).toFixed(2);
    html += `<div class="star" style="
      width:${size}px; height:${size}px;
      left:${left}%; top:${top}%;
      --dur:${dur}s;
      animation-delay:${delay}s;
    "></div>`;
  }
  container.innerHTML = html;
})();

(function makeParticles() {
  const container = document.getElementById('particles');
  const colors = ['#f5c542', '#ff5e9c', '#8a4fff', '#7ee0ff', '#ffe9a8'];
  const count = 26;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 8 + 4;
    p.style.width = size + 'px';
    p.style.height = size + 'px';
    p.style.left = Math.random() * 100 + '%';
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    p.style.boxShadow = `0 0 14px ${p.style.background}`;
    p.style.animationDuration = (Math.random() * 14 + 10) + 's';
    p.style.animationDelay = (Math.random() * 14) + 's';
    p.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
    container.appendChild(p);
  }
})();

(function makeBalloons() {
  const container = document.getElementById('balloons');
  const colors = [
    ['#ff5e9c', '#ffb3d1'],
    ['#f5c542', '#ffe9a8'],
    ['#8a4fff', '#c9a8ff'],
    ['#7ee0ff', '#c4f2ff'],
    ['#ff7eb3', '#ffd0e2']
  ];
  const count = 7;
  for (let i = 0; i < count; i++) {
    const b = document.createElement('div');
    b.className = 'balloon';
    const [c1, c2] = colors[i % colors.length];
    b.style.background = `radial-gradient(circle at 35% 30%, ${c2}, ${c1})`;
    b.style.left = (Math.random() * 88 + 4) + '%';
    b.style.animationDuration = (Math.random() * 12 + 16) + 's';
    b.style.animationDelay = (Math.random() * 12) + 's';
    const scale = Math.random() * 0.5 + 0.75;
    b.style.width = (46 * scale) + 'px';
    b.style.height = (58 * scale) + 'px';
    container.appendChild(b);
  }
})();

const canvas = document.getElementById('confetti');
const ctx = canvas.getContext('2d');
let confettiPieces = [];
let confettiActive = false;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function launchConfetti(amount = 160) {
  const colors = ['#f5c542', '#ff5e9c', '#8a4fff', '#7ee0ff', '#ffe9a8', '#ffffff'];
  for (let i = 0; i < amount; i++) {
    confettiPieces.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.4,
      vx: (Math.random() - 0.5) * 5,
      vy: Math.random() * 4 + 2,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.25,
      shape: Math.random() > 0.5 ? 'rect' : 'circle',
      life: 1
    });
  }
  if (!confettiActive) {
    confettiActive = true;
    animateConfetti();
  }
}

function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = confettiPieces.length - 1; i >= 0; i--) {
    const p = confettiPieces[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.08;      // гравитация
    p.vx *= 0.995;     // сопротивление
    p.rotation += p.rotSpeed;

    // Постепенное исчезновение
    if (p.y > canvas.height - 80) p.life -= 0.02;

    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillStyle = p.color;

    if (p.shape === 'rect') {
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.6);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (p.y > canvas.height + 40 || p.life <= 0) {
      confettiPieces.splice(i, 1);
    }
  }

  if (confettiPieces.length > 0) {
    requestAnimationFrame(animateConfetti);
  } else {
    confettiActive = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

const btn = document.getElementById('btn');
const greeting = document.getElementById('greeting');
let opened = false;

btn.addEventListener('click', () => {
  if (!opened) {
    greeting.classList.add('open');
    btn.textContent = 'Ещё раз 🎊';
    opened = true;
    launchConfetti(180);
    setTimeout(() => launchConfetti(120), 250);
    setTimeout(() => launchConfetti(100), 600);
  } else {
    launchConfetti(140);
  }
});

document.getElementById('cake').addEventListener('click', () => {
  launchConfetti(90);
});

document.getElementById('nameEl').addEventListener('click', () => {
  launchConfetti(70);
});