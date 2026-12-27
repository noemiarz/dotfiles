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
  const STEP_INTERVAL_MS = 165;
  const ZZZ_INTERVAL_MS = 1500;
  const DRAG_THRESHOLD_PX = 6;
  const AUTO_SPEECH_COOLDOWN_MS = 6500;

  const root = document.getElementById('rei-pet');
  const sprite = document.getElementById('rei-pet-sprite');
  const bubble = document.getElementById('rei-pet-bubble');
  const fxLayer = document.getElementById('rei-pet-fx');

  if (!root || !sprite || !fxLayer) {
    window.ReiPet = { setEnabled() {}, setSpeechEnabled() {}, triggerPet() {} };
    return;
  }

  let preloaded = false;
  let enabled = false;
  let speechEnabled = true;
  let greeted = false;
  let mode = 'idle'; // 'idle' | 'wander' | 'follow' | 'sit' | 'sleep' | 'drag'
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
  let bubbleHideTimerId = null;
  let bubbleClearTimerId = null;
  let bubbleVisible = false;
  let lastSpokenLine = '';
  let lastBubbleEndAt = 0;
  let grabSpoken = false;

  let followDeadline = 0;
  let listenersBound = false;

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
      if ((mode === 'idle' || mode === 'wander' || mode === 'sit') && !bubbleVisible) {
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
    if (bubbleVisible) updateBubblePlacement();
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
    stateTimerId = setTimeout(() => {
      if (!enabled || mode !== 'idle') return;
      const roll = Math.random();
      if (mouseRecentlyActive(2500) && distToMouse() > 75) {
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

  function enterFollow() {
    if (!enabled || mouseX < 0 || mouseY < 0) {
      enterWander();
      return;
    }
    clearStateTimers();
    mode = 'follow';
    root.dataset.state = 'walking';
    followDeadline = Date.now() + rand(4000, 9000);
    dir = vectorToDir(mouseX - x, mouseY - y);
    stepAccumMs = 0;
    stepPhase = true;
    setSprite('walking', dir, true);
    say(LINES.follow, { chance: 0.45 });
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
      say(LINES.sit, { chance: 0.4 });
    }

    const duration = typeof customDurationMs === 'number' ? customDurationMs : rand(5000, 11000);
    stateTimerId = setTimeout(() => {
      if (!enabled || mode !== 'sit') return;
      if (typeof onComplete === 'function') {
        onComplete();
        return;
      }
      const roll = Math.random();
      if (roll < 0.45) enterSleep();
      else if (roll < 0.8) enterWander();
      else if (mouseRecentlyActive(2500) && distToMouse() > 80) enterFollow();
      else enterIdle();
    }, duration);
  }

  function enterSleep() {
    if (!enabled) return;
    clearStateTimers();
    stopLoop();
    mode = 'sleep';
    root.dataset.state = 'sleeping';
    dir = chooseSleepDir();
    setSprite('sleeping', dir, false);
    say(LINES.sleep, { chance: 0.55 });

    let zToggle = false;
    const emitZ = () => {
      if (!enabled || mode !== 'sleep') return;
      zToggle = !zToggle;
      spawnFx('rei-fx-zzz', zToggle ? 'z' : 'Z', 1800);
    };
    setTimeout(emitZ, 300);
    zzzTimerId = setInterval(emitZ, ZZZ_INTERVAL_MS);

    const duration = rand(10000, 20000);
    stateTimerId = setTimeout(() => {
      if (!enabled || mode !== 'sleep') return;
      say(LINES.wake, { chance: 0.6 });
      enterSit(1600, () => enterIdle('south'));
    }, duration);
  }

  function onFrame(now) {
    rafId = null;
    if (!enabled || (mode !== 'wander' && mode !== 'follow')) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameAt) / 1000));
    lastFrameAt = now;

    if (mode === 'follow') {
      const dx = mouseX - x;
      const dy = mouseY - y;
      const dist = Math.hypot(dx, dy);

      if (dist <= FOLLOW_STOP_RADIUS || Date.now() >= followDeadline || !mouseRecentlyActive(3000)) {
        enterIdle(vectorToDir(dx, dy));
        return;
      }

      const stepDist = Math.min(dist - FOLLOW_STOP_RADIUS + 4, FOLLOW_SPEED * dt);
      const clamped = clampPosition(x + (dx / dist) * stepDist, y + (dy / dist) * stepDist);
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

  function onMouseMove(e) {
    if (!enabled) return;
    mouseX = e.clientX;
    mouseY = e.clientY;
    lastMouseMoveAt = Date.now();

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

    if (mode === 'sleep') {
      if (dist < SLEEP_WAKE_DIST && prevDist >= SLEEP_WAKE_DIST) {
        say(LINES.wake, { chance: 0.6 });
        enterIdle(vectorToDir(mouseX - x, mouseY - y));
      }
      return;
    }

    if (dist > FOLLOW_TRIGGER_DIST) {
      if ((mode === 'idle' || mode === 'wander') && Math.random() < 0.08) {
        enterFollow();
      } else if (mode === 'sit' && Math.random() < 0.025) {
        enterFollow();
      }
    }
  }

  function onPointerDown(e) {
    if (!enabled || e.button !== 0) return;
    e.stopPropagation();
    activePointerId = e.pointerId;
    dragActive = true;
    dragMoved = false;
    grabSpoken = false;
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
  }

  function onPointerMove(e) {
    if (!dragActive || e.pointerId !== activePointerId) return;
    mouseX = e.clientX;
    mouseY = e.clientY;
    lastMouseMoveAt = Date.now();
    const moveFromStart = Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY);
    if (moveFromStart > DRAG_THRESHOLD_PX && !dragMoved) {
      beginActiveDrag(e.clientX);
    }
    if (dragMoved) {
      updateDragMove(e.clientX, e.clientY);
    }
  }

  function triggerPet() {
    if (enabled) {
      spawnFx('rei-fx-heart', '♥', 950);
      say(LINES.pet, { force: true });
      enterIdle('south');
    }
    window.dispatchEvent(new CustomEvent('rei:petted'));
  }

  function onPointerUp(e) {
    if (!dragActive || e.pointerId !== activePointerId) return;
    const wasMoved = dragMoved;
    dragActive = false;
    dragMoved = false;
    grabSpoken = false;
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
    root.addEventListener('pointerdown', onPointerDown);
    root.addEventListener('pointermove', onPointerMove);
    root.addEventListener('pointerup', onPointerUp);
    root.addEventListener('pointercancel', onPointerUp);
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
