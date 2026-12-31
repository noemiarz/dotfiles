(() => {
  'use strict';

  const STATES = [
    'idle',
    'walking',
    'sitting_down',
    'sleeping',
    'getting_dragged_up',
    'lifted_and_held_up_f',
  ];
  const DRAG_STATES = ['getting_dragged_up', 'lifted_and_held_up_f'];
  const DIRS = [
    'east',
    'south-east',
    'south',
    'south-west',
    'west',
    'north-west',
    'north',
    'north-east',
  ];
  const FRONT_DIRS = ['south', 'south-east', 'south-west'];
  const SIT_DIRS = ['south', 'south-east', 'south-west', 'east', 'west'];
  const SLEEP_LEFT_DIRS = ['west', 'south-west'];
  const SLEEP_RIGHT_DIRS = ['east', 'south-east'];

  const FOODS = [
    {
      id: 'ramen',
      name: 'Garlic Ramen',
      favorite: true,
      lines: [
        'Garlic ramen, no pork... thank you.',
        '...Warm. This is my favorite.',
        'Delicious...',
      ],
    },
    {
      id: 'fanta',
      name: 'Fanta (LCL)',
      isDrink: true,
      lines: [
        'Tastes like LCL...',
        'Wait... is this LCL or Fanta?',
        'It all returns to Fanta...',
        "Smells like blood... oh, it's orange soda.",
        'Instrumentality in a can...',
        'Tastes like Third Impact.',
        'Wait... did Shinji turn into this?',
      ],
    },
    {
      id: 'tofu',
      name: 'Tofu & Edamame',
      lines: [
        'Simple and clean... thank you.',
        'Tofu and edamame... I like this.',
        '...Thank you for the meal.',
      ],
    },
    {
      id: 'salad',
      name: 'Garden Salad',
      lines: [
        'Fresh vegetables... crisp.',
        'I prefer vegetables. Thank you.',
        'Light and refreshing.',
      ],
    },
    {
      id: 'pancakes',
      name: 'Bread Stack',
      lines: [
        'Warm bread... comforting.',
        "...It's soft and good.",
        'Thank you for sharing.',
      ],
    },
    {
      id: 'veggie_burger',
      name: 'Veggie Burger',
      lines: [
        'So tall... how do I bite this?',
        "No meat inside? ...Then I'll eat it.",
        '...Surprisingly good.',
      ],
    },
    {
      id: 'rubik_cake',
      name: 'Cube Cake',
      lines: [
        '...Do I solve it first, or eat it?',
        'Strange geometry... sweet though.',
        'An unfamiliar ration...',
      ],
    },
    {
      id: 'mystery_stew',
      name: 'Mystery Stew',
      lines: [
        "Is this... Misato's cooking?",
        "...Green steam? I'll try one sip.",
        'Questionable color... not bad though.',
      ],
    },
    {
      id: 'meat_burger',
      name: 'Bacon Burger',
      isMeat: true,
      lines: [
        "I don't eat meat.",
        "No thank you... I don't eat meat.",
        "...Please take it back. I don't eat meat.",
      ],
    },
  ];

  const LINES = {
    greetMorning: [
      'Good morning.',
      "You're up early.",
      'EVA-00 systems nominal.',
      'Morning...',
      'Sync rate stable.',
      'A new day in Tokyo-3.',
      'Did you sleep well?',
      'The morning light is pale.',
    ],
    greetDay: [
      'Welcome back.',
      'Awaiting orders.',
      'Do you have a mission today?',
      '...Hello.',
      'Unit-00 standing by.',
      'I was waiting.',
      'All systems green.',
      'Ready when you are.',
    ],
    greetEvening: [
      'Good evening.',
      'The sky is quiet tonight.',
      'Still working...?',
      'The sun has set.',
      'Long day?',
      'Evening synchronization complete.',
      'You worked hard today.',
    ],
    greetNight: [
      "It's late... remember to rest.",
      'The moon is quiet tonight.',
      'Still awake...?',
      'Don’t push yourself too far.',
      'The night is very still.',
      'Even pilots need sleep.',
      'I’ll keep watch while you work.',
    ],
    pet: [
      '...Thank you.',
      'Warm...',
      "I don't mind this.",
      'What is this feeling...?',
      'Words of gratitude. The very first words.',
      "You don't have to worry about me.",
      '...',
      'Is this... kindness?',
      'Your hand is warm.',
      'I just... don’t know what face to make.',
      '...Should I smile?',
      'Because I have a bond with everyone.',
      'My heart feels quiet.',
      'You came to see me?',
    ],
    grab: [
      'Ah—',
      'Where are we going?',
      'Hold on.',
      'Deploying...?',
      '...?',
      'Please be gentle.',
      'Unscheduled relocation...',
      'Why are you lifting me?',
      'My feet left the ground...',
      'Wait...',
    ],
    dragQuip: [
      'I am not a doll.',
      'Still carrying me...?',
      'Where are you taking me?',
    ],
    drop: [
      'Landed.',
      'Here is fine.',
      'Position confirmed.',
      'Back on solid ground.',
      'Coordinates updated.',
      '...Safe.',
      'I can walk on my own, you know.',
    ],
    follow: [
      'Wait for me.',
      "I'll come with you.",
      'Following.',
      'Synchronizing...',
      'Where are you going?',
      'Lead the way.',
      'Matching your pace.',
      'I won’t fall behind.',
      'On your six.',
      'Walking together...',
    ],
    stopFollow: [
      "Okay, I'll stay here.",
      'Disengaging follow mode.',
      'Standing by.',
      "I'll stop following for now.",
    ],
    sit: [
      "I'll sit here for a bit.",
      'Resting my legs.',
      'Peaceful...',
      'Just watching.',
      'It’s calm down here.',
      'Observing.',
      'No hurry.',
      'Quiet moments are nice.',
      'Taking a short break.',
    ],
    sleep: [
      'Getting sleepy...',
      'Entering standby...',
      'Goodnight...',
      'Closing my eyes for a moment...',
      'Powering down...',
      'So drowsy...',
      'Drifting into LCL...',
    ],
    wake: [
      'Mm...?',
      'I was dreaming...',
      "I'm awake.",
      '...Did you call me?',
      'Standby ended.',
      'I saw the moon in my dream...',
      'Systems resuming...',
    ],
    overstimWarn: [
      "...That's a bit much.",
      'Too close...',
      'Slow down...',
      'My AT Field is tingling...',
    ],
    overstim: [
      'Too much... I need some quiet.',
      "Please stop... I'm going to lie down.",
      'AT Field at maximum... retreating.',
      'Too loud... I need to rest.',
      "That's enough... I'm going to sleep.",
    ],
    retreatBusy: [
      'I need a moment...',
      'Please... quiet for a bit.',
      'Going to sleep...',
    ],
    overstimSleep: [
      'Zzz... please let me rest.',
      '...Still tired.',
      'Not right now... resting.',
    ],
    ambient: [
      'So quiet here...',
      'The sea looks calm.',
      'No AT Field detected.',
      'EVA-00 on standby.',
      'I like the quiet.',
      'Who am I...?',
      'What am I...?',
      'If I smile... is that alright?',
      'Everything feels peaceful.',
      'Red eyes, blue hair...',
      '...',
      'Man fears the darkness...',
      'People cannot live without forgetting.',
      'A bond through the Eva...',
      'The wind feels cool.',
      'No Angels on radar.',
      'I wonder if it will rain.',
      'The water goes on forever.',
      'Just the sound of the waves...',
      'Am I the third, or the second...?',
      'Miso soup sounds nice.',
      'I don’t eat meat.',
      'Sync ratio holding steady.',
      'I am myself.',
    ],
  };

  const SPRITE_SIZE = 72;
  const HALF_SIZE = SPRITE_SIZE / 2;
  const EDGE_MARGIN = 56;
  const FOLLOW_STOP_RADIUS = 58;
  const FOLLOW_TRIGGER_DIST = 90;
  const SLEEP_WAKE_DIST = 42;
  const WANDER_SPEED = 95;
  const FOLLOW_SPEED = 125;
  const RETREAT_SPEED = 145;
  const STEP_INTERVAL_MS = 165;
  const ZZZ_INTERVAL_MS = 1500;
  const DRAG_THRESHOLD_PX = 6;
  const HOLD_RING_DELAY_MS = 90;
  const HOLD_MENU_DELAY_MS = 380;
  const AUTO_SPEECH_COOLDOWN_MS = 6500;
  const OVERSTIM_WINDOW_MS = 4500;
  const OVERSTIM_WARN_COUNT = 4;
  const OVERSTIM_TRIGGER_COUNT = 6;
  const MANUAL_SIT_DURATION_MS = 90000;

  const root = document.getElementById('rei-pet');
  const sprite = document.getElementById('rei-pet-sprite');
  const holdRing = document.getElementById('rei-hold-ring');
  const cooldownEl = document.getElementById('rei-pet-cooldown');
  const bubble = document.getElementById('rei-pet-bubble');
  const fxLayer = document.getElementById('rei-pet-fx');
  const radialMenu = document.getElementById('rei-radial-menu');

  if (!root || !sprite || !fxLayer) {
    window.ReiPet = { setEnabled() {}, setSpeechEnabled() {}, triggerPet() {} };
    return;
  }

  let preloaded = false;
  let enabled = false;
  let speechEnabled = true;
  let greeted = false;
  let mode = 'idle'; // 'idle' | 'wander' | 'follow' | 'sit' | 'sleep' | 'drag' | 'menu' | 'eat'
  let dir = 'south';
  let x = 220;
  let y = 420;
  let targetX = x;
  let targetY = y;
  let initializedPos = false;

  let mouseX = -9999;
  let mouseY = -9999;
  let lastMouseMoveAt = 0;
  let lastMouseDist = Infinity;

  let rafId = null;
  let lastFrameAt = 0;
  let stepAccumMs = 0;
  let stepPhase = false;
  let stateTimerId = null;
  let glanceTimerId = null;
  let zzzTimerId = null;
  let greetTimerId = null;
  let ambientTimerId = null;
  let dragQuipTimerId = null;
  let dragSettleTimerId = null;
  let dragPoseSwapTimerId = null;
  let holdRingTimerId = null;
  let holdMenuTimerId = null;
  let feedTimerIds = [];
  let bubbleHideTimerId = null;
  let bubbleClearTimerId = null;
  let bubbleVisible = false;
  let lastSpokenLine = '';
  let lastBubbleEndAt = 0;
  let grabSpoken = false;

  let followDeadline = 0;
  let followLocked = false;
  let autoFollowSuppressUntil = 0;
  let pointerDownWasFollowing = false;
  let menuWasFollowing = false;
  let listenersBound = false;
  let recentPetTimes = [];
  let sleepProtectedUntil = 0;
  let isOverstimulated = false;

  let dragActive = false;
  let dragMoved = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let activePointerId = null;
  let activeDragState = 'getting_dragged_up';
  let lastDragClientX = 0;
  let currentSrc = '';

  let menuOpen = false;
  let menuTier = 'main';
  let holdSlideActive = false;
  let highlightedNode = null;
  let radialLabelEl = null;
  let menuCloseTimerId = null;
  let cooldownTimerId = null;
  let overstimWakeAt = 0;

  function stopCooldownTimer() {
    if (cooldownTimerId !== null) {
      clearInterval(cooldownTimerId);
      cooldownTimerId = null;
    }
    overstimWakeAt = 0;
  }

  function updateCooldownPlacement() {
    if (!cooldownEl) return;
    if (x < 90) cooldownEl.dataset.align = 'left';
    else if (x > window.innerWidth - 90) cooldownEl.dataset.align = 'right';
    else cooldownEl.dataset.align = 'center';

    cooldownEl.dataset.pos = y < 105 ? 'below' : 'above';
  }

  function showCooldown(text) {
    if (!cooldownEl) return;
    cooldownEl.textContent = text;
    updateCooldownPlacement();
    cooldownEl.hidden = false;
    cooldownEl.classList.add('is-visible');
  }

  function hideCooldown() {
    stopCooldownTimer();
    if (!cooldownEl) return;
    cooldownEl.classList.remove('is-visible');
    cooldownEl.hidden = true;
    cooldownEl.textContent = '';
  }

  function startCooldownCountdown(durationMs) {
    stopCooldownTimer();
    if (!cooldownEl) return;
    overstimWakeAt = Date.now() + durationMs;
    const render = () => {
      if (!enabled || !isOverstimulated) {
        hideCooldown();
        return;
      }
      const secs = Math.max(1, Math.ceil((overstimWakeAt - Date.now()) / 1000));
      showCooldown(`zZ ${secs}s`);
    };
    render();
    cooldownTimerId = setInterval(render, 250);
  }

  function setOverstimulated(active) {
    const next = Boolean(active);
    if (!next) hideCooldown();
    if (next === isOverstimulated) return;
    isOverstimulated = next;
    root.classList.toggle('is-overstimulated', isOverstimulated);
    window.dispatchEvent(new CustomEvent('rei:overstimulated', { detail: { active: isOverstimulated } }));
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  function clampPosition(px, py) {
    const maxX = Math.max(EDGE_MARGIN, window.innerWidth - EDGE_MARGIN);
    const maxY = Math.max(EDGE_MARGIN, window.innerHeight - EDGE_MARGIN);
    return {
      x: clamp(px, Math.min(EDGE_MARGIN, maxX), maxX),
      y: clamp(py, Math.min(EDGE_MARGIN, maxY), maxY),
    };
  }

  function vectorToDir(dx, dy) {
    if (dx === 0 && dy === 0) return dir;
    const angle = Math.atan2(dy, dx);
    const norm = ((angle / (Math.PI / 4)) + 8) % 8;
    const idx = Math.round(norm) % 8;
    return DIRS[idx];
  }

  function preloadSprites() {
    if (preloaded) return;
    preloaded = true;
    for (const state of STATES) {
      for (const d of DIRS) {
        const img = new Image();
        img.src = `sprites/${state}/${d}.png`;
      }
    }
    for (const food of FOODS) {
      const img = new Image();
      img.src = `sprites/foods/${food.id}.png`;
    }
  }

  function setSprite(stateName, direction, stepping = false) {
    const nextSrc = `sprites/${stateName}/${direction}.png`;
    if (currentSrc !== nextSrc) {
      currentSrc = nextSrc;
      sprite.src = nextSrc;
    }
    sprite.classList.toggle('is-stepping', stepping);
    sprite.classList.toggle('is-drag-pose', DRAG_STATES.includes(stateName));
  }

  function updateBubblePlacement() {
    if (!bubble) return;
    if (x < 120) bubble.dataset.align = 'left';
    else if (x > window.innerWidth - 120) bubble.dataset.align = 'right';
    else bubble.dataset.align = 'center';

    bubble.dataset.pos = y < 105 ? 'below' : 'above';
  }

  function updateMenuPlacement() {
    if (!radialMenu) return;
    let shiftX = '';
    let shiftY = '';
    if (x < 130) shiftX = 'right';
    else if (x > window.innerWidth - 130) shiftX = 'left';
    if (y < 130) shiftY = 'down';
    else if (y > window.innerHeight - 130) shiftY = 'up';

    if (shiftX) radialMenu.dataset.shiftX = shiftX;
    else delete radialMenu.dataset.shiftX;
    if (shiftY) radialMenu.dataset.shiftY = shiftY;
    else delete radialMenu.dataset.shiftY;
  }

  function hideBubble(immediate = false) {
    if (!bubble) return;
    if (bubbleHideTimerId !== null) {
      clearTimeout(bubbleHideTimerId);
      bubbleHideTimerId = null;
    }
    if (bubbleClearTimerId !== null) {
      clearTimeout(bubbleClearTimerId);
      bubbleClearTimerId = null;
    }
    bubble.classList.remove('is-visible');
    if (immediate) {
      bubble.hidden = true;
      bubbleVisible = false;
      return;
    }
    bubbleClearTimerId = setTimeout(() => {
      bubbleClearTimerId = null;
      bubble.hidden = true;
      bubbleVisible = false;
      lastBubbleEndAt = Date.now();
    }, 190);
  }

  function say(pool, { force = false, chance = 1 } = {}) {
    if (!bubble || !enabled || !speechEnabled || !Array.isArray(pool) || pool.length === 0) return;
    if (!force) {
      if (Math.random() > chance) return;
      if (bubbleVisible) return;
      if (lastBubbleEndAt > 0 && Date.now() - lastBubbleEndAt < AUTO_SPEECH_COOLDOWN_MS) return;
    }

    let line = pick(pool);
    if (pool.length > 1 && line === lastSpokenLine) {
      line = pool[(pool.indexOf(line) + 1) % pool.length];
    }
    lastSpokenLine = line;

    if (bubbleHideTimerId !== null) {
      clearTimeout(bubbleHideTimerId);
      bubbleHideTimerId = null;
    }
    if (bubbleClearTimerId !== null) {
      clearTimeout(bubbleClearTimerId);
      bubbleClearTimerId = null;
    }

    bubble.textContent = line;
    updateBubblePlacement();
    bubble.hidden = false;
    bubbleVisible = true;
    bubble.classList.remove('is-visible');

    requestAnimationFrame(() => {
      if (!enabled || !speechEnabled || !bubbleVisible) return;
      bubble.classList.add('is-visible');
    });

    const holdMs = clamp(1900 + line.length * 55, 2400, 4200);
    bubbleHideTimerId = setTimeout(() => {
      bubbleHideTimerId = null;
      hideBubble(false);
    }, holdMs);
  }

  function scheduleAmbientSpeech() {
    if (ambientTimerId !== null) {
      clearTimeout(ambientTimerId);
      ambientTimerId = null;
    }
    if (!enabled || !speechEnabled) return;

    ambientTimerId = setTimeout(() => {
      ambientTimerId = null;
      if (!enabled || !speechEnabled) return;
      if ((mode === 'idle' || mode === 'wander' || mode === 'sit') && !bubbleVisible && !menuOpen) {
        say(LINES.ambient, { chance: 1 });
      }
      scheduleAmbientSpeech();
    }, rand(14000, 26000));
  }

  function getGreetingPool() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return LINES.greetMorning;
    if (hour >= 12 && hour < 18) return LINES.greetDay;
    if (hour >= 18 && hour < 23) return LINES.greetEvening;
    return LINES.greetNight;
  }

  function applyTransform() {
    const tx = Math.round(x - HALF_SIZE);
    const ty = Math.round(y - HALF_SIZE);
    root.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    if (isOverstimulated) updateCooldownPlacement();
    if (bubbleVisible) updateBubblePlacement();
    if (menuOpen) updateMenuPlacement();
  }

  function clearDragQuipTimer() {
    if (dragQuipTimerId !== null) {
      clearTimeout(dragQuipTimerId);
      dragQuipTimerId = null;
    }
  }

  function clearDragPoseTimers() {
    if (dragSettleTimerId !== null) {
      clearTimeout(dragSettleTimerId);
      dragSettleTimerId = null;
    }
    if (dragPoseSwapTimerId !== null) {
      clearTimeout(dragPoseSwapTimerId);
      dragPoseSwapTimerId = null;
    }
  }

  function clearHoldTimers() {
    if (holdRingTimerId !== null) {
      clearTimeout(holdRingTimerId);
      holdRingTimerId = null;
    }
    if (holdMenuTimerId !== null) {
      clearTimeout(holdMenuTimerId);
      holdMenuTimerId = null;
    }
    if (holdRing) holdRing.hidden = true;
  }

  function clearFeedTimers() {
    for (const id of feedTimerIds) clearTimeout(id);
    feedTimerIds = [];
    sprite.classList.remove('is-munching', 'is-refusing');
    const strayFood = fxLayer.querySelectorAll('.rei-fx-food');
    for (const node of strayFood) {
      if (node.parentNode) node.parentNode.removeChild(node);
    }
  }

  function clearStateTimers() {
    if (stateTimerId !== null) {
      clearTimeout(stateTimerId);
      stateTimerId = null;
    }
    if (glanceTimerId !== null) {
      clearTimeout(glanceTimerId);
      glanceTimerId = null;
    }
    if (zzzTimerId !== null) {
      clearInterval(zzzTimerId);
      zzzTimerId = null;
    }
    clearDragQuipTimer();
    clearDragPoseTimers();
    clearHoldTimers();
    clearFeedTimers();
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastFrameAt = 0;
  }

  function startLoop() {
    if (rafId !== null || !enabled) return;
    lastFrameAt = performance.now();
    rafId = requestAnimationFrame(onFrame);
  }

  function spawnFx(className, text, durationMs) {
    const node = document.createElement('span');
    node.className = className;
    node.textContent = text;
    fxLayer.appendChild(node);
    const cleanup = () => {
      if (node.parentNode) node.parentNode.removeChild(node);
    };
    node.addEventListener('animationend', cleanup, { once: true });
    setTimeout(cleanup, durationMs);
  }

  function createSvgIcon(paths, size = 17) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.9');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    for (const [tag, attrs] of paths) {
      const el = document.createElementNS(ns, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      svg.appendChild(el);
    }
    return svg;
  }

  function setRadialLabel(text) {
    if (!radialLabelEl) return;
    if (text) {
      radialLabelEl.textContent = text;
      radialLabelEl.classList.add('is-visible');
    } else {
      radialLabelEl.classList.remove('is-visible');
    }
  }

  function clearHighlightedNode() {
    if (highlightedNode) {
      highlightedNode.classList.remove('is-highlighted');
      highlightedNode = null;
    }
  }

  function closeRadialMenu(immediate = false) {
    if (!radialMenu) return;
    if (menuCloseTimerId !== null) {
      clearTimeout(menuCloseTimerId);
      menuCloseTimerId = null;
    }
    const wasOpen = menuOpen;
    menuOpen = false;
    holdSlideActive = false;
    clearHighlightedNode();
    radialLabelEl = null;
    radialMenu.classList.remove('is-open');

    if (immediate || !wasOpen) {
      radialMenu.hidden = true;
      radialMenu.textContent = '';
      root.classList.remove('is-menu-open');
      return;
    }

    menuCloseTimerId = setTimeout(() => {
      menuCloseTimerId = null;
      if (menuOpen) return;
      radialMenu.hidden = true;
      radialMenu.textContent = '';
      root.classList.remove('is-menu-open');
    }, 170);
  }

  function openRadialMenu(tier = 'main') {
    if (!radialMenu || !enabled) return;
    if (menuCloseTimerId !== null) {
      clearTimeout(menuCloseTimerId);
      menuCloseTimerId = null;
    }
    if (mode !== 'menu') {
      menuWasFollowing = followLocked || mode === 'follow' || pointerDownWasFollowing;
      pointerDownWasFollowing = false;
    }
    clearStateTimers();
    stopLoop();
    hideBubble(true);

    menuOpen = true;
    menuTier = tier;
    mode = 'menu';
    root.dataset.state = 'menu';
    root.classList.add('is-menu-open');
    setSprite('idle', 'south', false);
    dir = 'south';

    clearHighlightedNode();
    radialMenu.textContent = '';
    radialMenu.hidden = false;
    radialMenu.classList.remove('is-open');
    updateMenuPlacement();

    const haloEl = document.createElement('div');
    haloEl.className = tier === 'food' ? 'rei-radial-halo is-food-tier' : 'rei-radial-halo';
    haloEl.setAttribute('aria-hidden', 'true');
    radialMenu.appendChild(haloEl);

    const labelEl = document.createElement('div');
    labelEl.className = 'rei-radial-label';
    radialLabelEl = labelEl;

    const makeNode = (cls, label, onActivate, contentNode, extraClass = '') => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `rei-radial-node ${cls} ${extraClass}`.trim();
      btn.setAttribute('role', 'menuitem');
      btn.setAttribute('aria-label', label);
      btn.dataset.label = label;
      btn.appendChild(contentNode);
      btn.addEventListener('pointerenter', () => setRadialLabel(label));
      btn.addEventListener('pointerleave', () => setRadialLabel(''));
      btn.addEventListener('focus', () => setRadialLabel(label));
      btn.addEventListener('blur', () => setRadialLabel(''));
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        onActivate();
      });
      btn._onRadialActivate = onActivate;
      return btn;
    };

    if (tier === 'main') {
      const ramenImg = document.createElement('img');
      ramenImg.className = 'rei-radial-food-img';
      ramenImg.src = 'sprites/foods/ramen.png';
      ramenImg.alt = '';
      ramenImg.draggable = false;

      const heartSvg = createSvgIcon(
        [['path', { d: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z' }]],
        16
      );

      const talkSvg = createSvgIcon(
        [['path', { d: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' }]],
        16
      );

      const zzzSpan = document.createElement('span');
      zzzSpan.textContent = 'zZ';

      const sitSvg = createSvgIcon(
        [
          ['circle', { cx: '12', cy: '6', r: '2.5' }],
          ['path', { d: 'M12 9v5l4 2v4' }],
          ['path', { d: 'M8 15h4' }],
        ],
        16
      );

      const followSvg = menuWasFollowing
        ? createSvgIcon(
          [['rect', { x: '6', y: '6', width: '12', height: '12', rx: '2' }]],
          14
        )
        : createSvgIcon(
          [['polygon', { points: '3 11 22 2 13 21 11 13 3 11' }]],
          15
        );

      const items = [
        makeNode('radial-6-0', 'Feed', () => openRadialMenu('food'), ramenImg),
        makeNode('radial-6-1', 'Pet', () => { closeRadialMenu(); triggerPet(); }, heartSvg, 'rei-radial-node-heart'),
        makeNode('radial-6-2', 'Talk', () => { closeRadialMenu(); enterIdle('south'); say(LINES.ambient, { force: true }); }, talkSvg),
        makeNode('radial-6-3', 'Sleep', () => { followLocked = false; closeRadialMenu(); enterSleep(); }, zzzSpan, 'rei-radial-node-zzz'),
        makeNode('radial-6-4', 'Sit', () => {
          followLocked = false;
          autoFollowSuppressUntil = Date.now() + MANUAL_SIT_DURATION_MS;
          closeRadialMenu();
          enterSit(MANUAL_SIT_DURATION_MS);
        }, sitSvg),
        menuWasFollowing
          ? makeNode(
            'radial-6-5',
            'Stop Follow',
            () => {
              followLocked = false;
              autoFollowSuppressUntil = Date.now() + 10000;
              closeRadialMenu();
              enterIdle('south');
              say(LINES.stopFollow, { force: true });
            },
            followSvg,
            'rei-radial-node-active'
          )
          : makeNode(
            'radial-6-5',
            'Follow',
            () => {
              followLocked = true;
              autoFollowSuppressUntil = 0;
              closeRadialMenu();
              enterFollow({ persistent: true });
            },
            followSvg
          ),
      ];
      for (const n of items) radialMenu.appendChild(n);

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'rei-radial-center';
      closeBtn.setAttribute('aria-label', 'Close menu');
      closeBtn.textContent = '×';
      closeBtn._onRadialActivate = () => {
        closeRadialMenu();
        enterIdle('south');
      };
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeBtn._onRadialActivate();
      });
      closeBtn.addEventListener('pointerenter', () => setRadialLabel('Close'));
      closeBtn.addEventListener('pointerleave', () => setRadialLabel(''));
      radialMenu.appendChild(closeBtn);
    } else {
      FOODS.forEach((food, idx) => {
        const img = document.createElement('img');
        img.className = 'rei-radial-food-img';
        img.src = `sprites/foods/${food.id}.png`;
        img.alt = '';
        img.draggable = false;
        const node = makeNode(
          `radial-9-${idx}`,
          food.name,
          () => feedRei(food),
          img
        );
        radialMenu.appendChild(node);
      });

      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'rei-radial-center';
      backBtn.setAttribute('aria-label', 'Back');
      backBtn.textContent = '←';
      backBtn._onRadialActivate = () => openRadialMenu('main');
      backBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openRadialMenu('main');
      });
      backBtn.addEventListener('pointerenter', () => setRadialLabel('Back'));
      backBtn.addEventListener('pointerleave', () => setRadialLabel(''));
      radialMenu.appendChild(backBtn);
    }

    radialMenu.appendChild(labelEl);

    // Commit hidden/collapsed starting geometry before adding .is-open so the spring bloom always plays
    void radialMenu.offsetWidth;
    if (menuOpen && radialMenu) radialMenu.classList.add('is-open');
  }

  function feedRei(food) {
    closeRadialMenu();
    clearStateTimers();
    stopLoop();
    hideBubble(true);

    mode = 'eat';
    root.dataset.state = 'eating';
    dir = 'south';
    setSprite('sitting_down', 'south', false);

    const foodImg = document.createElement('img');
    foodImg.className = 'rei-fx-food';
    foodImg.src = `sprites/foods/${food.id}.png`;
    foodImg.alt = food.name;
    foodImg.draggable = false;
    fxLayer.appendChild(foodImg);

    const removeFood = () => {
      if (foodImg.parentNode) foodImg.parentNode.removeChild(foodImg);
    };

    if (food.isMeat) {
      sprite.classList.add('is-refusing');
      say(food.lines, { force: true });
      feedTimerIds.push(
        setTimeout(() => {
          foodImg.classList.add('is-rejected');
        }, 280)
      );
      feedTimerIds.push(
        setTimeout(() => {
          sprite.classList.remove('is-refusing');
          removeFood();
          enterIdle('south');
        }, 1500)
      );
      return;
    }

    sprite.classList.add('is-munching');
    say(food.lines, { force: true });

    const stagePrefix = food.isDrink ? 'sip' : 'bite';
    const fxClass = food.isDrink ? 'rei-fx-lcl' : 'rei-fx-sparkle';
    const fxGlyphA = food.isDrink ? '°' : '✦';
    const fxGlyphB = food.isDrink ? '○' : '✦';

    feedTimerIds.push(
      setTimeout(() => {
        foodImg.classList.add(`${stagePrefix}-1`);
        spawnFx(fxClass, fxGlyphA, 700);
      }, 320)
    );
    feedTimerIds.push(
      setTimeout(() => {
        foodImg.classList.add(`${stagePrefix}-2`);
        spawnFx(fxClass, fxGlyphB, 700);
      }, 680)
    );
    feedTimerIds.push(
      setTimeout(() => {
        foodImg.classList.add(`${stagePrefix}-3`);
        if (food.favorite) spawnFx('rei-fx-heart', '♥', 950);
        else spawnFx(fxClass, fxGlyphA, 700);
      }, 1040)
    );
    feedTimerIds.push(
      setTimeout(() => {
        sprite.classList.remove('is-munching');
        removeFood();
        enterSit();
      }, 1450)
    );
  }

  function pickInitialPosition() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const leftSide = Math.random() < 0.5;
    const px = leftSide
      ? rand(EDGE_MARGIN + 20, Math.max(EDGE_MARGIN + 40, vw * 0.24))
      : rand(Math.min(vw - EDGE_MARGIN - 40, vw * 0.76), Math.max(EDGE_MARGIN + 40, vw - EDGE_MARGIN - 20));
    const py = rand(Math.max(EDGE_MARGIN + 40, vh * 0.58), Math.max(EDGE_MARGIN + 60, vh - EDGE_MARGIN - 36));
    const clamped = clampPosition(px, py);
    x = clamped.x;
    y = clamped.y;
    initializedPos = true;
    applyTransform();
  }

  function pickWanderTarget() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const minX = EDGE_MARGIN;
    const maxX = Math.max(minX, vw - EDGE_MARGIN);
    const minY = EDGE_MARGIN;
    const maxY = Math.max(minY, vh - EDGE_MARGIN);

    for (let i = 0; i < 8; i++) {
      const dist = rand(120, 420);
      const angle = rand(0, Math.PI * 2);
      const nx = clamp(x + Math.cos(angle) * dist, minX, maxX);
      const ny = clamp(y + Math.sin(angle) * dist, minY, maxY);
      if (Math.hypot(nx - x, ny - y) >= 85) {
        return { x: nx, y: ny };
      }
    }
    return { x: rand(minX, maxX), y: rand(minY, maxY) };
  }

  function mouseRecentlyActive(withinMs) {
    return lastMouseMoveAt > 0 && Date.now() - lastMouseMoveAt <= withinMs;
  }

  function distToMouse() {
    if (mouseX < 0 || mouseY < 0) return Infinity;
    return Math.hypot(mouseX - x, mouseY - y);
  }

  function chooseSleepDir() {
    const isLeft = dir.includes('west');
    const isRight = dir.includes('east');
    if (isLeft) return pick(SLEEP_LEFT_DIRS);
    if (isRight) return pick(SLEEP_RIGHT_DIRS);
    return pick([...SLEEP_LEFT_DIRS, ...SLEEP_RIGHT_DIRS]);
  }

  function chooseAdjacentDir(current) {
    const idx = DIRS.indexOf(current);
    if (idx === -1) return pick(FRONT_DIRS);
    const offset = Math.random() < 0.5 ? -1 : 1;
    return DIRS[(idx + offset + 8) % 8];
  }

  function enterIdle(preferDir) {
    if (!enabled) return;
    clearStateTimers();
    stopLoop();
    mode = 'idle';
    root.dataset.state = 'idle';
    if (preferDir) {
      dir = preferDir;
    } else if (!FRONT_DIRS.includes(dir) && Math.random() < 0.65) {
      dir = pick(FRONT_DIRS);
    }
    setSprite('idle', dir, false);

    glanceTimerId = setTimeout(() => {
      if (!enabled || mode !== 'idle') return;
      dir = Math.random() < 0.6 ? pick(FRONT_DIRS) : chooseAdjacentDir(dir);
      setSprite('idle', dir, false);
    }, rand(900, 2000));

    const duration = rand(2200, 5500);
    if (followLocked) return;
    stateTimerId = setTimeout(() => {
      if (!enabled || mode !== 'idle') return;
      const roll = Math.random();
      const canAutoFollow = Date.now() >= autoFollowSuppressUntil;
      if (canAutoFollow && mouseRecentlyActive(2500) && distToMouse() > 75) {
        if (roll < 0.5) enterFollow();
        else if (roll < 0.8) enterWander();
        else enterSit();
      } else {
        if (roll < 0.42) enterWander();
        else if (roll < 0.78) enterSit();
        else enterSit(1200, () => enterSleep());
      }
    }, duration);
  }

  function enterWander() {
    if (!enabled) return;
    clearStateTimers();
    mode = 'wander';
    root.dataset.state = 'walking';
    const next = pickWanderTarget();
    targetX = next.x;
    targetY = next.y;
    dir = vectorToDir(targetX - x, targetY - y);
    stepAccumMs = 0;
    stepPhase = true;
    setSprite('walking', dir, true);
    startLoop();
  }

  function enterFollow({ persistent = false, silent = false } = {}) {
    if (!enabled || (!persistent && (mouseX < 0 || mouseY < 0))) {
      enterWander();
      return;
    }
    if (persistent && (mouseX < 0 || mouseY < 0)) {
      enterIdle('south');
      if (!silent) say(LINES.follow, { chance: 0.85 });
      return;
    }
    clearStateTimers();
    mode = 'follow';
    root.dataset.state = 'walking';
    followDeadline = persistent ? Infinity : Date.now() + rand(4000, 9000);
    dir = vectorToDir(mouseX - x, mouseY - y);
    stepAccumMs = 0;
    stepPhase = true;
    setSprite('walking', dir, true);
    if (!silent) say(LINES.follow, { chance: persistent ? 0.85 : 0.45 });
    startLoop();
  }

  function enterSit(customDurationMs, onComplete) {
    if (!enabled) return;
    clearStateTimers();
    stopLoop();
    mode = 'sit';
    root.dataset.state = 'sitting';
    if (!SIT_DIRS.includes(dir)) {
      dir = pick(FRONT_DIRS);
    }
    setSprite('sitting_down', dir, false);
    if (typeof onComplete !== 'function') {
      say(LINES.sit, customDurationMs === MANUAL_SIT_DURATION_MS ? { force: true } : { chance: 0.4 });
    }

    const duration = typeof customDurationMs === 'number' ? customDurationMs : rand(5000, 11000);
    stateTimerId = setTimeout(() => {
      if (!enabled || mode !== 'sit') return;
      if (typeof onComplete === 'function') {
        onComplete();
        return;
      }
      const roll = Math.random();
      const canAutoFollow = Date.now() >= autoFollowSuppressUntil;
      if (roll < 0.45) enterSleep();
      else if (roll < 0.8) enterWander();
      else if (canAutoFollow && mouseRecentlyActive(2500) && distToMouse() > 80) enterFollow();
      else enterIdle();
    }, duration);
  }

  function pickRetreatTarget() {
    const pad = EDGE_MARGIN + 24;
    const minX = Math.min(pad, window.innerWidth / 2);
    const maxX = Math.max(minX, window.innerWidth - pad);
    const minY = Math.min(pad, window.innerHeight / 2);
    const maxY = Math.max(minY, window.innerHeight - pad);

    const candidates = [
      { x: minX, y: maxY },
      { x: maxX, y: maxY },
      { x: minX, y: minY },
      { x: maxX, y: minY },
    ];

    if (mouseX >= 0 && mouseY >= 0) {
      candidates.push({
        x: clamp(window.innerWidth - mouseX, minX, maxX),
        y: clamp(window.innerHeight - mouseY, minY, maxY),
      });
    }

    const scored = candidates.map((pt) => {
      const distSelf = Math.hypot(pt.x - x, pt.y - y);
      const distCursor = mouseX >= 0 && mouseY >= 0 ? Math.hypot(pt.x - mouseX, pt.y - mouseY) : distSelf;
      return { pt, score: distCursor * 0.65 + distSelf * 0.35 };
    });
    scored.sort((a, b) => b.score - a.score);
    const topPool = scored.slice(0, 2).map((s) => s.pt);
    const chosen = pick(topPool);
    return clampPosition(chosen.x + rand(-24, 24), chosen.y + rand(-18, 18));
  }

  function enterOverstimulated() {
    closeRadialMenu(true);
    clearStateTimers();
    stopLoop();
    recentPetTimes = [];
    followLocked = false;
    setOverstimulated(true);
    showCooldown('Resting…');

    mode = 'retreat';
    root.dataset.state = 'retreat';
    spawnFx('rei-fx-overstim', '...!', 1000);
    sprite.classList.add('is-refusing');
    setTimeout(() => sprite.classList.remove('is-refusing'), 420);
    say(LINES.overstim, { force: true });

    const target = pickRetreatTarget();
    targetX = target.x;
    targetY = target.y;
    dir = vectorToDir(targetX - x, targetY - y);
    stepAccumMs = 0;
    stepPhase = true;
    setSprite('walking', dir, true);
    startLoop();
  }

  function enterSleep({ deep = false } = {}) {
    if (!enabled) return;
    clearStateTimers();
    stopLoop();
    mode = 'sleep';
    root.dataset.state = 'sleeping';
    dir = chooseSleepDir();
    setSprite('sleeping', dir, false);
    if (deep) {
      sleepProtectedUntil = Date.now() + 6000;
    } else {
      say(LINES.sleep, { chance: 0.55 });
    }

    let zToggle = false;
    const emitZ = () => {
      if (!enabled || mode !== 'sleep') return;
      zToggle = !zToggle;
      spawnFx('rei-fx-zzz', zToggle ? 'z' : 'Z', 1800);
    };
    setTimeout(emitZ, 300);
    zzzTimerId = setInterval(emitZ, ZZZ_INTERVAL_MS);

    const duration = deep ? rand(14000, 24000) : rand(10000, 20000);
    if (deep && isOverstimulated) startCooldownCountdown(duration);
    stateTimerId = setTimeout(() => {
      if (!enabled || mode !== 'sleep') return;
      if (isOverstimulated) setOverstimulated(false);
      say(LINES.wake, { chance: 0.6 });
      enterSit(1600, () => enterIdle('south'));
    }, duration);
  }

  function onFrame(now) {
    rafId = null;
    if (!enabled || (mode !== 'wander' && mode !== 'follow' && mode !== 'retreat')) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameAt) / 1000));
    lastFrameAt = now;

    if (mode === 'follow') {
      const dx = mouseX - x;
      const dy = mouseY - y;
      const dist = Math.hypot(dx, dy);

      if (followLocked) {
        if (dist <= FOLLOW_STOP_RADIUS) {
          enterIdle(vectorToDir(dx, dy));
          return;
        }
      } else if (dist <= FOLLOW_STOP_RADIUS || Date.now() >= followDeadline || !mouseRecentlyActive(3000)) {
        enterIdle(vectorToDir(dx, dy));
        return;
      }

      const stepDist = Math.min(dist - FOLLOW_STOP_RADIUS + 4, FOLLOW_SPEED * dt);
      const clamped = clampPosition(x + (dx / dist) * stepDist, y + (dy / dist) * stepDist);
      x = clamped.x;
      y = clamped.y;
      dir = vectorToDir(dx, dy);
    } else if (mode === 'retreat') {
      const dx = targetX - x;
      const dy = targetY - y;
      const dist = Math.hypot(dx, dy);

      if (dist <= 8) {
        const clamped = clampPosition(targetX, targetY);
        x = clamped.x;
        y = clamped.y;
        applyTransform();
        enterSit(550, () => enterSleep({ deep: true }));
        return;
      }

      const move = Math.min(dist, RETREAT_SPEED * dt);
      const clamped = clampPosition(x + (dx / dist) * move, y + (dy / dist) * move);
      x = clamped.x;
      y = clamped.y;
      dir = vectorToDir(dx, dy);
    } else if (mode === 'wander') {
      const dx = targetX - x;
      const dy = targetY - y;
      const dist = Math.hypot(dx, dy);

      if (dist <= 6) {
        const clamped = clampPosition(targetX, targetY);
        x = clamped.x;
        y = clamped.y;
        applyTransform();
        const roll = Math.random();
        if (roll < 0.48) enterIdle();
        else if (roll < 0.8) enterSit();
        else enterWander();
        return;
      }

      const move = Math.min(dist, WANDER_SPEED * dt);
      const clamped = clampPosition(x + (dx / dist) * move, y + (dy / dist) * move);
      x = clamped.x;
      y = clamped.y;
      dir = vectorToDir(dx, dy);
    }

    stepAccumMs += dt * 1000;
    if (stepAccumMs >= STEP_INTERVAL_MS) {
      stepAccumMs -= STEP_INTERVAL_MS;
      stepPhase = !stepPhase;
    }

    setSprite(stepPhase ? 'walking' : 'idle', dir, stepPhase);
    applyTransform();
    rafId = requestAnimationFrame(onFrame);
  }

  function startDragReaction() {
    if (grabSpoken) return;
    grabSpoken = true;
    const isDollLine = Math.random() < 0.28 && lastSpokenLine !== 'I am not a doll.';
    say(isDollLine ? ['I am not a doll.'] : LINES.grab, { force: true });

    clearDragQuipTimer();
    dragQuipTimerId = setTimeout(() => {
      dragQuipTimerId = null;
      if (!enabled || !speechEnabled || !dragActive || !dragMoved) return;
      const midLine = Math.random() < 0.5 && lastSpokenLine !== 'I am not a doll.'
        ? ['I am not a doll.']
        : LINES.dragQuip;
      say(midLine, { force: true });
    }, 2800);
  }

  function scheduleDragPoseSwap() {
    if (dragPoseSwapTimerId !== null) {
      clearTimeout(dragPoseSwapTimerId);
      dragPoseSwapTimerId = null;
    }
    if (!enabled || !dragActive || !dragMoved) return;

    dragPoseSwapTimerId = setTimeout(() => {
      dragPoseSwapTimerId = null;
      if (!enabled || !dragActive || !dragMoved) return;
      if (Math.random() < 0.6) {
        const other = DRAG_STATES.find((s) => s !== activeDragState) || activeDragState;
        activeDragState = Math.random() < 0.8 ? other : pick(DRAG_STATES);
        setSprite(activeDragState, dir, false);
      }
      scheduleDragPoseSwap();
    }, rand(1800, 3200));
  }

  function beginActiveDrag(clientX) {
    clearHoldTimers();
    dragMoved = true;
    root.classList.add('is-dragging');
    activeDragState = pick(DRAG_STATES);
    lastDragClientX = clientX;
    dir = 'south';
    setSprite(activeDragState, dir, false);
    startDragReaction();
    scheduleDragPoseSwap();
  }

  function updateDragMove(clientX, clientY) {
    const vx = clientX - lastDragClientX;
    lastDragClientX = clientX;

    if (vx > 10) dir = 'east';
    else if (vx > 2) dir = 'south-east';
    else if (vx < -10) dir = 'west';
    else if (vx < -2) dir = 'south-west';

    setSprite(activeDragState, dir, false);

    const clamped = clampPosition(clientX + dragOffsetX, clientY + dragOffsetY);
    x = clamped.x;
    y = clamped.y;
    applyTransform();

    if (dragSettleTimerId !== null) {
      clearTimeout(dragSettleTimerId);
    }
    dragSettleTimerId = setTimeout(() => {
      dragSettleTimerId = null;
      if (!enabled || !dragActive || !dragMoved) return;
      dir = 'south';
      setSprite(activeDragState, 'south', false);
    }, 160);
  }

  function updateHoldSlideHighlight(clientX, clientY) {
    const elUnder = document.elementFromPoint(clientX, clientY);
    const candidate = elUnder ? elUnder.closest('.rei-radial-node, .rei-radial-center') : null;
    if (candidate && radialMenu && radialMenu.contains(candidate)) {
      if (highlightedNode !== candidate) {
        clearHighlightedNode();
        highlightedNode = candidate;
        candidate.classList.add('is-highlighted');
        setRadialLabel(candidate.dataset.label || candidate.getAttribute('aria-label') || '');
      }
    } else if (highlightedNode) {
      clearHighlightedNode();
      setRadialLabel('');
    }
  }

  function onMouseMove(e) {
    if (!enabled) return;
    mouseX = e.clientX;
    mouseY = e.clientY;
    lastMouseMoveAt = Date.now();

    if (holdSlideActive) {
      updateHoldSlideHighlight(e.clientX, e.clientY);
      return;
    }

    if (dragActive) {
      const moveFromStart = Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY);
      if (moveFromStart > DRAG_THRESHOLD_PX && !dragMoved) {
        beginActiveDrag(e.clientX);
      }
      if (dragMoved) {
        updateDragMove(e.clientX, e.clientY);
      }
      return;
    }

    const dist = distToMouse();
    const prevDist = lastMouseDist;
    lastMouseDist = dist;

    if (mode === 'menu' || mode === 'eat' || mode === 'retreat') return;

    if (mode === 'sleep') {
      if (isOverstimulated || Date.now() < sleepProtectedUntil) return;
      if (dist < SLEEP_WAKE_DIST && prevDist >= SLEEP_WAKE_DIST) {
        say(LINES.wake, { chance: 0.6 });
        enterIdle(vectorToDir(mouseX - x, mouseY - y));
      }
      return;
    }

    if (followLocked) {
      if (mode === 'idle' && dist > FOLLOW_STOP_RADIUS + 20) {
        enterFollow({ persistent: true, silent: true });
      }
      return;
    }

    if (Date.now() >= autoFollowSuppressUntil && dist > FOLLOW_TRIGGER_DIST) {
      if ((mode === 'idle' || mode === 'wander') && Math.random() < 0.08) {
        enterFollow();
      } else if (mode === 'sit' && Math.random() < 0.025) {
        enterFollow();
      }
    }
  }

  function onPointerDown(e) {
    if (!enabled || e.button !== 0) return;
    if (radialMenu && radialMenu.contains(e.target)) return;
    e.stopPropagation();

    if (isOverstimulated) {
      say(mode === 'sleep' ? LINES.overstimSleep : LINES.retreatBusy, { force: true });
      return;
    }

    if (menuOpen) {
      closeRadialMenu();
    }

    activePointerId = e.pointerId;
    pointerDownWasFollowing = followLocked || mode === 'follow';
    dragActive = true;
    dragMoved = false;
    grabSpoken = false;
    holdSlideActive = false;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    lastDragClientX = e.clientX;
    dragOffsetX = x - e.clientX;
    dragOffsetY = y - e.clientY;

    try {
      root.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture is unavailable
    }

    clearStateTimers();
    stopLoop();
    mode = 'drag';
    root.dataset.state = 'drag';

    holdRingTimerId = setTimeout(() => {
      holdRingTimerId = null;
      if (dragActive && !dragMoved && holdRing) {
        holdRing.hidden = false;
      }
    }, HOLD_RING_DELAY_MS);

    holdMenuTimerId = setTimeout(() => {
      holdMenuTimerId = null;
      if (!dragActive || dragMoved) return;
      if (holdRing) holdRing.hidden = true;
      dragActive = false;
      holdSlideActive = true;
      openRadialMenu('main');
    }, HOLD_MENU_DELAY_MS);
  }

  function onPointerMove(e) {
    if (e.pointerId !== activePointerId) return;
    mouseX = e.clientX;
    mouseY = e.clientY;
    lastMouseMoveAt = Date.now();

    if (holdSlideActive) {
      updateHoldSlideHighlight(e.clientX, e.clientY);
      return;
    }

    if (!dragActive) return;
    const moveFromStart = Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY);
    if (moveFromStart > DRAG_THRESHOLD_PX && !dragMoved) {
      beginActiveDrag(e.clientX);
    }
    if (dragMoved) {
      updateDragMove(e.clientX, e.clientY);
    }
  }

  function triggerPet() {
    if (enabled && isOverstimulated) {
      say(mode === 'sleep' ? LINES.overstimSleep : LINES.retreatBusy, { force: true });
      return;
    }

    const now = Date.now();
    recentPetTimes = recentPetTimes.filter((t) => now - t <= OVERSTIM_WINDOW_MS);
    recentPetTimes.push(now);

    if (enabled) {
      if (recentPetTimes.length >= OVERSTIM_TRIGGER_COUNT) {
        enterOverstimulated();
        return;
      }
      if (recentPetTimes.length >= OVERSTIM_WARN_COUNT) {
        spawnFx('rei-fx-heart', '♥', 950);
        say(LINES.overstimWarn, { force: true });
        enterIdle('south');
      } else {
        spawnFx('rei-fx-heart', '♥', 950);
        say(LINES.pet, { force: true });
        enterIdle('south');
      }
    }
    window.dispatchEvent(new CustomEvent('rei:petted'));
  }

  function onPointerUp(e) {
    if (e.pointerId !== activePointerId) return;

    if (holdSlideActive) {
      const targetNode = highlightedNode;
      holdSlideActive = false;
      activePointerId = null;
      try {
        root.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      if (targetNode && typeof targetNode._onRadialActivate === 'function') {
        targetNode._onRadialActivate();
      }
      return;
    }

    if (!dragActive) return;
    const wasMoved = dragMoved;
    dragActive = false;
    dragMoved = false;
    grabSpoken = false;
    pointerDownWasFollowing = false;
    clearHoldTimers();
    clearDragQuipTimer();
    clearDragPoseTimers();
    activePointerId = null;
    root.classList.remove('is-dragging');

    try {
      root.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    if (wasMoved) {
      const clamped = clampPosition(x, y);
      x = clamped.x;
      y = clamped.y;
      applyTransform();
      if (Math.random() < 0.75) say(LINES.drop, { force: true });
      enterIdle('south');
    } else {
      triggerPet();
    }
  }

  function onContextMenu(e) {
    if (!enabled) return;
    e.preventDefault();
    e.stopPropagation();
    if (isOverstimulated) {
      say(mode === 'sleep' ? LINES.overstimSleep : LINES.retreatBusy, { force: true });
      return;
    }
    clearHoldTimers();
    dragActive = false;
    dragMoved = false;
    holdSlideActive = false;
    pointerDownWasFollowing = false;
    openRadialMenu('main');
  }

  function onDocumentPointerDown(e) {
    if (!menuOpen) return;
    if (radialMenu && radialMenu.contains(e.target)) return;
    if (root.contains(e.target)) return;
    closeRadialMenu();
    enterIdle('south');
  }

  function onDocumentKeyDown(e) {
    if (e.key === 'Escape' && menuOpen) {
      e.stopImmediatePropagation();
      closeRadialMenu();
      enterIdle('south');
    }
  }

  function onResize() {
    if (!initializedPos) return;
    const clamped = clampPosition(x, y);
    x = clamped.x;
    y = clamped.y;
    applyTransform();
  }

  function bindListeners() {
    if (listenersBound) return;
    listenersBound = true;
    document.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('pointerdown', onDocumentPointerDown);
    document.addEventListener('keydown', onDocumentKeyDown, true);
    root.addEventListener('pointerdown', onPointerDown);
    root.addEventListener('pointermove', onPointerMove);
    root.addEventListener('pointerup', onPointerUp);
    root.addEventListener('pointercancel', onPointerUp);
    root.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('resize', onResize, { passive: true });
  }

  function setSpeechEnabled(nextSpeech) {
    const flag = Boolean(nextSpeech);
    if (flag === speechEnabled) return;
    speechEnabled = flag;
    if (!speechEnabled) {
      if (greetTimerId !== null) {
        clearTimeout(greetTimerId);
        greetTimerId = null;
      }
      if (ambientTimerId !== null) {
        clearTimeout(ambientTimerId);
        ambientTimerId = null;
      }
      clearDragQuipTimer();
      hideBubble(true);
    } else if (enabled) {
      scheduleAmbientSpeech();
    }
  }

  function setEnabled(nextEnabled) {
    const flag = Boolean(nextEnabled);
    if (flag === enabled) return;
    enabled = flag;

    if (!enabled) {
      closeRadialMenu(true);
      clearStateTimers();
      stopLoop();
      if (greetTimerId !== null) {
        clearTimeout(greetTimerId);
        greetTimerId = null;
      }
      if (ambientTimerId !== null) {
        clearTimeout(ambientTimerId);
        ambientTimerId = null;
      }
      hideBubble(true);
      dragActive = false;
      dragMoved = false;
      grabSpoken = false;
      holdSlideActive = false;
      recentPetTimes = [];
      sleepProtectedUntil = 0;
      followLocked = false;
      autoFollowSuppressUntil = 0;
      pointerDownWasFollowing = false;
      menuWasFollowing = false;
      hideCooldown();
      setOverstimulated(false);
      root.classList.remove('is-dragging');
      fxLayer.textContent = '';
      root.hidden = true;
      return;
    }

    preloadSprites();
    bindListeners();
    if (!initializedPos) pickInitialPosition();
    root.hidden = false;
    enterIdle('south');

    if (speechEnabled) {
      if (!greeted) {
        greeted = true;
        greetTimerId = setTimeout(() => {
          greetTimerId = null;
          if (enabled && speechEnabled) say(getGreetingPool(), { force: true });
        }, 1100);
      }
      scheduleAmbientSpeech();
    }
  }

  window.ReiPet = { setEnabled, setSpeechEnabled, triggerPet };
})();
