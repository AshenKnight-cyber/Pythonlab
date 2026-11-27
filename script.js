/**
 * PythonLab Application Controller — Pure ES6+ Vanilla JavaScript
 */
(function () {
  'use strict';

  const L = window.PythonLabLogic;
  if (!L) {
    throw new Error('PythonLabLogic failed to load.');
  }

  const AVATAR_EMOJI = {
    hoodie: '🐍',
    wizard: '🧙',
    cyber: '🤖',
    star: '⭐',
    fox: '🦊',
    rocket: '🚀'
  };

  const ACH_ICONS = {
    code: '💻',
    book: '📚',
    flame: '🔥',
    crown: '👑',
    compass: '🧭',
    star: '⭐',
    trophy: '🏆',
    snake: '🐍'
  };

  let state = L.loadState();
  let currentView = 'dashboard';
  let activeSimTab = 'flowchart';
  let practiceDiffFilter = 'All';
  let libraryState = {
    mode: 'topics',
    moduleFilter: 'all',
    query: '',
    selectedTopicId: 'm8_l1',
    fcIncludeUpcoming: false,
    fcFlipped: false,
    fcShowClue: false,
    fcOrderIds: null,
    fcActiveTopicId: null,
    fcReviewedInSession: 0
  };
  let intelState = {
    selectedConceptId: null,
    approach: 'simple',
    theme: 'Games',
    guidedIdx: 0,
    smartConceptFilter: 'weakest_auto',
    smartFormatFilter: 'all',
    smartQueue: [],
    smartIdx: 0,
    smartSelectedOpt: null,
    smartTextAns: '',
    smartLineIdx: null,
    smartOrderedBlocks: [],
    smartCode: '',
    smartChecked: false,
    smartResult: null,
    smartHintShown: false,
    smartConfidence: null,
    smartStartMs: Date.now(),
    smartAttempts: 0,
    smartAiLoading: false,
    studioCodeOutput: null,
    aiExplainCache: {},
    aiExplainLoading: false,
    diagActive: false,
    diagIdx: 0,
    diagSelectedOpt: null,
    diagStartMs: Date.now(),
    diagResults: null,
    coachSending: false,
    coachError: ''
  };
  const practiceTracker = new Map();
  let welcomeDraft = {
    userName: state.userName && state.userName !== 'Learner' ? state.userName : '',
    avatar: state.avatar || 'hoodie',
    experienceLevel: state.experienceLevel || 'beginner',
    dailyGoalTarget: state.dailyGoalTarget || 3
  };

  // Lesson runner runtime state
  let lessonSession = {
    lesson: null,
    questionIdx: 0,
    selectedOption: null,
    checked: false,
    mistakes: 0,
    questionStartMs: Date.now(),
    attemptsOnQ: 0,
    hintsOnQ: 0
  };

  // Simulator runtime state
  let sim1State = { age: 20, stepIdx: -1, timer: null };
  let sim2State = { data: null, stepIdx: 0, timer: null };
  let sim3State = { ctrl: 'break', target: 'Yellow', data: null, stepIdx: 0, timer: null };
  let sim4State = { score: 82, stepIdx: -1, timer: null };
  let sim5State = { rows: 3, cols: 4, data: null, stepIdx: 0, timer: null };

  // Audio context (created lazily on interaction)
  let audioCtx = null;

  let mascotSvgSeq = 0;

  // =========================================================================
  // MASCOT SVG RENDERER (With Dynamic Emotions)
  // =========================================================================
  function createMascotSvg(emotion = 'idle', withGradCap = false, withGoggles = false) {
    const uid = ++mascotSvgSeq;
    const snakeGradId = `mSnake_${uid}`;
    const hoodieGradId = `mHoodie_${uid}`;
    const goggleFrameId = `mGoggleFrame_${uid}`;
    const goggleLensId = `mGoggleLens_${uid}`;

    let mouthPath = '<path d="M97 96 Q110 107 123 96" fill="none" stroke="#151B3B" stroke-width="3.2" stroke-linecap="round"/>';
    let eyesMarkup = `
      <circle cx="92" cy="78" r="11" fill="#FFFFFF" stroke="#151B3B" stroke-width="2"/>
      <circle cx="94" cy="78" r="6" fill="#151B3B"/>
      <circle cx="96" cy="75" r="2.4" fill="#FFFFFF"/>
      <ellipse class="mascot-eye-lid" cx="92" cy="78" rx="11" ry="11" fill="#F59E0B"/>
      <circle cx="128" cy="78" r="11" fill="#FFFFFF" stroke="#151B3B" stroke-width="2"/>
      <circle cx="126" cy="78" r="6" fill="#151B3B"/>
      <circle cx="128" cy="75" r="2.4" fill="#FFFFFF"/>
      <ellipse class="mascot-eye-lid" cx="128" cy="78" rx="11" ry="11" fill="#F59E0B"/>
    `;
    let extraMarkup = '';

    if (emotion === 'happy' || emotion === 'celebrate') {
      eyesMarkup = `
        <path d="M83 79 Q92 69 101 79" fill="none" stroke="#151B3B" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M119 79 Q128 69 137 79" fill="none" stroke="#151B3B" stroke-width="3.6" stroke-linecap="round"/>
      `;
      mouthPath = '<path d="M95 93 Q110 110 125 93 Z" fill="#F43F5E" stroke="#151B3B" stroke-width="2.5"/>';
      if (emotion === 'celebrate') {
        extraMarkup = `
          <path d="M92 42 L98 24 L110 34 L122 24 L128 42 Z" fill="#FDE047" stroke="#D97706" stroke-width="2"/>
          <text class="celebrate-svg-star celebrate-star-a" x="34" y="48" font-size="16" font-weight="900" fill="#F59E0B">✦</text>
          <text class="celebrate-svg-star celebrate-star-b" x="174" y="44" font-size="15" font-weight="900" fill="#7C3AED">★</text>
          <text class="celebrate-svg-star celebrate-star-c" x="180" y="102" font-size="13" font-weight="900" fill="#38BDF8">✦</text>
        `;
      }
    } else if (emotion === 'confused') {
      mouthPath = '<path d="M97 99 Q104 93 110 98 Q116 103 123 97" fill="none" stroke="#151B3B" stroke-width="3" stroke-linecap="round"/>';
      extraMarkup = '<text class="mascot-confused-mark" x="156" y="54" font-size="24" font-weight="900" fill="#EF4444">?</text>';
    } else if (emotion === 'thinking') {
      eyesMarkup = `
        <circle cx="92" cy="78" r="11" fill="#FFFFFF" stroke="#151B3B" stroke-width="2"/>
        <circle cx="96" cy="74" r="5.5" fill="#151B3B"/>
        <circle cx="98" cy="71" r="2.2" fill="#FFFFFF"/>
        <ellipse class="mascot-eye-lid" cx="92" cy="78" rx="11" ry="11" fill="#F59E0B"/>
        <circle cx="128" cy="78" r="11" fill="#FFFFFF" stroke="#151B3B" stroke-width="2"/>
        <circle cx="132" cy="74" r="5.5" fill="#151B3B"/>
        <circle cx="134" cy="71" r="2.2" fill="#FFFFFF"/>
        <ellipse class="mascot-eye-lid" cx="128" cy="78" rx="11" ry="11" fill="#F59E0B"/>
      `;
      mouthPath = '<path d="M100 98 Q110 98 120 95" fill="none" stroke="#151B3B" stroke-width="3" stroke-linecap="round"/>';
      extraMarkup = `
        <circle class="think-svg-dot-1" cx="154" cy="54" r="4.2" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2"/>
        <circle class="think-svg-dot-2" cx="164" cy="42" r="6" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2"/>
        <g class="think-svg-cloud">
          <rect x="164" y="14" width="38" height="22" rx="11" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2.2"/>
          <circle cx="175" cy="25" r="2.4" fill="#7C3AED"/>
          <circle cx="183" cy="25" r="2.4" fill="#4F46E5"/>
          <circle cx="191" cy="25" r="2.4" fill="#0EA5E9"/>
        </g>
      `;
    }

    const gogglesMarkup = withGoggles
      ? buildGogglesInnerMarkup(goggleFrameId, goggleLensId)
      : '';

    const gradCap = withGradCap
      ? `<g transform="translate(0,-8)"><polygon points="110,20 148,34 110,48 72,34" fill="#151B3B" stroke="#38BDF8" stroke-width="2"/><rect x="92" y="42" width="36" height="10" rx="3" fill="#1E293B"/><line x1="142" y1="36" x2="142" y2="54" stroke="#FDE047" stroke-width="3"/></g>`
      : '';

    return `
      <svg class="mascot-svg ${withGoggles ? 'is-goggles-ready' : ''}" viewBox="0 0 220 220" role="img" aria-label="Pybie the Python mascot (${emotion}${withGoggles ? ' wearing goggles' : ''})" data-goggle-frame="${goggleFrameId}" data-goggle-lens="${goggleLensId}">
        <defs>
          <linearGradient id="${snakeGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#FFE066"/><stop offset="100%" stop-color="#F59E0B"/>
          </linearGradient>
          <linearGradient id="${hoodieGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#7C3AED"/><stop offset="100%" stop-color="#4F46E5"/>
          </linearGradient>
          <linearGradient id="${goggleFrameId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#7C3AED"/>
            <stop offset="50%" stop-color="#EC4899"/>
            <stop offset="100%" stop-color="#F59E0B"/>
          </linearGradient>
          <linearGradient id="${goggleLensId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.48"/>
            <stop offset="55%" stop-color="#A855F7" stop-opacity="0.32"/>
            <stop offset="100%" stop-color="#FDE047" stop-opacity="0.35"/>
          </linearGradient>
        </defs>
        <g class="mascot-body-group">
          <g class="mascot-tail-group">
            <path d="M156 172 C190 172 196 144 174 134 C160 128 152 142 158 154" fill="none" stroke="url(#${snakeGradId})" stroke-width="17" stroke-linecap="round"/>
          </g>
          <path d="M62 114 C52 134 50 176 66 184 C88 192 134 192 154 184 C168 176 168 134 156 114 Z" fill="url(#${hoodieGradId})"/>
          <path d="M96 122 L93 144 M124 122 L127 144" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round"/>
          <g transform="translate(97, 130)">
            <path d="M13 1 C7 1 7 4 7 6 L7 9 L13 9 L13 10.5 L5 10.5 C2.5 10.5 1 12.5 1 15.5 C1 18.5 2.5 20.5 5 20.5 L7.5 20.5 L7.5 17.5 C7.5 15 9.5 13 12 13 L18 13 C20 13 21 11.5 21 9.5 L21 5.5 C21 3 18.5 1 13 1 Z" fill="#38BDF8"/>
            <path d="M13 25 C19 25 19 22 19 20 L19 17 L13 17 L13 15.5 L21 15.5 C23.5 15.5 25 13.5 25 10.5 C25 7.5 23.5 5.5 21 5.5 L18.5 5.5 L18.5 8.5 C18.5 11 16.5 13 14 13 L8 13 C6 13 5 14.5 5 16.5 L5 20.5 C5 23 7.5 25 13 25 Z" fill="#FDE047"/>
          </g>
          <path d="M58 96 C54 62 76 42 110 42 C144 42 166 62 162 96 C158 118 142 126 110 126 C78 126 62 118 58 96 Z" fill="url(#${hoodieGradId})" stroke="#38BDF8" stroke-width="3.5"/>
          <ellipse cx="110" cy="84" rx="42" ry="34" fill="url(#${snakeGradId})"/>
          <path d="M64 82 C64 44 156 44 156 82" fill="none" stroke="#38BDF8" stroke-width="5.5" stroke-linecap="round"/>
          <rect x="55" y="70" width="14" height="28" rx="7" fill="#7C3AED" stroke="#C4B5FD" stroke-width="2"/>
          <rect x="151" y="70" width="14" height="28" rx="7" fill="#7C3AED" stroke="#C4B5FD" stroke-width="2"/>
          <ellipse cx="78" cy="92" rx="6.5" ry="3.8" fill="#FB7185" opacity="0.55"/>
          <ellipse cx="142" cy="92" rx="6.5" ry="3.8" fill="#FB7185" opacity="0.55"/>
          ${eyesMarkup}
          ${gogglesMarkup}
          ${mouthPath}
          <g class="mascot-arm-left">
            <path d="M62 128 C44 134 42 150 56 154 C64 156 68 148 68 140" fill="url(#${hoodieGradId})" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/>
            <circle cx="54" cy="152" r="7" fill="url(#${snakeGradId})"/>
          </g>
          <g class="mascot-arm-right">
            <path d="M158 128 C176 134 178 150 164 154 C156 156 152 148 152 140" fill="url(#${hoodieGradId})" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/>
            <circle cx="166" cy="152" r="7" fill="url(#${snakeGradId})"/>
          </g>
          ${gradCap}
          ${extraMarkup}
        </g>
      </svg>
    `;
  }

  function buildGogglesInnerMarkup(frameGradId, lensGradId) {
    return `
      <g class="mascot-goggles-overlay mascot-goggles-group" data-testid="python-goggles">
        <path class="goggle-strap" d="M60 76 H74 M146 76 H160" stroke="#F43F5E" stroke-width="7" stroke-linecap="round"/>
        <path class="goggle-strap-accent" d="M62 76 H74 M146 76 H158" stroke="#FDE047" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M104 74 Q110 68 116 74" fill="none" stroke="url(#${frameGradId})" stroke-width="4.5" stroke-linecap="round"/>
        <rect x="72" y="61" width="33" height="26" rx="11" fill="url(#${lensGradId})" stroke="url(#${frameGradId})" stroke-width="4"/>
        <rect x="75.5" y="64.5" width="26" height="19" rx="8" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="1.3"/>
        <rect x="115" y="61" width="33" height="26" rx="11" fill="url(#${lensGradId})" stroke="url(#${frameGradId})" stroke-width="4"/>
        <rect x="118.5" y="64.5" width="26" height="19" rx="8" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="1.3"/>
        <path class="goggle-glint" d="M79 81 L88 66 M86 82 L92 73" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
        <path class="goggle-glint" d="M122 81 L131 66 M129 82 L135 73" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
        <circle class="goggle-spark" cx="69" cy="60" r="2.6" fill="#FDE047"/>
        <circle class="goggle-spark" cx="151" cy="60" r="2.6" fill="#38BDF8"/>
      </g>
    `;
  }

  function getVisibleMascotSvg(container) {
    if (!container) return null;
    const svgEl = container.querySelector('.mascot-svg');
    if (!svgEl) return null;
    const wrap = svgEl.closest('.mascot-svg-wrap');
    if (wrap && wrap.classList.contains('hidden')) return null;
    return svgEl;
  }

  function appendGogglesOverlayToContainer(container) {
    if (!container) return;
    const svgEl = getVisibleMascotSvg(container);
    const bodyGroup = svgEl ? svgEl.querySelector('.mascot-body-group') : null;

    if (svgEl && bodyGroup) {
      if (!bodyGroup.querySelector('.mascot-goggles-overlay')) {
        const frameId = svgEl.getAttribute('data-goggle-frame') || `mGoggleFrame_${++mascotSvgSeq}`;
        const lensId = svgEl.getAttribute('data-goggle-lens') || `mGoggleLens_${mascotSvgSeq}`;
        const tempSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        tempSvg.innerHTML = buildGogglesInnerMarkup(frameId, lensId);
        const gogglesNode = tempSvg.firstElementChild;
        const mouthNode = bodyGroup.querySelector('path[fill="#F43F5E"], path[stroke="#151B3B"][d*="Q110"]');
        if (gogglesNode) {
          if (mouthNode && mouthNode.parentNode === bodyGroup) {
            bodyGroup.insertBefore(gogglesNode, mouthNode);
          } else {
            bodyGroup.appendChild(gogglesNode);
          }
        }
      }
      return;
    }

    // Photo/art mascot containers: append an SVG goggles overlay directly onto the container
    if (!container.querySelector(':scope > .svg-goggles-overlay')) {
      const uid = ++mascotSvgSeq;
      const overlaySvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      overlaySvg.setAttribute('class', 'svg-goggles-overlay mascot-goggles-overlay');
      overlaySvg.setAttribute('viewBox', '0 0 220 220');
      overlaySvg.setAttribute('aria-hidden', 'true');
      overlaySvg.setAttribute('data-testid', 'python-goggles');
      overlaySvg.innerHTML = `
        <defs>
          <linearGradient id="ovFrame_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#7C3AED"/><stop offset="50%" stop-color="#EC4899"/><stop offset="100%" stop-color="#F59E0B"/>
          </linearGradient>
          <linearGradient id="ovLens_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.48"/><stop offset="55%" stop-color="#A855F7" stop-opacity="0.32"/><stop offset="100%" stop-color="#FDE047" stop-opacity="0.35"/>
          </linearGradient>
        </defs>
        <path d="M60 76 H74 M146 76 H160" stroke="#F43F5E" stroke-width="7" stroke-linecap="round"/>
        <path d="M104 74 Q110 68 116 74" fill="none" stroke="url(#ovFrame_${uid})" stroke-width="4.5" stroke-linecap="round"/>
        <rect x="72" y="61" width="33" height="26" rx="11" fill="url(#ovLens_${uid})" stroke="url(#ovFrame_${uid})" stroke-width="4"/>
        <rect x="115" y="61" width="33" height="26" rx="11" fill="url(#ovLens_${uid})" stroke="url(#ovFrame_${uid})" stroke-width="4"/>
        <path class="goggle-glint" d="M79 81 L88 66 M122 81 L131 66" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
      `;
      container.appendChild(overlaySvg);
    }
  }

  function toggleMascotGoggles(containerOrId, force) {
    const container =
      typeof containerOrId === 'string'
        ? document.getElementById(containerOrId)
        : containerOrId || document.getElementById('modal-mascot-slot') || document.getElementById('lesson-mascot-slot');
    if (!container) return false;

    const shouldEnable = typeof force === 'boolean' ? force : !container.classList.contains('has-goggles');
    const svgEl = getVisibleMascotSvg(container);

    if (shouldEnable) {
      appendGogglesOverlayToContainer(container);
      const activate = () => {
        container.classList.add('has-goggles', 'wearing-goggles');
        if (svgEl) {
          svgEl.classList.add('has-goggles', 'wearing-goggles');
          svgEl.setAttribute('aria-label', svgEl.getAttribute('aria-label')?.replace(/\)$/, ' wearing goggles)') || 'Pybie wearing goggles');
        }
      };
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => requestAnimationFrame(activate));
      } else {
        activate();
      }
    } else {
      container.classList.remove('has-goggles', 'wearing-goggles');
      if (svgEl) svgEl.classList.remove('has-goggles', 'wearing-goggles');
      container.querySelectorAll('.mascot-goggles-overlay, .svg-goggles-overlay').forEach((node) => node.remove());
    }

    return shouldEnable;
  }
  window.toggleMascotGoggles = toggleMascotGoggles;

  function setMascot(slotId, emotion = 'idle', withGradCap = false, withGoggles = false) {
    const slot = document.getElementById(slotId);
    if (!slot) return;
    slot.classList.remove(
      'mascot-idle',
      'mascot-happy',
      'mascot-confused',
      'mascot-thinking',
      'mascot-celebrate',
      'mascot-celebrate-stage',
      'wearing-goggles',
      'has-goggles'
    );
    slot.classList.add('mascot-' + emotion);

    if (emotion === 'celebrate') {
      slot.innerHTML = `
        <div class="python-mover" data-testid="moving-python-goggles">
          ${createMascotSvg('celebrate', false, false)}
        </div>
      `;
      toggleMascotGoggles(slot, true);
      return;
    }

    slot.innerHTML = createMascotSvg(emotion, withGradCap, false);
    if (withGoggles) {
      toggleMascotGoggles(slot, true);
    }
  }

  // =========================================================================
  // SOUND EFFECTS & VISUAL CELEBRATION FX
  // =========================================================================
  function playTone(kind) {
    if (!state.settings.sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const playNote = (freq, delay, dur, type = 'sine', vol = 0.08) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + delay);
        gain.gain.setValueAtTime(vol, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur);
      };

      if (kind === 'correct') {
        playNote(523.25, 0, 0.12, 'triangle');
        playNote(659.25, 0.09, 0.18, 'triangle');
      } else if (kind === 'wrong') {
        playNote(260, 0, 0.14, 'sawtooth', 0.05);
        playNote(210, 0.12, 0.2, 'sawtooth', 0.05);
      } else if (kind === 'levelup') {
        playNote(523.25, 0, 0.12, 'triangle');
        playNote(659.25, 0.1, 0.12, 'triangle');
        playNote(783.99, 0.2, 0.14, 'triangle');
        playNote(1046.5, 0.32, 0.28, 'triangle');
      } else {
        playNote(440, 0, 0.06, 'sine', 0.04);
      }
    } catch {
      // Ignore audio restrictions silently
    }
  }

  function showFloatingXp(amount) {
    if (!amount || amount <= 0) return;
    const layer = document.getElementById('floating-xp-layer');
    if (!layer) return;
    const pill = document.createElement('div');
    pill.className = 'floating-xp-pill';
    pill.textContent = `+${amount} XP`;
    layer.appendChild(pill);
    setTimeout(() => pill.remove(), 1300);
  }

  function launchConfetti() {
    if (state.settings.reducedMotion) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#7C3AED', '#4F46E5', '#38BDF8', '#22C55E', '#F59E0B', '#F43F5E'];
    const particles = Array.from({ length: 65 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 140,
      vx: (Math.random() - 0.5) * 6,
      vy: 3 + Math.random() * 5,
      size: 6 + Math.random() * 7,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.2
    }));

    let frame = 0;
    function step() {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.11;
        p.rot += p.vRot;
        if (p.y < canvas.height + 30) alive = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      }
      if (alive && frame < 140) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(step);
  }

  function showToast(message) {
    const toast = document.getElementById('toast-banner');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.classList.add('hidden');
    }, 3000);
  }

  // =========================================================================
  // THEME, SETTINGS SYNC & HEADER HUD
  // =========================================================================
  function updateSoundToggleUi() {
    L.updateSoundToggleUI(document);
  }

  function applyThemeAndPrefs() {
    document.documentElement.setAttribute('data-theme', state.settings.darkMode ? 'dark' : 'light');
    document.documentElement.setAttribute('data-reduced-motion', state.settings.reducedMotion ? 'true' : 'false');

    updateSoundToggleUi();

    const themeIcon = document.getElementById('theme-icon-span');
    if (themeIcon) themeIcon.textContent = state.settings.darkMode ? '☀️' : '🌙';

    if (typeof startHeroLogoLoop === 'function' && currentView === 'dashboard') {
      startHeroLogoLoop();
    }
    if (typeof startWelcomeLogoLoop === 'function' && isWelcomeScreenVisible()) {
      startWelcomeLogoLoop();
    }
  }

  function updateHud() {
    const greetingTitle = document.getElementById('header-greeting-title');
    if (greetingTitle) greetingTitle.textContent = `Hey, ${state.userName}! 👋`;

    const streakEl = document.getElementById('hud-streak');
    if (streakEl) streakEl.textContent = `${state.streak}-day streak`;

    const xpEl = document.getElementById('hud-xp');
    if (xpEl) xpEl.textContent = `${state.xp} XP`;

    const heartsEl = document.getElementById('hud-hearts');
    if (heartsEl) heartsEl.textContent = String(state.hearts);

    const avatarEl = document.getElementById('header-avatar-preview');
    if (avatarEl) avatarEl.textContent = AVATAR_EMOJI[state.avatar] || '🐍';

    const dailyDone = state.dailyDate === L.todayIsoDate() ? state.dailyLessonsDone : 0;
    const goalTarget = state.dailyGoalTarget || 3;
    const pct = Math.min(100, Math.round((dailyDone / goalTarget) * 100));

    const sbText = document.getElementById('sidebar-goal-text');
    const sbFill = document.getElementById('sidebar-goal-fill');
    if (sbText) sbText.textContent = `${dailyDone} / ${goalTarget} lessons`;
    if (sbFill) sbFill.style.width = `${pct}%`;

    // Notifications
    const unreadCount = (state.notifications || []).filter((n) => n.unread).length;
    const dot = document.getElementById('notif-dot');
    if (dot) dot.classList.toggle('hidden', unreadCount === 0);

    const notifList = document.getElementById('notif-list');
    if (notifList) {
      if (!state.notifications || state.notifications.length === 0) {
        notifList.innerHTML = '<li>No notifications yet. Keep learning!</li>';
      } else {
        notifList.innerHTML = state.notifications
          .map((n) => `<li>${L.escapeHtml(n.text)}<span>${L.escapeHtml(n.time)}</span></li>`)
          .join('');
      }
    }
  }

  function saveProgress(lessonIndexOverride, xpOverride) {
    const hasIndexOverride = typeof lessonIndexOverride === 'number' && Number.isFinite(lessonIndexOverride);
    const inActiveLesson = currentView === 'lesson' && Boolean(lessonSession.lesson);
    const activeLessonId = inActiveLesson ? lessonSession.lesson.id : state.currentLessonId;
    const derivedIdx = hasIndexOverride
      ? lessonIndexOverride
      : activeLessonId
        ? L.getLessonIndexById(activeLessonId)
        : state.currentLessonIndex;
    const resolvedIdx = derivedIdx >= 0 ? derivedIdx : state.currentLessonIndex || 0;
    const resolvedLesson = L.getLessonByIndex(resolvedIdx);
    const resolvedId = resolvedLesson ? resolvedLesson.id : activeLessonId || L.getNextLessonId(state);
    const resolvedQuestionIdx = hasIndexOverride
      ? 0
      : inActiveLesson && lessonSession.lesson.id === resolvedId
        ? lessonSession.questionIdx
        : state.currentQuestionIndex || 0;
    const resolvedXp =
      typeof xpOverride === 'number' && Number.isFinite(xpOverride)
        ? Math.max(0, Math.round(xpOverride))
        : Math.max(0, Math.round(Number(state.xp) || 0));

    const synced = L.saveProgress({
      ...state,
      currentLessonIndex: resolvedIdx,
      currentLessonId: resolvedId,
      currentQuestionIndex: resolvedQuestionIdx,
      xp: resolvedXp
    });

    state = {
      ...state,
      xp: synced.xp,
      currentLessonIndex: synced.currentLessonIndex,
      currentLessonId: synced.currentLessonId,
      currentQuestionIndex: synced.questionIndex
    };

    if (hasIndexOverride && resolvedLesson) {
      if (inActiveLesson) {
        lessonSession = {
          lesson: resolvedLesson,
          questionIdx: synced.questionIndex,
          selectedOption: null,
          checked: false,
          mistakes: 0
        };
      } else {
        lessonSession.lesson = null;
      }
    }

    updateHud();
    if (currentView === 'dashboard') {
      renderDashboard();
    }
    return synced;
  }
  window.saveProgress = saveProgress;

  function commitState(nextState) {
    state = nextState;
    L.saveState(state);
    applyThemeAndPrefs();
    updateHud();
  }

  // =========================================================================
  // NAVIGATION (SPA View Switching)
  // =========================================================================
  function navigateTo(viewName) {
    stopAllSimTimers();
    currentView = viewName;

    const views = document.querySelectorAll('.view-section');
    views.forEach((sec) => {
      sec.classList.toggle('hidden', sec.id !== `view-${viewName}`);
    });

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-nav') === viewName);
    });
    document.querySelectorAll('.mnav-item').forEach((btn) => {
      const target = btn.getAttribute('data-nav');
      btn.classList.toggle('active', target === viewName);
    });

    closeMobileSidebar();

    if (viewName !== 'dashboard') {
      stopHeroLogoLoop();
      stopHeroFlowLoop();
      stopDailyChallengeTimers();
    }
    if (viewName !== 'map') {
      stopMapWaterfallLoop();
    }

    if (viewName === 'dashboard') renderDashboard();
    else if (viewName === 'intelligence') renderIntelligence();
    else if (viewName === 'coach') renderCoach();
    else if (viewName === 'map') renderLearningMap();
    else if (viewName === 'library') renderLibrary();
    else if (viewName === 'simulators') renderActiveSimulator();
    else if (viewName === 'practice') renderPractice();
    else if (viewName === 'playground') renderPlayground();
    else if (viewName === 'achievements') renderAchievements();
    else if (viewName === 'leaderboard') renderLeaderboard();
    else if (viewName === 'profile') renderProfile();
    else if (viewName === 'settings') renderSettings();

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openMobileSidebar() {
    document.getElementById('app-sidebar')?.classList.add('open');
    document.getElementById('sidebar-backdrop')?.classList.remove('hidden');
  }

  function closeMobileSidebar() {
    document.getElementById('app-sidebar')?.classList.remove('open');
    document.getElementById('sidebar-backdrop')?.classList.add('hidden');
  }

  // =========================================================================
  // CHOREOGRAPHED HERO ANIMATION (Hand + Lab Flask Monoline & Terracotta Actor)
  // =========================================================================
  let heroFlowRafId = null;
  let heroFlowInitDone = false;
  let heroFlowSize = { w: 0, h: 0, dpr: 1 };
  let heroFlowPointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5, weight: 0, targetWeight: 0 };
  let heroFlowLastTime = 0;
  let heroFlowPhase = 0.12;

  const HERO_CYCLE_DURATION = 14.0;

  // Matched 45-point continuous monoline path:
  // Left Hand (0..22) -> Under-Logo Sweeping Ribbon (23..28) -> Right Lab Flask + Liquid Wave (29..44)
  // Only index/thumb vertices (13..20) move between OPEN and PINCH so the rest stays rock-steady.
  const HERO_MONOLINE_OPEN = [
    // Pinky (0..4)
    [0.075, 0.720], [0.073, 0.590], [0.086, 0.558], [0.100, 0.590], [0.105, 0.670],
    // Ring (5..8)
    [0.112, 0.520], [0.127, 0.488], [0.141, 0.520], [0.145, 0.660],
    // Middle (9..12)
    [0.153, 0.500], [0.169, 0.466], [0.184, 0.500], [0.186, 0.660],
    // Index & Thumb - Open Pose (13..22)
    [0.194, 0.522], [0.209, 0.490], [0.222, 0.525], [0.224, 0.670],
    [0.236, 0.638], [0.254, 0.580], [0.272, 0.576], [0.278, 0.622],
    [0.264, 0.712], [0.252, 0.772],
    // Sweeping Ribbon Under PythonLab Logo (23..28)
    [0.292, 0.858], [0.390, 0.904], [0.510, 0.910], [0.630, 0.892], [0.716, 0.842], [0.754, 0.794],
    // Right Erlenmeyer Lab Flask + Liquid Wave (29..44)
    [0.805, 0.798], [0.890, 0.795], [0.922, 0.768], [0.914, 0.710],
    [0.868, 0.495], [0.864, 0.312], [0.884, 0.276], [0.873, 0.252],
    [0.797, 0.252], [0.786, 0.276], [0.806, 0.312], [0.802, 0.495],
    [0.752, 0.692], [0.790, 0.654], [0.840, 0.686], [0.888, 0.642]
  ];

  const HERO_MONOLINE_PINCH = [
    // Pinky (0..4)
    [0.075, 0.720], [0.073, 0.590], [0.086, 0.558], [0.100, 0.590], [0.105, 0.670],
    // Ring (5..8)
    [0.112, 0.520], [0.127, 0.488], [0.141, 0.520], [0.145, 0.660],
    // Middle (9..12)
    [0.153, 0.500], [0.169, 0.466], [0.184, 0.500], [0.186, 0.660],
    // Index & Thumb - Curled Pinch Loop Holding Stem (13..22)
    [0.196, 0.520], [0.214, 0.495], [0.236, 0.526], [0.219, 0.575],
    [0.226, 0.616], [0.246, 0.600], [0.241, 0.544], [0.266, 0.596],
    [0.264, 0.710], [0.252, 0.772],
    // Sweeping Ribbon Under PythonLab Logo (23..28)
    [0.292, 0.858], [0.390, 0.904], [0.510, 0.910], [0.630, 0.892], [0.716, 0.842], [0.754, 0.794],
    // Right Erlenmeyer Lab Flask + Liquid Wave (29..44)
    [0.805, 0.798], [0.890, 0.795], [0.922, 0.768], [0.914, 0.710],
    [0.868, 0.495], [0.864, 0.312], [0.884, 0.276], [0.873, 0.252],
    [0.797, 0.252], [0.786, 0.276], [0.806, 0.312], [0.802, 0.495],
    [0.752, 0.692], [0.790, 0.654], [0.840, 0.686], [0.888, 0.642]
  ];

  // Terracotta constellation radiating cleanly in left & upper sky around Pybie
  const HERO_CONSTELLATION_HUB = [0.228, 0.332, 0.042];
  const HERO_CONSTELLATION_TARGETS = [
    [0.228, 0.332, 0.042], // 0: Central Hub
    [0.088, 0.250, 0.032], // 1: Outer Left
    [0.160, 0.138, 0.035], // 2: Top Left
    [0.352, 0.145, 0.034], // 3: High Center-Left
    [0.558, 0.168, 0.036], // 4: High Center-Right
    [0.314, 0.424, 0.034], // 5: Inner Hand Bridge
    [0.116, 0.425, 0.032]  // 6: Lower Left
  ];

  const HERO_CONSTELLATION_EDGES = [
    [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6],
    [3, 4], [4, 5]
  ];

  function heroClamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function heroSmoothstep(a, b, x) {
    const u = heroClamp01((x - a) / (b - a));
    return u * u * (3 - 2 * u);
  }

  function heroEaseInOutCubic(x) {
    const u = heroClamp01(x);
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  }

  function heroEaseOutBack(x) {
    const u = heroClamp01(x) - 1;
    const c1 = 1.65;
    const c3 = c1 + 1;
    return 1 + c3 * u * u * u + c1 * u * u;
  }

  function sampleCatmullRom(points, subdivPerSeg) {
    const out = [];
    const n = points.length;
    if (n < 2) return points.slice();
    for (let i = 0; i < n - 1; i++) {
      const p0 = points[Math.max(0, i - 1)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(n - 1, i + 2)];
      for (let s = 0; s < subdivPerSeg; s++) {
        const t = s / subdivPerSeg;
        const t2 = t * t;
        const t3 = t2 * t;
        const x = 0.5 * (
          (2 * p1[0]) +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3
        );
        const y = 0.5 * (
          (2 * p1[1]) +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3
        );
        out.push([x, y]);
      }
    }
    out.push([points[n - 1][0], points[n - 1][1]]);
    return out;
  }

  function resizeHeroFlowCanvas() {
    const canvas = document.getElementById('hero-flow-canvas');
    if (!canvas || !canvas.parentElement) return false;
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (heroFlowSize.w !== w || heroFlowSize.h !== h || heroFlowSize.dpr !== dpr) {
      heroFlowSize = { w, h, dpr };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    return true;
  }

  function drawOrganicBridge(ctx, x1, y1, r1, x2, y2, r2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return;
    const ux = dx / dist;
    const uy = dy / dist;
    const px = -uy;
    const py = ux;

    const w1 = r1 * 0.42;
    const w2 = r2 * 0.42;
    const wMid = Math.min(r1, r2) * 0.14;
    const mx = (x1 + x2) * 0.5;
    const my = (y1 + y2) * 0.5;

    ctx.beginPath();
    ctx.moveTo(x1 + px * w1, y1 + py * w1);
    ctx.quadraticCurveTo(mx + px * wMid, my + py * wMid, x2 + px * w2, y2 + py * w2);
    ctx.lineTo(x2 - px * w2, y2 - py * w2);
    ctx.quadraticCurveTo(mx - px * wMid, my - py * wMid, x1 - px * w1, y1 - py * w1);
    ctx.closePath();
    ctx.fill();
  }

  function drawHeroFlowFrame(phase) {
    const canvas = document.getElementById('hero-flow-canvas');
    if (!canvas) return;
    if (!resizeHeroFlowCanvas()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { w, h, dpr } = heroFlowSize;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const minDim = Math.min(w, h);
    const t = ((phase % HERO_CYCLE_DURATION) + HERO_CYCLE_DURATION) % HERO_CYCLE_DURATION;

    const strokeColor = isDark ? 'rgba(248, 250, 252, 0.90)' : 'rgba(28, 25, 23, 0.56)';
    const terracottaColor = isDark ? '#CE7958' : '#CC7554';
    const lineWidth = Math.max(4.0, Math.min(7.5, minDim * 0.0145));

    // Timeline Envelopes (14.0s seamless loop):
    // 1. Monoline Self-Draw (0.10 -> 1.85) & Retract (12.95 -> 13.85)
    let drawProgress = 0;
    if (t >= 0.10 && t < 1.85) {
      drawProgress = heroEaseInOutCubic((t - 0.10) / 1.75);
    } else if (t >= 1.85 && t < 12.95) {
      drawProgress = 1;
    } else if (t >= 12.95 && t < 13.85) {
      drawProgress = 1 - heroEaseInOutCubic((t - 12.95) / 0.90);
    }

    // 2. Hand Morph: Open -> Pinch Loop (5.05 -> 6.15) & Relax (12.40 -> 13.05)
    const pinchIn = heroSmoothstep(5.05, 6.15, t);
    const pinchOut = heroSmoothstep(12.40, 13.05, t);
    const pinchMix = Math.max(0, pinchIn * (1 - pinchOut));

    // 3. Stem Sprout & Squash Compression
    const stemGrow = heroClamp01(heroEaseOutBack((t - 5.45) / 0.85));
    const stemRetract = heroSmoothstep(12.25, 12.85, t);
    const stemMix = Math.max(0, stemGrow * (1 - stemRetract));

    const squashDown = heroSmoothstep(8.35, 8.85, t);
    const squashUp = heroSmoothstep(10.25, 11.05, t);
    const squashAmt = Math.max(0, squashDown * (1 - squashUp));

    // Gentle breeze sway on hand/stem/orb & liquid ripple inside flask
    const swayX = Math.sin(phase * 1.45) * 0.008 * stemMix;
    const liquidRipple = Math.sin(phase * 2.2) * 0.006;

    // -------------------------------------------------------------------------
    // DRAW CONTINUOUS MONOLINE SILHOUETTE (Hand + Sweeping Loop + Lab Flask)
    // -------------------------------------------------------------------------
    const blendedCtrl = HERO_MONOLINE_OPEN.map((pt, idx) => {
      const target = HERO_MONOLINE_PINCH[idx];
      let x = pt[0] + (target[0] - pt[0]) * pinchMix;
      let y = pt[1] + (target[1] - pt[1]) * pinchMix;
      if (idx >= 42) {
        y += liquidRipple * (idx === 43 ? -1 : 1);
      }
      return [x * w, y * h];
    });

    const densePts = sampleCatmullRom(blendedCtrl, 5);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = strokeColor;
    ctx.fillStyle = strokeColor;

    if (drawProgress <= 0.004) {
      // Starting pill dot before self-draw begins
      const pillScale = t < 0.10 ? heroSmoothstep(0.0, 0.10, t) : heroSmoothstep(14.0, 13.85, t);
      if (pillScale > 0.02) {
        ctx.beginPath();
        ctx.arc(densePts[0][0], densePts[0][1], lineWidth * 0.6 * pillScale, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      const exactIdx = drawProgress * (densePts.length - 1);
      const maxIdx = Math.floor(exactIdx);
      const frac = exactIdx - maxIdx;

      ctx.beginPath();
      ctx.moveTo(densePts[0][0], densePts[0][1]);
      for (let i = 1; i <= maxIdx; i++) {
        ctx.lineTo(densePts[i][0], densePts[i][1]);
      }
      if (maxIdx < densePts.length - 1 && frac > 0.001) {
        const pA = densePts[maxIdx];
        const pB = densePts[maxIdx + 1];
        ctx.lineTo(pA[0] + (pB[0] - pA[0]) * frac, pA[1] + (pB[1] - pA[1]) * frac);
      }
      ctx.stroke();
    }

    // Draw Stem growing from Hand Pinch Loop -> Terracotta Orb
    const pinchOriginX = 0.238 * w;
    const pinchOriginY = 0.542 * h;
    const orbBaseX = (0.232 + swayX) * w;
    const orbBaseY = (0.338 + squashAmt * 0.125) * h;

    if (stemMix > 0.01) {
      const tipX = pinchOriginX + (orbBaseX - pinchOriginX) * stemMix;
      const tipY = pinchOriginY + (orbBaseY - pinchOriginY) * stemMix;
      const ctrlX = (pinchOriginX + tipX) * 0.5 - 0.012 * w * stemMix;
      const ctrlY = (pinchOriginY + tipY) * 0.5;

      ctx.beginPath();
      ctx.moveTo(pinchOriginX, pinchOriginY);
      ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
      ctx.lineWidth = lineWidth * 0.92;
      ctx.stroke();
    }
    ctx.restore();

    // -------------------------------------------------------------------------
    // DRAW TERRACOTTA ACTOR (Dot -> Constellation -> Blooming Orb -> Bubbles)
    // -------------------------------------------------------------------------
    const dotIn = heroEaseOutBack((t - 1.25) / 0.65);
    const dotOut = heroSmoothstep(12.45, 13.05, t);
    const actorVisible = Math.max(0, dotIn * (1 - dotOut));

    if (actorVisible > 0.01) {
      ctx.save();
      ctx.globalAlpha = (isDark ? 0.92 : 0.84) * Math.min(1, actorVisible);
      ctx.fillStyle = terracottaColor;

      // Constellation Burst (1.95 -> 3.00) & Collapse (4.85 -> 5.95)
      const burstOut = t >= 1.95 ? heroEaseOutBack((t - 1.95) / 1.00) : 0;
      const burstIn = heroSmoothstep(4.85, 5.95, t);
      const constellationMix = Math.max(0, burstOut * (1 - burstIn));

      // Blooming Flower / Balloon Orb (5.75 -> 6.60)
      const bloomMix = t >= 5.75 ? heroEaseOutBack((t - 5.75) / 0.85) : 0;

      if (constellationMix > 0.01) {
        const nodes = HERO_CONSTELLATION_TARGETS.map((target, idx) => {
          const hx = HERO_CONSTELLATION_HUB[0];
          const hy = HERO_CONSTELLATION_HUB[1];
          const hr = HERO_CONSTELLATION_HUB[2];

          let nx = hx + (target[0] - hx) * constellationMix;
          let ny = hy + (target[1] - hy) * constellationMix;
          const nr = (hr + (target[2] - hr) * constellationMix) * minDim;

          // Subtle breathing drift while constellation is expanded
          nx += Math.sin(phase * 1.1 + idx * 1.7) * 0.008 * constellationMix;
          ny += Math.cos(phase * 0.95 + idx * 2.1) * 0.008 * constellationMix;

          // Gentle pointer attraction
          if (heroFlowPointer.weight > 0.01) {
            const pdx = heroFlowPointer.x - nx;
            const pdy = heroFlowPointer.y - ny;
            const pDist = Math.hypot(pdx, pdy);
            if (pDist < 0.36) {
              const pull = (1 - pDist / 0.36) * 0.04 * heroFlowPointer.weight * constellationMix;
              nx += pdx * pull;
              ny += pdy * pull;
            }
          }

          return { x: nx * w, y: ny * h, r: Math.max(6, nr) };
        });

        for (let e = 0; e < HERO_CONSTELLATION_EDGES.length; e++) {
          const [iA, iB] = HERO_CONSTELLATION_EDGES[e];
          drawOrganicBridge(ctx, nodes[iA].x, nodes[iA].y, nodes[iA].r, nodes[iB].x, nodes[iB].y, nodes[iB].r);
        }

        for (let i = 0; i < nodes.length; i++) {
          ctx.beginPath();
          ctx.arc(nodes[i].x, nodes[i].y, nodes[i].r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Single Terracotta Dot / Blooming Orb / Squashed Petal
        const baseRadius = (0.036 + 0.030 * bloomMix) * minDim * Math.min(1, actorVisible);
        const orbX = t < 5.75 ? HERO_CONSTELLATION_HUB[0] * w : orbBaseX;
        const orbY = t < 5.75 ? HERO_CONSTELLATION_HUB[1] * h : orbBaseY;
        const scaleX = 1 + 0.44 * squashAmt;
        const scaleY = 1 - 0.56 * squashAmt;

        ctx.save();
        ctx.translate(orbX, orbY);
        ctx.scale(scaleX, scaleY);
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(2, baseRadius), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 3 Ascending Terracotta Thought Bubbles during Squash (8.55 -> 10.65)
        if (t >= 8.55 && t <= 10.75) {
          const handBubbles = [
            { delay: 0.00, dur: 1.55, startX: 0.222, startY: 0.420, endX: 0.194, endY: 0.335, rRatio: 0.013 },
            { delay: 0.18, dur: 1.65, startX: 0.214, startY: 0.380, endX: 0.172, endY: 0.255, rRatio: 0.021 },
            { delay: 0.36, dur: 1.75, startX: 0.220, startY: 0.340, endX: 0.205, endY: 0.155, rRatio: 0.030 }
          ];
          for (let b = 0; b < handBubbles.length; b++) {
            const hb = handBubbles[b];
            const bt = (t - 8.55 - hb.delay) / hb.dur;
            if (bt > 0 && bt < 1) {
              const rise = heroEaseInOutCubic(bt);
              const pop = Math.sin(bt * Math.PI);
              const bx = (hb.startX + (hb.endX - hb.startX) * rise) * w;
              const by = (hb.startY + (hb.endY - hb.startY) * rise) * h;
              const br = hb.rRatio * minDim * Math.pow(pop, 0.55);
              if (br > 0.8) {
                ctx.beginPath();
                ctx.arc(bx, by, br, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }

          // 2 Subtle Cohesive Terracotta Bubbles Rising from the Right Lab Flask Mouth
          const flaskBubbles = [
            { delay: 0.15, dur: 1.60, startX: 0.835, startY: 0.235, endX: 0.822, endY: 0.150, rRatio: 0.013 },
            { delay: 0.38, dur: 1.65, startX: 0.842, startY: 0.225, endX: 0.860, endY: 0.108, rRatio: 0.020 }
          ];
          for (let f = 0; f < flaskBubbles.length; f++) {
            const fb = flaskBubbles[f];
            const ft = (t - 8.55 - fb.delay) / fb.dur;
            if (ft > 0 && ft < 1) {
              const rise = heroEaseInOutCubic(ft);
              const pop = Math.sin(ft * Math.PI);
              const fx = (fb.startX + (fb.endX - fb.startX) * rise) * w;
              const fy = (fb.startY + (fb.endY - fb.startY) * rise) * h;
              const fr = fb.rRatio * minDim * Math.pow(pop, 0.55);
              if (fr > 0.8) {
                ctx.beginPath();
                ctx.arc(fx, fy, fr, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
        }
      }

      ctx.restore();
    }
  }

  function initHeroFlowListeners() {
    if (heroFlowInitDone) return;
    heroFlowInitDone = true;

    const stageCard = document.querySelector('.adventure-hero-card.hero-minimal-stage');
    if (stageCard) {
      stageCard.addEventListener('pointermove', (e) => {
        const rect = stageCard.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        heroFlowPointer.targetX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        heroFlowPointer.targetY = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
        heroFlowPointer.targetWeight = 1;
      });
      stageCard.addEventListener('pointerleave', () => {
        heroFlowPointer.targetWeight = 0;
      });

      if (typeof ResizeObserver === 'function') {
        const ro = new ResizeObserver(() => {
          if (currentView === 'dashboard') {
            drawHeroFlowFrame(heroFlowPhase);
          }
        });
        ro.observe(stageCard);
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopHeroFlowLoop();
      } else if (currentView === 'dashboard') {
        startHeroFlowLoop();
      }
    });
  }

  function stopHeroFlowLoop() {
    if (heroFlowRafId !== null) {
      cancelAnimationFrame(heroFlowRafId);
      heroFlowRafId = null;
    }
  }

  function startHeroFlowLoop() {
    initHeroFlowListeners();
    stopHeroFlowLoop();
    if (currentView !== 'dashboard') return;

    if (isReducedMotionEnabled()) {
      heroFlowPointer.weight = 0;
      drawHeroFlowFrame(3.8);
      return;
    }

    heroFlowLastTime = performance.now();
    const tick = (now) => {
      if (currentView !== 'dashboard' || document.hidden || isReducedMotionEnabled()) {
        heroFlowRafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - heroFlowLastTime) / 1000));
      heroFlowLastTime = now;
      heroFlowPhase += dt;

      // Smoothly damp pointer ripple
      heroFlowPointer.x += (heroFlowPointer.targetX - heroFlowPointer.x) * 0.08;
      heroFlowPointer.y += (heroFlowPointer.targetY - heroFlowPointer.y) * 0.08;
      heroFlowPointer.weight += (heroFlowPointer.targetWeight - heroFlowPointer.weight) * 0.07;

      drawHeroFlowFrame(heroFlowPhase);
      heroFlowRafId = requestAnimationFrame(tick);
    };
    heroFlowRafId = requestAnimationFrame(tick);
  }

  // =========================================================================
  // DASHBOARD RENDERER
  // =========================================================================
  let heroLogoLoopTimer = null;
  let heroLogoFadeTimer = null;

  function isReducedMotionEnabled() {
    return Boolean(
      state?.settings?.reducedMotion ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    );
  }

  function stopHeroLogoLoop() {
    clearInterval(heroLogoLoopTimer);
    clearTimeout(heroLogoFadeTimer);
    heroLogoLoopTimer = null;
  }

  function triggerHeroLogoCycle() {
    const stage = document.getElementById('hero-logo-stage');
    if (!stage) return;

    if (isReducedMotionEnabled()) {
      stage.classList.remove('is-playing', 'is-fading');
      stage.classList.add('is-static');
      return;
    }

    stage.classList.remove('is-static', 'is-fading', 'is-playing');
    void stage.offsetWidth;
    stage.classList.add('is-playing');
  }

  function startHeroLogoLoop() {
    stopHeroLogoLoop();
    if (currentView !== 'dashboard') return;
    startHeroFlowLoop();
    triggerHeroLogoCycle();
    if (isReducedMotionEnabled()) return;

    heroLogoLoopTimer = setInterval(() => {
      if (currentView !== 'dashboard' || document.hidden) return;
      const stage = document.getElementById('hero-logo-stage');
      if (!stage) return;
      stage.classList.add('is-fading');
      clearTimeout(heroLogoFadeTimer);
      heroLogoFadeTimer = setTimeout(() => {
        if (currentView === 'dashboard') {
          triggerHeroLogoCycle();
        }
      }, 360);
    }, 7600);
  }

  // =========================================================================
  // SIGNUP / WELCOME CHOREOGRAPHED ANIMATION (Lightbulb + Rocket Monoline)
  // =========================================================================
  let welcomeFlowRafId = null;
  let welcomeFlowInitDone = false;
  let welcomeFlowSize = { w: 0, h: 0, dpr: 1 };
  let welcomeFlowPointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5, weight: 0, targetWeight: 0 };
  let welcomeFlowLastTime = 0;
  let welcomeFlowPhase = 0.12;
  let welcomeLogoLoopTimer = null;
  let welcomeLogoFadeTimer = null;

  const WELCOME_CYCLE_DURATION = 14.0;

  // 37-point continuous single-line illustration:
  // Upper-Left Idea Lightbulb (0..16) -> Outer Frame & Bottom Sweep (17..25) -> Upper-Right Launch Rocket (26..36)
  const WELCOME_MONOLINE_PATH = [
    // Lightbulb Filament & Screw Base (0..8)
    [0.126, 0.270], [0.142, 0.242], [0.158, 0.270], [0.153, 0.352],
    [0.142, 0.404], [0.124, 0.352],
    // Lightbulb Glass Dome (6..12)
    [0.088, 0.312], [0.078, 0.242], [0.102, 0.172], [0.142, 0.152],
    [0.184, 0.172], [0.206, 0.242], [0.194, 0.312],
    // Bulb Collar Wrap & Left Margin Descent (13..19)
    [0.166, 0.352], [0.118, 0.366], [0.074, 0.436],
    [0.070, 0.620], [0.078, 0.785], [0.128, 0.870],
    // Smooth Sweep Beneath Caption & Tagline (19..24)
    [0.310, 0.916], [0.500, 0.922], [0.690, 0.916], [0.872, 0.870],
    // Right Margin Ascent to Rocket (23..26)
    [0.922, 0.785], [0.928, 0.620], [0.922, 0.460],
    // Upper-Right Rocket Ship Silhouette (26..36)
    [0.914, 0.386], [0.908, 0.318], [0.890, 0.294], [0.894, 0.214],
    [0.858, 0.130], [0.822, 0.214], [0.826, 0.294], [0.806, 0.318],
    [0.800, 0.386], [0.830, 0.364], [0.886, 0.364]
  ];

  // Upper-sky constellation arching cleanly above Pybie between Lightbulb and Rocket
  const WELCOME_CONSTELLATION_HUB = [0.246, 0.188, 0.040];
  const WELCOME_CONSTELLATION_TARGETS = [
    [0.246, 0.188, 0.040], // 0: Idea Spark Hub near Lightbulb
    [0.142, 0.088, 0.030], // 1: Above Bulb Crown
    [0.358, 0.098, 0.034], // 2: Left Sky Star
    [0.500, 0.132, 0.036], // 3: Center Apex above Pybie
    [0.658, 0.096, 0.034], // 4: Right Sky Star
    [0.768, 0.184, 0.032], // 5: Near Rocket Nose
    [0.498, 0.066, 0.028]  // 6: High Crown Star
  ];

  const WELCOME_CONSTELLATION_EDGES = [
    [0, 1], [0, 2], [2, 3], [3, 4], [4, 5], [2, 6], [3, 6], [4, 6]
  ];

  function isWelcomeScreenVisible() {
    const el = document.getElementById('welcome-screen');
    return Boolean(el && !el.classList.contains('hidden'));
  }

  function resizeWelcomeFlowCanvas() {
    const canvas = document.getElementById('welcome-flow-canvas');
    if (!canvas || !canvas.parentElement) return false;
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (welcomeFlowSize.w !== w || welcomeFlowSize.h !== h || welcomeFlowSize.dpr !== dpr) {
      welcomeFlowSize = { w, h, dpr };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    return true;
  }

  function drawWelcomeFlowFrame(phase) {
    const canvas = document.getElementById('welcome-flow-canvas');
    if (!canvas) return;
    if (!resizeWelcomeFlowCanvas()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { w, h, dpr } = welcomeFlowSize;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const minDim = Math.min(w, h);
    const t = ((phase % WELCOME_CYCLE_DURATION) + WELCOME_CYCLE_DURATION) % WELCOME_CYCLE_DURATION;

    const strokeColor = isDark ? 'rgba(248, 250, 252, 0.90)' : 'rgba(28, 25, 23, 0.56)';
    const terracottaColor = isDark ? '#CE7958' : '#CC7554';
    const lineWidth = Math.max(3.8, Math.min(6.8, minDim * 0.0135));

    // Timeline Envelopes (14.0s seamless loop):
    // 1. Self-Draw (0.10 -> 1.90) & Unwind (12.95 -> 13.85)
    let drawProgress = 0;
    if (t >= 0.10 && t < 1.90) {
      drawProgress = heroEaseInOutCubic((t - 0.10) / 1.80);
    } else if (t >= 1.90 && t < 12.95) {
      drawProgress = 1;
    } else if (t >= 12.95 && t < 13.85) {
      drawProgress = 1 - heroEaseInOutCubic((t - 12.95) / 0.90);
    }

    // 2. Rocket Ignition Lift & Hover (8.35 -> 11.45)
    const liftUp = heroSmoothstep(8.35, 9.15, t);
    const liftDown = heroSmoothstep(10.55, 11.45, t);
    const rocketLiftAmt = Math.max(0, liftUp * (1 - liftDown));
    const rocketDy = -0.026 * rocketLiftAmt + Math.sin(phase * 3.8) * 0.004 * rocketLiftAmt;

    // -------------------------------------------------------------------------
    // DRAW CONTINUOUS MONOLINE SILHOUETTE (Lightbulb -> Frame -> Rocket)
    // -------------------------------------------------------------------------
    const pathPts = WELCOME_MONOLINE_PATH.map((pt, idx) => {
      let x = pt[0];
      let y = pt[1];
      // Rocket vertices (26..36) lift gently during ignition
      if (idx >= 26) {
        y += rocketDy;
      } else if (idx === 25) {
        y += rocketDy * 0.45;
      }
      return [x * w, y * h];
    });

    const densePts = sampleCatmullRom(pathPts, 5);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = strokeColor;
    ctx.fillStyle = strokeColor;

    if (drawProgress <= 0.004) {
      const pillScale = t < 0.10 ? heroSmoothstep(0.0, 0.10, t) : heroSmoothstep(14.0, 13.85, t);
      if (pillScale > 0.02) {
        ctx.beginPath();
        ctx.arc(densePts[0][0], densePts[0][1], lineWidth * 0.6 * pillScale, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      const exactIdx = drawProgress * (densePts.length - 1);
      const maxIdx = Math.floor(exactIdx);
      const frac = exactIdx - maxIdx;

      ctx.beginPath();
      ctx.moveTo(densePts[0][0], densePts[0][1]);
      for (let i = 1; i <= maxIdx; i++) {
        ctx.lineTo(densePts[i][0], densePts[i][1]);
      }
      if (maxIdx < densePts.length - 1 && frac > 0.001) {
        const pA = densePts[maxIdx];
        const pB = densePts[maxIdx + 1];
        ctx.lineTo(pA[0] + (pB[0] - pA[0]) * frac, pA[1] + (pB[1] - pA[1]) * frac);
      }
      ctx.stroke();
    }
    ctx.restore();

    // -------------------------------------------------------------------------
    // DRAW TERRACOTTA ACTOR (Spark -> Sky Constellation -> Glide -> Exhaust Puff)
    // -------------------------------------------------------------------------
    const dotIn = heroEaseOutBack((t - 1.30) / 0.65);
    const dotOut = heroSmoothstep(12.40, 13.00, t);
    const actorVisible = Math.max(0, dotIn * (1 - dotOut));

    if (actorVisible > 0.01) {
      ctx.save();
      ctx.globalAlpha = (isDark ? 0.92 : 0.84) * Math.min(1, actorVisible);
      ctx.fillStyle = terracottaColor;
      ctx.strokeStyle = terracottaColor;

      // Constellation Burst (2.00 -> 3.00) & Collapse (4.85 -> 5.85)
      const burstOut = t >= 2.00 ? heroEaseOutBack((t - 2.00) / 1.00) : 0;
      const burstIn = heroSmoothstep(4.85, 5.85, t);
      const constellationMix = Math.max(0, burstOut * (1 - burstIn));

      if (constellationMix > 0.01) {
        const nodes = WELCOME_CONSTELLATION_TARGETS.map((target, idx) => {
          const hx = WELCOME_CONSTELLATION_HUB[0];
          const hy = WELCOME_CONSTELLATION_HUB[1];
          const hr = WELCOME_CONSTELLATION_HUB[2];

          let nx = hx + (target[0] - hx) * constellationMix;
          let ny = hy + (target[1] - hy) * constellationMix;
          const nr = (hr + (target[2] - hr) * constellationMix) * minDim;

          nx += Math.sin(phase * 1.15 + idx * 1.6) * 0.007 * constellationMix;
          ny += Math.cos(phase * 0.95 + idx * 2.0) * 0.007 * constellationMix;

          if (welcomeFlowPointer.weight > 0.01) {
            const pdx = welcomeFlowPointer.x - nx;
            const pdy = welcomeFlowPointer.y - ny;
            const pDist = Math.hypot(pdx, pdy);
            if (pDist < 0.34) {
              const pull = (1 - pDist / 0.34) * 0.038 * welcomeFlowPointer.weight * constellationMix;
              nx += pdx * pull;
              ny += pdy * pull;
            }
          }

          return { x: nx * w, y: ny * h, r: Math.max(5.5, nr) };
        });

        for (let e = 0; e < WELCOME_CONSTELLATION_EDGES.length; e++) {
          const [iA, iB] = WELCOME_CONSTELLATION_EDGES[e];
          drawOrganicBridge(ctx, nodes[iA].x, nodes[iA].y, nodes[iA].r, nodes[iB].x, nodes[iB].y, nodes[iB].r);
        }
        for (let i = 0; i < nodes.length; i++) {
          ctx.beginPath();
          ctx.arc(nodes[i].x, nodes[i].y, nodes[i].r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Phase 1: Single orb glides in high arc from Lightbulb (0.246, 0.188) -> Rocket Crown (0.858, 0.082)
        // Phase 2: Drops under Rocket nozzle (0.858, 0.398) & puffs exhaust clouds!
        const glideMix = heroEaseInOutCubic((t - 5.85) / 1.45);
        const dropToNozzle = heroSmoothstep(7.90, 8.65, t);
        const returnToSky = heroSmoothstep(10.85, 11.75, t);
        const nozzleAmt = Math.max(0, dropToNozzle * (1 - returnToSky));

        let orbXNorm = WELCOME_CONSTELLATION_HUB[0] + (0.858 - WELCOME_CONSTELLATION_HUB[0]) * glideMix;
        let orbYNorm = WELCOME_CONSTELLATION_HUB[1] + (0.082 - WELCOME_CONSTELLATION_HUB[1]) * glideMix - Math.sin(glideMix * Math.PI) * 0.045;

        // Drop smoothly to Rocket thruster nozzle during ignition
        orbYNorm = orbYNorm + (0.398 + rocketDy - orbYNorm) * nozzleAmt;

        const baseRadius = (0.036 + 0.014 * Math.sin(Math.min(1, glideMix) * Math.PI * 0.5)) * minDim * Math.min(1, actorVisible);
        const scaleX = 1 + 0.42 * nozzleAmt;
        const scaleY = 1 - 0.50 * nozzleAmt;

        ctx.save();
        ctx.translate(orbXNorm * w, orbYNorm * h);
        ctx.scale(scaleX, scaleY);
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(2, baseRadius), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Warm Terracotta Idea Rays fanning softly around Lightbulb crown (6.25 -> 11.20)
        const rayIn = heroSmoothstep(6.25, 6.85, t);
        const rayOut = heroSmoothstep(10.45, 11.20, t);
        const rayMix = Math.max(0, rayIn * (1 - rayOut));
        if (rayMix > 0.02) {
          const rayAngles = [-Math.PI * 0.72, -Math.PI * 0.50, -Math.PI * 0.28];
          ctx.save();
          ctx.lineCap = 'round';
          ctx.lineWidth = Math.max(2.6, lineWidth * 0.58);
          for (let r = 0; r < rayAngles.length; r++) {
            const ang = rayAngles[r];
            const innerDist = 0.095 * minDim;
            const outerDist = (0.095 + 0.045 * rayMix) * minDim;
            const cx = 0.142 * w;
            const cy = 0.232 * h;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(ang) * innerDist, cy + Math.sin(ang) * innerDist);
            ctx.lineTo(cx + Math.cos(ang) * outerDist, cy + Math.sin(ang) * outerDist);
            ctx.stroke();
          }
          ctx.restore();
        }

        // 3 Terracotta Exhaust Clouds puffing below Rocket Nozzle (8.45 -> 10.75)
        if (t >= 8.45 && t <= 10.75) {
          const puffs = [
            { delay: 0.00, dur: 1.55, startX: 0.858, startY: 0.405, endX: 0.838, endY: 0.495, rRatio: 0.026 },
            { delay: 0.20, dur: 1.65, startX: 0.858, startY: 0.420, endX: 0.882, endY: 0.535, rRatio: 0.020 },
            { delay: 0.40, dur: 1.70, startX: 0.858, startY: 0.430, endX: 0.854, endY: 0.585, rRatio: 0.013 }
          ];
          for (let p = 0; p < puffs.length; p++) {
            const pf = puffs[p];
            const pt = (t - 8.45 - pf.delay) / pf.dur;
            if (pt > 0 && pt < 1) {
              const drift = heroEaseInOutCubic(pt);
              const pop = Math.sin(pt * Math.PI);
              const px = (pf.startX + (pf.endX - pf.startX) * drift) * w;
              const py = (pf.startY + (pf.endY - pf.startY) * drift) * h;
              const pr = pf.rRatio * minDim * Math.pow(pop, 0.55);
              if (pr > 0.8) {
                ctx.beginPath();
                ctx.arc(px, py, pr, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
        }
      }

      ctx.restore();
    }
  }

  function initWelcomeFlowListeners() {
    if (welcomeFlowInitDone) return;
    welcomeFlowInitDone = true;

    const showcase = document.querySelector('.welcome-logo-showcase');
    if (showcase) {
      showcase.addEventListener('pointermove', (e) => {
        const rect = showcase.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        welcomeFlowPointer.targetX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        welcomeFlowPointer.targetY = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
        welcomeFlowPointer.targetWeight = 1;
      });
      showcase.addEventListener('pointerleave', () => {
        welcomeFlowPointer.targetWeight = 0;
      });

      if (typeof ResizeObserver === 'function') {
        const ro = new ResizeObserver(() => {
          if (isWelcomeScreenVisible()) {
            drawWelcomeFlowFrame(welcomeFlowPhase);
          }
        });
        ro.observe(showcase);
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopWelcomeFlowLoop();
      } else if (isWelcomeScreenVisible()) {
        startWelcomeFlowLoop();
      }
    });
  }

  function stopWelcomeFlowLoop() {
    if (welcomeFlowRafId !== null) {
      cancelAnimationFrame(welcomeFlowRafId);
      welcomeFlowRafId = null;
    }
  }

  function startWelcomeFlowLoop() {
    initWelcomeFlowListeners();
    stopWelcomeFlowLoop();
    if (!isWelcomeScreenVisible()) return;

    if (isReducedMotionEnabled()) {
      welcomeFlowPointer.weight = 0;
      drawWelcomeFlowFrame(3.8);
      return;
    }

    welcomeFlowLastTime = performance.now();
    const tick = (now) => {
      if (!isWelcomeScreenVisible() || document.hidden || isReducedMotionEnabled()) {
        welcomeFlowRafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - welcomeFlowLastTime) / 1000));
      welcomeFlowLastTime = now;
      welcomeFlowPhase += dt;

      welcomeFlowPointer.x += (welcomeFlowPointer.targetX - welcomeFlowPointer.x) * 0.08;
      welcomeFlowPointer.y += (welcomeFlowPointer.targetY - welcomeFlowPointer.y) * 0.08;
      welcomeFlowPointer.weight += (welcomeFlowPointer.targetWeight - welcomeFlowPointer.weight) * 0.06;

      drawWelcomeFlowFrame(welcomeFlowPhase);
      welcomeFlowRafId = requestAnimationFrame(tick);
    };
    welcomeFlowRafId = requestAnimationFrame(tick);
  }

  function stopWelcomeLogoLoop() {
    clearInterval(welcomeLogoLoopTimer);
    clearTimeout(welcomeLogoFadeTimer);
    welcomeLogoLoopTimer = null;
  }

  function triggerWelcomeLogoCycle() {
    const stage = document.getElementById('welcome-logo-stage');
    if (!stage) return;

    if (isReducedMotionEnabled()) {
      stage.classList.remove('is-playing', 'is-fading');
      stage.classList.add('is-static');
      return;
    }

    stage.classList.remove('is-static', 'is-fading', 'is-playing');
    void stage.offsetWidth;
    stage.classList.add('is-playing');
  }

  function startWelcomeLogoLoop() {
    stopWelcomeLogoLoop();
    if (!isWelcomeScreenVisible()) return;
    startWelcomeFlowLoop();
    triggerWelcomeLogoCycle();
    if (isReducedMotionEnabled()) return;

    welcomeLogoLoopTimer = setInterval(() => {
      if (!isWelcomeScreenVisible() || document.hidden) return;
      const stage = document.getElementById('welcome-logo-stage');
      if (!stage) return;
      stage.classList.add('is-fading');
      clearTimeout(welcomeLogoFadeTimer);
      welcomeLogoFadeTimer = setTimeout(() => {
        if (isWelcomeScreenVisible()) {
          triggerWelcomeLogoCycle();
        }
      }, 360);
    }, 7600);
  }

  function renderDashboard() {
    startHeroLogoLoop();
    setMascot('dash-mascot-slot', 'idle', true);

    const nextLesson = L.getResumeLesson(state) || L.getLessonById(L.getNextLessonId(state));
    const nextId = nextLesson.id;
    const resumeQIdx =
      state.currentLessonId === nextId &&
      Number.isFinite(Number(state.currentQuestionIndex)) &&
      state.currentQuestionIndex > 0 &&
      state.currentQuestionIndex < nextLesson.questions.length
        ? state.currentQuestionIndex
        : 0;
    const currentMod = L.MODULES.find((m) => m.id === nextLesson.moduleId) || L.MODULES[0];
    const modProgress = L.getModuleProgress(state, currentMod.id);

    document.getElementById('dash-current-module').textContent = `Module ${currentMod.number}: ${currentMod.title}`;
    document.getElementById('dash-current-lesson').textContent =
      `Next: Lesson ${nextLesson.order} — ${nextLesson.title}` +
      (resumeQIdx > 0 ? ` (Resume Q${resumeQIdx + 1}/${nextLesson.questions.length})` : '');
    document.getElementById('dash-module-percent').textContent = `${modProgress.percent}%`;
    document.getElementById('dash-module-bar').style.width = `${modProgress.percent}%`;

    const continueBtn = document.getElementById('dash-continue-btn');
    continueBtn.onclick = () => startLesson(nextId, resumeQIdx);

    // Daily Goal
    const dailyDone = state.dailyDate === L.todayIsoDate() ? state.dailyLessonsDone : 0;
    const goalTarget = state.dailyGoalTarget || 3;
    const pct = Math.min(100, Math.round((dailyDone / goalTarget) * 100));
    document.getElementById('dash-daily-title').textContent = `Complete ${goalTarget} lessons today`;
    document.getElementById('dash-daily-count').textContent = `${dailyDone} / ${goalTarget}`;
    document.getElementById('dash-daily-bar').style.width = `${pct}%`;
    const remaining = Math.max(0, goalTarget - dailyDone);
    document.getElementById('dash-daily-hint').textContent =
      remaining === 0 ? 'Daily goal completed! Awesome consistency!' : `${remaining} more lesson${remaining === 1 ? '' : 's'} to reach today's goal!`;

    // Mini Achievements (first 4)
    const unlockedSet = new Set(state.unlockedAchievements || []);
    document.getElementById('dash-achievements-grid').innerHTML = L.ACHIEVEMENTS.slice(0, 4)
      .map((ach) => {
        const isUnl = unlockedSet.has(ach.id);
        return `
          <div class="mini-badge-tile ${isUnl ? '' : 'locked'}" title="${L.escapeHtml(ach.description)}">
            <span class="mini-badge-icon">${ACH_ICONS[ach.icon] || '🏅'}</span>
            <span>${L.escapeHtml(ach.title)}</span>
          </div>
        `;
      })
      .join('');

    // Interactive Rotating Daily Challenge (4 daily print-output questions)
    renderDailyChallengeWidget({ animate: !dailyChallengeState.isInputFocused });

    renderDashboardIntelligenceCard();
  }

  const DAILY_CHALLENGE_ROTATE_MS = 7000;
  const dailyChallengeState = {
    dateKey: '',
    pool: [],
    activeIdx: 0,
    rotationTimerId: null,
    typingTimerId: null,
    isTyping: false,
    isInputFocused: false,
    drafts: Object.create(null),
    feedback: Object.create(null),
    startTimes: Object.create(null),
    attempts: Object.create(null),
    listenersBound: false
  };

  function isDashboardViewVisible() {
    const viewEl = document.getElementById('view-dashboard');
    const welcomeEl = document.getElementById('welcome-screen');
    const viewVisible = Boolean(viewEl && !viewEl.classList.contains('hidden'));
    const welcomeHidden = !welcomeEl || welcomeEl.classList.contains('hidden');
    return viewVisible && welcomeHidden;
  }

  function stopDailyChallengeTimers() {
    clearTimeout(dailyChallengeState.rotationTimerId);
    clearTimeout(dailyChallengeState.typingTimerId);
    dailyChallengeState.rotationTimerId = null;
    dailyChallengeState.typingTimerId = null;
    dailyChallengeState.isTyping = false;
  }

  function syncDailyChallengePool() {
    const today = L.todayIsoDate();
    if (dailyChallengeState.dateKey !== today || !dailyChallengeState.pool.length) {
      dailyChallengeState.dateKey = today;
      dailyChallengeState.pool = L.getDailyChallengePool(today, 4);
      dailyChallengeState.activeIdx = 0;
    }
    if (!dailyChallengeState.pool.length) {
      dailyChallengeState.pool = L.CHALLENGES.slice(0, 4);
    }
  }

  function getActiveDailyChallenge() {
    syncDailyChallengePool();
    return dailyChallengeState.pool[dailyChallengeState.activeIdx] || dailyChallengeState.pool[0];
  }

  function shouldPauseDailyRotation() {
    if (!isDashboardViewVisible() || document.hidden) return true;
    if (dailyChallengeState.isInputFocused) return true;
    const ch = getActiveDailyChallenge();
    if (!ch) return false;
    const draft = String(dailyChallengeState.drafts[ch.id] || '').trim();
    if (draft.length > 0) return true;
    if (dailyChallengeState.feedback[ch.id]) return true;
    return false;
  }

  function updateDailyStatusLabel() {
    const statusEl = document.getElementById('daily-challenge-status-text');
    if (!statusEl) return;
    const ch = getActiveDailyChallenge();
    const hasDraft = Boolean(ch && String(dailyChallengeState.drafts[ch.id] || '').trim());
    const hasFeedback = Boolean(ch && dailyChallengeState.feedback[ch.id]);

    if (dailyChallengeState.isInputFocused || hasDraft) {
      statusEl.textContent = 'Paused while typing · press Enter or Check';
    } else if (hasFeedback) {
      statusEl.textContent = 'Paused on result · click Next Question or a slot';
    } else {
      statusEl.textContent = 'Rotates every 7s · pauses when you focus input';
    }
  }

  function finishDailyTypewriterImmediately() {
    clearTimeout(dailyChallengeState.typingTimerId);
    dailyChallengeState.typingTimerId = null;
    dailyChallengeState.isTyping = false;

    const ch = getActiveDailyChallenge();
    const promptEl = document.getElementById('daily-challenge-prompt');
    const codeEl = document.getElementById('daily-challenge-code');
    const cursorEl = document.getElementById('daily-challenge-cursor');

    if (promptEl) promptEl.textContent = 'What will this code print?';
    if (codeEl && ch) codeEl.innerHTML = L.highlightPython(ch.code);
    if (cursorEl) cursorEl.classList.add('is-done');
  }

  function scheduleDailyChallengeRotation() {
    clearTimeout(dailyChallengeState.rotationTimerId);
    dailyChallengeState.rotationTimerId = null;
    updateDailyStatusLabel();

    if (shouldPauseDailyRotation() || dailyChallengeState.isTyping) return;

    dailyChallengeState.rotationTimerId = setTimeout(() => {
      if (shouldPauseDailyRotation()) return;
      const total = dailyChallengeState.pool.length || 1;
      switchDailyChallenge((dailyChallengeState.activeIdx + 1) % total, true);
    }, DAILY_CHALLENGE_ROTATE_MS);
  }

  function startDailyTypewriter(challenge) {
    clearTimeout(dailyChallengeState.typingTimerId);
    clearTimeout(dailyChallengeState.rotationTimerId);
    dailyChallengeState.typingTimerId = null;
    dailyChallengeState.rotationTimerId = null;

    const promptEl = document.getElementById('daily-challenge-prompt');
    const codeEl = document.getElementById('daily-challenge-code');
    const cursorEl = document.getElementById('daily-challenge-cursor');
    if (!promptEl || !codeEl || !challenge) return;

    if (isReducedMotionEnabled() || dailyChallengeState.isInputFocused) {
      finishDailyTypewriterImmediately();
      scheduleDailyChallengeRotation();
      return;
    }

    const promptText = 'What will this code print?';
    const codeText = String(challenge.code || '');
    let promptIdx = 0;
    let codeIdx = 0;

    dailyChallengeState.isTyping = true;
    promptEl.textContent = '';
    codeEl.textContent = '';
    if (cursorEl) cursorEl.classList.remove('is-done');

    const stepTypewriter = () => {
      if (!isDashboardViewVisible()) {
        stopDailyChallengeTimers();
        return;
      }

      if (promptIdx < promptText.length) {
        promptIdx = Math.min(promptText.length, promptIdx + 2);
        promptEl.textContent = promptText.slice(0, promptIdx);
        dailyChallengeState.typingTimerId = setTimeout(stepTypewriter, 18);
        return;
      }

      if (codeIdx < codeText.length) {
        let step = 1;
        // Fast-forward through indentation spaces so robotic typing snaps cleanly at line starts
        if (codeText[codeIdx] === ' ' && codeText[codeIdx + 1] === ' ') {
          while (codeIdx + step < codeText.length && codeText[codeIdx + step] === ' ') {
            step += 1;
          }
        }
        codeIdx = Math.min(codeText.length, codeIdx + step);
        codeEl.textContent = codeText.slice(0, codeIdx);
        const lastChar = codeText[codeIdx - 1];
        const delay = lastChar === '\n' ? 42 : step > 1 ? 10 : 18;
        dailyChallengeState.typingTimerId = setTimeout(stepTypewriter, delay);
        return;
      }

      dailyChallengeState.isTyping = false;
      codeEl.innerHTML = L.highlightPython(codeText);
      if (cursorEl) cursorEl.classList.add('is-done');
      scheduleDailyChallengeRotation();
    };

    stepTypewriter();
  }

  function renderDailySlotButtons() {
    const slotsEl = document.getElementById('daily-challenge-slots');
    if (!slotsEl) return;
    const solvedSet = new Set(state.completedChallenges || []);
    slotsEl.innerHTML = dailyChallengeState.pool
      .map((item, idx) => {
        const isActive = idx === dailyChallengeState.activeIdx;
        const isSolved = solvedSet.has(item.id);
        return `
          <button
            type="button"
            class="daily-slot-btn ${isActive ? 'active' : ''} ${isSolved ? 'solved' : ''}"
            data-daily-slot="${idx}"
            role="tab"
            aria-selected="${isActive ? 'true' : 'false'}"
            title="Daily Challenge ${idx + 1}: ${L.escapeHtml(item.topic)} (${L.escapeHtml(item.difficulty)})${isSolved ? ' — Solved' : ''}"
          >
            ${isSolved ? '✓' : idx + 1}
          </button>
        `;
      })
      .join('');
  }

  function renderDailyFeedbackBanner(challenge) {
    const fbEl = document.getElementById('daily-challenge-feedback');
    if (!fbEl || !challenge) return;
    const fb = dailyChallengeState.feedback[challenge.id];
    if (!fb) {
      fbEl.className = 'feedback-banner hidden';
      fbEl.innerHTML = '';
      return;
    }
    fbEl.className = `feedback-banner ${fb.kind === 'correct' ? 'banner-correct' : fb.kind === 'hint' ? 'banner-hint' : 'banner-wrong'}`;
    fbEl.innerHTML = fb.html;
  }

  function switchDailyChallenge(nextIdx, animate = true) {
    syncDailyChallengePool();
    const total = dailyChallengeState.pool.length;
    if (!total) return;

    dailyChallengeState.activeIdx = ((nextIdx % total) + total) % total;
    const ch = getActiveDailyChallenge();
    if (!dailyChallengeState.startTimes[ch.id]) {
      dailyChallengeState.startTimes[ch.id] = Date.now();
    }

    const diffEl = document.getElementById('daily-challenge-diff');
    const topicEl = document.getElementById('daily-challenge-topic');
    const idxEl = document.getElementById('daily-challenge-index');
    const xpEl = document.getElementById('daily-challenge-xp');
    const inputEl = document.getElementById('daily-challenge-input');

    const isSolved = (state.completedChallenges || []).includes(ch.id);
    if (diffEl) diffEl.textContent = ch.difficulty;
    if (topicEl) topicEl.textContent = ch.topic;
    if (idxEl) idxEl.textContent = `${dailyChallengeState.activeIdx + 1} / ${total}`;
    if (xpEl) xpEl.textContent = isSolved ? '✓ Solved' : `+${ch.xp} XP`;

    if (inputEl && document.activeElement !== inputEl) {
      inputEl.value = dailyChallengeState.drafts[ch.id] || '';
    }

    renderDailySlotButtons();
    renderDailyFeedbackBanner(ch);
    updateDailyStatusLabel();

    if (animate) {
      startDailyTypewriter(ch);
    } else {
      finishDailyTypewriterImmediately();
      scheduleDailyChallengeRotation();
    }
  }

  function bindDailyChallengeEvents() {
    if (dailyChallengeState.listenersBound) return;
    dailyChallengeState.listenersBound = true;

    const formEl = document.getElementById('daily-challenge-form');
    const inputEl = document.getElementById('daily-challenge-input');
    const slotsEl = document.getElementById('daily-challenge-slots');
    const nextBtn = document.getElementById('daily-challenge-next-btn');
    const allBtn = document.getElementById('dash-daily-challenge-btn');

    if (inputEl) {
      inputEl.addEventListener('focus', () => {
        dailyChallengeState.isInputFocused = true;
        clearTimeout(dailyChallengeState.rotationTimerId);
        dailyChallengeState.rotationTimerId = null;
        if (dailyChallengeState.isTyping) {
          finishDailyTypewriterImmediately();
        }
        updateDailyStatusLabel();
      });

      inputEl.addEventListener('input', () => {
        const ch = getActiveDailyChallenge();
        if (!ch) return;
        dailyChallengeState.drafts[ch.id] = inputEl.value;
        const existingFb = dailyChallengeState.feedback[ch.id];
        if (existingFb && existingFb.kind !== 'correct') {
          delete dailyChallengeState.feedback[ch.id];
          renderDailyFeedbackBanner(ch);
        }
        clearTimeout(dailyChallengeState.rotationTimerId);
        dailyChallengeState.rotationTimerId = null;
        updateDailyStatusLabel();
      });

      inputEl.addEventListener('blur', () => {
        dailyChallengeState.isInputFocused = false;
        updateDailyStatusLabel();
        scheduleDailyChallengeRotation();
      });
    }

    if (formEl) {
      formEl.addEventListener('submit', (e) => {
        e.preventDefault();
        const ch = getActiveDailyChallenge();
        if (!ch) return;

        if (dailyChallengeState.isTyping) {
          finishDailyTypewriterImmediately();
        }

        const rawVal = inputEl ? inputEl.value : dailyChallengeState.drafts[ch.id] || '';
        dailyChallengeState.drafts[ch.id] = rawVal;
        const evalRes = L.evaluateChallengeTextAnswer(ch, rawVal);

        if (evalRes.isEmpty) {
          dailyChallengeState.feedback[ch.id] = {
            kind: 'hint',
            html: '<strong>Enter an output:</strong> <p>Type what <code>print()</code> outputs, then click Check.</p>'
          };
          renderDailyFeedbackBanner(ch);
          updateDailyStatusLabel();
          inputEl?.focus();
          return;
        }

        const attempts = (dailyChallengeState.attempts[ch.id] || 0) + 1;
        dailyChallengeState.attempts[ch.id] = attempts;
        const startedAt = dailyChallengeState.startTimes[ch.id] || Date.now();
        const elapsed = Math.max(1000, Date.now() - startedAt);
        const conceptId = L.getConceptIdForChallenge(ch.id);
        const diffTier =
          ch.difficulty === 'Hard' ? 'Advanced' : ch.difficulty === 'Medium' ? 'Intermediate' : 'Easy';

        if (evalRes.isCorrect) {
          const res = L.solveChallenge(state, ch.id, ch.xp, true);
          const tel = L.recordLearningAttempt(res.state, {
            conceptId,
            subtopic: ch.topic,
            itemId: ch.id,
            source: 'daily_challenge',
            prompt: ch.prompt,
            isCorrect: true,
            attemptsUsed: attempts,
            timeSpentMs: elapsed,
            difficulty: diffTier,
            userAnswer: rawVal.trim(),
            expectedAnswer: evalRes.expectedDisplay
          });
          commitState(tel.state);
          playTone('correct');
          showFloatingXp(res.xpEarned);

          dailyChallengeState.feedback[ch.id] = {
            kind: 'correct',
            html: `<div class="challenge-celebrate-row"><span class="mini-goggles-python" aria-hidden="true">${createMascotSvg('celebrate', false, true)}</span><div><strong>✓ Correct! (+${res.xpEarned} XP)</strong> <p>${L.escapeHtml(ch.explanation)}</p></div></div>`
          };
          if (res.leveledUp || tel.crossedMastered) launchConfetti();
          if (tel.crossedMastered) {
            showToast(`Mastered ${tel.nextAnalysis.title}!`);
          }
        } else {
          const res = L.solveChallenge(state, ch.id, ch.xp, false);
          const tel = L.recordLearningAttempt(res.state, {
            conceptId,
            subtopic: ch.topic,
            itemId: ch.id,
            source: 'daily_challenge',
            prompt: ch.prompt,
            isCorrect: false,
            attemptsUsed: attempts,
            timeSpentMs: elapsed,
            difficulty: diffTier,
            misconception: `${conceptId}_challenge_miss`,
            userAnswer: rawVal.trim(),
            expectedAnswer: evalRes.expectedDisplay
          });
          commitState(tel.state);
          playTone('wrong');

          dailyChallengeState.feedback[ch.id] = {
            kind: 'wrong',
            html: '<strong>✕ Not quite.</strong> <p>Trace each line carefully and check the exact output printed.</p>'
          };
        }

        const xpEl = document.getElementById('daily-challenge-xp');
        if (xpEl) {
          const solvedNow = (state.completedChallenges || []).includes(ch.id);
          xpEl.textContent = solvedNow ? '✓ Solved' : `+${ch.xp} XP`;
        }
        renderDailySlotButtons();
        renderDailyFeedbackBanner(ch);
        updateDailyStatusLabel();
        clearTimeout(dailyChallengeState.rotationTimerId);
        dailyChallengeState.rotationTimerId = null;
      });
    }

    if (slotsEl) {
      slotsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-daily-slot]');
        if (!btn) return;
        const idx = Number(btn.getAttribute('data-daily-slot'));
        if (!Number.isFinite(idx)) return;
        playTone('click');
        switchDailyChallenge(idx, true);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const cur = getActiveDailyChallenge();
        if (cur && dailyChallengeState.feedback[cur.id]?.kind !== 'correct') {
          delete dailyChallengeState.feedback[cur.id];
        }
        playTone('click');
        const total = dailyChallengeState.pool.length || 1;
        switchDailyChallenge((dailyChallengeState.activeIdx + 1) % total, true);
      });
    }

    if (allBtn) {
      allBtn.addEventListener('click', () => navigateTo('practice'));
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        clearTimeout(dailyChallengeState.rotationTimerId);
        dailyChallengeState.rotationTimerId = null;
      } else if (isDashboardViewVisible()) {
        scheduleDailyChallengeRotation();
      }
    });
  }

  function renderDailyChallengeWidget(options = {}) {
    bindDailyChallengeEvents();
    syncDailyChallengePool();
    const shouldAnimate = options.animate !== false && !dailyChallengeState.isInputFocused;
    switchDailyChallenge(dailyChallengeState.activeIdx, shouldAnimate);
  }

  function renderDashboardIntelligenceCard() {
    const card = document.getElementById('dash-intelligence-card');
    if (!card) return;
    const profile = L.analyzeStudentProfile(state);
    const path = L.generatePersonalizedPath(state);
    const nextRec = path.find((p) => p.status !== 'mastered' && p.status !== 'locked') || path[0];

    if (!profile.hasEnoughData) {
      card.innerHTML = `
        <div class="dash-intel-row">
          <div>
            <div class="card-kicker">Your Learning Intelligence · Calibration</div>
            <h3>Personalize Your Python Path</h3>
            <p class="muted-text">
              ${profile.totalEvents === 0
                ? 'Complete a quick 2-minute Diagnostic Check or Lesson 1 so PythonLab can detect your strengths and weak concepts.'
                : `${profile.totalEvents} of 3 concept checks logged so far. Complete ${Math.max(1, 3 - profile.totalEvents)} more check or run the Diagnostic to unlock your full Skill Radar.`}
            </p>
          </div>
          <div class="dash-intel-actions">
            <button id="dash-intel-diag-btn" type="button" class="btn-3d btn-primary">Take Diagnostic Check →</button>
            <button id="dash-intel-open-btn" type="button" class="btn-3d btn-secondary">Open Learning Insights</button>
          </div>
        </div>
      `;
      document.getElementById('dash-intel-diag-btn')?.addEventListener('click', () => {
        intelState.diagActive = true;
        intelState.diagIdx = 0;
        intelState.diagSelectedOpt = null;
        intelState.diagStartMs = Date.now();
        intelState.diagResults = null;
        navigateTo('intelligence');
      });
      document.getElementById('dash-intel-open-btn')?.addEventListener('click', () => navigateTo('intelligence'));
      return;
    }

    const weakBadge = profile.weakAreas.length
      ? `${profile.weakAreas[0].title} (${profile.weakAreas[0].masteryScore}%)`
      : 'No critical weak areas detected';
    const strongBadge = profile.strengths.length
      ? `${profile.strengths[0].title} (${profile.strengths[0].masteryScore}%)`
      : 'Keep building mastery across topics';

    card.innerHTML = `
      <div class="dash-intel-row">
        <div class="dash-intel-metrics">
          <div class="dash-intel-score-box">
            <span class="dash-intel-pct tabular-nums" style="color: ${profile.overallClassification.colorToken}">${profile.overallMastery}%</span>
            <span class="dash-intel-tier">${L.escapeHtml(profile.overallClassification.label)}</span>
          </div>
          <div>
            <div class="card-kicker">Your Learning Intelligence · Difficulty: ${L.escapeHtml(profile.adaptiveDifficulty)}</div>
            <h3>Recommended Next: ${L.escapeHtml(nextRec ? nextRec.title : 'Practice Weakest Area')}</h3>
            <div class="dash-intel-meta-line">
              <span><strong>Strength:</strong> ${L.escapeHtml(strongBadge)}</span>
              <span aria-hidden="true">·</span>
              <span><strong>Focus:</strong> ${L.escapeHtml(weakBadge)}</span>
            </div>
          </div>
        </div>
        <div class="dash-intel-actions">
          <button id="dash-intel-practice-btn" type="button" class="btn-3d btn-primary">Practice Focus →</button>
          <button id="dash-intel-coach-btn" type="button" class="btn-3d btn-secondary">Ask AI Coach</button>
        </div>
      </div>
    `;
    document.getElementById('dash-intel-practice-btn')?.addEventListener('click', () => {
      if (nextRec) {
        openIntelligencePracticeFor(nextRec.conceptId);
      } else {
        navigateTo('intelligence');
      }
    });
    document.getElementById('dash-intel-coach-btn')?.addEventListener('click', () => navigateTo('coach'));
  }

  // =========================================================================
  // LEARNING MAP RENDERER
  // =========================================================================
  function renderLearningMap() {
    const container = document.getElementById('learning-map-world');
    const completedSet = new Set(state.completedLessons || []);
    const nextLessonId = L.getNextLessonId(state);

    container.innerHTML = L.MODULES.map((mod, modIdx) => {
      const themeIdx = modIdx % MAP_MODULE_SCENES.length;
      const scene = MAP_MODULE_SCENES[themeIdx] || MAP_MODULE_SCENES[0];
      const prog = L.getModuleProgress(state, mod.id);

      const nodesHtml = mod.lessons
        .map((lesson, idx) => {
          const isCompleted = completedSet.has(lesson.id);
          const isCurrent = lesson.id === nextLessonId && !isCompleted;
          const unlocked = L.isLessonUnlocked(state, lesson.id);

          let stateClass = 'node-locked';
          let icon = '🔒';
          let statusLabel = 'Locked';

          if (isCompleted) {
            stateClass = 'node-completed';
            icon = '✓';
            statusLabel = 'Completed';
          } else if (isCurrent) {
            stateClass = 'node-current';
            icon = '▶';
            statusLabel = 'Current';
          } else if (unlocked && lesson.type === 'bonus') {
            stateClass = 'node-bonus';
            icon = '★';
            statusLabel = 'Bonus Challenge';
          } else if (unlocked) {
            stateClass = 'node-current';
            icon = '▶';
            statusLabel = 'Ready';
          } else if (lesson.type === 'bonus') {
            icon = '★';
          }

          const offsetClass = idx % 3 === 1 ? 'offset-left' : idx % 3 === 2 ? 'offset-right' : '';
          const qCount = Array.isArray(lesson.questions) ? lesson.questions.length : 0;

          return `
            <div class="map-node-row ${offsetClass}" style="--node-order: ${idx}">
              <button
                type="button"
                class="island-node-card ${stateClass}"
                data-lesson-id="${lesson.id}"
                aria-label="Module ${mod.number} Lesson ${lesson.order}: ${lesson.title} (${statusLabel}, ${qCount} questions)"
              >
                <span class="node-circle" aria-hidden="true">${icon}</span>
                <span class="node-meta">
                  <strong>${lesson.order}. ${L.escapeHtml(lesson.title)}</strong>
                  <span>${statusLabel} · ${lesson.type === 'simulator' ? 'Interactive Lab' : lesson.type === 'bonus' ? 'Boss Stage' : 'Lesson'}</span>
                </span>
                <span class="node-q-badge tabular-nums">${qCount} Qs</span>
              </button>
            </div>
          `;
        })
        .join('');

      return `
        <div class="island-module-zone" data-mod-theme="${themeIdx}" data-bg-pos-y="${scene.bgPosY}">
          <img
            src="${scene.bgImage}"
            alt=""
            class="island-zone-bg-art"
            style="object-position: 50% ${Math.round(scene.bgPosY * 100)}%"
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onerror="this.style.display='none'"
          />
          <div class="island-zone-scrim" aria-hidden="true"></div>
          <canvas class="island-waterfall-canvas" aria-hidden="true"></canvas>

          <div class="island-zone-header">
            <div class="island-zone-title">
              <div class="card-kicker">Module ${mod.number} · ${prog.completed}/${prog.total} lessons</div>
              <h2>${L.escapeHtml(mod.title)}</h2>
              <p class="muted-text small-text">${L.escapeHtml(mod.subtitle)}</p>
            </div>
            <button type="button" class="btn-3d btn-secondary" data-open-sim="${mod.simulatorId}">
              🧪 ${L.escapeHtml(mod.simulatorLabel)}
            </button>
          </div>

          <div class="island-path-stage">
            <svg class="path-svg" viewBox="0 0 400 800" preserveAspectRatio="none" aria-hidden="true">
              <path d="M200,20 C80,140 320,260 200,380 C80,500 320,620 200,780" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="16" stroke-linecap="round" stroke-dasharray="18 14"/>
            </svg>
            <div class="map-nodes-column">${nodesHtml}</div>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.island-node-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lid = btn.getAttribute('data-lesson-id');
        if (L.isLessonUnlocked(state, lid)) {
          startLesson(lid);
        } else {
          playTone('wrong');
          showToast('Complete the previous lesson first to unlock this node!');
        }
      });
    });

    container.querySelectorAll('[data-open-sim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSimTab = btn.getAttribute('data-open-sim');
        navigateTo('simulators');
      });
    });

    startMapWaterfallLoop();
  }

  // =========================================================================
  // LEARNING MAP WATERFALL & SKY CANVAS ANIMATION
  // =========================================================================
  let mapWaterfallRafId = null;
  let mapWaterfallLastTime = 0;
  let mapWaterfallTime = 0;
  let mapWaterfallZones = [];
  let mapWaterfallVisBound = false;

  function buildWaterfallPhysics(wf, wfIdx) {
    return {
      ...wf,
      strandsData: Array.from({ length: wf.strands }, (_, i) => ({
        u: (i + 0.5) / wf.strands + (((i * 37) % 11) - 5) * 0.008,
        speed: 0.72 + ((i * 19 + wfIdx * 7) % 9) * 0.085,
        offset: ((i * 0.31 + wfIdx * 0.17) % 1),
        len: 0.15 + ((i * 13) % 7) * 0.028,
        widthFactor: 0.068 + ((i * 23) % 5) * 0.02,
        alpha: 0.3 + ((i * 17) % 6) * 0.065,
        wobbleFreq: 2.2 + (i % 4) * 0.65,
        isBright: i % 3 === 0
      })),
      droplets: Array.from({ length: Math.max(6, Math.round(wf.strands * 0.6)) }, (_, i) => ({
        u: ((i * 29 + wfIdx * 11) % 100) / 100,
        speed: 0.88 + ((i * 17) % 7) * 0.11,
        offset: ((i * 0.43 + wfIdx * 0.21) % 1),
        radius: 1.05 + (i % 3) * 0.6,
        alpha: 0.45 + (i % 4) * 0.11
      })),
      mistPuffs: Array.from({ length: 7 }, (_, i) => ({
        u: (i - 3) * 0.36,
        phase: i * 0.143,
        speed: 0.22 + (i % 3) * 0.05,
        scale: 0.85 + (i % 4) * 0.22
      }))
    };
  }

  const MAP_DRIFT_CLOUDS = [
    { nx: 0.14, ny: 0.14, rx: 0.12, ry: 0.038, speed: 0.008, alpha: 0.16 },
    { nx: 0.86, ny: 0.22, rx: 0.14, ry: 0.042, speed: 0.006, alpha: 0.14 },
    { nx: 0.09, ny: 0.54, rx: 0.11, ry: 0.036, speed: 0.009, alpha: 0.15 },
    { nx: 0.90, ny: 0.62, rx: 0.15, ry: 0.045, speed: 0.007, alpha: 0.16 }
  ];

  const MAP_MODULE_SCENES = [
    {
      // Module 08: Floating Castle Islands & Morning Cascades
      bgImage: 'src/assets/images/learning_map_islands_1795673318058.jpg',
      natW: 896,
      natH: 1200,
      bgPosY: 0.48,
      lightRibbons: ['147, 197, 253', '167, 243, 208', '255, 255, 255'],
      darkRibbons: ['56, 189, 248', '45, 212, 191', '148, 163, 184'],
      waveSpeed: 0.32,
      waveTilt: -0.04,
      moteColorLight: '255, 255, 255',
      moteColorDark: '186, 230, 253',
      waterfalls: [
        { id: 'upperCastle', x: 0.601, topY: 0.270, bottomY: 0.362, width: 0.030, landing: 'pond', strands: 12 },
        { id: 'rightCliff',  x: 0.770, topY: 0.410, bottomY: 0.678, width: 0.044, landing: 'cloud', strands: 20 },
        { id: 'leftCliff',   x: 0.258, topY: 0.512, bottomY: 0.688, width: 0.050, landing: 'cloud', strands: 20 },
        { id: 'lowerForest', x: 0.222, topY: 0.718, bottomY: 0.772, width: 0.026, landing: 'pond', strands: 10 },
        { id: 'bottomLeft',  x: 0.148, topY: 0.836, bottomY: 0.990, width: 0.036, landing: 'cloud', strands: 15 },
        { id: 'bottomRight', x: 0.854, topY: 0.856, bottomY: 0.995, width: 0.034, landing: 'cloud', strands: 14 }
      ].map(buildWaterfallPhysics),
      riverStreams: [
        [[0.615, 0.362], [0.675, 0.378], [0.728, 0.390], [0.770, 0.408]],
        [[0.372, 0.456], [0.328, 0.474], [0.285, 0.492], [0.258, 0.510]],
        [[0.222, 0.774], [0.188, 0.795], [0.168, 0.816], [0.148, 0.834]]
      ]
    },
    {
      // Module 09: Soft Painterly Aqua Terraces & Twin Cliff Waterfalls (3:4)
      bgImage: 'src/assets/images/map_aqua_terraces_waterfall_1795778723565.jpg',
      natW: 896,
      natH: 1200,
      bgPosY: 0.54,
      lightRibbons: ['153, 246, 228', '165, 180, 252', '224, 242, 254'],
      darkRibbons: ['45, 212, 191', '129, 140, 248', '56, 189, 248'],
      waveSpeed: 0.38,
      waveTilt: 0.04,
      moteColorLight: '240, 253, 250',
      moteColorDark: '165, 243, 252',
      waterfalls: [
        { id: 'terraceLeft',  x: 0.291, topY: 0.483, bottomY: 0.818, width: 0.064, landing: 'cloud', strands: 22 },
        { id: 'terraceRight', x: 0.739, topY: 0.435, bottomY: 0.822, width: 0.070, landing: 'cloud', strands: 22 }
      ].map(buildWaterfallPhysics),
      riverStreams: [
        [[0.185, 0.445], [0.225, 0.455], [0.262, 0.468], [0.291, 0.483]],
        [[0.825, 0.402], [0.792, 0.412], [0.762, 0.424], [0.739, 0.435]]
      ]
    },
    {
      // Module 10: Twilight Shrines & Stepped Lagoon Falls
      bgImage: 'src/assets/images/map_twilight_falls_valley_1795777320702.jpg',
      natW: 896,
      natH: 1200,
      bgPosY: 0.56,
      lightRibbons: ['196, 181, 253', '245, 208, 254', '224, 231, 255'],
      darkRibbons: ['167, 139, 250', '192, 132, 252', '129, 140, 248'],
      waveSpeed: 0.28,
      waveTilt: -0.03,
      moteColorLight: '250, 245, 255',
      moteColorDark: '216, 180, 254',
      waterfalls: [
        { id: 'shrineMain',     x: 0.722, topY: 0.385, bottomY: 0.842, width: 0.082, landing: 'cloud', strands: 24 },
        { id: 'steppedUpper',   x: 0.145, topY: 0.618, bottomY: 0.738, width: 0.070, landing: 'pond', strands: 16 },
        { id: 'steppedLower',   x: 0.264, topY: 0.744, bottomY: 0.858, width: 0.082, landing: 'pond', strands: 18 }
      ].map(buildWaterfallPhysics),
      riverStreams: [
        [[0.785, 0.352], [0.758, 0.364], [0.738, 0.376], [0.722, 0.385]],
        [[0.035, 0.608], [0.075, 0.612], [0.112, 0.615], [0.145, 0.618]],
        [[0.155, 0.738], [0.195, 0.740], [0.232, 0.742], [0.264, 0.744]]
      ]
    }
  ];

  function isMapViewVisible() {
    const viewEl = document.getElementById('view-map');
    const welcomeEl = document.getElementById('welcome-screen');
    const viewVisible = Boolean(viewEl && !viewEl.classList.contains('hidden'));
    const welcomeHidden = !welcomeEl || welcomeEl.classList.contains('hidden');
    return viewVisible && welcomeHidden;
  }

  function stopMapWaterfallLoop() {
    if (mapWaterfallRafId !== null) {
      cancelAnimationFrame(mapWaterfallRafId);
      mapWaterfallRafId = null;
    }
  }

  function getCoverTransform(zoneW, zoneH, imgEl, posY = 0.5, fallbackW = 896, fallbackH = 1200) {
    const natW = (imgEl && imgEl.naturalWidth) || fallbackW;
    const natH = (imgEl && imgEl.naturalHeight) || fallbackH;
    const imgAspect = natW / natH;
    const zoneAspect = zoneW / Math.max(1, zoneH);
    let drawW;
    let drawH;
    if (zoneAspect > imgAspect) {
      drawW = zoneW;
      drawH = zoneW / imgAspect;
    } else {
      drawH = zoneH;
      drawW = zoneH * imgAspect;
    }
    return {
      drawW,
      drawH,
      offsetX: (zoneW - drawW) / 2,
      offsetY: (zoneH - drawH) * posY
    };
  }

  function resizeWaterfallZoneCanvas(entry) {
    const { zone, canvas, img, bgPosY, modTheme } = entry;
    const scene = MAP_MODULE_SCENES[modTheme % MAP_MODULE_SCENES.length];
    const rect = zone.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (entry.w !== w || entry.h !== h || entry.dpr !== dpr) {
      entry.w = w;
      entry.h = h;
      entry.dpr = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    entry.cover = getCoverTransform(w, h, img, bgPosY, scene.natW || 896, scene.natH || 1200);
  }

  function drawZoneWaterfallFrame(entry, t, modulePhaseOffset) {
    resizeWaterfallZoneCanvas(entry);
    const { canvas, w, h, dpr, cover, modTheme } = entry;
    if (!w || !h || !cover) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const scene = MAP_MODULE_SCENES[modTheme % MAP_MODULE_SCENES.length];
    const atmos = scene;
    const time = t + modulePhaseOffset;
    const { drawW, drawH, offsetX, offsetY } = cover;
    const mapX = (nx) => offsetX + nx * drawW;
    const mapY = (ny) => offsetY + ny * drawH;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // 0. Low-contrast flowing atmospheric silk ribbons unique to this module (feathered cleanly at seams)
    const ribbonPalette = isDark ? atmos.darkRibbons : atmos.lightRibbons;
    for (let r = 0; r < 6; r++) {
      const yRatio = 0.14 + (r / 5) * 0.72;
      const seamFade = Math.sin(yRatio * Math.PI);
      const baseAlpha = (isDark ? 0.095 : 0.14) * seamFade;
      const rgb = ribbonPalette[r % ribbonPalette.length];
      const baseY = h * yRatio;
      const amp = 14 + (r % 3) * 6;
      const bandThick = 28 + (r % 2) * 14;
      const phase = time * atmos.waveSpeed + r * 1.15;

      const rGrad = ctx.createLinearGradient(0, baseY - bandThick, w, baseY + bandThick);
      rGrad.addColorStop(0, `rgba(${rgb}, 0)`);
      rGrad.addColorStop(0.25, `rgba(${rgb}, ${baseAlpha.toFixed(3)})`);
      rGrad.addColorStop(0.55, `rgba(${rgb}, ${(baseAlpha * 1.25).toFixed(3)})`);
      rGrad.addColorStop(0.85, `rgba(${rgb}, ${(baseAlpha * 0.85).toFixed(3)})`);
      rGrad.addColorStop(1, `rgba(${rgb}, 0)`);

      ctx.save();
      ctx.beginPath();
      const segs = 28;
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        const px = u * w;
        const wave =
          Math.sin(u * Math.PI * 2.2 + phase) * amp +
          Math.cos(u * Math.PI * 3.8 - phase * 0.7) * (amp * 0.4) +
          (u - 0.5) * h * atmos.waveTilt;
        const py = baseY + wave;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = rGrad;
      ctx.lineWidth = bandThick;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }

    // 0b. Soft drifting atmospheric light motes bridging across each module gently
    const moteRgb = isDark ? atmos.moteColorDark : atmos.moteColorLight;
    for (let m = 0; m < 10; m++) {
      const mx = ((0.08 + m * 0.093 + time * (0.012 + (m % 3) * 0.004)) % 1.08 - 0.04) * w;
      const myRatio = ((0.12 + m * 0.17 + time * (0.018 + (m % 4) * 0.005)) % 0.84) + 0.08;
      const my = myRatio * h;
      const seamFade = Math.sin(myRatio * Math.PI);
      const mr = 2.2 + (m % 3) * 1.2;
      const mAlpha = (isDark ? 0.24 : 0.36) * seamFade;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${moteRgb}, ${mAlpha.toFixed(3)})`;
      ctx.fill();
    }

    // 1. Subtle drifting sky clouds behind islands (softly masked away from top/bottom module seams)
    for (let c = 0; c < MAP_DRIFT_CLOUDS.length; c++) {
      const cloud = MAP_DRIFT_CLOUDS[c];
      const wrappedX = ((cloud.nx + time * cloud.speed) % 1.24) - 0.12;
      const cx = mapX(wrappedX);
      const cy = mapY(cloud.ny);
      const rx = cloud.rx * drawW;
      const ry = cloud.ry * drawH;
      if (cy + ry < 0 || cy - ry > h) continue;

      const vRatio = Math.min(1, Math.max(0, cy / Math.max(1, h)));
      const seamFade = Math.sin(vRatio * Math.PI);
      const cAlpha = (isDark ? cloud.alpha * 0.36 : cloud.alpha * 0.72) * seamFade;
      if (cAlpha <= 0.005) continue;

      const cloudGrad = ctx.createRadialGradient(cx, cy, rx * 0.12, cx, cy, rx);
      cloudGrad.addColorStop(0, `rgba(255, 255, 255, ${cAlpha.toFixed(3)})`);
      cloudGrad.addColorStop(0.65, `rgba(224, 242, 254, ${(cAlpha * 0.45).toFixed(3)})`);
      cloudGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = cloudGrad;
      ctx.fill();
      ctx.restore();
    }

    // 2. Flowing river surface ripples leading into this scene's cliff waterfalls
    const streams = scene.riverStreams || [];
    for (let s = 0; s < streams.length; s++) {
      const pts = streams[s];
      for (let k = 0; k < 4; k++) {
        const u = (time * 0.28 + k * 0.25 + s * 0.13) % 1;
        const segFloat = u * (pts.length - 1);
        const segIdx = Math.min(pts.length - 2, Math.floor(segFloat));
        const localT = segFloat - segIdx;
        const p0 = pts[segIdx];
        const p1 = pts[segIdx + 1];
        const rx = mapX(p0[0] + (p1[0] - p0[0]) * localT);
        const ry = mapY(p0[1] + (p1[1] - p0[1]) * localT);
        if (ry < -20 || ry > h + 20) continue;

        const fade = Math.sin(u * Math.PI);
        const angle = Math.atan2(mapY(p1[1]) - mapY(p0[1]), mapX(p1[0]) - mapX(p0[0]));
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(-drawW * 0.014, 0);
        ctx.quadraticCurveTo(0, -2.5, drawW * 0.014, 0);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.55 * fade).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3. Multi-layered cascading waterfalls aligned to this module's artwork
    const waterfalls = scene.waterfalls || [];
    for (let wIdx = 0; wIdx < waterfalls.length; wIdx++) {
      const wf = waterfalls[wIdx];
      const cx = mapX(wf.x);
      const topY = mapY(wf.topY);
      const bottomY = mapY(wf.bottomY);
      const fallW = wf.width * drawW;
      const fallH = Math.max(12, bottomY - topY);

      if (bottomY < -40 || topY > h + 40) continue;

      // 3a. Translucent shimmering water column veil
      const veilGrad = ctx.createLinearGradient(cx, topY, cx, bottomY);
      if (isDark) {
        veilGrad.addColorStop(0, 'rgba(125, 211, 252, 0.30)');
        veilGrad.addColorStop(0.55, 'rgba(56, 189, 248, 0.22)');
        veilGrad.addColorStop(1, 'rgba(224, 242, 254, 0.06)');
      } else {
        veilGrad.addColorStop(0, 'rgba(224, 242, 254, 0.34)');
        veilGrad.addColorStop(0.6, 'rgba(125, 211, 252, 0.24)');
        veilGrad.addColorStop(1, 'rgba(255, 255, 255, 0.08)');
      }
      ctx.save();
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(cx - fallW * 0.5, topY, fallW, fallH, fallW * 0.35);
      } else {
        ctx.rect(cx - fallW * 0.5, topY, fallW, fallH);
      }
      ctx.fillStyle = veilGrad;
      ctx.fill();
      ctx.restore();

      // 3b. Continuous falling water strands (clipped to waterfall column)
      ctx.save();
      ctx.beginPath();
      ctx.rect(cx - fallW * 0.62, topY - 2, fallW * 1.24, fallH + 8);
      ctx.clip();

      for (let i = 0; i < wf.strandsData.length; i++) {
        const st = wf.strandsData[i];
        const progress = (time * st.speed + st.offset) % 1;
        const strandLen = fallH * st.len;
        const yStart = topY - strandLen * 0.5 + progress * (fallH + strandLen);
        const yEnd = yStart + strandLen;
        const sway = Math.sin(time * st.wobbleFreq + i * 1.4) * Math.max(1.2, fallW * 0.045);
        const sx = cx + (st.u - 0.5) * fallW * 0.92 + sway;

        const sGrad = ctx.createLinearGradient(sx, yStart, sx, yEnd);
        const peakAlpha = st.isBright ? Math.min(0.88, st.alpha * 1.35) : st.alpha;
        const rgb = st.isBright ? '255, 255, 255' : '186, 230, 253';
        sGrad.addColorStop(0, `rgba(${rgb}, 0)`);
        sGrad.addColorStop(0.35, `rgba(${rgb}, ${peakAlpha.toFixed(3)})`);
        sGrad.addColorStop(0.75, `rgba(${rgb}, ${(peakAlpha * 0.82).toFixed(3)})`);
        sGrad.addColorStop(1, `rgba(${rgb}, 0)`);

        ctx.beginPath();
        ctx.moveTo(sx, yStart);
        ctx.quadraticCurveTo(sx + sway * 0.45, (yStart + yEnd) * 0.5, sx, yEnd);
        ctx.strokeStyle = sGrad;
        ctx.lineWidth = Math.max(1.3, fallW * st.widthFactor);
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // 3c. Cascading whitewater droplets & specular glints
      for (let d = 0; d < wf.droplets.length; d++) {
        const dr = wf.droplets[d];
        const p = (time * dr.speed + dr.offset) % 1;
        const dx = cx + (dr.u - 0.5) * fallW * 0.85 + Math.sin(time * 4 + d) * 1.4;
        const dy = topY + p * fallH;
        const fade = Math.sin(p * Math.PI);
        ctx.beginPath();
        ctx.arc(dx, dy, dr.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${(dr.alpha * fade).toFixed(3)})`;
        ctx.fill();
      }
      ctx.restore();

      // 3d. Boiling white foam crest right at the cliff lip
      ctx.save();
      for (let f = 0; f < 5; f++) {
        const fx = cx + ((f - 2) / 4.2) * fallW * 0.86;
        const bob = Math.sin(time * 5.2 + f * 1.7 + wIdx) * 1.8;
        const fr = Math.max(2.6, fallW * (0.16 + (f % 2) * 0.05));
        ctx.beginPath();
        ctx.ellipse(fx, topY + 2 + bob, fr * 1.25, fr * 0.72, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.74)';
        ctx.fill();
      }
      ctx.restore();

      // 3e. Landing effect: Pond Ripples vs. Billowing Waterfall Mist
      if (wf.landing === 'pond') {
        for (let r = 0; r < 3; r++) {
          const rp = (time * 0.65 + r * 0.33 + wIdx * 0.15) % 1;
          const rx = fallW * (0.42 + rp * 0.95);
          const ry = Math.max(3, rx * 0.32);
          const alpha = (1 - rp) * 0.55;
          ctx.beginPath();
          ctx.ellipse(cx, bottomY + 2, rx, ry, 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
        // Subtle splash droplets bouncing above the pool
        for (let sp = 0; sp < 4; sp++) {
          const spP = (time * 1.15 + sp * 0.25 + wIdx * 0.2) % 1;
          const angle = -Math.PI * (0.2 + sp * 0.2);
          const dist = spP * fallW * 0.68;
          const sx = cx + Math.cos(angle) * dist * 1.1;
          const sy = bottomY - Math.sin(spP * Math.PI) * fallW * 0.42;
          ctx.beginPath();
          ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${(0.75 * (1 - spP)).toFixed(3)})`;
          ctx.fill();
        }
      } else {
        for (let m = 0; m < wf.mistPuffs.length; m++) {
          const mp = wf.mistPuffs[m];
          const p = (time * mp.speed + mp.phase) % 1;
          const mx = cx + mp.u * fallW * (0.7 + p * 0.85);
          const my = bottomY - p * fallW * 0.55;
          const mr = fallW * (0.36 + p * 0.55) * mp.scale;
          const mAlpha = Math.sin(p * Math.PI) * (isDark ? 0.28 : 0.46);
          const mistGrad = ctx.createRadialGradient(mx, my, mr * 0.1, mx, my, mr);
          mistGrad.addColorStop(0, `rgba(255, 255, 255, ${mAlpha.toFixed(3)})`);
          mistGrad.addColorStop(0.6, `rgba(224, 242, 254, ${(mAlpha * 0.5).toFixed(3)})`);
          mistGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.beginPath();
          ctx.arc(mx, my, mr, 0, Math.PI * 2);
          ctx.fillStyle = mistGrad;
          ctx.fill();
        }
      }
    }
  }

  function startMapWaterfallLoop() {
    stopMapWaterfallLoop();
    const zoneEls = Array.from(document.querySelectorAll('#learning-map-world .island-module-zone'));
    if (!zoneEls.length || !isMapViewVisible()) return;

    mapWaterfallZones = zoneEls.map((zone, idx) => ({
      zone,
      idx,
      modTheme: Number(zone.getAttribute('data-mod-theme') || idx) || 0,
      bgPosY: Number(zone.getAttribute('data-bg-pos-y') || 0.5) || 0.5,
      canvas: zone.querySelector('.island-waterfall-canvas'),
      img: zone.querySelector('.island-zone-bg-art'),
      w: 0,
      h: 0,
      dpr: 1,
      cover: null
    })).filter((entry) => entry.canvas);

    mapWaterfallZones.forEach((entry, i) => {
      if (entry.img && !entry.img.dataset.wfLoadBound) {
        entry.img.dataset.wfLoadBound = '1';
        entry.img.addEventListener('load', () => {
          entry.w = 0;
          if (isMapViewVisible()) {
            drawZoneWaterfallFrame(entry, mapWaterfallTime, i * 1.37);
          }
        });
      }
    });

    if (!mapWaterfallVisBound) {
      mapWaterfallVisBound = true;
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          stopMapWaterfallLoop();
        } else if (isMapViewVisible()) {
          startMapWaterfallLoop();
        }
      });
      window.addEventListener('resize', () => {
        if (isMapViewVisible() && isReducedMotionEnabled()) {
          for (let i = 0; i < mapWaterfallZones.length; i++) {
            drawZoneWaterfallFrame(mapWaterfallZones[i], 1.2, i * 1.37);
          }
        }
      });
    }

    if (isReducedMotionEnabled()) {
      for (let i = 0; i < mapWaterfallZones.length; i++) {
        drawZoneWaterfallFrame(mapWaterfallZones[i], 1.2, i * 1.37);
      }
      return;
    }

    mapWaterfallLastTime = performance.now();
    const tick = (now) => {
      if (!isMapViewVisible() || document.hidden || isReducedMotionEnabled()) {
        mapWaterfallRafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - mapWaterfallLastTime) / 1000));
      mapWaterfallLastTime = now;
      mapWaterfallTime += dt;

      for (let i = 0; i < mapWaterfallZones.length; i++) {
        drawZoneWaterfallFrame(mapWaterfallZones[i], mapWaterfallTime, i * 1.37);
      }

      mapWaterfallRafId = requestAnimationFrame(tick);
    };
    mapWaterfallRafId = requestAnimationFrame(tick);
  }

  // =========================================================================
  // STUDY LIBRARY RENDERER (Pure Reading — No Quizzes, No Practice)
  // =========================================================================
  function renderLibrary() {
    const readSet = new Set(state.readTopics || []);
    const allTopics = L.getLibraryTopics();
    const filtered = L.filterLibraryTopics({
      moduleId: libraryState.moduleFilter,
      query: libraryState.query,
      readSet
    });

    const deckCards = L.generateFlashcardsFromTopics(filtered, state.flashcardProgress);
    const dueCount = deckCards.filter((c) => c.isDue).length;

    const countEl = document.getElementById('library-read-count');
    if (countEl) countEl.textContent = `${readSet.size} / ${allTopics.length}`;

    const dueBadgeEl = document.getElementById('library-tab-due-count');
    if (dueBadgeEl) dueBadgeEl.textContent = String(dueCount);

    document.querySelectorAll('#library-mode-tabs [data-lib-mode]').forEach((btn) => {
      const isActive = btn.getAttribute('data-lib-mode') === libraryState.mode;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    document.getElementById('library-topics-section')?.classList.toggle('hidden', libraryState.mode !== 'topics');
    document.getElementById('library-flashcards-section')?.classList.toggle('hidden', libraryState.mode !== 'flashcards');

    document.querySelectorAll('#library-module-filters [data-lib-filter]').forEach((btn) => {
      const isActive = btn.getAttribute('data-lib-filter') === libraryState.moduleFilter;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    if (filtered.length && !filtered.some((t) => t.id === libraryState.selectedTopicId)) {
      libraryState.selectedTopicId = filtered[0].id;
    }

    if (libraryState.mode === 'flashcards') {
      renderFlashcards(filtered, deckCards);
      return;
    }

    const listEl = document.getElementById('library-topic-list');
    if (!filtered.length) {
      listEl.innerHTML = `
        <div class="library-empty-list">
          <strong>No matching topics</strong>
          <p class="muted-text small-text">Try clearing your search or switching modules.</p>
        </div>
      `;
    } else {
      const grouped = [];
      for (const mod of L.MODULES) {
        const modTopics = filtered.filter((t) => t.moduleId === mod.id);
        if (modTopics.length) {
          grouped.push({ mod, topics: modTopics });
        }
      }

      listEl.innerHTML = grouped
        .map(
          ({ mod, topics }) => `
          <div class="library-module-group">
            <div class="library-group-heading">
              Module ${mod.number} · ${L.escapeHtml(mod.title)}
            </div>
            <div class="library-group-items">
              ${topics
                .map((topic) => {
                  const isActive = topic.id === libraryState.selectedTopicId;
                  const isRead = readSet.has(topic.id);
                  return `
                    <button
                      type="button"
                      class="library-topic-btn ${isActive ? 'active' : ''} ${isRead ? 'is-read' : ''}"
                      data-lib-topic="${topic.id}"
                    >
                      <span class="lib-topic-num tabular-nums">${mod.number}.${topic.order}</span>
                      <span class="lib-topic-text">
                        <strong>${L.escapeHtml(topic.title)}</strong>
                        <span>${L.escapeHtml(topic.readTime)}${isRead ? ' · Read' : ''}</span>
                      </span>
                      <span class="lib-topic-check" aria-hidden="true">${isRead ? '✓' : '→'}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
        `
        )
        .join('');

      listEl.querySelectorAll('[data-lib-topic]').forEach((btn) => {
        btn.addEventListener('click', () => {
          libraryState.selectedTopicId = btn.getAttribute('data-lib-topic');
          playTone('click');
          renderLibrary();
        });
      });
    }

    renderLibraryReader(filtered.length ? filtered : allTopics, readSet);
  }

  function renderLibraryReader(visibleList, readSet) {
    const readerEl = document.getElementById('library-reader-content');
    const allTopics = L.getLibraryTopics();
    const activeTopic =
      visibleList.find((t) => t.id === libraryState.selectedTopicId) ||
      allTopics.find((t) => t.id === libraryState.selectedTopicId) ||
      allTopics[0];

    if (!activeTopic) {
      readerEl.innerHTML = '<p class="muted-text">Select a topic to start reading.</p>';
      return;
    }

    const isRead = readSet.has(activeTopic.id);
    const navList = visibleList.length ? visibleList : allTopics;
    const currentIdx = navList.findIndex((t) => t.id === activeTopic.id);
    const prevTopic = currentIdx > 0 ? navList[currentIdx - 1] : null;
    const nextTopic = currentIdx >= 0 && currentIdx < navList.length - 1 ? navList[currentIdx + 1] : null;

    const keyPointsHtml = (activeTopic.keyPoints || [])
      .map((pt) => `<li>${L.escapeHtml(pt)}</li>`)
      .join('');

    const simButtonHtml = activeTopic.simulatorTarget
      ? `<button id="lib-open-sim-btn" type="button" class="text-link">Open Visual Lab →</button>`
      : '';

    readerEl.innerHTML = `
      <div class="library-reader-header">
        <div>
          <div class="library-meta-line">
            <span>Module ${activeTopic.moduleNumber}: ${L.escapeHtml(activeTopic.moduleTitle)}</span>
            <span aria-hidden="true">·</span>
            <span>Topic ${activeTopic.order}</span>
            <span aria-hidden="true">·</span>
            <span>${L.escapeHtml(activeTopic.readTime)}</span>
          </div>
          <h2 id="lib-topic-title">${L.escapeHtml(activeTopic.title)}</h2>
          <p class="library-summary">${L.escapeHtml(activeTopic.summary)}</p>
        </div>
        <button
          id="lib-mark-read-btn"
          type="button"
          class="btn-3d ${isRead ? 'btn-success' : 'btn-secondary'}"
          aria-pressed="${isRead ? 'true' : 'false'}"
        >
          ${isRead ? '✓ Marked as Read' : 'Mark as Read'}
        </button>
      </div>

      <div class="companion-think-row">
        <div id="library-mascot-slot" class="mascot-container mascot-xs mascot-thinking"></div>
        <div class="companion-think-copy">
          <span class="companion-think-label">Pybie Study Companion</span>
          <p class="small-text">${isRead ? `Nicely done! You've read "${L.escapeHtml(activeTopic.shortTitle)}".` : `Studying "${L.escapeHtml(activeTopic.shortTitle)}" — trace the example carefully.`}</p>
        </div>
      </div>

      <div class="library-section-block">
        <h3>Concept Explanation</h3>
        <p class="library-body-prose">${L.escapeHtml(activeTopic.explanation)}</p>
      </div>

      ${
        keyPointsHtml
          ? `
        <div class="library-section-block">
          <h3>Key Takeaways</h3>
          <ul class="library-keypoints">${keyPointsHtml}</ul>
        </div>
      `
          : ''
      }

      <div class="library-section-block">
        <div class="code-card">
          <div class="code-card-head">
            <span>Python Example</span>
            <div class="library-code-actions">
              <button id="lib-copy-code-btn" type="button" class="text-link">Copy Code</button>
              <button id="lib-try-playground-btn" type="button" class="text-link">Try in Playground →</button>
              ${simButtonHtml}
            </div>
          </div>
          <pre class="code-block"><code>${L.highlightPython(activeTopic.code)}</code></pre>
        </div>
      </div>

      ${
        activeTopic.sampleOutput
          ? `
        <div class="library-output-box">
          <div class="terminal-head">Expected Output</div>
          <pre class="terminal-output">${L.escapeHtml(activeTopic.sampleOutput)}</pre>
        </div>
      `
          : ''
      }

      ${
        activeTopic.tip
          ? `
        <div class="library-tip-box">
          <strong>Study Tip</strong>
          <p>${L.escapeHtml(activeTopic.tip)}</p>
        </div>
      `
          : ''
      }

      <div class="library-reader-footer">
        <button id="lib-prev-btn" type="button" class="btn-3d btn-ghost" ${prevTopic ? '' : 'disabled'}>
          ← ${prevTopic ? L.escapeHtml(prevTopic.shortTitle) : 'Start of List'}
        </button>
        <button id="lib-next-btn" type="button" class="btn-3d btn-primary" ${nextTopic ? '' : 'disabled'}>
          ${nextTopic ? `${L.escapeHtml(nextTopic.shortTitle)} →` : 'End of List'}
        </button>
      </div>
    `;

    setMascot('library-mascot-slot', isRead ? 'happy' : 'thinking', true);

    document.getElementById('lib-mark-read-btn')?.addEventListener('click', () => {
      const next = L.toggleTopicRead(state, activeTopic.id);
      commitState(next);
      playTone('click');
      renderLibrary();
    });

    document.getElementById('lib-copy-code-btn')?.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(activeTopic.code);
        }
        showToast('Code copied to clipboard!');
      } catch {
        showToast('Code ready in example above.');
      }
    });

    document.getElementById('lib-try-playground-btn')?.addEventListener('click', () => {
      const editor = document.getElementById('pg-editor');
      if (editor) editor.value = activeTopic.code;
      navigateTo('playground');
      runPlaygroundCode();
    });

    document.getElementById('lib-open-sim-btn')?.addEventListener('click', () => {
      if (activeTopic.simulatorTarget) {
        activeSimTab = activeTopic.simulatorTarget;
        navigateTo('simulators');
      }
    });

    document.getElementById('lib-prev-btn')?.addEventListener('click', () => {
      if (!prevTopic) return;
      libraryState.selectedTopicId = prevTopic.id;
      playTone('click');
      renderLibrary();
    });

    document.getElementById('lib-next-btn')?.addEventListener('click', () => {
      if (!nextTopic) return;
      libraryState.selectedTopicId = nextTopic.id;
      playTone('click');
      renderLibrary();
    });
  }

  function orderFlashcardQueue(queue) {
    if (!Array.isArray(libraryState.fcOrderIds) || !libraryState.fcOrderIds.length) {
      return queue;
    }
    const orderIdx = new Map();
    libraryState.fcOrderIds.forEach((id, idx) => orderIdx.set(id, idx));
    return [...queue].sort((a, b) => {
      const ia = orderIdx.has(a.topicId) ? orderIdx.get(a.topicId) : Number.MAX_SAFE_INTEGER;
      const ib = orderIdx.has(b.topicId) ? orderIdx.get(b.topicId) : Number.MAX_SAFE_INTEGER;
      return ia - ib;
    });
  }

  function renderFlashcards(filteredTopics, deckCards) {
    const summaryEl = document.getElementById('flashcards-deck-summary');
    const scopeBtn = document.getElementById('flashcards-scope-btn');
    const stageEl = document.getElementById('flashcards-stage-container');
    if (!stageEl) return;

    const dueCount = deckCards.filter((c) => c.isDue).length;
    const masteredCount = deckCards.filter((c) => c.masteryStatus === 'Mastered').length;
    if (summaryEl) {
      const sessionSuffix =
        libraryState.fcReviewedInSession > 0 ? ` · ${libraryState.fcReviewedInSession} reviewed today` : '';
      summaryEl.textContent = `${deckCards.length} card${deckCards.length === 1 ? '' : 's'} in deck · ${dueCount} due · ${masteredCount} mastered${sessionSuffix}`;
    }
    if (scopeBtn) {
      scopeBtn.textContent = libraryState.fcIncludeUpcoming ? 'Showing: All Cards' : 'Showing: Due Only';
    }

    if (!filteredTopics.length) {
      stageEl.innerHTML = `
        <div class="game-card flashcard-empty-state">
          <h2>No matching topics for flashcards</h2>
          <p class="muted-text">Try clearing your search or choosing another module above to generate spaced-repetition cards.</p>
          <div class="flashcard-empty-actions">
            <button id="fc-clear-filters-btn" type="button" class="btn-3d btn-primary">Show All 26 Cards</button>
          </div>
        </div>
      `;
      document.getElementById('fc-clear-filters-btn')?.addEventListener('click', () => {
        libraryState.moduleFilter = 'all';
        libraryState.query = '';
        const searchInput = document.getElementById('library-search-input');
        if (searchInput) searchInput.value = '';
        renderLibrary();
      });
      return;
    }

    const baseQueue = L.getFlashcardSessionQueue(deckCards, libraryState.fcIncludeUpcoming);
    const queue = orderFlashcardQueue(baseQueue);

    if (!queue.length) {
      const nextDueCard = [...deckCards].sort((a, b) => (a.dueAt || 0) - (b.dueAt || 0))[0];
      stageEl.innerHTML = `
        <div class="game-card flashcard-empty-state">
          <h2>All caught up for this deck!</h2>
          <p class="muted-text">
            You reviewed every due card in this selection (${masteredCount} of ${deckCards.length} mastered${nextDueCard ? ` · Next review ${nextDueCard.dueLabel.toLowerCase()}` : ''}).
          </p>
          <div class="flashcard-empty-actions">
            <button id="fc-review-all-btn" type="button" class="btn-3d btn-primary">Review All ${deckCards.length} Cards</button>
            <button id="fc-back-topics-btn" type="button" class="btn-3d btn-secondary">Back to Study Topics</button>
          </div>
        </div>
      `;
      document.getElementById('fc-review-all-btn')?.addEventListener('click', () => {
        libraryState.fcIncludeUpcoming = true;
        libraryState.fcFlipped = false;
        libraryState.fcShowClue = false;
        libraryState.fcActiveTopicId = null;
        renderLibrary();
      });
      document.getElementById('fc-back-topics-btn')?.addEventListener('click', () => {
        libraryState.mode = 'topics';
        renderLibrary();
      });
      return;
    }

    let activeIdx = queue.findIndex((c) => c.topicId === libraryState.fcActiveTopicId);
    if (activeIdx < 0) activeIdx = 0;
    const activeCard = queue[activeIdx];
    libraryState.fcActiveTopicId = activeCard.topicId;

    const prevCard = activeIdx > 0 ? queue[activeIdx - 1] : null;
    const nextCard = activeIdx < queue.length - 1 ? queue[activeIdx + 1] : null;

    const keyPointsHtml = (activeCard.keyPoints || [])
      .map((pt) => `<li>${L.escapeHtml(pt)}</li>`)
      .join('');

    const clueMarkup = libraryState.fcShowClue
      ? `
        <div class="code-card flashcard-clue-code">
          <div class="code-card-head"><span>Code Clue</span></div>
          <pre class="code-block compact-code"><code>${L.highlightPython(activeCard.code)}</code></pre>
        </div>
      `
      : '';

    const backFaceMarkup = libraryState.fcFlipped
      ? `
        <div class="flashcard-answer-panel">
          <div class="flashcard-answer-section">
            <div class="flashcard-sublabel">Concept Answer</div>
            <p class="flashcard-answer-lead">${L.escapeHtml(activeCard.backSummary)}</p>
            <p class="library-body-prose">${L.escapeHtml(activeCard.backExplanation)}</p>
          </div>

          ${
            keyPointsHtml
              ? `
            <div class="flashcard-answer-section">
              <div class="flashcard-sublabel">Key Takeaways</div>
              <ul class="library-keypoints">${keyPointsHtml}</ul>
            </div>
          `
              : ''
          }

          <div class="flashcard-answer-section">
            <div class="code-card">
              <div class="code-card-head">
                <span>Python Example</span>
                <button id="fc-open-reader-btn" type="button" class="text-link">Open in Topic Reader →</button>
              </div>
              <pre class="code-block compact-code"><code>${L.highlightPython(activeCard.code)}</code></pre>
            </div>
          </div>

          ${
            activeCard.sampleOutput
              ? `
            <div class="library-output-box">
              <div class="terminal-head">Expected Output</div>
              <pre class="terminal-output">${L.escapeHtml(activeCard.sampleOutput)}</pre>
            </div>
          `
              : ''
          }

          ${
            activeCard.tip
              ? `
            <div class="library-tip-box">
              <strong>Study Tip</strong>
              <p>${L.escapeHtml(activeCard.tip)}</p>
            </div>
          `
              : ''
          }
        </div>
      `
      : '';

    const controlsMarkup = libraryState.fcFlipped
      ? `
        <div class="flashcard-rating-wrap">
          <div class="flashcard-rating-hint">How well did you recall this concept? Schedule next review:</div>
          <div class="flashcard-rating-grid">
            <button type="button" class="fc-rate-btn rate-again" data-fc-rate="again">
              <strong>Again</strong>
              <span>${L.escapeHtml(activeCard.nextIntervals.again)}</span>
            </button>
            <button type="button" class="fc-rate-btn rate-hard" data-fc-rate="hard">
              <strong>Hard</strong>
              <span>${L.escapeHtml(activeCard.nextIntervals.hard)}</span>
            </button>
            <button type="button" class="fc-rate-btn rate-good" data-fc-rate="good">
              <strong>Good</strong>
              <span>${L.escapeHtml(activeCard.nextIntervals.good)}</span>
            </button>
            <button type="button" class="fc-rate-btn rate-easy" data-fc-rate="easy">
              <strong>Easy</strong>
              <span>${L.escapeHtml(activeCard.nextIntervals.easy)}</span>
            </button>
          </div>
          <div class="flashcard-secondary-row">
            <button id="fc-flip-hide-btn" type="button" class="text-link">Hide Answer</button>
          </div>
        </div>
      `
      : `
        <div class="flashcard-nav-controls">
          <button id="fc-prev-btn" type="button" class="btn-3d btn-ghost" ${prevCard ? '' : 'disabled'}>
            ← Previous
          </button>
          <button id="fc-reveal-btn" type="button" class="btn-3d btn-primary btn-lg">
            Reveal Answer
          </button>
          <button id="fc-skip-btn" type="button" class="btn-3d btn-ghost" ${nextCard ? '' : 'disabled'}>
            Skip →
          </button>
        </div>
      `;

    stageEl.innerHTML = `
      <div class="game-card flashcard-card ${libraryState.fcFlipped ? 'is-flipped' : ''}">
        <div class="flashcard-card-meta">
          <span>Module ${activeCard.moduleNumber}: ${L.escapeHtml(activeCard.moduleTitle)}</span>
          <span aria-hidden="true">·</span>
          <span>${L.escapeHtml(activeCard.title)}</span>
          <span aria-hidden="true">·</span>
          <span class="tabular-nums">Card ${activeIdx + 1} of ${queue.length}</span>
          <span aria-hidden="true">·</span>
          <span>${L.escapeHtml(activeCard.masteryStatus)}</span>
          <span aria-hidden="true">·</span>
          <span>${L.escapeHtml(activeCard.dueLabel)}</span>
        </div>

        <div class="companion-think-row">
          <div id="flashcard-mascot-slot" class="mascot-container mascot-xs ${libraryState.fcFlipped ? 'mascot-happy' : 'mascot-thinking'}"></div>
          <div class="companion-think-copy">
            <span class="companion-think-label">Pybie Recall Companion</span>
            <p class="small-text">${libraryState.fcFlipped ? 'Check the key takeaways below and rate your recall!' : 'Hmm... recall the Python concept before revealing the answer!'}</p>
          </div>
        </div>

        <div class="flashcard-front-stage">
          <h2 id="fc-card-prompt" class="flashcard-prompt">${L.escapeHtml(activeCard.frontPrompt)}</h2>
          ${
            !libraryState.fcFlipped
              ? `
            <div class="flashcard-clue-row">
              <button id="fc-clue-btn" type="button" class="btn-chip">
                ${libraryState.fcShowClue ? 'Hide Code Clue' : 'Peek Code Clue'}
              </button>
            </div>
            ${clueMarkup}
          `
              : ''
          }
        </div>

        ${backFaceMarkup}
        ${controlsMarkup}
      </div>
    `;

    setMascot('flashcard-mascot-slot', libraryState.fcFlipped ? 'happy' : 'thinking', true);

    document.getElementById('fc-clue-btn')?.addEventListener('click', () => {
      libraryState.fcShowClue = !libraryState.fcShowClue;
      playTone('click');
      renderFlashcards(filteredTopics, deckCards);
    });

    document.getElementById('fc-reveal-btn')?.addEventListener('click', () => {
      libraryState.fcFlipped = true;
      playTone('click');
      renderFlashcards(filteredTopics, deckCards);
    });

    document.getElementById('fc-flip-hide-btn')?.addEventListener('click', () => {
      libraryState.fcFlipped = false;
      playTone('click');
      renderFlashcards(filteredTopics, deckCards);
    });

    document.getElementById('fc-prev-btn')?.addEventListener('click', () => {
      if (!prevCard) return;
      libraryState.fcActiveTopicId = prevCard.topicId;
      libraryState.fcFlipped = false;
      libraryState.fcShowClue = false;
      playTone('click');
      renderFlashcards(filteredTopics, deckCards);
    });

    document.getElementById('fc-skip-btn')?.addEventListener('click', () => {
      if (!nextCard) return;
      libraryState.fcActiveTopicId = nextCard.topicId;
      libraryState.fcFlipped = false;
      libraryState.fcShowClue = false;
      playTone('click');
      renderFlashcards(filteredTopics, deckCards);
    });

    document.getElementById('fc-open-reader-btn')?.addEventListener('click', () => {
      libraryState.selectedTopicId = activeCard.topicId;
      libraryState.mode = 'topics';
      playTone('click');
      renderLibrary();
    });

    stageEl.querySelectorAll('[data-fc-rate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rating = btn.getAttribute('data-fc-rate');
        const res = L.reviewFlashcard(state, activeCard.topicId, rating);
        const revTelemetry = L.recordLearningAttempt(res.state, {
          conceptId: L.getConceptIdForLesson(activeCard.topicId),
          subtopic: `${activeCard.title} (Flashcard)`,
          itemId: `fc_${activeCard.topicId}`,
          source: 'flashcard',
          prompt: activeCard.frontPrompt,
          isCorrect: rating !== 'again',
          attemptsUsed: 1,
          timeSpentMs: 6500,
          hintsUsed: libraryState.fcShowClue ? 1 : 0,
          difficulty: rating === 'hard' ? 'Intermediate' : 'Easy',
          isRevision: true,
          misconception: rating === 'again' ? `${L.getConceptIdForLesson(activeCard.topicId)}_recall` : null,
          userAnswer: rating,
          expectedAnswer: 'recall'
        });
        commitState(revTelemetry.state);
        libraryState.fcReviewedInSession += 1;
        playTone(rating === 'again' ? 'click' : 'correct');

        if (rating === 'again' && queue.length > 1) {
          const ids = queue.map((c) => c.topicId).filter((id) => id !== activeCard.topicId);
          ids.push(activeCard.topicId);
          libraryState.fcOrderIds = ids;
          libraryState.fcActiveTopicId = ids[0];
        } else if (nextCard) {
          libraryState.fcActiveTopicId = nextCard.topicId;
        } else if (prevCard) {
          libraryState.fcActiveTopicId = prevCard.topicId;
        } else {
          libraryState.fcActiveTopicId = null;
        }

        libraryState.fcFlipped = false;
        libraryState.fcShowClue = false;
        renderLibrary();
      });
    });
  }

  // =========================================================================
  // LESSON RUNNER
  // =========================================================================
  function startLesson(lessonId, resumeQuestionIdx) {
    const lesson = L.getLessonById(lessonId);
    if (!lesson) return;

    if (state.hearts <= 0 && !(state.completedLessons || []).includes(lessonId)) {
      openOutOfHeartsModal();
      return;
    }

    const startQ =
      typeof resumeQuestionIdx === 'number' && Number.isFinite(resumeQuestionIdx)
        ? Math.max(0, Math.min(lesson.questions.length - 1, Math.floor(resumeQuestionIdx)))
        : state.currentLessonId === lesson.id &&
            Number.isFinite(Number(state.currentQuestionIndex)) &&
            state.currentQuestionIndex > 0 &&
            state.currentQuestionIndex < lesson.questions.length
          ? Math.floor(state.currentQuestionIndex)
          : 0;

    lessonSession = {
      lesson,
      questionIdx: startQ,
      selectedOption: null,
      checked: false,
      mistakes: 0,
      questionStartMs: Date.now(),
      attemptsOnQ: 0,
      hintsOnQ: 0
    };

    navigateTo('lesson');
    saveProgress();
    renderLessonStep(true);
  }

  function renderLessonStep(animateStep = false) {
    const { lesson, questionIdx, selectedOption, checked } = lessonSession;
    if (!lesson) return;
    const q = lesson.questions[questionIdx];

    if (animateStep) {
      const quizCard = document.getElementById('lesson-quiz-card');
      if (quizCard) {
        quizCard.classList.remove('anim-step-enter');
        void quizCard.offsetWidth;
        quizCard.classList.add('anim-step-enter');
      }
    }

    document.getElementById('lesson-module-badge').textContent = `Module ${lesson.moduleNumber} · ${lesson.moduleTitle}`;
    document.getElementById('lesson-hearts-count').textContent = String(state.hearts);
    document.getElementById('lesson-xp-count').textContent = String(state.xp);

    const segsEl = document.getElementById('lesson-progress-segments');
    segsEl.style.gridTemplateColumns = `repeat(${lesson.questions.length}, 1fr)`;
    segsEl.innerHTML = lesson.questions
      .map((_, i) => {
        const cls = i < questionIdx || (i === questionIdx && checked) ? 'done' : i === questionIdx ? 'active' : '';
        return `<div class="progress-seg ${cls}"></div>`;
      })
      .join('');

    setMascot('lesson-mascot-slot', checked ? 'happy' : 'thinking', true);
    document.getElementById('lesson-mascot-bubble').textContent =
      checked
        ? 'Awesome job! That is spot on!'
        : selectedOption !== null
          ? 'Hmm... looking good! Click Check Answer when ready.'
          : lesson.mascotLine;
    document.getElementById('lesson-title').textContent = lesson.title;
    document.getElementById('lesson-explanation').textContent = lesson.explanation;
    document.getElementById('lesson-code').innerHTML = L.highlightPython(lesson.code);

    const simLinkBtn = document.getElementById('lesson-try-sim-btn');
    if (lesson.simulatorTarget) {
      simLinkBtn.classList.remove('hidden');
      simLinkBtn.onclick = () => {
        activeSimTab = lesson.simulatorTarget;
        navigateTo('simulators');
      };
    } else {
      simLinkBtn.classList.add('hidden');
    }

    document.getElementById('lesson-question-counter').textContent = `Question ${questionIdx + 1} of ${lesson.questions.length}`;
    document.getElementById('lesson-question-prompt').textContent = q.prompt;

    const letters = ['A', 'B', 'C', 'D'];
    const optionsEl = document.getElementById('lesson-options');
    optionsEl.innerHTML = q.options
      .map((opt, idx) => {
        let extraCls = selectedOption === idx ? 'selected' : '';
        let suffix = '';
        if (checked) {
          if (idx === q.correctIndex) {
            extraCls = 'correct';
            suffix = ' ✓';
          } else if (selectedOption === idx) {
            extraCls = 'wrong';
            suffix = ' ✕';
          }
        }
        return `
          <button type="button" class="quiz-option-btn ${extraCls}" data-opt-idx="${idx}" style="--opt-order: ${idx}" ${checked ? 'disabled' : ''}>
            <span><span class="opt-letter">${letters[idx]}</span> ${L.escapeHtml(opt)}</span>
            <span>${suffix}</span>
          </button>
        `;
      })
      .join('');

    optionsEl.querySelectorAll('.quiz-option-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (lessonSession.checked) return;
        lessonSession.selectedOption = Number(btn.getAttribute('data-opt-idx'));
        playTone('click');
        renderLessonStep();
      });
    });

    document.getElementById('lesson-hint-box').classList.add('hidden');
    document.getElementById('lesson-feedback-box').classList.add('hidden');

    const checkBtn = document.getElementById('lesson-check-btn');
    const contBtn = document.getElementById('lesson-continue-btn');
    checkBtn.disabled = selectedOption === null;
    checkBtn.classList.toggle('hidden', checked);
    contBtn.classList.toggle('hidden', !checked);
  }

  function handleCheckLessonAnswer() {
    const { lesson, questionIdx, selectedOption } = lessonSession;
    if (!lesson || selectedOption === null) return;
    const q = lesson.questions[questionIdx];
    const isCorrect = selectedOption === q.correctIndex;
    lessonSession.attemptsOnQ = (lessonSession.attemptsOnQ || 0) + 1;

    const conceptId = L.getConceptIdForLesson(lesson.id);
    const lessonDiff =
      lesson.type === 'bonus'
        ? 'Advanced'
        : lesson.moduleId === 'mod08'
          ? 'Beginner'
          : lesson.moduleId === 'mod09'
            ? 'Easy'
            : 'Intermediate';
    const telemetryRes = L.recordLearningAttempt(state, {
      conceptId,
      subtopic: lesson.shortTitle,
      itemId: `${lesson.id}_q${questionIdx}`,
      source: 'lesson',
      prompt: q.prompt,
      isCorrect,
      attemptsUsed: lessonSession.attemptsOnQ,
      timeSpentMs: Math.max(800, Date.now() - (lessonSession.questionStartMs || Date.now())),
      hintsUsed: lessonSession.hintsOnQ || 0,
      difficulty: lessonDiff,
      misconception: isCorrect ? null : `${conceptId}_quiz`,
      userAnswer: Array.isArray(q.options) ? q.options[selectedOption] || '' : String(selectedOption),
      expectedAnswer: Array.isArray(q.options) ? q.options[q.correctIndex] || '' : ''
    });

    const fbBox = document.getElementById('lesson-feedback-box');
    const fbTitle = document.getElementById('lesson-feedback-title');
    const fbText = document.getElementById('lesson-feedback-text');

    if (isCorrect) {
      lessonSession.checked = true;
      state = telemetryRes.state;
      renderLessonStep();
      setMascot('lesson-mascot-slot', 'happy', true);
      document.getElementById('lesson-mascot-bubble').textContent = 'Awesome job! That is spot on!';
      fbBox.className = 'feedback-banner banner-correct';
      fbTitle.textContent = 'Correct! +10 XP 🎉';
      fbText.textContent = q.explanation;
      fbBox.classList.remove('hidden');

      playTone('correct');
      launchConfetti();
      showFloatingXp(10);
      const res = L.awardXp(state, 10);
      commitState(res.state);
      saveProgress();
      document.getElementById('lesson-xp-count').textContent = String(state.xp);
      if (telemetryRes.crossedMastered) {
        showToast(`Mastered ${telemetryRes.nextAnalysis.title} (${telemetryRes.nextAnalysis.masteryScore}%)!`);
      } else if (res.newlyUnlocked.length) {
        showToast('Badge unlocked! Check Achievements!');
      }
    } else {
      lessonSession.mistakes += 1;
      playTone('wrong');
      const nextState = L.deductHeart(telemetryRes.state);
      commitState(nextState);
      document.getElementById('lesson-hearts-count').textContent = String(state.hearts);

      setMascot('lesson-mascot-slot', 'confused', true);
      document.getElementById('lesson-mascot-bubble').textContent = "Don't worry! Check the hint and try again!";

      const opts = document.querySelectorAll('#lesson-options .quiz-option-btn');
      if (opts[selectedOption]) opts[selectedOption].classList.add('wrong');

      fbBox.className = 'feedback-banner banner-wrong';
      fbTitle.textContent = 'Not quite! -1 ❤️';
      fbText.textContent = `Hint: ${q.hint}`;
      fbBox.classList.remove('hidden');

      if (state.hearts <= 0) {
        openOutOfHeartsModal();
      }
    }
  }

  function handleContinueLesson() {
    const { lesson, questionIdx, mistakes } = lessonSession;
    if (!lesson) return;

    if (questionIdx + 1 < lesson.questions.length) {
      lessonSession.questionIdx += 1;
      lessonSession.selectedOption = null;
      lessonSession.checked = false;
      lessonSession.questionStartMs = Date.now();
      lessonSession.attemptsOnQ = 0;
      lessonSession.hintsOnQ = 0;
      saveProgress();
      renderLessonStep(true);
    } else {
      const result = L.completeLesson(state, lesson.id, { mistakes });
      commitState(result.state);
      saveProgress(result.state.currentLessonIndex, result.state.xp);
      playTone('levelup');
      launchConfetti();
      showFloatingXp(result.xpEarned);

      const rewards = [`💎 +${result.xpEarned} XP`];
      if (result.isPerfect && !result.alreadyCompleted) rewards.push('⭐ Perfect Lesson Bonus!');
      if (result.leveledUp) rewards.push(`🚀 Level Up: ${result.newLevel.title}!`);
      result.newlyUnlocked.forEach((id) => {
        const ach = L.ACHIEVEMENTS.find((a) => a.id === id);
        if (ach) rewards.push(`🏆 ${ach.title}`);
      });

      const nextId = L.getNextLessonId(state);
      toggleMascotGoggles('lesson-mascot-slot', true);
      openModal({
        emotion: 'celebrate',
        title: result.leveledUp ? `Level Up! ${result.newLevel.title}` : 'Lesson Complete!',
        body: `You completed "${lesson.title}" with ${mistakes === 0 ? 'zero mistakes!' : `${mistakes} mistake${mistakes === 1 ? '' : 's'}.`}`,
        rewards,
        actions: [
          {
            label: 'Back to Map',
            cls: 'btn-secondary',
            onClick: () => {
              closeModal();
              navigateTo('map');
            }
          },
          {
            label: 'Next Lesson →',
            cls: 'btn-primary',
            onClick: () => {
              closeModal();
              startLesson(nextId);
            }
          }
        ]
      });
    }
  }

  function openOutOfHeartsModal() {
    const completed = state.completedLessons || [];
    const reviewId = completed[0] || 'm8_l1';
    openModal({
      emotion: 'confused',
      title: 'Out of Hearts!',
      body: 'Take a break and review your lessons or solve a practice challenge to restore hearts!',
      rewards: ['❤️ 0 / 5 Remaining'],
      actions: [
        {
          label: 'Practice Challenges',
          cls: 'btn-secondary',
          onClick: () => {
            closeModal();
            navigateTo('practice');
          }
        },
        {
          label: 'Review Completed Lesson (+1 ❤️)',
          cls: 'btn-success',
          onClick: () => {
            closeModal();
            if (completed.length > 0) {
              startLesson(reviewId);
            } else {
              commitState(L.restoreHearts(state, 5));
              showToast('Hearts restored for your fresh start!');
            }
          }
        }
      ]
    });
  }

  // =========================================================================
  // SIMULATORS (1: FLOWCHART, 2: FOR-LOOP, 3: TRAFFIC LIGHT, 4: ELIF, 5: NESTED MATRIX)
  // =========================================================================
  function stopAllSimTimers() {
    clearInterval(sim1State.timer);
    clearInterval(sim2State.timer);
    clearInterval(sim3State.timer);
    clearInterval(sim4State.timer);
    clearInterval(sim5State.timer);
    sim1State.timer = null;
    sim2State.timer = null;
    sim3State.timer = null;
    sim4State.timer = null;
    sim5State.timer = null;
    if (typeof stopHeroLogoLoop === 'function') {
      stopHeroLogoLoop();
    }
  }

  function renderCodeLines(containerId, lines, activeLineNo) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = lines
      .map((text, idx) => {
        const ln = idx + 1;
        const activeCls = ln === activeLineNo ? 'active-line' : '';
        return `
          <div class="code-line-row ${activeCls}">
            <span class="code-ln tabular-nums">${ln}</span>
            <span>${L.highlightPython(text)}</span>
          </div>
        `;
      })
      .join('');
  }

  function renderActiveSimulator() {
    document.querySelectorAll('[data-sim-tab]').forEach((tab) => {
      const isActive = tab.getAttribute('data-sim-tab') === activeSimTab;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    document.getElementById('sim-panel-flowchart').classList.toggle('hidden', activeSimTab !== 'flowchart');
    document.getElementById('sim-panel-forloop').classList.toggle('hidden', activeSimTab !== 'forloop');
    document.getElementById('sim-panel-traffic').classList.toggle('hidden', activeSimTab !== 'traffic');
    document.getElementById('sim-panel-elifchain')?.classList.toggle('hidden', activeSimTab !== 'elifchain');
    document.getElementById('sim-panel-nestedgrid')?.classList.toggle('hidden', activeSimTab !== 'nestedgrid');

    if (activeSimTab === 'flowchart') renderSim1();
    else if (activeSimTab === 'forloop') renderSim2();
    else if (activeSimTab === 'traffic') renderSim3();
    else if (activeSimTab === 'elifchain') renderSim4();
    else renderSim5();
  }

  // --- SIMULATOR 1: DECISION FLOWCHART ---
  function renderSim1() {
    const res = L.evaluateDecisionFlowchart(sim1State.age, 18);
    const step = sim1State.stepIdx >= 0 ? res.steps[sim1State.stepIdx] : null;

    document.getElementById('sim1-age-display').textContent = String(res.age);
    document.getElementById('sim1-age-slider').value = String(Math.min(40, Math.max(5, res.age)));
    document.getElementById('sim1-age-input').value = String(res.age);
    document.getElementById('fc-decision-label').textContent = `age (${res.age}) >= 18?`;

    const badge = document.getElementById('sim1-bool-badge');
    badge.textContent = `Condition: ${res.isEligible ? 'True' : 'False'}`;
    badge.className = `sim-status-chip ${res.isEligible ? 'chip-true' : 'chip-false'}`;

    document.getElementById('fc-node-start').classList.toggle('glow-active', step?.activeNode === 'start');
    document.getElementById('fc-node-decision').classList.toggle('glow-active', step?.activeNode === 'decision');
    document.getElementById('fc-node-yes').classList.toggle('glow-active', step?.activeNode === 'yes_node');
    document.getElementById('fc-node-no').classList.toggle('glow-active', step?.activeNode === 'no_node');

    document.getElementById('fc-branch-yes').classList.toggle('branch-active-yes', step?.activeBranch === 'yes');
    document.getElementById('fc-branch-no').classList.toggle('branch-active-no', step?.activeBranch === 'no');

    const lines = [
      `age = ${res.age}`,
      'if age >= 18:',
      '    print("Eligible")',
      'else:',
      '    print("Not Eligible")'
    ];
    renderCodeLines('sim1-code-lines', lines, step ? step.codeLine : 0);

    document.getElementById('sim1-output').textContent = step && step.output ? step.output : '—';
    document.getElementById('sim1-explain').textContent = step
      ? step.explanation
      : `Ready with age = ${res.age}. Click Run Simulation or Step to execute.`;
  }

  function runSim1() {
    clearInterval(sim1State.timer);
    sim1State.stepIdx = 0;
    renderSim1();
    playTone('click');
    sim1State.timer = setInterval(() => {
      if (sim1State.stepIdx < 2) {
        sim1State.stepIdx++;
        renderSim1();
      } else {
        clearInterval(sim1State.timer);
        sim1State.timer = null;
        playTone('correct');
      }
    }, 650);
  }

  // --- SIMULATOR 2: FOR-LOOP VISUALIZER ---
  function rebuildSim2Data() {
    const s = document.getElementById('sim2-start').value;
    const e = document.getElementById('sim2-end').value;
    const st = document.getElementById('sim2-step').value;
    sim2State.data = L.generateForLoopSteps(s, e, st);
    sim2State.stepIdx = 0;
  }

  function renderSim2() {
    if (!sim2State.data) rebuildSim2Data();
    const data = sim2State.data;
    const step = data.steps[sim2State.stepIdx] || data.steps[0];

    document.getElementById('sim2-iter-badge').textContent = `Iteration: ${step.iteration}`;
    document.getElementById('sim2-var-i').textContent = step.currentValue !== null ? String(step.currentValue) : '—';
    document.getElementById('sim2-progress-label').textContent = `${step.iteration} / ${data.values.length}`;

    const pct = data.values.length > 0 ? Math.round((step.iteration / data.values.length) * 100) : 0;
    document.getElementById('sim2-progress-bar').style.width = `${pct}%`;

    const track = document.getElementById('sim2-track');
    if (data.values.length === 0) {
      track.innerHTML = '<span class="muted-text">Empty range — 0 iterations generated.</span>';
    } else {
      track.innerHTML = data.values
        .map((v, idx) => {
          const isCurr = idx === step.activeIndex;
          const isVisited = idx < step.activeIndex;
          const cls = isCurr ? 'current' : isVisited ? 'visited' : '';
          const arrow = idx < data.values.length - 1 ? '<span class="loop-arrow-sep">→</span>' : '';
          return `<span class="loop-num-box ${cls}">${v}</span>${arrow}`;
        })
        .join('');
    }

    const lines = [
      `for i in range(${data.start}, ${data.end}, ${data.step}):`,
      '    print(i)'
    ];
    renderCodeLines('sim2-code-lines', lines, step.codeLine);
    document.getElementById('sim2-output').textContent = step.output.length ? step.output.join('\n') : '—';
    document.getElementById('sim2-explain').textContent = step.explanation;
  }

  // --- SIMULATOR 3: TRAFFIC LIGHT ---
  function rebuildSim3Data() {
    sim3State.data = L.generateTrafficLightSteps(sim3State.ctrl, sim3State.target);
    sim3State.stepIdx = 0;
  }

  function renderSim3() {
    if (!sim3State.data) rebuildSim3Data();
    const data = sim3State.data;
    const step = data.steps[sim3State.stepIdx] || data.steps[0];

    document.getElementById('sim3-iter-badge').textContent = `Iteration: ${step.iteration}`;
    document.getElementById('sim3-current-light').textContent = step.currentLight || 'Idle';
    document.getElementById('sim3-current-action').textContent =
      step.action === 'break' ? 'BREAK (Stopped)' :
      step.action === 'continue' ? 'CONTINUE (Skipped)' :
      step.action === 'pass' ? 'PASS (No-op)' :
      step.action === 'print' ? 'Printed' :
      step.action === 'stopped' ? 'Terminated' : 'Ready';

    document.getElementById('tl-red').classList.toggle('lit-red', step.currentLight === 'Red');
    document.getElementById('tl-yellow').classList.toggle('lit-yellow', step.currentLight === 'Yellow');
    document.getElementById('tl-green').classList.toggle('lit-green', step.currentLight === 'Green');

    document.querySelectorAll('[data-tl-ctrl]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-tl-ctrl') === sim3State.ctrl);
    });

    const lines =
      sim3State.ctrl === 'none'
        ? ['for light in ["Red", "Yellow", "Green"]:', '    print(light)']
        : [
            'for light in ["Red", "Yellow", "Green"]:',
            `    if light == "${sim3State.target}":`,
            `        ${sim3State.ctrl}`,
            '    print(light)'
          ];
    renderCodeLines('sim3-code-lines', lines, step.codeLine);
    document.getElementById('sim3-output').textContent = step.output.length ? step.output.join('\n') : '—';
    document.getElementById('sim3-explain').textContent = step.explanation;
  }

  // --- SIMULATOR 4: ELIF CHAIN GRADE ROUTER ---
  function renderSim4() {
    const res = L.evaluateElifChain(sim4State.score);
    const step = sim4State.stepIdx >= 0 ? res.steps[Math.min(sim4State.stepIdx, res.steps.length - 1)] : null;

    const scoreDisplay = document.getElementById('sim4-score-display');
    const scoreSlider = document.getElementById('sim4-score-slider');
    const scoreInput = document.getElementById('sim4-score-input');
    const badge = document.getElementById('sim4-grade-badge');
    if (scoreDisplay) scoreDisplay.textContent = String(res.score);
    if (scoreSlider) scoreSlider.value = String(res.score);
    if (scoreInput) scoreInput.value = String(res.score);
    if (badge) {
      badge.textContent = step && step.output ? `${res.grade}` : `Score: ${res.score}`;
      badge.className = `sim-status-chip ${step && step.output ? 'chip-true' : 'chip-info'} tabular-nums`;
    }

    const rungOrder = ['if_a', 'elif_b', 'elif_c', 'else_p'];
    const activeIdx = step && step.activeRung ? rungOrder.indexOf(step.activeRung) : -1;
    rungOrder.forEach((rungId, idx) => {
      const el = document.getElementById(`elif-rung-${rungId}`);
      if (!el) return;
      const isMatched = Boolean(step && step.matchedRung === rungId);
      const isChecking = Boolean(step && step.activeRung === rungId && !isMatched);
      const isSkipped = Boolean(
        step &&
          ((activeIdx > idx) || (step.matchedRung && rungOrder.indexOf(step.matchedRung) < idx))
      );
      el.classList.toggle('matched', isMatched);
      el.classList.toggle('checking', isChecking);
      el.classList.toggle('skipped', isSkipped);
    });

    const lines = [
      `score = ${res.score}`,
      'if score >= 90:',
      '    print("Grade A 🌟")',
      'elif score >= 75:',
      '    print("Grade B 👍")',
      'elif score >= 50:',
      '    print("Grade C 💪")',
      'else:',
      '    print("Keep Practicing 🐍")'
    ];
    const activeLine = step
      ? step.matchedRung
        ? step.codeLine + 1
        : step.codeLine
      : 0;
    renderCodeLines('sim4-code-lines', lines, activeLine);
    document.getElementById('sim4-output').textContent = step && step.output ? step.output : '—';
    document.getElementById('sim4-explain').textContent = step
      ? step.explanation
      : `Ready with score = ${res.score}. Click Trace Chain or Step to watch Python check each branch.`;
  }

  function runSim4() {
    clearInterval(sim4State.timer);
    const res = L.evaluateElifChain(sim4State.score);
    sim4State.stepIdx = 0;
    renderSim4();
    playTone('click');
    sim4State.timer = setInterval(() => {
      if (sim4State.stepIdx < res.steps.length - 1) {
        sim4State.stepIdx++;
        renderSim4();
      } else {
        clearInterval(sim4State.timer);
        sim4State.timer = null;
        playTone('correct');
      }
    }, 580);
  }

  // --- SIMULATOR 5: NESTED LOOP MATRIX LAB ---
  function rebuildSim5Data() {
    const r = document.getElementById('sim5-rows')?.value ?? sim5State.rows;
    const c = document.getElementById('sim5-cols')?.value ?? sim5State.cols;
    sim5State.data = L.generateNestedLoopSteps(r, c);
    sim5State.rows = sim5State.data.rows;
    sim5State.cols = sim5State.data.cols;
    sim5State.stepIdx = 0;
  }

  function renderSim5() {
    if (!sim5State.data) rebuildSim5Data();
    const data = sim5State.data;
    const step = data.steps[sim5State.stepIdx] || data.steps[0];

    document.getElementById('sim5-iter-badge').textContent = `Cell: ${step.iteration} / ${data.totalCells}`;
    document.getElementById('sim5-var-row').textContent = step.row !== null ? String(step.row) : '—';
    document.getElementById('sim5-var-col').textContent = step.col !== null ? String(step.col) : '—';

    const pct = data.totalCells > 0 ? Math.round((step.iteration / data.totalCells) * 100) : 0;
    document.getElementById('sim5-progress-bar').style.width = `${pct}%`;

    const matrixEl = document.getElementById('sim5-matrix');
    if (matrixEl) {
      matrixEl.style.gridTemplateColumns = `repeat(${data.cols}, minmax(0, 1fr))`;
      const visitedSet = new Set(step.visitedCells || []);
      const cells = [];
      for (let r = 0; r < data.rows; r++) {
        for (let c = 0; c < data.cols; c++) {
          const key = `${r},${c}`;
          const isCurr = step.row === r && step.col === c;
          const isVisited = !isCurr && visitedSet.has(key);
          const cls = isCurr ? 'current' : isVisited ? 'visited' : '';
          cells.push(`<div class="matrix-cell ${cls}" data-cell="${key}">(${r}, ${c})</div>`);
        }
      }
      matrixEl.innerHTML = cells.join('');
    }

    const lines = [
      `for row in range(${data.rows}):`,
      `    for col in range(${data.cols}):`,
      '        print(row, col)'
    ];
    renderCodeLines('sim5-code-lines', lines, step.codeLine);
    document.getElementById('sim5-output').textContent = step.output.length ? step.output.join('  ') : '—';
    document.getElementById('sim5-explain').textContent = step.explanation;
  }

  // =========================================================================
  // PRACTICE CHALLENGES RENDERER
  // =========================================================================
  function renderPractice() {
    const solvedSet = new Set(state.completedChallenges || []);
    const grid = document.getElementById('practice-grid');
    const filtered =
      practiceDiffFilter === 'All'
        ? L.CHALLENGES
        : L.CHALLENGES.filter((c) => c.difficulty === practiceDiffFilter);

    setMascot('practice-mascot-slot', 'thinking', false);
    const practiceBubble = document.getElementById('practice-mascot-bubble');
    if (practiceBubble) {
      practiceBubble.textContent =
        practiceDiffFilter === 'All'
          ? 'Hmm... let’s trace each Python line and predict the output!'
          : `Thinking through ${practiceDiffFilter} challenges — trace each step carefully!`;
    }

    grid.innerHTML = filtered
      .map((ch) => {
        const isSolved = solvedSet.has(ch.id);
        const diffIcon = ch.difficulty === 'Easy' ? '🟢' : ch.difficulty === 'Medium' ? '🟡' : '🔴';
        return `
          <div class="game-card challenge-card" data-challenge-id="${ch.id}">
            <div class="challenge-meta-row">
              <span>${diffIcon} ${ch.difficulty} · ${L.escapeHtml(ch.topic)}</span>
              <span class="xp-reward-tag tabular-nums">${isSolved ? '✓ Solved' : `+${ch.xp} XP`}</span>
            </div>
            <h3>${L.escapeHtml(ch.prompt)}</h3>
            <pre class="code-block compact-code"><code>${L.highlightPython(ch.code)}</code></pre>
            <div class="quiz-options">
              ${ch.options
                .map(
                  (opt, idx) => `
                  <button type="button" class="quiz-option-btn" data-ch-opt="${idx}">
                    <span>${L.escapeHtml(opt)}</span>
                  </button>
                `
                )
                .join('')}
            </div>
            <div class="feedback-banner hidden" data-ch-feedback></div>
          </div>
        `;
      })
      .join('');

    grid.querySelectorAll('.challenge-card').forEach((card) => {
      const chId = card.getAttribute('data-challenge-id');
      const challenge = L.CHALLENGES.find((c) => c.id === chId);
      const fb = card.querySelector('[data-ch-feedback]');
      if (!practiceTracker.has(chId)) {
        practiceTracker.set(chId, { startMs: Date.now(), attempts: 0 });
      }

      card.querySelectorAll('[data-ch-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-ch-opt'));
          const isCorrect = idx === challenge.correctIndex;
          const track = practiceTracker.get(chId) || { startMs: Date.now(), attempts: 0 };
          track.attempts += 1;
          const elapsed = Math.max(1000, Date.now() - track.startMs);
          practiceTracker.set(chId, track);

          card.querySelectorAll('[data-ch-opt]').forEach((b) => b.classList.remove('correct', 'wrong'));

          const conceptId = L.getConceptIdForChallenge(challenge.id);
          const diffTier =
            challenge.difficulty === 'Hard' ? 'Advanced' : challenge.difficulty === 'Medium' ? 'Intermediate' : 'Easy';

          if (isCorrect) {
            btn.classList.add('correct');
            fb.className = 'feedback-banner banner-correct';
            fb.innerHTML = `<div class="challenge-celebrate-row"><span class="mini-goggles-python" aria-hidden="true">${createMascotSvg('celebrate', false, true)}</span><div><strong>Correct!</strong> <p>${L.escapeHtml(challenge.explanation)}</p></div></div>`;
            fb.classList.remove('hidden');

            const res = L.solveChallenge(state, challenge.id, challenge.xp, true);
            const tel = L.recordLearningAttempt(res.state, {
              conceptId,
              subtopic: challenge.topic,
              itemId: challenge.id,
              source: 'challenge',
              prompt: challenge.prompt,
              isCorrect: true,
              attemptsUsed: track.attempts,
              timeSpentMs: elapsed,
              difficulty: diffTier,
              userAnswer: challenge.options[idx],
              expectedAnswer: challenge.options[challenge.correctIndex]
            });
            commitState(tel.state);
            playTone('correct');
            showFloatingXp(res.xpEarned);
            setMascot('practice-mascot-slot', 'happy', false, true);
            const practiceBubble = document.getElementById('practice-mascot-bubble');
            if (practiceBubble) {
              practiceBubble.textContent = `Spot on! Awesome work on ${challenge.topic}!`;
            }
            if (res.leveledUp || tel.crossedMastered) launchConfetti();
            if (tel.crossedMastered) {
              showToast(`Mastered ${tel.nextAnalysis.title}!`);
            }
          } else {
            btn.classList.add('wrong');
            fb.className = 'feedback-banner banner-wrong';
            fb.innerHTML = `<strong>Try again!</strong> <p>Trace each line carefully and check loop bounds.</p>`;
            fb.classList.remove('hidden');
            setMascot('practice-mascot-slot', 'confused', false);
            const practiceBubble = document.getElementById('practice-mascot-bubble');
            if (practiceBubble) {
              practiceBubble.textContent = 'Hmm, trace the variables line by line and try again!';
            }

            const res = L.solveChallenge(state, challenge.id, challenge.xp, false);
            const tel = L.recordLearningAttempt(res.state, {
              conceptId,
              subtopic: challenge.topic,
              itemId: challenge.id,
              source: 'challenge',
              prompt: challenge.prompt,
              isCorrect: false,
              attemptsUsed: track.attempts,
              timeSpentMs: elapsed,
              difficulty: diffTier,
              misconception: `${conceptId}_challenge_miss`,
              userAnswer: challenge.options[idx],
              expectedAnswer: challenge.options[challenge.correctIndex]
            });
            commitState(tel.state);
            playTone('wrong');
          }
        });
      });
    });
  }

  // =========================================================================
  // PLAYGROUND RENDERER
  // =========================================================================
  function renderPlayground() {
    const presetsEl = document.getElementById('playground-presets');
    const editor = document.getElementById('pg-editor');

    if (!editor.value.trim()) {
      editor.value = L.PLAYGROUND_PRESETS[0].code;
    }

    presetsEl.innerHTML = L.PLAYGROUND_PRESETS.map(
      (p) => `<button type="button" class="btn-chip" data-pg-preset="${p.id}">${L.escapeHtml(p.label)}</button>`
    ).join('');

    presetsEl.querySelectorAll('[data-pg-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = L.PLAYGROUND_PRESETS.find((p) => p.id === btn.getAttribute('data-pg-preset'));
        if (preset) {
          editor.value = preset.code;
          runPlaygroundCode();
        }
      });
    });
  }

  function runPlaygroundCode() {
    const editor = document.getElementById('pg-editor');
    const outEl = document.getElementById('pg-output');
    const statusEl = document.getElementById('pg-status');
    const result = L.runPythonSnippet(editor.value);

    if (result.ok) {
      outEl.classList.remove('error');
      outEl.textContent = result.output.length ? result.output.join('\n') : '(Program finished with no output)';
      statusEl.textContent = 'Executed successfully';
      playTone('click');
    } else {
      outEl.classList.add('error');
      const partial = result.output.length ? result.output.join('\n') + '\n' : '';
      outEl.textContent = partial + 'Error: ' + result.error;
      statusEl.textContent = 'Syntax / Runtime error';
      playTone('wrong');
    }
  }

  // =========================================================================
  // ACHIEVEMENTS, LEADERBOARD, PROFILE & SETTINGS
  // =========================================================================
  function renderAchievements() {
    const unlockedSet = new Set(state.unlockedAchievements || []);
    document.getElementById('ach-unlocked-count').textContent = `${unlockedSet.size} / ${L.ACHIEVEMENTS.length}`;

    const metrics = {
      lessons: (state.completedLessons || []).length,
      streak: state.streak || 0,
      xp: state.xp || 0,
      perfectLessons: (state.perfectLessons || []).length,
      challenges: (state.completedChallenges || []).length
    };

    document.getElementById('achievements-grid').innerHTML = L.ACHIEVEMENTS.map((ach) => {
      const unlocked = unlockedSet.has(ach.id);
      const val = Math.min(ach.target, metrics[ach.metric] || 0);
      const pct = Math.round((val / ach.target) * 100);
      return `
        <div class="game-card achievement-card ${unlocked ? 'unlocked' : 'locked'}">
          <div class="card-row-between">
            <span class="ach-icon-box">${ACH_ICONS[ach.icon] || '🏅'}</span>
            <span class="xp-reward-tag tabular-nums">${unlocked ? '✓ Unlocked' : `${val} / ${ach.target}`}</span>
          </div>
          <h3>${L.escapeHtml(ach.title)}</h3>
          <p class="muted-text small-text">${L.escapeHtml(ach.description)}</p>
          <div class="progress-track">
            <div class="progress-fill ${unlocked ? 'progress-green' : 'progress-purple'}" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderLeaderboard() {
    const rows = [
      ...L.LEADERBOARD_PEERS,
      { id: 'user', name: `${state.userName} (You)`, avatar: state.avatar, xp: state.xp, streak: state.streak, isUser: true }
    ].sort((a, b) => b.xp - a.xp);

    document.getElementById('leaderboard-list').innerHTML = rows
      .map(
        (r, i) => `
        <div class="lb-row ${r.isUser ? 'is-user' : ''}">
          <div class="lb-left">
            <span class="lb-rank tabular-nums">#${i + 1}</span>
            <span style="font-size: 1.4rem;">${AVATAR_EMOJI[r.avatar] || '🐍'}</span>
            <div>
              <strong>${L.escapeHtml(r.name)}</strong>
              <div class="muted-text small-text">🔥 ${r.streak}-day streak</div>
            </div>
          </div>
          <strong class="tabular-nums">💎 ${r.xp} XP</strong>
        </div>
      `
      )
      .join('');
  }

  function renderProfile() {
    const lvl = L.calculateLevel(state.xp);
    document.getElementById('profile-avatar-large').textContent = AVATAR_EMOJI[state.avatar] || '🐍';
    document.getElementById('profile-display-name').textContent = state.userName;
    document.getElementById('profile-level-title').textContent = `Level ${lvl.level} · ${lvl.title}`;
    document.getElementById('profile-level-bar').style.width = `${lvl.progressPercent}%`;
    document.getElementById('profile-level-next').textContent =
      lvl.xpToNext > 0 ? `${lvl.xpToNext} XP to ${lvl.nextTitle}` : 'Maximum Level Reached!';

    document.getElementById('profile-name-input').value = state.userName;
    const expSelect = document.getElementById('profile-exp-select');
    if (expSelect) expSelect.value = state.experienceLevel || 'beginner';
    document.querySelectorAll('.avatar-opt').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-avatar') === state.avatar);
    });

    document.getElementById('prof-stat-xp').textContent = String(state.xp);
    document.getElementById('prof-stat-lessons').textContent = `${(state.completedLessons || []).length} / 26`;
    document.getElementById('prof-stat-streak').textContent = `${state.streak} days`;
    document.getElementById('prof-stat-challenges').textContent = `${(state.completedChallenges || []).length} / ${L.CHALLENGES.length}`;

    const unlockedSet = new Set(state.unlockedAchievements || []);
    document.getElementById('profile-badges-preview').innerHTML = L.ACHIEVEMENTS.slice(0, 4)
      .map(
        (ach) => `
        <div class="mini-badge-tile ${unlockedSet.has(ach.id) ? '' : 'locked'}">
          <span class="mini-badge-icon">${ACH_ICONS[ach.icon] || '🏅'}</span>
          <span>${L.escapeHtml(ach.title)}</span>
        </div>
      `
      )
      .join('');
  }

  function renderSettings() {
    updateSoundToggleUi();
    document.getElementById('setting-dark-toggle').setAttribute('aria-checked', state.settings.darkMode ? 'true' : 'false');
    document.getElementById('setting-motion-toggle').setAttribute('aria-checked', state.settings.reducedMotion ? 'true' : 'false');
    document.getElementById('setting-daily-goal').value = String(state.dailyGoalTarget || 3);
  }

  // =========================================================================
  // MODAL HELPER
  // =========================================================================
  function openModal({ emotion = 'celebrate', title, body, rewards = [], actions = [] }) {
    setMascot('modal-mascot-slot', emotion, emotion !== 'celebrate', emotion === 'celebrate');
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').textContent = body;
    document.getElementById('modal-rewards').innerHTML = rewards
      .map((r) => `<span class="reward-chip">${L.escapeHtml(r)}</span>`)
      .join('');

    const actionsEl = document.getElementById('modal-actions');
    actionsEl.innerHTML = '';
    actions.forEach((act) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn-3d ${act.cls || 'btn-primary'}`;
      btn.textContent = act.label;
      btn.addEventListener('click', act.onClick);
      actionsEl.appendChild(btn);
    });

    document.getElementById('modal-overlay').classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modal-overlay').classList.add('hidden');
  }

  // =========================================================================
  // EVENT WIRING & INITIALIZATION
  // =========================================================================
  function syncWelcomeFormFromState() {
    const nameInput = document.getElementById('welcome-name-input');
    if (nameInput) {
      nameInput.value = welcomeDraft.userName;
    }
    const existingBtn = document.getElementById('btn-existing-account');
    if (existingBtn) {
      existingBtn.classList.toggle('hidden', !state.onboarded);
    }
    document.querySelectorAll('[data-welcome-avatar]').forEach((btn) => {
      const isActive = btn.getAttribute('data-welcome-avatar') === welcomeDraft.avatar;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-checked', isActive ? 'true' : 'false');
    });
    document.querySelectorAll('[data-welcome-exp]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-welcome-exp') === welcomeDraft.experienceLevel);
    });
    document.querySelectorAll('[data-welcome-goal]').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.getAttribute('data-welcome-goal')) === Number(welcomeDraft.dailyGoalTarget));
    });
    updateWelcomeSpeechBubble();
  }

  function updateWelcomeSpeechBubble() {
    const bubble = document.getElementById('welcome-speech-bubble');
    if (!bubble) return;
    const cleanName = (welcomeDraft.userName || '').trim();
    const avatarEmoji = AVATAR_EMOJI[welcomeDraft.avatar] || '🐍';
    bubble.textContent = cleanName
      ? `Hi ${cleanName}! ${avatarEmoji} Ready to explore Python?`
      : `Hi! I'm Pybie — choose your profile to begin!`;
  }

  function enterApp(targetView = 'dashboard', applyDraft = false) {
    if (applyDraft) {
      const nameInput = document.getElementById('welcome-name-input');
      const cleanName = (welcomeDraft.userName || (nameInput ? nameInput.value : '') || '').trim();
      if (!cleanName) {
        if (nameInput) nameInput.focus();
        showToast('Please enter your name to set up your profile!');
        return false;
      }
      welcomeDraft.userName = cleanName;
      const updated = L.applyOnboardingProfile(state, {
        userName: cleanName,
        avatar: welcomeDraft.avatar,
        experienceLevel: welcomeDraft.experienceLevel,
        dailyGoalTarget: welcomeDraft.dailyGoalTarget,
        startFresh: !state.onboarded
      });
      commitState(updated);
    } else {
      commitState({ ...state, onboarded: true });
    }
    document.getElementById('welcome-screen').classList.add('hidden');
    stopWelcomeLogoLoop();
    stopWelcomeFlowLoop();
    document.getElementById('app-shell').classList.remove('hidden');
    navigateTo(targetView);
    return true;
  }

  function reopenWelcomeSetup() {
    welcomeDraft = {
      userName: state.userName && state.userName !== 'Learner' ? state.userName : '',
      avatar: state.avatar || 'hoodie',
      experienceLevel: state.experienceLevel || 'beginner',
      dailyGoalTarget: state.dailyGoalTarget || 3
    };
    syncWelcomeFormFromState();
    document.getElementById('app-shell').classList.add('hidden');
    document.getElementById('welcome-screen').classList.remove('hidden');
    stopDailyChallengeTimers();
    stopMapWaterfallLoop();
    startWelcomeLogoLoop();
  }

  function dismissLoadingScreen(immediate = false) {
    const loader = document.getElementById('app-loading-screen');
    if (!loader) return;
    if (immediate) {
      loader.classList.add('is-done');
      return;
    }
    setTimeout(() => {
      loader.classList.add('is-done');
    }, 1150);
  }

  function init() {
    applyThemeAndPrefs();
    updateHud();
    setMascot('welcome-mascot-slot', 'idle');
    syncWelcomeFormFromState();

    window.addEventListener('pagehide', () => saveProgress());
    window.addEventListener('beforeunload', () => saveProgress());

    // Support ?autostart=1 for automated testing or returning onboarded users
    const params = new URLSearchParams(window.location.search);
    const autostart = params.get('autostart') === '1';
    if (autostart || state.onboarded) {
      enterApp('dashboard', false);
    } else {
      startWelcomeLogoLoop();
    }

    dismissLoadingScreen(autostart || isReducedMotionEnabled());

    // Onboarding Profile Picker Events
    document.getElementById('welcome-name-input')?.addEventListener('input', (e) => {
      welcomeDraft.userName = e.target.value;
      updateWelcomeSpeechBubble();
    });

    document.querySelectorAll('[data-welcome-avatar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        welcomeDraft.avatar = btn.getAttribute('data-welcome-avatar');
        playTone('click');
        syncWelcomeFormFromState();
      });
    });

    document.querySelectorAll('[data-welcome-exp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        welcomeDraft.experienceLevel = btn.getAttribute('data-welcome-exp');
        playTone('click');
        syncWelcomeFormFromState();
      });
    });

    document.querySelectorAll('[data-welcome-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        welcomeDraft.dailyGoalTarget = Number(btn.getAttribute('data-welcome-goal')) || 3;
        playTone('click');
        syncWelcomeFormFromState();
      });
    });

    document.getElementById('welcome-profile-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!enterApp('dashboard', true)) return;
      playTone('correct');
      showToast(`Welcome, ${state.userName}! Your Python adventure starts now.`);
    });

    document.getElementById('btn-start-library')?.addEventListener('click', () => {
      if (!enterApp('library', true)) return;
      playTone('click');
      showToast(`Welcome to the Study Library, ${state.userName}!`);
    });

    document.getElementById('btn-existing-account')?.addEventListener('click', () => {
      if (!state.onboarded) {
        showToast('Set up your profile first to get started!');
        return;
      }
      playTone('click');
      enterApp('dashboard', false);
      showToast(`Welcome back, ${state.userName}!`);
    });

    // Sidebar / Mobile Nav / Quick Links
    document.querySelectorAll('.nav-item, .mnav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        playTone('click');
        navigateTo(btn.getAttribute('data-nav'));
      });
    });

    document.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playTone('click');
        navigateTo(btn.getAttribute('data-goto'));
      });
    });

    document.getElementById('brand-home-btn').addEventListener('click', () => navigateTo('dashboard'));
    document.getElementById('mobile-menu-btn').addEventListener('click', openMobileSidebar);
    document.getElementById('sidebar-close-btn').addEventListener('click', closeMobileSidebar);
    document.getElementById('sidebar-backdrop').addEventListener('click', closeMobileSidebar);
    document.getElementById('header-avatar-btn').addEventListener('click', () => navigateTo('profile'));
    document.getElementById('stat-streak-btn').addEventListener('click', () => navigateTo('achievements'));
    document.getElementById('stat-xp-btn').addEventListener('click', () => navigateTo('leaderboard'));
    document.getElementById('stat-hearts-btn').addEventListener('click', () => {
      if (state.hearts < L.MAX_HEARTS) openOutOfHeartsModal();
      else showToast('All 5 hearts are full!');
    });

    // Header toggles & Notifications
    document.getElementById('sound-toggle-header').addEventListener('click', () => {
      const nextSound = !L.isSoundEnabled();
      L.setSoundEnabled(nextSound);
      commitState({ ...state, settings: { ...state.settings, sound: nextSound } });
      if (nextSound) playTone('click');
      if (currentView === 'settings') renderSettings();
    });

    document.getElementById('theme-toggle-header').addEventListener('click', () => {
      commitState({ ...state, settings: { ...state.settings, darkMode: !state.settings.darkMode } });
      if (currentView === 'settings') renderSettings();
    });

    const notifBtn = document.getElementById('notif-btn');
    const notifPopover = document.getElementById('notif-popover');
    notifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isHidden = notifPopover.classList.toggle('hidden');
      notifBtn.setAttribute('aria-expanded', isHidden ? 'false' : 'true');
    });
    document.getElementById('notif-clear-btn').addEventListener('click', () => {
      const updated = (state.notifications || []).map((n) => ({ ...n, unread: false }));
      commitState({ ...state, notifications: updated });
    });
    document.addEventListener('click', (e) => {
      if (!notifPopover.classList.contains('hidden') && !e.target.closest('.notif-wrapper')) {
        notifPopover.classList.add('hidden');
        notifBtn.setAttribute('aria-expanded', 'false');
      }
    });

    // Lesson Controls
    document.getElementById('lesson-back-btn').addEventListener('click', () => navigateTo('map'));
    document.getElementById('lesson-hint-btn').addEventListener('click', () => {
      const q = lessonSession.lesson?.questions[lessonSession.questionIdx];
      if (!q) return;
      lessonSession.hintsOnQ = (lessonSession.hintsOnQ || 0) + 1;
      document.getElementById('lesson-hint-text').textContent = q.hint;
      document.getElementById('lesson-hint-box').classList.remove('hidden');
      setMascot('lesson-mascot-slot', 'thinking', true);
      document.getElementById('lesson-mascot-bubble').textContent = "Let's think through this hint step by step!";
    });
    document.getElementById('lesson-check-btn').addEventListener('click', handleCheckLessonAnswer);
    document.getElementById('lesson-continue-btn').addEventListener('click', handleContinueLesson);

    // Simulator Tab Switching
    document.querySelectorAll('[data-sim-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        stopAllSimTimers();
        activeSimTab = tab.getAttribute('data-sim-tab');
        renderActiveSimulator();
      });
    });

    // Simulator 1 Events
    const updateSim1Age = (val) => {
      sim1State.age = Number(val);
      sim1State.stepIdx = -1;
      renderSim1();
    };
    document.getElementById('sim1-age-slider').addEventListener('input', (e) => updateSim1Age(e.target.value));
    document.getElementById('sim1-age-input').addEventListener('input', (e) => updateSim1Age(e.target.value));
    document.querySelectorAll('[data-age-preset]').forEach((btn) => {
      btn.addEventListener('click', () => updateSim1Age(btn.getAttribute('data-age-preset')));
    });
    document.getElementById('sim1-run-btn').addEventListener('click', runSim1);
    document.getElementById('sim1-step-btn').addEventListener('click', () => {
      clearInterval(sim1State.timer);
      sim1State.stepIdx = sim1State.stepIdx < 2 ? sim1State.stepIdx + 1 : 0;
      renderSim1();
    });
    document.getElementById('sim1-reset-btn').addEventListener('click', () => {
      clearInterval(sim1State.timer);
      sim1State.stepIdx = -1;
      renderSim1();
    });

    // Simulator 2 Events
    ['sim2-start', 'sim2-end', 'sim2-step'].forEach((id) => {
      document.getElementById(id).addEventListener('change', () => {
        clearInterval(sim2State.timer);
        rebuildSim2Data();
        renderSim2();
      });
    });
    document.getElementById('sim2-play-btn').addEventListener('click', () => {
      clearInterval(sim2State.timer);
      if (!sim2State.data) rebuildSim2Data();
      if (sim2State.stepIdx >= sim2State.data.steps.length - 1) sim2State.stepIdx = 0;
      const delay = Number(document.getElementById('sim2-speed').value) || 750;
      sim2State.timer = setInterval(() => {
        if (sim2State.stepIdx < sim2State.data.steps.length - 1) {
          sim2State.stepIdx++;
          renderSim2();
        } else {
          clearInterval(sim2State.timer);
          sim2State.timer = null;
          playTone('correct');
        }
      }, delay);
    });
    document.getElementById('sim2-pause-btn').addEventListener('click', () => {
      clearInterval(sim2State.timer);
      sim2State.timer = null;
    });
    document.getElementById('sim2-prev-btn').addEventListener('click', () => {
      clearInterval(sim2State.timer);
      if (!sim2State.data) rebuildSim2Data();
      sim2State.stepIdx = Math.max(0, sim2State.stepIdx - 1);
      renderSim2();
    });
    document.getElementById('sim2-next-btn').addEventListener('click', () => {
      clearInterval(sim2State.timer);
      if (!sim2State.data) rebuildSim2Data();
      sim2State.stepIdx = Math.min(sim2State.data.steps.length - 1, sim2State.stepIdx + 1);
      renderSim2();
    });
    document.getElementById('sim2-reset-btn').addEventListener('click', () => {
      clearInterval(sim2State.timer);
      rebuildSim2Data();
      renderSim2();
    });

    // Simulator 3 Events
    document.querySelectorAll('[data-tl-ctrl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        clearInterval(sim3State.timer);
        sim3State.ctrl = btn.getAttribute('data-tl-ctrl');
        rebuildSim3Data();
        renderSim3();
      });
    });
    document.getElementById('sim3-target').addEventListener('change', (e) => {
      clearInterval(sim3State.timer);
      sim3State.target = e.target.value;
      rebuildSim3Data();
      renderSim3();
    });
    document.getElementById('sim3-start-btn').addEventListener('click', () => {
      clearInterval(sim3State.timer);
      if (!sim3State.data) rebuildSim3Data();
      if (sim3State.stepIdx >= sim3State.data.steps.length - 1) sim3State.stepIdx = 0;
      const delay = Number(document.getElementById('sim3-speed').value) || 850;
      sim3State.timer = setInterval(() => {
        if (sim3State.stepIdx < sim3State.data.steps.length - 1) {
          sim3State.stepIdx++;
          renderSim3();
        } else {
          clearInterval(sim3State.timer);
          sim3State.timer = null;
          playTone('correct');
        }
      }, delay);
    });
    document.getElementById('sim3-pause-btn').addEventListener('click', () => {
      clearInterval(sim3State.timer);
      sim3State.timer = null;
    });
    document.getElementById('sim3-next-btn').addEventListener('click', () => {
      clearInterval(sim3State.timer);
      if (!sim3State.data) rebuildSim3Data();
      sim3State.stepIdx = Math.min(sim3State.data.steps.length - 1, sim3State.stepIdx + 1);
      renderSim3();
    });
    document.getElementById('sim3-reset-btn').addEventListener('click', () => {
      clearInterval(sim3State.timer);
      rebuildSim3Data();
      renderSim3();
    });

    // Simulator 4 Events (Elif Grade Router)
    const updateSim4Score = (val) => {
      clearInterval(sim4State.timer);
      const parsed = Number(val);
      sim4State.score = Number.isFinite(parsed) ? Math.max(0, Math.min(100, Math.round(parsed))) : 82;
      sim4State.stepIdx = -1;
      renderSim4();
    };
    document.getElementById('sim4-score-slider')?.addEventListener('input', (e) => updateSim4Score(e.target.value));
    document.getElementById('sim4-score-input')?.addEventListener('input', (e) => updateSim4Score(e.target.value));
    document.querySelectorAll('[data-score-preset]').forEach((btn) => {
      btn.addEventListener('click', () => updateSim4Score(btn.getAttribute('data-score-preset')));
    });
    document.getElementById('sim4-run-btn')?.addEventListener('click', runSim4);
    document.getElementById('sim4-step-btn')?.addEventListener('click', () => {
      clearInterval(sim4State.timer);
      const res = L.evaluateElifChain(sim4State.score);
      sim4State.stepIdx = sim4State.stepIdx < res.steps.length - 1 ? sim4State.stepIdx + 1 : 0;
      renderSim4();
    });
    document.getElementById('sim4-reset-btn')?.addEventListener('click', () => {
      clearInterval(sim4State.timer);
      sim4State.stepIdx = -1;
      renderSim4();
    });

    // Simulator 5 Events (Nested Loop Matrix Lab)
    ['sim5-rows', 'sim5-cols'].forEach((id) => {
      document.getElementById(id)?.addEventListener('change', () => {
        clearInterval(sim5State.timer);
        rebuildSim5Data();
        renderSim5();
      });
    });
    document.getElementById('sim5-play-btn')?.addEventListener('click', () => {
      clearInterval(sim5State.timer);
      if (!sim5State.data) rebuildSim5Data();
      if (sim5State.stepIdx >= sim5State.data.steps.length - 1) sim5State.stepIdx = 0;
      const delay = Number(document.getElementById('sim5-speed').value) || 520;
      sim5State.timer = setInterval(() => {
        if (sim5State.stepIdx < sim5State.data.steps.length - 1) {
          sim5State.stepIdx++;
          renderSim5();
        } else {
          clearInterval(sim5State.timer);
          sim5State.timer = null;
          playTone('correct');
        }
      }, delay);
    });
    document.getElementById('sim5-pause-btn')?.addEventListener('click', () => {
      clearInterval(sim5State.timer);
      sim5State.timer = null;
    });
    document.getElementById('sim5-prev-btn')?.addEventListener('click', () => {
      clearInterval(sim5State.timer);
      if (!sim5State.data) rebuildSim5Data();
      sim5State.stepIdx = Math.max(0, sim5State.stepIdx - 1);
      renderSim5();
    });
    document.getElementById('sim5-next-btn')?.addEventListener('click', () => {
      clearInterval(sim5State.timer);
      if (!sim5State.data) rebuildSim5Data();
      sim5State.stepIdx = Math.min(sim5State.data.steps.length - 1, sim5State.stepIdx + 1);
      renderSim5();
    });
    document.getElementById('sim5-reset-btn')?.addEventListener('click', () => {
      clearInterval(sim5State.timer);
      rebuildSim5Data();
      renderSim5();
    });

    // Practice Filters
    document.querySelectorAll('#practice-diff-filters [data-diff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        practiceDiffFilter = btn.getAttribute('data-diff');
        document.querySelectorAll('#practice-diff-filters [data-diff]').forEach((b) =>
          b.classList.toggle('active', b === btn)
        );
        renderPractice();
      });
    });

    // Playground
    document.getElementById('pg-run-btn').addEventListener('click', runPlaygroundCode);
    document.getElementById('pg-clear-btn').addEventListener('click', () => {
      document.getElementById('pg-editor').value = '';
      document.getElementById('pg-output').textContent = 'Editor cleared.';
    });

    // Library Search, Mode Switch, Module Filter & Flashcards Controls
    document.querySelectorAll('#library-mode-tabs [data-lib-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        libraryState.mode = btn.getAttribute('data-lib-mode') || 'topics';
        libraryState.fcFlipped = false;
        libraryState.fcShowClue = false;
        playTone('click');
        renderLibrary();
      });
    });
    document.getElementById('library-search-input')?.addEventListener('input', (e) => {
      libraryState.query = e.target.value;
      libraryState.fcFlipped = false;
      libraryState.fcShowClue = false;
      renderLibrary();
    });
    document.querySelectorAll('#library-module-filters [data-lib-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        libraryState.moduleFilter = btn.getAttribute('data-lib-filter') || 'all';
        libraryState.fcFlipped = false;
        libraryState.fcShowClue = false;
        libraryState.fcOrderIds = null;
        playTone('click');
        renderLibrary();
      });
    });
    document.getElementById('flashcards-scope-btn')?.addEventListener('click', () => {
      libraryState.fcIncludeUpcoming = !libraryState.fcIncludeUpcoming;
      libraryState.fcFlipped = false;
      libraryState.fcShowClue = false;
      libraryState.fcActiveTopicId = null;
      playTone('click');
      renderLibrary();
    });
    document.getElementById('flashcards-shuffle-btn')?.addEventListener('click', () => {
      const readSet = new Set(state.readTopics || []);
      const filtered = L.filterLibraryTopics({
        moduleId: libraryState.moduleFilter,
        query: libraryState.query,
        readSet
      });
      const deckCards = L.generateFlashcardsFromTopics(filtered, state.flashcardProgress);
      const queue = L.getFlashcardSessionQueue(deckCards, libraryState.fcIncludeUpcoming);
      const ids = queue.map((c) => c.topicId);
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      libraryState.fcOrderIds = ids;
      libraryState.fcActiveTopicId = ids[0] || null;
      libraryState.fcFlipped = false;
      libraryState.fcShowClue = false;
      playTone('click');
      renderLibrary();
      showToast('Flashcard deck shuffled!');
    });
    document.getElementById('flashcards-reset-btn')?.addEventListener('click', () => {
      const readSet = new Set(state.readTopics || []);
      const filtered = L.filterLibraryTopics({
        moduleId: libraryState.moduleFilter,
        query: libraryState.query,
        readSet
      });
      const next = L.resetFlashcardSchedule(
        state,
        filtered.map((t) => t.id)
      );
      commitState(next);
      libraryState.fcOrderIds = null;
      libraryState.fcActiveTopicId = null;
      libraryState.fcFlipped = false;
      libraryState.fcShowClue = false;
      libraryState.fcIncludeUpcoming = false;
      playTone('click');
      renderLibrary();
      showToast('Spaced-repetition schedule reset for this deck.');
    });

    // Profile Form
    document.querySelectorAll('.avatar-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        commitState({ ...state, avatar: btn.getAttribute('data-avatar') });
        renderProfile();
      });
    });
    document.getElementById('profile-edit-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('profile-name-input');
      const expSelect = document.getElementById('profile-exp-select');
      const trimmed = input.value.trim();
      if (!trimmed) return;
      commitState({
        ...state,
        userName: trimmed,
        experienceLevel: expSelect ? expSelect.value : state.experienceLevel
      });
      renderProfile();
      showToast('Profile saved!');
    });
    document.getElementById('profile-reopen-onboarding-btn')?.addEventListener('click', () => {
      playTone('click');
      reopenWelcomeSetup();
    });

    // Settings
    document.getElementById('setting-sound-toggle').addEventListener('click', () => {
      const nextSound = !L.isSoundEnabled();
      L.setSoundEnabled(nextSound);
      commitState({ ...state, settings: { ...state.settings, sound: nextSound } });
      if (nextSound) playTone('click');
      renderSettings();
    });
    document.getElementById('setting-dark-toggle').addEventListener('click', () => {
      commitState({ ...state, settings: { ...state.settings, darkMode: !state.settings.darkMode } });
      renderSettings();
    });
    document.getElementById('setting-motion-toggle').addEventListener('click', () => {
      commitState({ ...state, settings: { ...state.settings, reducedMotion: !state.settings.reducedMotion } });
      renderSettings();
    });
    document.getElementById('setting-daily-goal').addEventListener('change', (e) => {
      commitState({ ...state, dailyGoalTarget: Number(e.target.value) || 3 });
      renderSettings();
      showToast('Daily goal updated!');
    });
    document.getElementById('setting-reset-btn').addEventListener('click', () => {
      openModal({
        emotion: 'thinking',
        title: 'Reset All Progress?',
        body: 'This will reset your XP to 0, clear completed lessons, and start a fresh adventure from Module 08 Lesson 1.',
        rewards: [],
        actions: [
          { label: 'Cancel', cls: 'btn-secondary', onClick: closeModal },
          {
            label: 'Confirm Reset',
            cls: 'btn-danger',
            onClick: () => {
              const fresh = L.createFreshState(state.userName);
              fresh.avatar = state.avatar;
              fresh.settings = { ...state.settings };
              commitState(fresh);
              closeModal();
              navigateTo('dashboard');
              showToast('Fresh adventure started!');
            }
          }
        ]
      });
    });

    // Intelligence & AI Coach Static Controls
    document.getElementById('intel-diagnostic-btn')?.addEventListener('click', () => {
      intelState.diagActive = !intelState.diagActive;
      intelState.diagIdx = 0;
      intelState.diagSelectedOpt = null;
      intelState.diagStartMs = Date.now();
      intelState.diagResults = null;
      playTone('click');
      renderIntelligence();
    });

    document.getElementById('intel-reset-analytics-btn')?.addEventListener('click', () => {
      openModal({
        emotion: 'thinking',
        title: 'Reset Learning Insights?',
        body: 'This clears your concept mastery history, wrong-answer patterns, and AI Coach conversation while keeping your XP and lesson progress.',
        rewards: [],
        actions: [
          { label: 'Cancel', cls: 'btn-secondary', onClick: closeModal },
          {
            label: 'Clear Insights',
            cls: 'btn-danger',
            onClick: () => {
              commitState(L.resetAdaptiveAnalytics(state));
              intelState.smartQueue = [];
              intelState.smartIdx = 0;
              intelState.smartChecked = false;
              intelState.smartResult = null;
              intelState.diagActive = false;
              intelState.diagResults = null;
              intelState.aiExplainCache = {};
              closeModal();
              renderIntelligence();
              showToast('Adaptive analytics reset cleanly.');
            }
          }
        ]
      });
    });

    document.getElementById('intel-open-coach-btn')?.addEventListener('click', () => {
      playTone('click');
      navigateTo('coach');
    });

    document.getElementById('intel-start-weakest-btn')?.addEventListener('click', () => {
      const path = L.generatePersonalizedPath(state);
      const target = path.find((p) => p.status !== 'mastered' && p.status !== 'locked') || path[0];
      if (target) {
        openIntelligencePracticeFor(target.conceptId, 'all');
      }
    });

    document.getElementById('coach-clear-chat-btn')?.addEventListener('click', () => {
      commitState({ ...state, coachHistory: [] });
      intelState.coachError = '';
      playTone('click');
      renderCoach();
    });

    document.querySelectorAll('#coach-quick-prompts [data-coach-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const promptText = btn.getAttribute('data-coach-prompt');
        if (promptText) sendCoachMessage(promptText);
      });
    });

    document.getElementById('coach-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('coach-input');
      const text = input ? input.value.trim() : '';
      if (!text) return;
      input.value = '';
      sendCoachMessage(text);
    });
  }

  // =========================================================================
  // YOUR LEARNING INTELLIGENCE (Analytics, Radar, Studio, Smart Practice & Revision)
  // =========================================================================
  function getFormatDisplayLabel(fmt) {
    const map = {
      mcq: 'Multiple Choice',
      predict_output: 'Predict Output',
      fill_blank: 'Fill Blank',
      find_error: 'Find Error',
      debug_code: 'Debug Code',
      write_code: 'Write Code',
      drag_drop: 'Drag & Drop Logic',
      real_world: 'Real-World Problem'
    };
    return map[fmt] || fmt;
  }

  function openIntelligencePracticeFor(conceptId, format = 'all') {
    intelState.selectedConceptId = conceptId;
    intelState.smartConceptFilter = conceptId;
    intelState.smartFormatFilter = format;
    rebuildSmartPracticeQueue();
    if (currentView !== 'intelligence') {
      navigateTo('intelligence');
    } else {
      renderIntelligence();
    }
    setTimeout(() => {
      document.getElementById('intel-smart-practice')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }

  function openAdaptiveStudioFor(conceptId) {
    intelState.selectedConceptId = conceptId;
    const profile = L.analyzeStudentProfile(state);
    const target = profile.concepts.find((c) => c.conceptId === conceptId);
    if (target && target.classification.tier === 'weak') {
      intelState.approach = 'analogy';
    }
    if (currentView !== 'intelligence') {
      navigateTo('intelligence');
    } else {
      renderIntelligence();
    }
    setTimeout(() => {
      document.getElementById('intel-adaptive-studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }

  function rebuildSmartPracticeQueue() {
    const queue = L.generateSmartPracticeSet(state, {
      conceptId: intelState.smartConceptFilter,
      format: intelState.smartFormatFilter,
      count: 4
    });
    intelState.smartQueue = queue;
    intelState.smartIdx = 0;
    resetSmartQuestionUiState();
  }

  function resetSmartQuestionUiState() {
    const q = intelState.smartQueue[intelState.smartIdx] || null;
    intelState.smartSelectedOpt = null;
    intelState.smartTextAns = '';
    intelState.smartLineIdx = null;
    intelState.smartChecked = false;
    intelState.smartResult = null;
    intelState.smartHintShown = false;
    intelState.smartConfidence = null;
    intelState.smartStartMs = Date.now();
    intelState.smartAttempts = 0;
    intelState.smartCode = q && q.starterCode ? q.starterCode : '';
    if (q && q.format === 'drag_drop' && Array.isArray(q.blocks)) {
      const shuffled = [...q.blocks];
      if (shuffled.length > 1) {
        const first = shuffled.shift();
        shuffled.push(first);
      }
      intelState.smartOrderedBlocks = shuffled;
    } else {
      intelState.smartOrderedBlocks = [];
    }
  }

  function renderIntelligence() {
    const profile = L.analyzeStudentProfile(state);
    const path = L.generatePersonalizedPath(state);

    if (!intelState.selectedConceptId) {
      const defaultTarget =
        (profile.weakAreas[0] && profile.weakAreas[0].conceptId) ||
        (path[0] && path[0].conceptId) ||
        L.CONCEPTS[0].id;
      intelState.selectedConceptId = defaultTarget;
    }

    if (!intelState.smartQueue.length) {
      rebuildSmartPracticeQueue();
    }

    const diffBadge = document.getElementById('intel-difficulty-badge');
    if (diffBadge) {
      diffBadge.textContent = `Difficulty: ${profile.adaptiveDifficulty}`;
    }

    renderDiagnosticPanel(profile);
    renderCalibrationBanner(profile);
    renderIntelligenceOverview(profile);
    renderConceptsAndPatterns(profile);
    renderPersonalizedPath(path);
    renderAdaptiveStudio(profile);
    renderSmartPractice(profile);
    renderRevisionSchedule(profile);
  }

  function renderDiagnosticPanel(profile) {
    const panel = document.getElementById('intel-diagnostic-panel');
    if (!panel) return;
    if (!intelState.diagActive) {
      panel.classList.add('hidden');
      panel.innerHTML = '';
      return;
    }
    panel.classList.remove('hidden');

    if (intelState.diagResults) {
      const r = intelState.diagResults;
      panel.innerHTML = `
        <div class="diag-complete-wrap">
          <div>
            <div class="card-kicker">Diagnostic Complete</div>
            <h3>Skill Calibration Saved (${r.correct} / ${r.total} Correct)</h3>
            <p class="muted-text">
              Your Skill Radar, Weakness Detector, Adaptive Difficulty (${L.escapeHtml(profile.adaptiveDifficulty)}), and Personalized Learning Path have been updated from your real responses.
            </p>
          </div>
          <div class="diag-actions">
            <button id="diag-focus-weak-btn" type="button" class="btn-3d btn-primary">Study Recommended Concept →</button>
            <button id="diag-close-btn" type="button" class="btn-3d btn-ghost">Close</button>
          </div>
        </div>
      `;
      document.getElementById('diag-focus-weak-btn')?.addEventListener('click', () => {
        intelState.diagActive = false;
        intelState.diagResults = null;
        const weak = profile.weakAreas[0] || profile.concepts[0];
        if (weak) openAdaptiveStudioFor(weak.conceptId);
      });
      document.getElementById('diag-close-btn')?.addEventListener('click', () => {
        intelState.diagActive = false;
        intelState.diagResults = null;
        renderIntelligence();
      });
      return;
    }

    const q = L.DIAGNOSTIC_QUESTIONS[intelState.diagIdx];
    const total = L.DIAGNOSTIC_QUESTIONS.length;
    const pct = Math.round(((intelState.diagIdx + 1) / total) * 100);
    const letters = ['A', 'B', 'C', 'D'];

    panel.innerHTML = `
      <div class="diag-header">
        <div class="diag-question-lead">
          <div id="diag-mascot-slot" class="mascot-container mascot-xs mascot-thinking"></div>
          <div>
            <div class="card-kicker">Quick Skill Calibration · Question ${intelState.diagIdx + 1} of ${total}</div>
            <h3>${L.escapeHtml(q.prompt)}</h3>
          </div>
        </div>
        <button id="diag-cancel-btn" type="button" class="btn-chip">Exit Check</button>
      </div>
      <div class="progress-track">
        <div class="progress-fill progress-purple" style="width: ${pct}%"></div>
      </div>
      <pre class="code-block compact-code"><code>${L.highlightPython(q.code)}</code></pre>
      <div class="quiz-options diag-options">
        ${q.options
          .map(
            (opt, idx) => `
          <button type="button" class="quiz-option-btn ${intelState.diagSelectedOpt === idx ? 'selected' : ''}" data-diag-opt="${idx}">
            <span><span class="opt-letter">${letters[idx]}</span> ${L.escapeHtml(opt)}</span>
          </button>
        `
          )
          .join('')}
      </div>
      <div class="diag-footer">
        <button id="diag-skip-btn" type="button" class="btn-3d btn-ghost">Skip Question</button>
        <button id="diag-submit-btn" type="button" class="btn-3d btn-primary" ${intelState.diagSelectedOpt === null ? 'disabled' : ''}>
          ${intelState.diagIdx + 1 < total ? 'Next Question →' : 'Finish Calibration →'}
        </button>
      </div>
    `;

    setMascot('diag-mascot-slot', 'thinking', true);

    panel.querySelectorAll('[data-diag-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        intelState.diagSelectedOpt = Number(btn.getAttribute('data-diag-opt'));
        playTone('click');
        renderDiagnosticPanel(profile);
      });
    });

    document.getElementById('diag-cancel-btn')?.addEventListener('click', () => {
      intelState.diagActive = false;
      renderIntelligence();
    });

    const recordAndAdvance = (skipped) => {
      const elapsed = Math.max(800, Date.now() - (intelState.diagStartMs || Date.now()));
      const chosen = intelState.diagSelectedOpt;
      const isCorrect = !skipped && chosen === q.correctIndex;
      const tel = L.recordLearningAttempt(state, {
        conceptId: q.conceptId,
        subtopic: L.getConceptById(q.conceptId)?.title || q.conceptId,
        itemId: q.id,
        source: 'diagnostic',
        prompt: q.prompt,
        isCorrect,
        attemptsUsed: 1,
        timeSpentMs: elapsed,
        difficulty: q.difficulty,
        skipped,
        misconception: isCorrect || skipped ? null : q.misconception,
        userAnswer: chosen !== null ? q.options[chosen] : '(skipped)',
        expectedAnswer: q.options[q.correctIndex]
      });
      if (!intelState._diagCorrectCount) intelState._diagCorrectCount = 0;
      if (isCorrect) intelState._diagCorrectCount += 1;

      if (intelState.diagIdx + 1 < total) {
        commitState(tel.state);
        intelState.diagIdx += 1;
        intelState.diagSelectedOpt = null;
        intelState.diagStartMs = Date.now();
        playTone(skipped ? 'click' : isCorrect ? 'correct' : 'wrong');
        renderIntelligence();
      } else {
        const finalState = { ...tel.state, diagnosticCompleted: true };
        commitState(finalState);
        intelState.diagResults = { correct: intelState._diagCorrectCount, total };
        intelState._diagCorrectCount = 0;
        rebuildSmartPracticeQueue();
        playTone('levelup');
        launchConfetti();
        renderIntelligence();
      }
    };

    document.getElementById('diag-skip-btn')?.addEventListener('click', () => recordAndAdvance(true));
    document.getElementById('diag-submit-btn')?.addEventListener('click', () => {
      if (intelState.diagSelectedOpt === null) return;
      recordAndAdvance(false);
    });
  }

  function renderCalibrationBanner(profile) {
    const banner = document.getElementById('intel-calibration-banner');
    if (!banner) return;
    if (profile.hasEnoughData || intelState.diagActive) {
      banner.classList.add('hidden');
      banner.innerHTML = '';
      return;
    }
    banner.classList.remove('hidden');
    banner.innerHTML = `
      <div class="calibration-banner-inner">
        <div>
          <div class="card-kicker">Insufficient Performance Data (${profile.totalEvents} / 3 attempts recorded)</div>
          <h3>Calibrate Your Adaptive Learning Engine</h3>
          <p class="muted-text">
            PythonLab never displays fake scores. Run the 8-question Diagnostic Check (takes under 2 minutes) or answer questions in Lessons &amp; Smart Practice below to unlock live weakness detection.
          </p>
        </div>
        <div class="calibration-banner-actions">
          <button id="banner-start-diag-btn" type="button" class="btn-3d btn-primary">Start Diagnostic Check →</button>
          <button id="banner-start-lesson-btn" type="button" class="btn-3d btn-secondary">Open Lesson 1</button>
        </div>
      </div>
    `;
    document.getElementById('banner-start-diag-btn')?.addEventListener('click', () => {
      intelState.diagActive = true;
      intelState.diagIdx = 0;
      intelState.diagSelectedOpt = null;
      intelState.diagStartMs = Date.now();
      intelState.diagResults = null;
      intelState._diagCorrectCount = 0;
      renderIntelligence();
    });
    document.getElementById('banner-start-lesson-btn')?.addEventListener('click', () => startLesson('m8_l1'));
  }

  function renderSkillRadarSvg(concepts, selectedConceptId) {
    const cx = 165;
    const cy = 148;
    const maxR = 94;
    const n = concepts.length;
    const rings = [40, 60, 85, 100];

    const pointAt = (idx, pct) => {
      const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
      const r = (Math.max(8, pct) / 100) * maxR;
      return {
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r,
        lx: cx + Math.cos(angle) * (maxR + 24),
        ly: cy + Math.sin(angle) * (maxR + 24)
      };
    };

    const gridPolygons = rings
      .map((ringVal) => {
        const pts = concepts
          .map((_, idx) => {
            const p = pointAt(idx, ringVal);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(' ');
        return `<polygon points="${pts}" class="radar-grid-ring" />`;
      })
      .join('');

    const axisLines = concepts
      .map((_, idx) => {
        const p = pointAt(idx, 100);
        return `<line x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" class="radar-axis-line" />`;
      })
      .join('');

    const hasAnyScore = concepts.some((c) => c.masteryScore !== null);
    const dataPolyPoints = concepts
      .map((c, idx) => {
        const val = c.masteryScore !== null ? c.masteryScore : 12;
        const p = pointAt(idx, val);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');

    const nodesMarkup = concepts
      .map((c, idx) => {
        const val = c.masteryScore !== null ? c.masteryScore : 12;
        const p = pointAt(idx, val);
        const isSel = c.conceptId === selectedConceptId;
        const shortLabel = c.shortTitle.length > 10 ? c.shortTitle.slice(0, 9) + '…' : c.shortTitle;
        const textAnchor = p.lx < cx - 14 ? 'end' : p.lx > cx + 14 ? 'start' : 'middle';
        return `
          <g class="radar-node-group ${isSel ? 'is-selected' : ''}" data-radar-concept="${c.conceptId}" tabindex="0" role="button" aria-label="${L.escapeHtml(c.title)}: ${c.masteryScore !== null ? c.masteryScore + '%' : 'Not assessed'}">
            <text x="${p.lx.toFixed(1)}" y="${(p.ly + 4).toFixed(1)}" text-anchor="${textAnchor}" class="radar-axis-label ${isSel ? 'selected' : ''}">${L.escapeHtml(shortLabel)}</text>
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isSel ? 7 : 5}" fill="${c.classification.colorToken}" stroke="#FFFFFF" stroke-width="2" />
          </g>
        `;
      })
      .join('');

    return `
      <svg class="skill-radar-svg" viewBox="0 0 330 296" role="img" aria-label="Skill mastery radar chart across 10 Python concepts">
        ${gridPolygons}
        ${axisLines}
        ${hasAnyScore ? `<polygon points="${dataPolyPoints}" class="radar-data-area" />` : ''}
        ${nodesMarkup}
      </svg>
    `;
  }

  function renderIntelligenceOverview(profile) {
    const scoreEl = document.getElementById('intel-overall-score');
    const labelEl = document.getElementById('intel-overall-label');
    const arcEl = document.getElementById('intel-gauge-arc');
    const pacingEl = document.getElementById('intel-pacing-box');
    const ratioEl = document.getElementById('intel-assessed-ratio');
    const radarContainer = document.getElementById('intel-radar-container');
    const insightsList = document.getElementById('intel-insights-list');
    const barsEl = document.getElementById('intel-consistency-bars');

    const circumference = 2 * Math.PI * 50;
    if (arcEl) {
      arcEl.style.strokeDasharray = `${circumference}`;
      const pct = profile.overallMastery !== null ? profile.overallMastery : 0;
      arcEl.style.strokeDashoffset = `${circumference * (1 - pct / 100)}`;
      arcEl.style.stroke = profile.overallClassification.colorToken;
    }
    if (scoreEl) {
      scoreEl.textContent = profile.overallMastery !== null ? `${profile.overallMastery}%` : '—';
    }
    if (labelEl) {
      labelEl.textContent = profile.overallClassification.label;
      labelEl.style.color = profile.overallClassification.colorToken;
    }
    if (pacingEl) {
      if (profile.pacingAdvice) {
        pacingEl.innerHTML = `
          <strong>${L.escapeHtml(profile.pacingAdvice.title)}</strong>
          <p class="muted-text small-text">${L.escapeHtml(profile.pacingAdvice.message)}</p>
        `;
      } else {
        pacingEl.innerHTML = `
          <strong>Adaptive Pacing</strong>
          <p class="muted-text small-text">Current tier: ${L.escapeHtml(profile.adaptiveDifficulty)}. Difficulty adjusts automatically from accuracy &amp; speed.</p>
        `;
      }
    }

    const assessedCount = profile.concepts.filter((c) => c.masteryScore !== null).length;
    if (ratioEl) ratioEl.textContent = `${assessedCount} / ${profile.concepts.length} assessed`;

    if (radarContainer) {
      radarContainer.innerHTML = renderSkillRadarSvg(profile.concepts, intelState.selectedConceptId);
      radarContainer.querySelectorAll('[data-radar-concept]').forEach((node) => {
        const selectConcept = () => {
          intelState.selectedConceptId = node.getAttribute('data-radar-concept');
          intelState.smartConceptFilter = intelState.selectedConceptId;
          rebuildSmartPracticeQueue();
          playTone('click');
          renderIntelligence();
        };
        node.addEventListener('click', selectConcept);
        node.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectConcept();
          }
        });
      });
    }

    if (insightsList) {
      if (!profile.naturalInsights.length) {
        insightsList.innerHTML = '<li class="muted-text">Answer a few lesson or practice questions to unlock personalized weakness &amp; improvement insights.</li>';
      } else {
        insightsList.innerHTML = profile.naturalInsights.map((txt) => `<li>${L.escapeHtml(txt)}</li>`).join('');
      }
    }

    if (barsEl) {
      if (!profile.consistencySeries.length) {
        barsEl.innerHTML = '<span class="muted-text small-text">No daily activity logged yet.</span>';
      } else {
        barsEl.innerHTML = profile.consistencySeries
          .map(
            (day) => `
            <div class="consistency-bar-col" title="${day.date}: ${day.accuracy}% accuracy (${day.total} attempts)">
              <div class="consistency-bar-track">
                <div class="consistency-bar-fill" style="height: ${Math.max(12, day.accuracy)}%"></div>
              </div>
              <span class="tabular-nums">${day.date.slice(5)}</span>
            </div>
          `
          )
          .join('');
      }
    }
  }

  function renderConceptsAndPatterns(profile) {
    const grid = document.getElementById('intel-concepts-grid');
    const miscEl = document.getElementById('intel-misconceptions-list');
    const diffEl = document.getElementById('intel-diff-profile');

    if (grid) {
      grid.innerHTML = profile.concepts
        .map((c) => {
          const isSelected = c.conceptId === intelState.selectedConceptId;
          const scoreStr = c.masteryScore !== null ? `${c.masteryScore}%` : '—';
          const trendStr =
            c.recentTrend >= 10
              ? `↑ +${c.recentTrend}%`
              : c.recentTrend <= -10
                ? `↓ ${c.recentTrend}%`
                : '';
          const metaLine =
            c.attempts > 0
              ? `${c.attempts} tries · ${c.accuracy}% acc · ${(c.avgTimeMs / 1000).toFixed(1)}s avg`
              : 'Not assessed yet';

          return `
            <div class="concept-tile ${isSelected ? 'is-selected' : ''}" data-concept-card="${c.conceptId}">
              <div class="concept-tile-head">
                <div>
                  <strong>${L.escapeHtml(c.title)}</strong>
                  <div class="concept-meta-line">${L.escapeHtml(metaLine)}${trendStr ? ` · ${trendStr}` : ''}</div>
                </div>
                <div class="concept-score-wrap">
                  <strong class="tabular-nums" style="color: ${c.classification.colorToken}">${scoreStr}</strong>
                  <span class="concept-status-text">${c.classification.dotSymbol} ${L.escapeHtml(c.classification.label)}</span>
                </div>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width: ${c.masteryScore !== null ? c.masteryScore : 0}%; background: ${c.classification.colorToken}"></div>
              </div>
              <div class="concept-tile-actions">
                <button type="button" class="btn-chip" data-study-concept="${c.conceptId}">Study Concept</button>
                <button type="button" class="btn-chip" data-practice-concept="${c.conceptId}">Targeted Practice</button>
              </div>
            </div>
          `;
        })
        .join('');

      grid.querySelectorAll('[data-study-concept]').forEach((btn) => {
        btn.addEventListener('click', () => openAdaptiveStudioFor(btn.getAttribute('data-study-concept')));
      });
      grid.querySelectorAll('[data-practice-concept]').forEach((btn) => {
        btn.addEventListener('click', () => openIntelligencePracticeFor(btn.getAttribute('data-practice-concept')));
      });
    }

    if (miscEl) {
      if (!profile.topMisconceptions.length) {
        miscEl.innerHTML = '<p class="muted-text small-text">No recurring mistakes detected yet. Wrong answers automatically surface exact Python misconceptions here.</p>';
      } else {
        miscEl.innerHTML = profile.topMisconceptions
          .map(
            (m) => `
            <div class="misconception-item">
              <div>
                <strong>${L.escapeHtml(m.conceptTitle)} · ${m.count}×</strong>
                <p class="muted-text small-text">${L.escapeHtml(m.description)}</p>
              </div>
              <button type="button" class="btn-chip" data-drill-misc="${m.conceptId}">Drill Fix</button>
            </div>
          `
          )
          .join('');
        miscEl.querySelectorAll('[data-drill-misc]').forEach((btn) => {
          btn.addEventListener('click', () => openIntelligencePracticeFor(btn.getAttribute('data-drill-misc')));
        });
      }
    }

    if (diffEl) {
      diffEl.innerHTML = profile.difficultyProfile
        .map(
          (row) => `
          <div class="diff-profile-row">
            <span class="diff-tier-name">${L.escapeHtml(row.tier)}</span>
            <div class="progress-track">
              <div class="progress-fill progress-purple" style="width: ${row.accuracy !== null ? row.accuracy : 0}%"></div>
            </div>
            <span class="diff-tier-val tabular-nums">${row.accuracy !== null ? `${row.accuracy}% (${row.attempts})` : '—'}</span>
          </div>
        `
        )
        .join('');
    }
  }

  function renderPersonalizedPath(path) {
    const list = document.getElementById('intel-path-list');
    if (!list) return;
    list.innerHTML = path
      .map((item, idx) => {
        const pctText = item.masteryScore !== null ? `${item.masteryScore}%` : 'Unassessed';
        const btnLabel =
          item.status === 'weak_area' || item.status === 'needs_improvement'
            ? 'Fix Now'
            : item.status === 'locked'
              ? 'View Prereqs'
              : item.status === 'mastered'
                ? 'Review'
                : 'Start';

        return `
          <div class="path-step-row status-${item.status}">
            <div class="path-step-num tabular-nums">${idx + 1}</div>
            <div class="path-step-body">
              <div class="path-step-title-line">
                <strong>${item.badgeSymbol} ${L.escapeHtml(item.title)}</strong>
                <span class="path-status-tag">${L.escapeHtml(item.statusLabel)} · ${pctText}</span>
              </div>
              <p class="muted-text small-text">${L.escapeHtml(item.reason)}</p>
            </div>
            <div class="path-step-actions">
              <button type="button" class="btn-chip" data-path-study="${item.conceptId}">Explain</button>
              <button type="button" class="btn-3d btn-secondary" data-path-practice="${item.conceptId}" ${item.status === 'locked' ? '' : ''}>${btnLabel}</button>
            </div>
          </div>
        `;
      })
      .join('');

    list.querySelectorAll('[data-path-study]').forEach((btn) => {
      btn.addEventListener('click', () => openAdaptiveStudioFor(btn.getAttribute('data-path-study')));
    });
    list.querySelectorAll('[data-path-practice]').forEach((btn) => {
      btn.addEventListener('click', () => openIntelligencePracticeFor(btn.getAttribute('data-path-practice')));
    });
  }

  function renderAdaptiveStudio(profile) {
    const container = document.getElementById('intel-adaptive-studio');
    if (!container) return;

    const conceptId = intelState.selectedConceptId || L.CONCEPTS[0].id;
    const bundle = L.getAdaptiveLessonBundle(conceptId, {
      theme: intelState.theme,
      approach: intelState.approach
    });
    const conceptAnalysis = profile.concepts.find((c) => c.conceptId === conceptId);
    const cacheKey = `${conceptId}:${intelState.approach}:${intelState.theme}`;
    const aiData = intelState.aiExplainCache[cacheKey] || null;

    let teachingHtml = '';
    if (intelState.approach === 'guided') {
      const steps = Array.isArray(bundle.guidedSteps) ? bundle.guidedSteps : [];
      const curStepIdx = Math.min(intelState.guidedIdx, Math.max(0, steps.length - 1));
      const stageLabels = ['1. Beginner', '2. Easy', '3. Medium', '4. Advanced'];
      teachingHtml = `
        <div class="guided-ladder">
          <div class="guided-ladder-tabs">
            ${steps
              .map(
                (_, i) => `
              <button type="button" class="btn-chip ${i === curStepIdx ? 'active' : ''}" data-guided-step="${i}">
                ${stageLabels[i] || `Step ${i + 1}`}
              </button>
            `
              )
              .join('')}
          </div>
          <p class="studio-approach-text">${L.escapeHtml(steps[curStepIdx] || '')}</p>
        </div>
      `;
    } else if (intelState.approach === 'visual') {
      teachingHtml = `<pre class="visual-flow-box">${L.escapeHtml(bundle.approachText || '')}</pre>`;
    } else {
      teachingHtml = `<p class="studio-approach-text">${L.escapeHtml(bundle.approachText || '')}</p>`;
    }

    const aiExtraHtml = intelState.aiExplainLoading
      ? `
        <div class="skeleton-box" aria-busy="true">
          <div class="skeleton-shimmer line-lg"></div>
          <div class="skeleton-shimmer line-md"></div>
          <div class="skeleton-shimmer line-sm"></div>
        </div>
      `
      : aiData
        ? `
          <div class="ai-explain-card">
            <div class="card-kicker">AI Personalized Deep-Dive · ${L.escapeHtml(intelState.theme)}</div>
            <h4>${L.escapeHtml(aiData.title || bundle.concept.title)}</h4>
            <p>${L.escapeHtml(aiData.simpleExplanation || '')}</p>
            <p class="muted-text small-text"><strong>Analogy:</strong> ${L.escapeHtml(aiData.analogy || '')}</p>
            ${aiData.visualFlowchartText ? `<pre class="visual-flow-box">${L.escapeHtml(aiData.visualFlowchartText)}</pre>` : ''}
            ${aiData.themeExampleCode ? `<pre class="code-block compact-code"><code>${L.highlightPython(aiData.themeExampleCode)}</code></pre>` : ''}
          </div>
        `
        : '';

    container.innerHTML = `
      <div class="studio-header">
        <div>
          <div class="card-kicker">Adaptive Teaching Studio · ${conceptAnalysis && conceptAnalysis.masteryScore !== null ? `${conceptAnalysis.masteryScore}% Mastery` : 'Unassessed'}</div>
          <h3>${L.escapeHtml(bundle.concept.title)}</h3>
        </div>
        <select id="studio-concept-select" class="select-input" aria-label="Select Python concept">
          ${L.CONCEPTS.map((c) => `<option value="${c.id}" ${c.id === conceptId ? 'selected' : ''}>${L.escapeHtml(c.title)}</option>`).join('')}
        </select>
      </div>

      <div class="studio-controls-row">
        <div class="segmented-tabs" role="tablist" aria-label="Teaching approach">
          ${L.TEACHING_APPROACHES.map(
            (a) => `<button type="button" class="seg-tab ${intelState.approach === a.id ? 'active' : ''}" data-studio-approach="${a.id}">${L.escapeHtml(a.label)}</button>`
          ).join('')}
        </div>
        <button id="studio-switch-approach-btn" type="button" class="btn-chip">Still stuck? Switch approach</button>
      </div>

      <div class="studio-teaching-box">
        ${teachingHtml}
      </div>

      <div class="studio-theme-block">
        <div class="card-kicker">Real-Life Example Theme</div>
        <div class="studio-theme-chips">
          ${L.ADAPTIVE_THEMES.map(
            (t) => `<button type="button" class="btn-chip ${intelState.theme === t ? 'active' : ''}" data-studio-theme="${t}">${L.escapeHtml(t)}</button>`
          ).join('')}
        </div>
        <div class="code-card">
          <div class="code-card-head">
            <span>${L.escapeHtml(intelState.theme)} Example</span>
            <div class="library-code-actions">
              <button id="studio-run-code-btn" type="button" class="text-link">Run Right Here ▶</button>
              <button id="studio-playground-btn" type="button" class="text-link">Playground →</button>
            </div>
          </div>
          <pre class="code-block compact-code"><code>${L.highlightPython(bundle.exampleCode)}</code></pre>
        </div>
        <div class="library-output-box">
          <div class="terminal-head">Output</div>
          <pre id="studio-output-pre" class="terminal-output">${L.escapeHtml(intelState.studioCodeOutput !== null ? intelState.studioCodeOutput : bundle.exampleOutput || 'Click Run Right Here to execute.')}</pre>
        </div>
      </div>

      <div class="companion-think-row">
        <div id="studio-mascot-slot" class="mascot-container mascot-xs mascot-thinking"></div>
        <div class="companion-think-copy">
          <span class="companion-think-label">Pybie Adaptive Tutor</span>
          <p class="small-text">Thinking through ${L.escapeHtml(bundle.concept.title)} with ${L.escapeHtml(L.TEACHING_APPROACHES.find((a) => a.id === intelState.approach)?.label || 'Simple Explanation')} (${L.escapeHtml(intelState.theme)}).</p>
        </div>
      </div>

      <div class="studio-footer-actions">
        <button id="studio-ai-enhance-btn" type="button" class="btn-3d btn-secondary" ${intelState.aiExplainLoading ? 'disabled' : ''}>
          ${intelState.aiExplainLoading ? 'Generating...' : '✨ Enhance with AI Explanation'}
        </button>
        <button id="studio-drill-btn" type="button" class="btn-3d btn-primary">
          Practice This Concept →
        </button>
      </div>
      ${aiExtraHtml}
    `;

    setMascot('studio-mascot-slot', 'thinking', true);

    document.getElementById('studio-concept-select')?.addEventListener('change', (e) => {
      intelState.selectedConceptId = e.target.value;
      intelState.studioCodeOutput = null;
      intelState.guidedIdx = 0;
      renderIntelligence();
    });

    container.querySelectorAll('[data-studio-approach]').forEach((btn) => {
      btn.addEventListener('click', () => {
        intelState.approach = btn.getAttribute('data-studio-approach');
        intelState.guidedIdx = 0;
        playTone('click');
        renderAdaptiveStudio(profile);
      });
    });

    container.querySelectorAll('[data-guided-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        intelState.guidedIdx = Number(btn.getAttribute('data-guided-step')) || 0;
        playTone('click');
        renderAdaptiveStudio(profile);
      });
    });

    document.getElementById('studio-switch-approach-btn')?.addEventListener('click', () => {
      const order = ['simple', 'analogy', 'visual', 'guided'];
      const nextIdx = (order.indexOf(intelState.approach) + 1) % order.length;
      intelState.approach = order[nextIdx];
      intelState.guidedIdx = 0;
      playTone('click');
      renderAdaptiveStudio(profile);
      showToast(`Switched to ${L.TEACHING_APPROACHES.find((a) => a.id === intelState.approach)?.label}!`);
    });

    container.querySelectorAll('[data-studio-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        intelState.theme = btn.getAttribute('data-studio-theme');
        intelState.studioCodeOutput = null;
        playTone('click');
        renderAdaptiveStudio(profile);
      });
    });

    document.getElementById('studio-run-code-btn')?.addEventListener('click', () => {
      const exec = L.runPythonSnippet(bundle.exampleCode);
      intelState.studioCodeOutput = exec.ok ? exec.output.join('\n') || '(No output)' : `Error: ${exec.error}`;
      playTone(exec.ok ? 'correct' : 'wrong');
      renderAdaptiveStudio(profile);
    });

    document.getElementById('studio-playground-btn')?.addEventListener('click', () => {
      const editor = document.getElementById('pg-editor');
      if (editor) editor.value = bundle.exampleCode;
      navigateTo('playground');
      runPlaygroundCode();
    });

    document.getElementById('studio-drill-btn')?.addEventListener('click', () => {
      openIntelligencePracticeFor(conceptId, 'all');
    });

    document.getElementById('studio-ai-enhance-btn')?.addEventListener('click', async () => {
      intelState.aiExplainLoading = true;
      renderAdaptiveStudio(profile);
      try {
        const resp = await fetch('/api/adaptive/explain', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            conceptTitle: bundle.concept.title,
            masteryScore: conceptAnalysis ? conceptAnalysis.masteryScore : null,
            approach: intelState.approach,
            theme: intelState.theme,
            difficulty: profile.adaptiveDifficulty,
            mistakes: profile.topMisconceptions.map((m) => m.description)
          })
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || `Server error (${resp.status})`);
        intelState.aiExplainCache[cacheKey] = data.explanation;
        playTone('correct');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Unable to generate AI explanation.');
      } finally {
        intelState.aiExplainLoading = false;
        renderAdaptiveStudio(profile);
      }
    });
  }

  function renderSmartPractice(profile) {
    const container = document.getElementById('intel-smart-practice');
    if (!container) return;

    const q = intelState.smartQueue[intelState.smartIdx] || null;
    const formats = ['all', 'mcq', 'predict_output', 'fill_blank', 'find_error', 'debug_code', 'write_code', 'drag_drop', 'real_world'];

    if (!q) {
      container.innerHTML = `
        <div class="card-kicker">Smart Practice Generator</div>
        <h3>Targeted Multi-Format Practice</h3>
        <p class="muted-text">No questions matched this filter. Click below to rebuild a fresh adaptive set.</p>
        <button id="smart-rebuild-btn" type="button" class="btn-3d btn-primary">Generate Practice Set</button>
      `;
      document.getElementById('smart-rebuild-btn')?.addEventListener('click', () => {
        intelState.smartConceptFilter = 'weakest_auto';
        intelState.smartFormatFilter = 'all';
        rebuildSmartPracticeQueue();
        renderSmartPractice(profile);
      });
      return;
    }

    const letters = ['A', 'B', 'C', 'D'];
    let interactiveBody = '';

    if (intelState.smartAiLoading) {
      interactiveBody = `
        <div class="skeleton-box" aria-busy="true">
          <div class="skeleton-shimmer line-lg"></div>
          <div class="skeleton-shimmer line-md"></div>
          <div class="skeleton-shimmer line-sm"></div>
        </div>
      `;
    } else if (q.format === 'mcq' || q.format === 'predict_output' || q.format === 'real_world') {
      interactiveBody = `
        ${q.code ? `<pre class="code-block compact-code"><code>${L.highlightPython(q.code)}</code></pre>` : ''}
        <div class="quiz-options">
          ${(q.options || [])
            .map((opt, idx) => {
              let cls = intelState.smartSelectedOpt === idx ? 'selected' : '';
              if (intelState.smartChecked) {
                if (idx === q.correctIndex) cls = 'correct';
                else if (intelState.smartSelectedOpt === idx) cls = 'wrong';
              }
              return `
                <button type="button" class="quiz-option-btn ${cls}" data-smart-opt="${idx}" ${intelState.smartChecked ? 'disabled' : ''}>
                  <span><span class="opt-letter">${letters[idx] || idx + 1}</span> ${L.escapeHtml(opt)}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      `;
    } else if (q.format === 'fill_blank') {
      interactiveBody = `
        <pre class="code-block compact-code"><code>${L.highlightPython(q.code || '')}</code></pre>
        <label class="field-box">
          <span>Type the missing Python code for ___</span>
          <input id="smart-fill-input" type="text" value="${L.escapeHtml(intelState.smartTextAns)}" placeholder="Enter exact Python keyword or expression" ${intelState.smartChecked ? 'disabled' : ''} />
        </label>
      `;
    } else if (q.format === 'find_error') {
      interactiveBody = `
        <div class="find-error-list" role="radiogroup" aria-label="Click the buggy line of code">
          ${(q.codeLines || [])
            .map((line, idx) => {
              let cls = intelState.smartLineIdx === idx ? 'selected' : '';
              if (intelState.smartChecked) {
                if (idx === q.errorLineIndex) cls = 'correct';
                else if (intelState.smartLineIdx === idx) cls = 'wrong';
              }
              return `
                <button type="button" class="find-error-line ${cls}" data-smart-line="${idx}" ${intelState.smartChecked ? 'disabled' : ''}>
                  <span class="code-ln tabular-nums">${idx + 1}</span>
                  <code>${L.highlightPython(line)}</code>
                </button>
              `;
            })
            .join('')}
        </div>
      `;
    } else if (q.format === 'drag_drop') {
      interactiveBody = `
        <div class="drag-drop-list" id="smart-drag-list">
          ${intelState.smartOrderedBlocks
            .map(
              (blk, idx) => `
            <div class="drag-block-item" draggable="${!intelState.smartChecked}" data-drag-idx="${idx}">
              <span class="drag-handle" aria-hidden="true">⋮⋮</span>
              <code class="drag-block-code">${L.highlightPython(blk)}</code>
              <div class="drag-order-btns">
                <button type="button" class="btn-chip" data-move-up="${idx}" aria-label="Move line up" ${idx === 0 || intelState.smartChecked ? 'disabled' : ''}>↑</button>
                <button type="button" class="btn-chip" data-move-down="${idx}" aria-label="Move line down" ${idx === intelState.smartOrderedBlocks.length - 1 || intelState.smartChecked ? 'disabled' : ''}>↓</button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      `;
    } else if (q.format === 'debug_code' || q.format === 'write_code') {
      const previewRun = L.runPythonSnippet(intelState.smartCode || '');
      const previewOut = previewRun.ok
        ? previewRun.output.join('\n') || '(No output yet)'
        : `Error: ${previewRun.error}`;
      interactiveBody = `
        <div class="code-card">
          <div class="code-card-head">
            <span>Python Editor</span>
            <button id="smart-test-run-btn" type="button" class="text-link">Test Output ▶</button>
          </div>
          <textarea id="smart-code-editor" class="smart-code-textarea" rows="6" spellcheck="false" ${intelState.smartChecked ? 'disabled' : ''}>${L.escapeHtml(intelState.smartCode)}</textarea>
        </div>
        <div class="library-output-box">
          <div class="terminal-head">Live Run Preview</div>
          <pre id="smart-code-preview-out" class="terminal-output">${L.escapeHtml(previewOut)}</pre>
        </div>
      `;
    }

    const feedbackHtml = intelState.smartChecked && intelState.smartResult
      ? `
        <div class="feedback-banner ${intelState.smartResult.isCorrect ? 'banner-correct' : 'banner-wrong'}">
          <strong>${intelState.smartResult.isCorrect ? 'Correct! +12 XP' : `Not quite — Expected: ${L.escapeHtml(intelState.smartResult.expectedAnswer)}`}</strong>
          <p>${L.escapeHtml(q.explanation || '')}</p>
          ${!intelState.smartResult.isCorrect && intelState.smartResult.whyWrong ? `<p class="small-text"><strong>Why that differs:</strong> ${L.escapeHtml(intelState.smartResult.whyWrong)}</p>` : ''}
          ${q.misconception ? `<div class="small-text">Target misconception: <strong>${L.escapeHtml(q.misconception.replace(/_/g, ' '))}</strong></div>` : ''}
        </div>
      `
      : '';

    container.innerHTML = `
      <div class="smart-practice-header">
        <div>
          <div class="card-kicker">Targeted Question ${intelState.smartIdx + 1} of ${intelState.smartQueue.length} · ${L.escapeHtml(q.difficulty)} · ${L.escapeHtml(getFormatDisplayLabel(q.format))}</div>
          <h3>Smart Practice Generator</h3>
        </div>
        <button id="smart-ai-gen-btn" type="button" class="btn-chip" ${intelState.smartAiLoading ? 'disabled' : ''}>✨ Fresh AI Question</button>
      </div>

      <div class="companion-think-row">
        <div id="smart-practice-mascot-slot" class="mascot-container mascot-xs ${intelState.smartChecked ? (intelState.smartResult?.isCorrect ? 'mascot-happy' : 'mascot-confused') : 'mascot-thinking'}"></div>
        <div class="companion-think-copy">
          <span class="companion-think-label">Pybie Practice Mode</span>
          <p class="small-text">${
            intelState.smartChecked
              ? intelState.smartResult?.isCorrect
                ? 'Awesome! You solved this targeted check — keep the momentum going!'
                : 'Good try! Compare your answer with the explanation below.'
              : intelState.smartHintShown
                ? 'Thinking with the hint — trace the logic carefully!'
                : `Thinking through this ${L.escapeHtml(q.difficulty.toLowerCase())} ${L.escapeHtml(getFormatDisplayLabel(q.format).toLowerCase())} problem with you...`
          }</p>
        </div>
      </div>

      <div class="smart-filters-row">
        <select id="smart-concept-select" class="select-input" aria-label="Filter smart practice by concept">
          <option value="weakest_auto" ${intelState.smartConceptFilter === 'weakest_auto' ? 'selected' : ''}>Auto-Target Weakest Areas</option>
          ${L.CONCEPTS.map((c) => `<option value="${c.id}" ${intelState.smartConceptFilter === c.id ? 'selected' : ''}>${L.escapeHtml(c.title)}</option>`).join('')}
        </select>
        <select id="smart-format-select" class="select-input" aria-label="Filter smart practice by format">
          ${formats.map((f) => `<option value="${f}" ${intelState.smartFormatFilter === f ? 'selected' : ''}>${f === 'all' ? 'All 8 Formats' : L.escapeHtml(getFormatDisplayLabel(f))}</option>`).join('')}
        </select>
        <button id="smart-refresh-set-btn" type="button" class="btn-chip">New Set</button>
      </div>

      <p class="smart-question-prompt">${L.escapeHtml(q.prompt)}</p>

      ${interactiveBody}

      ${intelState.smartHintShown && q.hint ? `<div class="feedback-banner banner-hint"><strong>💡 Hint:</strong> ${L.escapeHtml(q.hint)}</div>` : ''}
      ${feedbackHtml}

      <div class="smart-confidence-row">
        <span class="small-text muted-text">Confidence (optional):</span>
        <div class="confidence-picker">
          ${[1, 2, 3, 4, 5]
            .map(
              (lvl) => `<button type="button" class="btn-chip ${intelState.smartConfidence === lvl ? 'active' : ''}" data-smart-conf="${lvl}">${lvl}</button>`
            )
            .join('')}
        </div>
      </div>

      <div class="smart-actions-footer">
        <div class="smart-left-btns">
          <button id="smart-hint-btn" type="button" class="btn-3d btn-secondary">💡 Hint</button>
          <button id="smart-skip-btn" type="button" class="btn-3d btn-ghost">Skip</button>
        </div>
        ${
          intelState.smartChecked
            ? `<button id="smart-next-btn" type="button" class="btn-3d btn-success">${intelState.smartIdx + 1 < intelState.smartQueue.length ? 'Next Question →' : 'Generate Fresh Set →'}</button>`
            : `<button id="smart-check-btn" type="button" class="btn-3d btn-primary">Check Answer</button>`
        }
      </div>
    `;

    if (intelState.smartChecked) {
      setMascot('smart-practice-mascot-slot', intelState.smartResult?.isCorrect ? 'happy' : 'confused', false, Boolean(intelState.smartResult?.isCorrect));
    } else {
      setMascot('smart-practice-mascot-slot', 'thinking', false);
    }

    // Filter events
    document.getElementById('smart-concept-select')?.addEventListener('change', (e) => {
      intelState.smartConceptFilter = e.target.value;
      rebuildSmartPracticeQueue();
      renderSmartPractice(profile);
    });
    document.getElementById('smart-format-select')?.addEventListener('change', (e) => {
      intelState.smartFormatFilter = e.target.value;
      rebuildSmartPracticeQueue();
      renderSmartPractice(profile);
    });
    document.getElementById('smart-refresh-set-btn')?.addEventListener('click', () => {
      rebuildSmartPracticeQueue();
      playTone('click');
      renderSmartPractice(profile);
    });

    // Interactive answer controls
    container.querySelectorAll('[data-smart-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        intelState.smartSelectedOpt = Number(btn.getAttribute('data-smart-opt'));
        playTone('click');
        renderSmartPractice(profile);
      });
    });

    document.getElementById('smart-fill-input')?.addEventListener('input', (e) => {
      intelState.smartTextAns = e.target.value;
    });

    container.querySelectorAll('[data-smart-line]').forEach((btn) => {
      btn.addEventListener('click', () => {
        intelState.smartLineIdx = Number(btn.getAttribute('data-smart-line'));
        playTone('click');
        renderSmartPractice(profile);
      });
    });

    container.querySelectorAll('[data-move-up]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-move-up'));
        if (idx > 0) {
          const arr = [...intelState.smartOrderedBlocks];
          [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
          intelState.smartOrderedBlocks = arr;
          playTone('click');
          renderSmartPractice(profile);
        }
      });
    });
    container.querySelectorAll('[data-move-down]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-move-down'));
        if (idx < intelState.smartOrderedBlocks.length - 1) {
          const arr = [...intelState.smartOrderedBlocks];
          [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
          intelState.smartOrderedBlocks = arr;
          playTone('click');
          renderSmartPractice(profile);
        }
      });
    });

    // HTML5 drag-drop reordering
    let dragFromIdx = null;
    container.querySelectorAll('.drag-block-item').forEach((row) => {
      row.addEventListener('dragstart', () => {
        dragFromIdx = Number(row.getAttribute('data-drag-idx'));
      });
      row.addEventListener('dragover', (e) => e.preventDefault());
      row.addEventListener('drop', (e) => {
        e.preventDefault();
        const toIdx = Number(row.getAttribute('data-drag-idx'));
        if (dragFromIdx !== null && dragFromIdx !== toIdx) {
          const arr = [...intelState.smartOrderedBlocks];
          const [moved] = arr.splice(dragFromIdx, 1);
          arr.splice(toIdx, 0, moved);
          intelState.smartOrderedBlocks = arr;
          dragFromIdx = null;
          renderSmartPractice(profile);
        }
      });
    });

    document.getElementById('smart-code-editor')?.addEventListener('input', (e) => {
      intelState.smartCode = e.target.value;
    });
    document.getElementById('smart-test-run-btn')?.addEventListener('click', () => {
      const exec = L.runPythonSnippet(intelState.smartCode || '');
      const outEl = document.getElementById('smart-code-preview-out');
      if (outEl) {
        outEl.textContent = exec.ok ? exec.output.join('\n') || '(No output)' : `Error: ${exec.error}`;
      }
      playTone(exec.ok ? 'click' : 'wrong');
    });

    container.querySelectorAll('[data-smart-conf]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = Number(btn.getAttribute('data-smart-conf'));
        intelState.smartConfidence = intelState.smartConfidence === val ? null : val;
        renderSmartPractice(profile);
      });
    });

    document.getElementById('smart-hint-btn')?.addEventListener('click', () => {
      intelState.smartHintShown = true;
      playTone('click');
      renderSmartPractice(profile);
    });

    document.getElementById('smart-skip-btn')?.addEventListener('click', () => {
      const tel = L.recordLearningAttempt(state, {
        conceptId: q.conceptId,
        subtopic: q.subtopic,
        itemId: q.id,
        source: 'smart_practice',
        prompt: q.prompt,
        isCorrect: false,
        skipped: true,
        difficulty: q.difficulty,
        timeSpentMs: Math.max(800, Date.now() - (intelState.smartStartMs || Date.now()))
      });
      commitState(tel.state);
      if (intelState.smartIdx + 1 < intelState.smartQueue.length) {
        intelState.smartIdx += 1;
        resetSmartQuestionUiState();
      } else {
        rebuildSmartPracticeQueue();
      }
      renderIntelligence();
    });

    document.getElementById('smart-check-btn')?.addEventListener('click', () => {
      let submission = {};
      if (q.format === 'mcq' || q.format === 'predict_output' || q.format === 'real_world') {
        if (intelState.smartSelectedOpt === null) {
          showToast('Select an option first!');
          return;
        }
        submission = { selectedIndex: intelState.smartSelectedOpt };
      } else if (q.format === 'fill_blank') {
        if (!intelState.smartTextAns.trim()) {
          showToast('Type your answer in the blank!');
          return;
        }
        submission = { text: intelState.smartTextAns };
      } else if (q.format === 'find_error') {
        if (intelState.smartLineIdx === null) {
          showToast('Click the buggy line of code first!');
          return;
        }
        submission = { lineIndex: intelState.smartLineIdx };
      } else if (q.format === 'drag_drop') {
        submission = { orderedBlocks: intelState.smartOrderedBlocks };
      } else if (q.format === 'debug_code' || q.format === 'write_code') {
        submission = { code: intelState.smartCode };
      }

      intelState.smartAttempts += 1;
      const evalRes = L.evaluateSmartQuestionAnswer(q, submission);
      intelState.smartChecked = true;
      intelState.smartResult = evalRes;

      const tel = L.recordLearningAttempt(state, {
        conceptId: q.conceptId,
        subtopic: q.subtopic,
        itemId: q.id,
        source: 'smart_practice',
        prompt: q.prompt,
        isCorrect: evalRes.isCorrect,
        attemptsUsed: intelState.smartAttempts,
        timeSpentMs: Math.max(800, Date.now() - (intelState.smartStartMs || Date.now())),
        hintsUsed: intelState.smartHintShown ? 1 : 0,
        difficulty: q.difficulty,
        confidence: intelState.smartConfidence,
        misconception: evalRes.isCorrect ? null : q.misconception,
        userAnswer: evalRes.userAnswer,
        expectedAnswer: evalRes.expectedAnswer
      });

      let nextState = tel.state;
      if (evalRes.isCorrect) {
        const xpRes = L.awardXp(nextState, 12);
        nextState = xpRes.state;
        playTone('correct');
        showFloatingXp(12);
        if (tel.crossedMastered) {
          launchConfetti();
          showToast(`Mastered ${tel.nextAnalysis.title}!`);
        }
      } else {
        playTone('wrong');
      }
      commitState(nextState);
      renderIntelligence();
    });

    document.getElementById('smart-next-btn')?.addEventListener('click', () => {
      if (intelState.smartIdx + 1 < intelState.smartQueue.length) {
        intelState.smartIdx += 1;
        resetSmartQuestionUiState();
      } else {
        rebuildSmartPracticeQueue();
      }
      playTone('click');
      renderSmartPractice(profile);
    });

    document.getElementById('smart-ai-gen-btn')?.addEventListener('click', async () => {
      const targetConcept =
        intelState.smartConceptFilter && intelState.smartConceptFilter !== 'weakest_auto'
          ? L.getConceptById(intelState.smartConceptFilter)
          : (profile.weakAreas[0] ? L.getConceptById(profile.weakAreas[0].conceptId) : L.CONCEPTS[0]);
      intelState.smartAiLoading = true;
      renderSmartPractice(profile);
      try {
        const resp = await fetch('/api/adaptive/practice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            conceptId: targetConcept.id,
            conceptTitle: targetConcept.title,
            difficulty: profile.adaptiveDifficulty,
            format: intelState.smartFormatFilter === 'all' ? 'predict_output' : intelState.smartFormatFilter,
            recentMistakes: profile.topMisconceptions.map((m) => m.description),
            theme: intelState.theme
          })
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || `Server error (${resp.status})`);
        intelState.smartQueue = [data.question, ...intelState.smartQueue];
        intelState.smartIdx = 0;
        resetSmartQuestionUiState();
        playTone('correct');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Unable to generate AI practice question.');
      } finally {
        intelState.smartAiLoading = false;
        renderSmartPractice(profile);
      }
    });
  }

  function renderRevisionSchedule(profile) {
    const tbody = document.getElementById('intel-revision-tbody');
    if (!tbody) return;
    const sorted = [...profile.concepts].sort((a, b) => a.revision.urgencyRank - b.revision.urgencyRank);
    tbody.innerHTML = sorted
      .map((c) => {
        const scoreStr = c.masteryScore !== null ? `${c.masteryScore}%` : '—';
        return `
          <tr>
            <td><strong>${L.escapeHtml(c.title)}</strong></td>
            <td class="tabular-nums">${scoreStr}</td>
            <td><span>${c.classification.dotSymbol} ${L.escapeHtml(c.classification.label)}</span></td>
            <td><strong>${L.escapeHtml(c.revision.dueLabel)}</strong></td>
            <td>
              <button type="button" class="btn-chip" data-rev-practice="${c.conceptId}">
                ${c.revision.isDue ? 'Revise Today' : 'Practice'}
              </button>
            </td>
          </tr>
        `;
      })
      .join('');

    tbody.querySelectorAll('[data-rev-practice]').forEach((btn) => {
      btn.addEventListener('click', () => openIntelligencePracticeFor(btn.getAttribute('data-rev-practice')));
    });
  }

  // =========================================================================
  // AI LEARNING COACH CONTROLLER
  // =========================================================================
  function formatCoachMessageHtml(text) {
    const raw = String(text || '');
    const segments = raw.split(/(```[\s\S]*?```)/g);
    return segments
      .map((seg) => {
        if (seg.startsWith('```') && seg.endsWith('```')) {
          const code = seg.replace(/^```(?:python)?\n?/, '').replace(/```$/, '').trim();
          return `<pre class="code-block compact-code"><code>${L.highlightPython(code)}</code></pre>`;
        }
        let safe = L.escapeHtml(seg);
        safe = safe.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
        safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        safe = safe.replace(/\n/g, '<br />');
        return `<span>${safe}</span>`;
      })
      .join('');
  }

  function renderCoach() {
    const ctxPanel = document.getElementById('coach-context-panel');
    const msgsEl = document.getElementById('coach-messages');
    const sendBtn = document.getElementById('coach-send-btn');

    const ctx = L.buildStudentCoachContext(state, intelState.selectedConceptId);
    if (ctxPanel) {
      const weakHtml = ctx.weakAreas.length
        ? ctx.weakAreas.map((w) => `<li>${L.escapeHtml(w.title)} (${w.masteryScore}%)</li>`).join('')
        : '<li class="muted-text">None flagged yet</li>';
      const strongHtml = ctx.strengths.length
        ? ctx.strengths.map((s) => `<li>${L.escapeHtml(s.title)} (${s.masteryScore}%)</li>`).join('')
        : '<li class="muted-text">Building baseline</li>';
      const wrongHtml = ctx.recentWrongAnswers.length
        ? ctx.recentWrongAnswers
            .slice(0, 2)
            .map((w) => `<li>${L.escapeHtml(w.conceptTitle)}: answered "${L.escapeHtml(w.userAnswer)}"</li>`)
            .join('')
        : '<li class="muted-text">No recent wrong answers</li>';

      ctxPanel.innerHTML = `
        <div class="coach-ctx-grid">
          <div class="coach-ctx-stat">
            <span>Overall Mastery</span>
            <strong class="tabular-nums">${ctx.overallMastery !== null ? `${ctx.overallMastery}%` : 'Calibrating'}</strong>
          </div>
          <div class="coach-ctx-stat">
            <span>Difficulty Tier</span>
            <strong>${L.escapeHtml(ctx.adaptiveDifficulty)}</strong>
          </div>
        </div>
        <div class="coach-ctx-group">
          <strong>Weak / Focus Areas</strong>
          <ul>${weakHtml}</ul>
        </div>
        <div class="coach-ctx-group">
          <strong>Strengths</strong>
          <ul>${strongHtml}</ul>
        </div>
        <div class="coach-ctx-group">
          <strong>Recent Mistakes Logged</strong>
          <ul>${wrongHtml}</ul>
        </div>
        <div class="coach-ctx-group">
          <strong>Recommended Next</strong>
          <p class="muted-text small-text">${L.escapeHtml(ctx.recommendedNext ? `${ctx.recommendedNext.title} — ${ctx.recommendedNext.reason}` : 'Diagnostic Skill Check')}</p>
        </div>
      `;
    }

    if (sendBtn) {
      sendBtn.disabled = intelState.coachSending;
      sendBtn.textContent = intelState.coachSending ? 'Thinking...' : 'Send →';
    }

    if (msgsEl) {
      const history = Array.isArray(state.coachHistory) ? state.coachHistory : [];
      const introMsg = {
        role: 'model',
        text:
          ctx.overallMastery !== null
            ? `Hi ${ctx.userName}! I see your overall mastery is **${ctx.overallMastery}%** at **${ctx.adaptiveDifficulty}** tier.${ctx.weakAreas.length ? ` Your top priority to strengthen is **${ctx.weakAreas[0].title}** (${ctx.weakAreas[0].masteryScore}%).` : ''} Ask me about any mistake or click a prompt above!`
            : `Hi ${ctx.userName}! Right now we don't have enough quiz telemetry yet to score your weak topics. Ask me any Python question, or run the quick **Diagnostic Check** in Intelligence so I can tailor your study plan!`
      };

      const renderList = history.length ? history : [introMsg];
      let bubblesHtml = renderList
        .map((m) => {
          const isUser = m.role === 'user';
          return `
            <div class="coach-bubble ${isUser ? 'is-user' : 'is-model'}">
              <div class="coach-bubble-author">${isUser ? L.escapeHtml(ctx.userName) : 'Pybie AI Coach'}</div>
              <div class="coach-bubble-body">${formatCoachMessageHtml(m.text)}</div>
              ${
                !isUser && history.length > 0
                  ? `<div class="coach-bubble-actions">
                      <button type="button" class="btn-chip" data-coach-action="studio">Open Adaptive Studio</button>
                      <button type="button" class="btn-chip" data-coach-action="practice">Practice Recommended</button>
                    </div>`
                  : ''
              }
            </div>
          `;
        })
        .join('');

      if (intelState.coachSending) {
        bubblesHtml += `
          <div class="coach-bubble is-model">
            <div class="coach-bubble-author">Pybie AI Coach</div>
            <div class="skeleton-box" aria-busy="true">
              <div class="skeleton-shimmer line-lg"></div>
              <div class="skeleton-shimmer line-md"></div>
            </div>
          </div>
        `;
      }

      if (intelState.coachError) {
        bubblesHtml += `
          <div class="feedback-banner banner-wrong">
            <strong>AI Coach Unavailable</strong>
            <p>${L.escapeHtml(intelState.coachError)}</p>
          </div>
        `;
      }

      msgsEl.innerHTML = bubblesHtml;
      msgsEl.scrollTop = msgsEl.scrollHeight;

      msgsEl.querySelectorAll('[data-coach-action="studio"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const focusId = (ctx.weakAreas[0] && ctx.weakAreas[0].id) || L.CONCEPTS[0].id;
          openAdaptiveStudioFor(focusId);
        });
      });
      msgsEl.querySelectorAll('[data-coach-action="practice"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const focusId = (ctx.weakAreas[0] && ctx.weakAreas[0].id) || 'weakest_auto';
          openIntelligencePracticeFor(focusId);
        });
      });
    }
  }

  async function sendCoachMessage(promptText) {
    if (intelState.coachSending) return;
    const trimmed = String(promptText || '').trim();
    if (!trimmed) return;

    const prevHistory = Array.isArray(state.coachHistory) ? state.coachHistory : [];
    const withUser = [...prevHistory, { role: 'user', text: trimmed }].slice(-20);
    commitState({ ...state, coachHistory: withUser });

    intelState.coachSending = true;
    intelState.coachError = '';
    if (currentView === 'coach') renderCoach();

    try {
      const ctx = L.buildStudentCoachContext(state, intelState.selectedConceptId);
      const resp = await fetch('/api/coach/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          studentContext: ctx,
          history: prevHistory.slice(-8)
        })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || `Request failed with status ${resp.status}`);
      }
      const nextHist = [...withUser, { role: 'model', text: data.reply }].slice(-20);
      commitState({ ...state, coachHistory: nextHist });
      playTone('correct');
    } catch (err) {
      intelState.coachError = err instanceof Error ? err.message : 'Failed to reach AI Learning Coach.';
      playTone('wrong');
    } finally {
      intelState.coachSending = false;
      if (currentView === 'coach') renderCoach();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
