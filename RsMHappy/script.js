(function () {
    const bubblesContainer = document.getElementById('bubbles');
    const bubbleCount = 25;

    for (let i = 0; i < bubbleCount; i++) {
        const bubble = document.createElement('div');
        bubble.classList.add('bubble');

        const size = Math.random() * 100 + 30; // от 30 до 130px
        const left = Math.random() * 100;
        const delay = Math.random() * 15;
        const duration = Math.random() * 10 + 10; // 10-20s

        bubble.style.width = size + 'px';
        bubble.style.height = size + 'px';
        bubble.style.left = left + '%';
        bubble.style.animationDelay = delay + 's';
        bubble.style.animationDuration = duration + 's';

        // Разные цвета
        const colors = [
            'radial-gradient(circle at 30% 30%, rgba(255, 215, 0, 0.7), rgba(255, 100, 100, 0.2))',
            'radial-gradient(circle at 30% 30%, rgba(255, 100, 150, 0.7), rgba(100, 100, 255, 0.2))',
            'radial-gradient(circle at 30% 30%, rgba(100, 200, 255, 0.7), rgba(200, 100, 255, 0.2))',
            'radial-gradient(circle at 30% 30%, rgba(255, 200, 100, 0.7), rgba(255, 150, 50, 0.2))'
        ];
        bubble.style.background = colors[Math.floor(Math.random() * colors.length)];

        bubblesContainer.appendChild(bubble);
    }

    const friendName = 'Руслан';
    document.getElementById('nameDisplay').textContent = friendName;

    const btn = document.getElementById('celebrateBtn');

    function createConfetti() {
        const colors = ['#f94144', '#f3722c', '#f8961e', '#f9c74f', '#90be6d', '#43aa8b', '#577590', '#ff4d6d', '#ffd966', '#ffb347'];
        const confettiCount = 80;

        for (let i = 0; i < confettiCount; i++) {
            const confetti = document.createElement('div');
            confetti.classList.add('confetti');

            // Случайные параметры
            const size = Math.random() * 12 + 6;
            const left = Math.random() * 100;
            const top = Math.random() * 100;
            const color = colors[Math.floor(Math.random() * colors.length)];
            const rotation = Math.random() * 360;
            const duration = Math.random() * 1.5 + 0.8;
            const delay = Math.random() * 0.3;

            confetti.style.width = size + 'px';
            confetti.style.height = size + 'px';
            confetti.style.left = left + '%';
            confetti.style.top = top + '%';
            confetti.style.background = color;
            confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
            confetti.style.transform = `rotate(${rotation}deg)`;
            confetti.style.opacity = '1';

            // Анимация падения
            confetti.animate([
                { transform: `translate(0, 0) rotate(${rotation}deg)`, opacity: 1 },
                { transform: `translate(${Math.random() * 200 - 100}px, ${Math.random() * 300 + 100}px) rotate(${rotation + 720}deg)`, opacity: 0 }
            ], {
                duration: duration * 1000,
                delay: delay * 1000,
                easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)',
                fill: 'forwards'
            });

            document.body.appendChild(confetti);

            // Удаляем через время
            setTimeout(() => {
                confetti.remove();
            }, (duration + delay) * 1000 + 500);
        }
    }

    // Обработчик клика
    btn.addEventListener('click', function (e) {
        e.preventDefault();
        createConfetti();

        // Небольшая вибрация (если поддерживается)
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    });

    window.addEventListener('load', function () {
        setTimeout(createConfetti, 500);
    });

    const nameEl = document.getElementById('nameDisplay');
    nameEl.style.opacity = '0';
    setTimeout(() => {
        nameEl.style.transition = 'opacity 1s';
        nameEl.style.opacity = '1';
    }, 300);

})();