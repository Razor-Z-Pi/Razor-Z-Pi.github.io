(function () {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];

    // Настройки конфетти
    const PARTICLE_COUNT = 130;
    const COLORS = ['#FFD966', '#FFB347', '#FF8C42', '#FF6B6B', '#FFF1C1', '#FFAA33', '#F9E076', '#E0A800'];

    function resizeCanvas() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    }

    // Класс частицы
    class ConfettiParticle {
        constructor(randomY = false) {
            this.x = Math.random() * width;
            this.y = randomY ? Math.random() * height : -20 - Math.random() * 100;
            this.size = Math.random() * 10 + 6;
            this.speedX = (Math.random() - 0.5) * 1.2;
            this.speedY = Math.random() * 1.5 + 1.2;
            this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
            this.rotation = Math.random() * 360;
            this.rotationSpeed = (Math.random() - 0.5) * 3;
            this.shape = Math.random() > 0.3 ? 'rect' : 'circle'; // прямоугольники и кружки
            this.opacity = Math.random() * 0.6 + 0.4;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.rotation += this.rotationSpeed;

            // Лёгкое покачивание
            this.speedX += (Math.random() - 0.5) * 0.03;
            this.speedX = Math.max(-1.2, Math.min(1.2, this.speedX));

            // Респавн сверху, если улетел вниз
            if (this.y > height + 50) {
                this.y = -30;
                this.x = Math.random() * width;
                this.speedY = Math.random() * 1.5 + 1.2;
                this.speedX = (Math.random() - 0.5) * 1.2;
            }
            // Если улетел вбок, возвращаем
            if (this.x > width + 50) this.x = -30;
            if (this.x < -50) this.x = width + 30;
        }

        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate((this.rotation * Math.PI) / 180);
            ctx.globalAlpha = this.opacity;
            ctx.fillStyle = this.color;

            if (this.shape === 'rect') {
                ctx.fillRect(-this.size / 2, -this.size / 3, this.size, this.size * 0.6);
            } else {
                ctx.beginPath();
                ctx.arc(0, 0, this.size / 2.2, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }
    }

    function initParticles() {
        particles = [];
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            particles.push(new ConfettiParticle(true));
        }
    }

    function animateConfetti() {
        ctx.clearRect(0, 0, width, height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animateConfetti);
    }

    window.addEventListener('resize', () => {
        resizeCanvas();
        // Пересоздаём частицы, чтобы не было выбросов за границы
        initParticles();
    });

    resizeCanvas();
    initParticles();
    animateConfetti();

    const blowBtn = document.getElementById('blowBtn');
    const flash = document.getElementById('flash');
    const card = document.getElementById('birthdayCard');
    const cakeEmoji = document.getElementById('cakeEmoji');

    const flameSpan = blowBtn.querySelector('.candle-flame');

    blowBtn.addEventListener('click', function () {
        // Вспышка
        flash.classList.add('active');
        setTimeout(() => flash.classList.remove('active'), 450);

        // Меняем состояние кнопки и анимацию
        if (!blowBtn.classList.contains('blown')) {
            // Задуваем: добавляем класс, скрываем пламя, меняем текст кнопки
            blowBtn.classList.add('blown');
            flameSpan.style.opacity = '0';
            flameSpan.style.transform = 'scale(0.3)';

            blowBtn.innerHTML = 'Ура)';

            cakeEmoji.textContent = ':)';

            for (let i = 0; i < 60; i++) {
                particles.push(new ConfettiParticle(false));
            }

            // Встряска карточки
            card.style.animation = 'none';
            void card.offsetWidth; // reflow
            card.style.animation = 'cardPop 0.5s cubic-bezier(0.2, 0.9, 0.3, 1.2)';

            // Убираем ограничение на количество частиц (но не бесконечно)
            if (particles.length > 400) {
                particles = particles.slice(-250); // оставляем последние 250
            }
        } else {
            // Если уже задуто, просто ещё конфетти и лёгкая вибрация карточки
            for (let i = 0; i < 40; i++) {
                particles.push(new ConfettiParticle(false));
            }
            // Встряска карточки
            card.style.animation = 'none';
            void card.offsetWidth;
            card.style.animation = 'cardPop 0.3s ease';
        }
    });

    const friendNameElement = document.getElementById('friendName');
    const urlParams = new URLSearchParams(window.location.search);
    const nameFromUrl = urlParams.get('name');

    if (nameFromUrl && nameFromUrl.trim().length > 0) {
        // Ограничиваем длину для безопасности (не более 20 символов)
        const safeName = decodeURIComponent(nameFromUrl.trim()).slice(0, 20);
        friendNameElement.textContent = safeName;
    }
})();