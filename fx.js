'use strict';

/* ══════════════════════════════════════════════════════════════════════
   MUNUX CONNECT — Mobile FX & Interactivity (fx.js)
   - Network nodes background canvas (touch/pointer reactive, 60fps)
   - Typewriter terminal line
   - Scroll progress bar & floating dock
   - IntersectionObserver scroll reveal + stat counters
   - Spotlight on touch/pointer + ripple on buttons
   - Carousel dots sync for achievements
   - vCard download & Web Share API
   - Bottom-sheet swipe-to-dismiss + confetti on form submit
   ══════════════════════════════════════════════════════════════════════ */

window.__fxOk = true;

document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ─── 1. Network Nodes Background Canvas ─────────────────────────────── */
  const canvas = document.getElementById('net-bg');
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1;
    const nodes = [];
    const COUNT = 26;
    const pointer = { x: -999, y: -999, active: false };
    let rafId = null;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initNodes() {
      nodes.length = 0;
      for (let i = 0; i < COUNT; i++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          r: 1.4 + Math.random() * 1.8,
          pink: i % 3 === 0
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;

        if (pointer.active) {
          const dx = pointer.x - a.x;
          const dy = pointer.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130 && dist > 1) {
            a.x += (dx / dist) * 0.35;
            a.y += (dy / dist) * 0.35;
          }
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 115) {
            const alpha = (1 - d / 115) * 0.25;
            ctx.strokeStyle = (a.pink || b.pink)
              ? `rgba(255, 42, 133, ${alpha})`
              : `rgba(155, 42, 255, ${alpha * 0.85})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = a.pink ? 'rgba(255, 102, 173, 0.75)' : 'rgba(212, 181, 223, 0.55)';
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    }

    resize();
    initNodes();
    rafId = requestAnimationFrame(draw);

    window.addEventListener('resize', () => { resize(); initNodes(); }, { passive: true });
    window.addEventListener('pointermove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    }, { passive: true });
    window.addEventListener('pointerup', () => { pointer.active = false; }, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(draw);
      }
    });
  }

  /* ─── 2. Typewriter Terminal Line ────────────────────────────────────── */
  const typeEl = document.getElementById('type-out');
  if (typeEl) {
    const phrases = [
      'z/OS · Enterprise COBOL · HLASM',
      'torvalds/linux · 3 upstream',
      'Open Mainframe · feilong',
      'Rust · C · Low-Level & SRE',
      'Top 2 CTF Nacional · HCP v2'
    ];
    if (prefersReduced) {
      typeEl.textContent = phrases[0];
    } else {
      let pIdx = 0, cIdx = 0, deleting = false;
      function tick() {
        const cur = phrases[pIdx];
        if (!deleting) {
          cIdx++;
          typeEl.textContent = cur.slice(0, cIdx);
          if (cIdx === cur.length) {
            deleting = true;
            setTimeout(tick, 1800);
            return;
          }
          setTimeout(tick, 45);
        } else {
          cIdx--;
          typeEl.textContent = cur.slice(0, cIdx);
          if (cIdx === 0) {
            deleting = false;
            pIdx = (pIdx + 1) % phrases.length;
            setTimeout(tick, 320);
            return;
          }
          setTimeout(tick, 22);
        }
      }
      setTimeout(tick, 450);
    }
  }

  /* ─── 3. Scroll Progress & Floating Dock ─────────────────────────────── */
  const progressBar = document.getElementById('scroll-progress');
  const dock = document.getElementById('dock');
  const hero = document.getElementById('hero');

  function onScroll() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    if (progressBar && max > 0) {
      const ratio = Math.min(1, Math.max(0, window.scrollY / max));
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    if (dock && hero) {
      const rect = hero.getBoundingClientRect();
      dock.classList.toggle('show', rect.bottom < 160);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ─── 4. Dock Actions ────────────────────────────────────────────────── */
  const dockConnect = document.getElementById('dock-connect');
  const dockVcard = document.getElementById('dock-vcard');
  const dockQr = document.getElementById('dock-qr');

  if (dockConnect) dockConnect.addEventListener('click', () => document.getElementById('btn-connect-modal')?.click());
  if (dockQr) dockQr.addEventListener('click', () => document.getElementById('btn-show-qr')?.click());

  /* ─── 5. Toast Helper ────────────────────────────────────────────────── */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  /* ─── 6. vCard Save & Web Share ──────────────────────────────────────── */
  function downloadVCard() {
    const vcard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:Feitoza;Munique;;;',
      'FN:Munique Feitoza',
      'TITLE:Software & Systems Engineer | Mainframe (z/OS & COBOL) & Linux Kernel',
      'EMAIL;TYPE=INTERNET:muniquefeitoz4@gmail.com',
      'URL:https://muniquefeitoza.online/',
      'URL;TYPE=LinkedIn:https://www.linkedin.com/in/muniquefeitoza/',
      'URL;TYPE=GitHub:https://github.com/Munique-Feitoza',
      'NOTE:IBM Z All Star | Linux Kernel & Open Mainframe Contributor | Top 2 CTF',
      'END:VCARD'
    ].join('\r\n');

    const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Munique-Feitoza.vcf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('📇 Contato salvo! Abra o .vcf para adicionar à agenda.');
  }

  const btnVcard = document.getElementById('btn-save-vcard');
  if (btnVcard) btnVcard.addEventListener('click', downloadVCard);
  if (dockVcard) dockVcard.addEventListener('click', downloadVCard);

  const btnShare = document.getElementById('btn-share');
  if (btnShare) {
    btnShare.addEventListener('click', async () => {
      const shareData = {
        title: 'Munique Feitoza · Connect',
        text: 'Conheça o perfil de Munique Feitoza — Mainframe (z/OS & COBOL), Linux Kernel, Rust & Segurança!',
        url: window.location.href
      };
      if (navigator.share) {
        try {
          await navigator.share(shareData);
        } catch (_) {}
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        showToast('🔗 Link copiado para a área de transferência!');
      }
    });
  }

  /* ─── 7. Scroll Reveal + Stat Counters ───────────────────────────────── */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        const statEl = entry.target.querySelector('.stat-n[data-count]');
        if (statEl && !statEl.dataset.animated) {
          statEl.dataset.animated = '1';
          const target = parseInt(statEl.dataset.count, 10) || 0;
          const prefix = statEl.dataset.prefix || '';
          const start = performance.now();
          const dur = 650;
          function step(now) {
            const p = Math.min(1, (now - start) / dur);
            const val = Math.round(p * target);
            statEl.textContent = `${prefix}${val}`;
            if (p < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        }
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    reveals.forEach((el, idx) => {
      el.style.setProperty('--d', `${(idx % 4) * 55}ms`);
      io.observe(el);
    });
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  /* ─── 8. Spotlight & Touch Ripple ────────────────────────────────────── */
  document.querySelectorAll('.spot').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
      el.classList.add('is-lit');
    }, { passive: true });
    el.addEventListener('pointerleave', () => el.classList.remove('is-lit'), { passive: true });
  });

  document.querySelectorAll('.btn-primary-connect, .btn-ghost, .qr-shortcut-btn, .dock-main, .dock-ico, .btn-submit').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      if (prefersReduced) return;
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2;
      const span = document.createElement('span');
      span.className = 'ripple';
      span.style.width = `${size}px`;
      span.style.height = `${size}px`;
      span.style.left = `${e.clientX - r.left - size / 2}px`;
      span.style.top = `${e.clientY - r.top - size / 2}px`;
      btn.appendChild(span);
      setTimeout(() => span.remove(), 650);
    }, { passive: true });
  });

  /* ─── 9. Avatar Subtle Tilt (Pointer / Touch) ────────────────────────── */
  const avatarStage = document.querySelector('.avatar-stage');
  if (avatarStage && !prefersReduced) {
    avatarStage.addEventListener('pointermove', (e) => {
      const r = avatarStage.getBoundingClientRect();
      const dx = ((e.clientX - r.left) / r.width - 0.5) * 14;
      const dy = ((e.clientY - r.top) / r.height - 0.5) * 14;
      avatarStage.style.setProperty('--tx', dx.toFixed(1));
      avatarStage.style.setProperty('--ty', dy.toFixed(1));
    }, { passive: true });
    avatarStage.addEventListener('pointerleave', () => {
      avatarStage.style.setProperty('--tx', '0');
      avatarStage.style.setProperty('--ty', '0');
    }, { passive: true });
  }

  /* ─── 10. Carousel Dots Sync ─────────────────────────────────────────── */
  const track = document.getElementById('cred-track');
  const dotsWrap = document.getElementById('cred-dots');
  if (track && dotsWrap) {
    const cards = Array.from(track.querySelectorAll('.credential-card'));
    dotsWrap.innerHTML = cards.map((_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('');
    const dots = Array.from(dotsWrap.querySelectorAll('i'));

    track.addEventListener('scroll', () => {
      const center = track.scrollLeft + track.clientWidth * 0.4;
      let best = 0, bestDist = Infinity;
      cards.forEach((c, idx) => {
        const cCenter = c.offsetLeft + c.offsetWidth * 0.5;
        const d = Math.abs(cCenter - center);
        if (d < bestDist) { bestDist = d; best = idx; }
      });
      dots.forEach((d, i) => d.classList.toggle('on', i === best));
    }, { passive: true });
  }

  /* ─── 11. Confetti on Form Submit ────────────────────────────────────── */
  const formConnect = document.getElementById('form-connect');
  const confettiCanvas = document.getElementById('confetti');
  if (formConnect && confettiCanvas && !prefersReduced) {
    formConnect.addEventListener('submit', () => {
      const hasAny = ['inp-nome', 'inp-whatsapp', 'inp-instagram', 'inp-linkedin', 'inp-recado']
        .some((id) => (document.getElementById(id)?.value || '').trim().length > 0);
      if (!hasAny) return;

      const ctx = confettiCanvas.getContext('2d');
      confettiCanvas.width = window.innerWidth;
      confettiCanvas.height = window.innerHeight;
      const colors = ['#ff2a85', '#ff66ad', '#9b2aff', '#f0c879', '#00ff88'];
      const parts = Array.from({ length: 48 }, () => ({
        x: window.innerWidth * 0.5 + (Math.random() - 0.5) * 140,
        y: window.innerHeight * 0.65,
        vx: (Math.random() - 0.5) * 9,
        vy: -5 - Math.random() * 7,
        size: 5 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 0
      }));
      function frame() {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        let alive = false;
        for (const p of parts) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.25;
          p.life++;
          if (p.life < 70) {
            alive = true;
            ctx.globalAlpha = Math.max(0, 1 - p.life / 70);
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, p.size, p.size);
          }
        }
        ctx.globalAlpha = 1;
        if (alive) requestAnimationFrame(frame);
        else ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
      requestAnimationFrame(frame);
    });
  }
});
