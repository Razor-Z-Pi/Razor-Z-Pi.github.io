(() => {
  'use strict';

  const doc = document;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (selector, scope = doc) => scope.querySelector(selector);
  const $$ = (selector, scope = doc) => Array.from(scope.querySelectorAll(selector));
  const pad = (value) => String(value).padStart(2, '0');
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  const sound = (() => {
    const button = $('#sound-toggle');
    const AudioCtx = window.AudioContext || window.webkitAudioContext;

    let ctx = null;
    let master = null;
    let musicBus = null;
    let delayNode = null;
    let enabled = false;
    let timerId = null;
    let nextStepTime = 0;
    let stepIndex = 0;

    const TEMPO = 76;
    const BEAT = 60 / TEMPO;
    const STEP = BEAT / 2;
    const STEPS = 48;

    /* Оригинальная мелодия в духе музыкальной шкатулки: 8 тактов в размере 3/4. */
    const CHORDS = [
      [50, 57, 62, 66],
      [47, 54, 59, 62],
      [43, 50, 55, 59],
      [45, 52, 57, 61],
      [50, 57, 62, 66],
      [42, 49, 54, 57],
      [43, 50, 55, 59],
      [45, 52, 57, 61]
    ];

    const MELODY = [
      74, 78, 81, 78, 74, null,
      74, 78, 83, 81, 78, 74,
      71, 74, 79, 78, 74, 71,
      73, 76, 81, 79, 76, 73,
      74, 78, 81, 86, 81, 78,
      73, 78, 81, 85, 81, 78,
      71, 74, 79, 83, 79, 74,
      73, 76, 81, 79, 76, 73
    ];

    const midiToFreq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

    function createGraph() {
      ctx = new AudioCtx();

      master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);

      musicBus = ctx.createGain();
      musicBus.gain.value = 0.68;
      musicBus.connect(master);

      delayNode = ctx.createDelay(1.2);
      delayNode.delayTime.value = 0.46;

      const feedback = ctx.createGain();
      feedback.gain.value = 0.3;

      const wetFilter = ctx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.value = 1500;

      const wet = ctx.createGain();
      wet.gain.value = 0.24;

      delayNode.connect(feedback);
      feedback.connect(delayNode);
      delayNode.connect(wetFilter);
      wetFilter.connect(wet);
      wet.connect(musicBus);
    }

    function playBell(midi, time, gainValue, decay) {
      const frequency = midiToFreq(midi);
      const partials = [
        { ratio: 1, gain: 1, type: 'sine' },
        { ratio: 2.005, gain: 0.24, type: 'sine' },
        { ratio: 3.01, gain: 0.06, type: 'sine' }
      ];

      const noteGain = ctx.createGain();
      noteGain.gain.setValueAtTime(0.0001, time);
      noteGain.gain.linearRampToValueAtTime(gainValue, time + 0.014);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, time + decay);
      noteGain.connect(musicBus);
      noteGain.connect(delayNode);

      partials.forEach((partial) => {
        const osc = ctx.createOscillator();
        const partialGain = ctx.createGain();
        osc.type = partial.type;
        osc.frequency.value = frequency * partial.ratio;
        partialGain.gain.value = partial.gain;
        osc.connect(partialGain);
        partialGain.connect(noteGain);
        osc.start(time);
        osc.stop(time + decay + 0.05);
      });
    }

    function playPad(chord, time) {
      const padLength = BEAT * 3;
      const padGain = ctx.createGain();
      padGain.gain.setValueAtTime(0.0001, time);
      padGain.gain.linearRampToValueAtTime(0.05, time + 0.9);
      padGain.gain.setValueAtTime(0.05, time + padLength - 0.65);
      padGain.gain.linearRampToValueAtTime(0.0001, time + padLength + 0.45);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 760;
      filter.Q.value = 0.4;

      padGain.connect(filter);
      filter.connect(musicBus);

      chord.slice(0, 3).forEach((midi) => {
        const osc = ctx.createOscillator();
        const voiceGain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = midiToFreq(midi);
        voiceGain.gain.value = 0.34;
        osc.connect(voiceGain);
        voiceGain.connect(padGain);
        osc.start(time);
        osc.stop(time + padLength + 0.55);
      });
    }

    function scheduleStep(index, time) {
      const bar = Math.floor(index / 6);
      const stepInBar = index % 6;
      const chord = CHORDS[bar];

      if (stepInBar === 0) {
        playPad(chord, time);
      }

      const melodyNote = MELODY[index];
      if (melodyNote !== null) {
        playBell(melodyNote, time, 0.082, 2.1);
      }

      if (stepInBar % 2 === 0) {
        const arpNote = stepInBar === 0 ? chord[1] : stepInBar === 2 ? chord[2] : chord[3];
        playBell(arpNote + 12, time + 0.01, 0.03, 1.9);
        playBell(chord[0] + 12, time + 0.01, 0.036, 2.4);
      }
    }

    function scheduler() {
      if (!enabled || !ctx) return;

      const now = ctx.currentTime;
      if (nextStepTime < now - 0.05) {
        nextStepTime = now + 0.08;
      }

      while (nextStepTime < now + 0.6) {
        scheduleStep(stepIndex, nextStepTime);
        stepIndex = (stepIndex + 1) % STEPS;
        nextStepTime += STEP;
      }
    }

    function startMusic() {
      nextStepTime = ctx.currentTime + 0.12;
      stepIndex = 0;
      scheduler();
      timerId = window.setInterval(scheduler, 100);
    }

    function fadeMaster(target, seconds) {
      const now = ctx.currentTime;
      const current = Math.max(master.gain.value, 0.0001);
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(current, now);
      master.gain.linearRampToValueAtTime(target, now + seconds);
    }

    function enable() {
      if (!AudioCtx) return;

      if (!ctx) {
        createGraph();
      }

      if (ctx.state !== 'running') {
        ctx.resume().catch(() => {});
      }

      enabled = true;
      fadeMaster(0.9, 0.8);
      startMusic();

      button.classList.add('is-playing');
      button.setAttribute('aria-pressed', 'true');
      button.title = 'Выключить фоновую мелодию';
    }

    function disable() {
      enabled = false;

      if (timerId) {
        window.clearInterval(timerId);
        timerId = null;
      }

      button.classList.remove('is-playing');
      button.setAttribute('aria-pressed', 'false');
      button.title = 'Включить фоновую мелодию';

      if (ctx) {
        fadeMaster(0.0001, 0.35);
      }
    }

    if (button) {
      if (!AudioCtx) {
        button.hidden = true;
      } else {
        button.addEventListener('click', () => {
          try {
            if (enabled) {
              disable();
            } else {
              enable();
            }
          } catch (error) {
            button.hidden = true;
          }
        });

        doc.addEventListener('visibilitychange', () => {
          if (!ctx || !enabled) return;
          if (doc.hidden) {
            ctx.suspend().catch(() => {});
          } else {
            ctx.resume().catch(() => {});
          }
        });
      }
    }

    function chime(midi, options = {}) {
      if (!enabled || !ctx) return;
      const now = ctx.currentTime + 0.02;
      playBell(midi, now, 0.072, 1.5);
      if (options.double) {
        playBell(midi + 7, now + 0.11, 0.056, 1.6);
      }
    }

    return { chime };
  })();

  function initStars() {
    const field = $('#star-field');
    if (!field) return;

    const random = (() => {
      let seed = 20270101;
      return () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      };
    })();

    const fragment = doc.createDocumentFragment();
    const total = 82;

    for (let i = 0; i < total; i += 1) {
      const star = doc.createElement('span');
      const isSpark = i % 11 === 0;
      const size = isSpark ? 10 + random() * 10 : 1 + random() * 2;

      star.className = isSpark ? 'star star--spark' : 'star';
      star.style.left = `${(random() * 100).toFixed(2)}%`;
      star.style.top = `${(random() * 72).toFixed(2)}%`;
      star.style.setProperty('--size', `${size.toFixed(2)}px`);
      star.style.setProperty('--opacity', (0.35 + random() * 0.55).toFixed(2));
      star.style.setProperty('--dur', `${(2.8 + random() * 4.2).toFixed(2)}s`);
      star.style.setProperty('--delay', `${(-random() * 6).toFixed(2)}s`);
      fragment.appendChild(star);
    }

    field.appendChild(fragment);
  }

  function initSnow() {
    const canvas = $('#snow-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      canvas.remove();
      return;
    }

    const random = (min, max) => min + Math.random() * (max - min);
    let width = 0;
    let height = 0;
    let flakes = [];
    let rafId = null;
    let lastTime = 0;
    let time = 0;

    function makeFlakes() {
      const count = Math.round(clamp(width / 16, 30, 88));
      flakes = Array.from({ length: count }, (_, index) => {
        const big = index % 6 === 0;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: big ? random(2, 3) : random(0.7, 1.8),
          speed: big ? random(14, 24) : random(22, 48),
          drift: random(8, 28),
          phase: random(0, Math.PI * 2),
          sway: random(0.35, 1.1),
          alpha: big ? random(0.12, 0.22) : random(0.3, 0.7)
        };
      });
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#eef6ff';

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i];
        const shimmer = 0.78 + 0.22 * Math.sin(time * 1.4 + flake.phase);
        ctx.globalAlpha = flake.alpha * shimmer;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    }

    function tick(now) {
      const dt = Math.min((now - lastTime) / 1000 || 0.016, 0.05);
      lastTime = now;
      time += dt;

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i];
        flake.y += flake.speed * dt;
        flake.x += Math.sin(flake.phase + time * flake.sway) * flake.drift * dt;

        if (flake.y > height + 12) {
          flake.y = -12;
          flake.x = Math.random() * width;
        }
        if (flake.x < -14) flake.x = width + 14;
        if (flake.x > width + 14) flake.x = -14;
      }

      draw();
      rafId = window.requestAnimationFrame(tick);
    }

    function start() {
      if (rafId || reduceMotion) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }

    function stop() {
      if (!rafId) return;
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      makeFlakes();
      draw();
    }

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    });

    doc.addEventListener('visibilitychange', () => {
      if (doc.hidden) {
        stop();
      } else {
        start();
      }
    });

    resize();
    start();
  }

  function initHeroParallax() {
    const hero = $('.hero');
    if (!hero || reduceMotion || !finePointer) return;

    let rafId = null;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    function render() {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      hero.style.setProperty('--px', currentX.toFixed(4));
      hero.style.setProperty('--py', currentY.toFixed(4));

      if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
        rafId = window.requestAnimationFrame(render);
      } else {
        rafId = null;
      }
    }

    function schedule() {
      if (!rafId) rafId = window.requestAnimationFrame(render);
    }

    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;

      targetX = clamp(x * 2 - 1, -1, 1);
      targetY = clamp(y * 2 - 1, -1, 1);
      hero.style.setProperty('--mx', `${Math.round(event.clientX - rect.left)}px`);
      hero.style.setProperty('--my', `${Math.round(event.clientY - rect.top)}px`);
      schedule();
    });

    hero.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      schedule();
    });
  }

  function initNewYear() {
    const hero = $('.hero');
    const countdown = $('#countdown');
    const title = $('#hero-title');
    const prefixEl = $('[data-title-prefix]');
    const eyebrowEl = $('[data-eyebrow-text]');
    const captionEl = $('[data-countdown-caption]');
    const yearEls = $$('[data-new-year]');

    const fields = {
      days: $('[data-countdown="days"]'),
      hours: $('[data-countdown="hours"]'),
      minutes: $('[data-countdown="minutes"]'),
      seconds: $('[data-countdown="seconds"]')
    };

    const labels = {
      days: $('[data-countdown-label="days"]'),
      hours: $('[data-countdown-label="hours"]'),
      minutes: $('[data-countdown-label="minutes"]'),
      seconds: $('[data-countdown-label="seconds"]')
    };

    const forms = {
      days: ['день', 'дня', 'дней'],
      hours: ['час', 'часа', 'часов'],
      minutes: ['минута', 'минуты', 'минут'],
      seconds: ['секунда', 'секунды', 'секунд']
    };

    const now = new Date();
    const month = now.getMonth();
    const date = now.getDate();

    /* В первые десять дней января ещё празднуем наступивший год,
       в остальное время готовимся к следующему. */
    const targetYear = month === 0 && date <= 10 ? now.getFullYear() : now.getFullYear() + 1;
    const target = new Date(targetYear, 0, 1, 0, 0, 0, 0).getTime();

    yearEls.forEach((el) => {
      el.textContent = String(targetYear);
    });

    let celebrating = false;
    let timerId = null;

    function plural(value, variants) {
      const n10 = value % 10;
      const n100 = value % 100;
      if (n10 === 1 && n100 !== 11) return variants[0];
      if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return variants[1];
      return variants[2];
    }

    function setCelebration() {
      if (celebrating) return;
      celebrating = true;

      if (timerId) {
        window.clearInterval(timerId);
        timerId = null;
      }

      if (hero) hero.classList.add('is-celebrating');
      if (countdown) countdown.classList.add('is-celebrating');
      if (prefixEl) prefixEl.textContent = 'С Новым';
      if (eyebrowEl) eyebrowEl.textContent = 'Праздник с нами';
      if (captionEl) captionEl.textContent = 'Праздник уже с нами';
      if (title) title.setAttribute('aria-label', `С Новым ${targetYear} годом!`);

      doc.title = `С Новым ${targetYear} годом! — Зимняя сказка`;

      Object.keys(fields).forEach((key) => {
        if (fields[key]) fields[key].textContent = '00';
      });
    }

    function setField(key, value) {
      const el = fields[key];
      if (!el) return;

      const next = key === 'days' ? String(value).padStart(2, '0') : pad(value);
      if (el.textContent === next) return;

      el.textContent = next;

      if (labels[key]) {
        labels[key].textContent = plural(value, forms[key]);
      }

      if (key === 'seconds' && !reduceMotion && !doc.hidden && typeof el.animate === 'function') {
        el.animate(
          [
            { transform: 'translateY(-2px)', opacity: 0.55 },
            { transform: 'translateY(0)', opacity: 1 }
          ],
          { duration: 260, easing: 'ease-out' }
        );
      }
    }

    function tick() {
      const diff = target - Date.now();

      if (diff <= 0) {
        setCelebration();
        return;
      }

      const totalSeconds = Math.floor(diff / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      setField('days', days);
      setField('hours', hours);
      setField('minutes', minutes);
      setField('seconds', seconds);
    }

    if (title) {
      title.setAttribute('aria-label', `С наступающим Новым ${targetYear} годом!`);
    }
    doc.title = `С наступающим Новым ${targetYear} годом! — Зимняя сказка`;

    tick();

    if (!celebrating) {
      timerId = window.setInterval(tick, 1000);
    }
  }

  function initChrome() {
    const header = $('#header');
    const progress = $('#scroll-progress-bar');
    const nav = $('#primary-nav');
    const menuBtn = $('#menu-toggle');
    const navLinks = nav ? $$('.nav a', nav) : [];
    const sections = navLinks
      .map((link) => $(link.getAttribute('href')))
      .filter(Boolean);

    let ticking = false;

    function closeMenu(returnFocus = false) {
      if (!nav || !menuBtn || !nav.classList.contains('is-open')) return;

      nav.classList.remove('is-open');
      menuBtn.classList.remove('is-active');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', 'Открыть меню');

      if (returnFocus) menuBtn.focus();
    }

    if (nav && menuBtn) {
      menuBtn.addEventListener('click', () => {
        const willOpen = !nav.classList.contains('is-open');

        nav.classList.toggle('is-open', willOpen);
        menuBtn.classList.toggle('is-active', willOpen);
        menuBtn.setAttribute('aria-expanded', String(willOpen));
        menuBtn.setAttribute('aria-label', willOpen ? 'Закрыть меню' : 'Открыть меню');
      });

      nav.addEventListener('click', (event) => {
        if (event.target.closest('a')) closeMenu();
      });

      doc.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeMenu(true);
      });

      doc.addEventListener('pointerdown', (event) => {
        if (!nav.classList.contains('is-open')) return;
        if (event.target.closest('#primary-nav') || event.target.closest('#menu-toggle')) return;
        closeMenu();
      });

      window.addEventListener('resize', () => {
        if (window.innerWidth > 860) closeMenu();
      });
    }

    function onScroll() {
      const y = window.scrollY || window.pageYOffset;

      if (header) {
        header.classList.toggle('is-scrolled', y > 24);
      }

      if (progress) {
        const max = doc.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? clamp(y / max, 0, 1) : 0;
        progress.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      const probe = y + window.innerHeight * 0.4;
      let activeId = null;

      sections.forEach((section) => {
        const sectionTop = section.getBoundingClientRect().top + y;
        if (sectionTop <= probe) activeId = section.id;
      });

      navLinks.forEach((link) => {
        const isActive = activeId !== null && link.getAttribute('href') === `#${activeId}`;
        link.classList.toggle('is-active', isActive);

        if (isActive) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });

      ticking = false;
    }

    function requestScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }

    window.addEventListener('scroll', requestScroll, { passive: true });
    window.addEventListener('resize', requestScroll);
    onScroll();
  }

  function initReveal() {
    const items = $$('.reveal');
    if (!items.length || reduceMotion || !('IntersectionObserver' in window)) return;

    const viewportHeight = window.innerHeight || doc.documentElement.clientHeight;

    const observer = new IntersectionObserver(
      (entries, instance) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          instance.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -7% 0px', threshold: 0.08 }
    );

    items.forEach((item) => {
      const rect = item.getBoundingClientRect();
      if (rect.top < viewportHeight * 0.94) return;
      item.classList.add('reveal--pending');
      observer.observe(item);
    });
  }

  function initTilt(wrapper, target, maxDegrees) {
    if (!wrapper || !target || reduceMotion || !finePointer) return;

    let rect = null;
    let rafId = null;
    let nextX = 0;
    let nextY = 0;

    function apply() {
      rafId = null;
      target.style.setProperty('--rx', `${(-nextY * maxDegrees).toFixed(2)}deg`);
      target.style.setProperty('--ry', `${(nextX * maxDegrees).toFixed(2)}deg`);
    }

    wrapper.addEventListener('pointerenter', () => {
      rect = target.getBoundingClientRect();
      target.classList.add('is-tilting');
    });

    wrapper.addEventListener('pointermove', (event) => {
      if (!rect) rect = target.getBoundingClientRect();

      nextX = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
      nextY = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);

      if (!rafId) rafId = window.requestAnimationFrame(apply);
    });

    wrapper.addEventListener('pointerleave', () => {
      rect = null;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      target.classList.remove('is-tilting');
      target.style.setProperty('--rx', '0deg');
      target.style.setProperty('--ry', '0deg');
    });
  }

  const WISHES = [
    {
      title: 'Сияйте ярче',
      text: 'Пусть в новом году будет больше поводов для гордости за себя. Пусть ваши идеи находят отклик, а смелость быть собой приносит радость и успех.',
      icon: 'star-four',
      note: 74
    },
    {
      title: 'Тёплые встречи',
      text: 'Пусть рядом всегда будут те, с кем тепло молчать и радостно говорить. Пусть дом наполняется смехом и уютом, а встречи с близкими случаются чаще, чем поводы для грусти.',
      icon: 'home',
      note: 76
    },
    {
      title: 'Смелые мечты',
      text: 'Пусть даже самые неожиданные желания получат шанс исполниться. Новый год умеет удивлять — доверьтесь ему и сделайте первый шаг навстречу мечте.',
      icon: 'sparkles',
      note: 78
    },
    {
      title: 'Спокойствие и сила',
      text: 'Пусть здоровье будет крепким, решения — ясными, а тревоги останутся в прошлом. Пусть каждый день приносит тихую уверенность в завтрашнем и силы для важных дел.',
      icon: 'shield',
      note: 81
    },
    {
      title: 'Дорога перемен',
      text: 'Пусть новые горизонты открываются легко и вовремя. Впереди — интересные маршруты, полезные знакомства и открытия, которые меняют взгляд на привычные вещи.',
      icon: 'compass',
      note: 83
    },
    {
      title: 'Любовь и забота',
      text: 'Пусть вас окружают вниманием и нежностью, а вы отвечаете тем же. Любовь — главное чудо, которое мы можем дарить друг другу каждый день.',
      icon: 'heart',
      note: 86
    }
  ];

  function initWishes() {
    const stage = $('#tree-stage');
    const ornaments = stage ? $$('.ornament', stage) : [];
    if (!stage || !ornaments.length) return;

    const wishIndex = $('#wish-index');
    const wishGhost = $('#wish-ghost');
    const wishBody = $('#wish-body');
    const wishTitle = $('#wish-title');
    const wishText = $('#wish-text');
    const wishIconUse = $('#wish-icon-use');
    const randomButtons = $$('[data-random-wish], #random-wish');

    let current = -1;

    function animate(el, frames, options) {
      if (!el || reduceMotion || typeof el.animate !== 'function') return;
      el.animate(frames, options);
    }

    function burst(button) {
      if (!button || reduceMotion) return;

      const stageRect = stage.getBoundingClientRect();
      const buttonRect = button.getBoundingClientRect();
      const startX = buttonRect.left - stageRect.left + buttonRect.width / 2;
      const startY = buttonRect.top - stageRect.top + buttonRect.height / 2;
      const colors = ['#f8e3b0', '#f8e3b0', '#9dd6ff', '#ffffff'];
      const total = 14;

      for (let i = 0; i < total; i += 1) {
        const spark = doc.createElement('span');
        const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.5;
        const distance = 36 + Math.random() * 50;

        spark.className = i % 4 === 0 ? 'spark spark--star' : 'spark';
        spark.style.setProperty('--sx', `${startX.toFixed(1)}px`);
        spark.style.setProperty('--sy', `${startY.toFixed(1)}px`);
        spark.style.setProperty('--dx', `${(Math.cos(angle) * distance).toFixed(1)}px`);
        spark.style.setProperty('--dy', `${(Math.sin(angle) * distance).toFixed(1)}px`);
        spark.style.setProperty('--spark-color', colors[i % colors.length]);
        spark.style.setProperty('--ssize', `${(4 + Math.random() * 4).toFixed(1)}px`);
        spark.style.animationDelay = `${(Math.random() * 0.06).toFixed(2)}s`;

        stage.appendChild(spark);
        spark.addEventListener('animationend', () => spark.remove(), { once: true });
        window.setTimeout(() => spark.remove(), 1300);
      }
    }

    function selectWish(index, options = {}) {
      if (index < 0 || index >= WISHES.length) return;

      const changed = index !== current;
      current = index;
      const wish = WISHES[index];

      ornaments.forEach((ornament) => {
        const isActive = Number(ornament.dataset.wish) === index;
        ornament.classList.toggle('is-active', isActive);
        ornament.setAttribute('aria-pressed', String(isActive));
      });

      if (wishIndex) wishIndex.textContent = `${pad(index + 1)} / ${pad(WISHES.length)}`;
      if (wishGhost) wishGhost.textContent = pad(index + 1);
      if (wishTitle) wishTitle.textContent = wish.title;
      if (wishText) wishText.textContent = wish.text;
      if (wishIconUse) wishIconUse.setAttribute('href', `#icon-${wish.icon}`);

      if (changed || options.force) {
        animate(
          wishBody,
          [
            { opacity: 0, transform: 'translateY(14px)' },
            { opacity: 1, transform: 'translateY(0)' }
          ],
          { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );

        animate(
          wishGhost,
          [
            { opacity: 0, transform: 'translateY(10px) scale(0.96)' },
            { opacity: 0.07, transform: 'translateY(0) scale(1)' }
          ],
          { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );

        animate(
          wishIconUse ? wishIconUse.closest('.wish-card__icon') : null,
          [
            { opacity: 0.3, transform: 'rotate(-25deg) scale(0.75)' },
            { opacity: 1, transform: 'rotate(0deg) scale(1)' }
          ],
          { duration: 520, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }
        );
      }

      if (options.spark) {
        const activeOrnament = ornaments.find((ornament) => Number(ornament.dataset.wish) === index);
        burst(activeOrnament);
        sound.chime(wish.note, { double: options.random === true });
      }
    }

    ornaments.forEach((ornament) => {
      ornament.addEventListener('click', () => {
        selectWish(Number(ornament.dataset.wish), { spark: true, force: true });
      });
    });

    randomButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const available = WISHES.map((_, index) => index).filter((index) => index !== current);
        const next = available[Math.floor(Math.random() * available.length)];

        if (button.id === 'random-wish') {
          animate(
            button.querySelector('svg'),
            [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }],
            { duration: 700, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          );
        }

        selectWish(next, { spark: true, random: true, force: true });
      });
    });
  }

  function initWishSpotlight() {
    const card = $('#wish-card');
    if (!card || !finePointer) return;

    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${Math.round(event.clientX - rect.left)}px`);
      card.style.setProperty('--my', `${Math.round(event.clientY - rect.top)}px`);
    });
  }

  initStars();
  initSnow();
  initHeroParallax();
  initNewYear();
  initChrome();
  initReveal();
  initWishes();
  initWishSpotlight();
  initTilt($('.greeting__visual'), $('#greeting-postcard'), 5);
})();
