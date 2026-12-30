const preview = document.querySelector('.closing-button-preview');
const button = document.querySelector('.closing-button');

if (preview && button && ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname)) {
  const choices = [...preview.querySelectorAll('input')];
  const url = new URL(location.href);
  const initial = choices.find(choice => choice.value === url.searchParams.get('closing-button'));
  if (initial) {
    initial.checked = true;
    button.dataset.look = initial.value;
  }
  preview.hidden = false;
  preview.addEventListener('change', event => {
    const choice = event.target;
    if (!choices.includes(choice)) return;

    button.dataset.look = choice.value;
    // The outgoing design can have different layers and transform origins, so
    // its transitions stop where they are. A scroll-linked animation stays.
    for (const animation of button.getAnimations({subtree:true})) {
      if (animation instanceof CSSTransition) animation.cancel();
    }

    const current = new URL(location.href);
    current.searchParams.set('closing-button', choice.value);
    history.replaceState(history.state, '', current);
  });
}

/* Round 14: two looks where the flower answers the reader. Each acts only
   while its look is showing, and only where motion is allowed or the design
   rail's Preview motion is on. Neither draws anything; they set the custom
   properties closing-button-study.css turns the flower with. */
if (button) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canMove = () => !reduced.matches || document.body.hasAttribute('data-r-preview-motion');
  const showing = look => button.dataset.look === look;
  const stage = button.closest('section') ?? document.body;

  // The flower's middle is 9.5px in from the button's right edge and 6.5px below its top.
  const flower = () => {
    const box = button.getBoundingClientRect();
    return {x: box.right - 9.5, y: box.top + 6.5};
  };

  /* Follows you: the flower turns its face towards the pointer, as if the
     pointer were a sun FACE_DEPTH px in front of the page, but never further
     than FACE_MOST, so it is never seen edge-on. */
  const FACE_DEPTH = 130;
  const FACE_MOST = 38;
  let aim = {x:0, y:0};
  let face = {x:0, y:0};
  let faceFrame = 0;

  const drawFace = () => {
    face = {x:face.x + (aim.x - face.x) * .2, y:face.y + (aim.y - face.y) * .2};
    if (Math.hypot(aim.x - face.x, aim.y - face.y) < .5) face = {...aim};
    const reach = Math.hypot(face.x, face.y);
    if (reach < .5) {
      button.style.removeProperty('--cb-face-axis');
      button.style.removeProperty('--cb-face-tilt');
    } else {
      const tilt = Math.min(FACE_MOST, Math.atan2(reach, FACE_DEPTH) * 180 / Math.PI);
      button.style.setProperty('--cb-face-axis', `${(-face.y / reach).toFixed(3)}, ${(face.x / reach).toFixed(3)}, 0`);
      button.style.setProperty('--cb-face-tilt', `${tilt.toFixed(2)}deg`);
    }
    faceFrame = face.x === aim.x && face.y === aim.y ? 0 : requestAnimationFrame(drawFace);
  };
  const lookAt = (x, y) => {
    aim = {x, y};
    if (!faceFrame) faceFrame = requestAnimationFrame(drawFace);
  };

  stage.addEventListener('pointermove', event => {
    if (!showing('wildflower-follow') || event.pointerType === 'touch' || !canMove()) return;
    const middle = flower();
    lookAt(event.clientX - middle.x, event.clientY - middle.y);
  });
  stage.addEventListener('pointerleave', () => lookAt(0, 0));

  /* In the breeze: the flower is a pinwheel. The pointer sweeping round it
     close by, faster sweeps more so, or the page scrolling while it is in
     view, gives it a push; friction brings it to rest. */
  const BREEZE_REACH = 150;     // px around the flower that the pointer stirs
  const BREEZE_PUSH = 4.5;      // how much of a sweep becomes spin
  const BREEZE_SCROLL = .8;     // deg/s of spin per px the page scrolls
  const BREEZE_FASTEST = 720;   // deg/s
  const BREEZE_SETTLE = 1.8;    // how quickly it slows, per second
  let spin = 0;
  let whirl = 0;
  let breezeFrame = 0;
  let lastFrame = 0;
  let lastPointer = null;
  let lastScroll = scrollY;

  const turn = now => {
    const dt = Math.min(.05, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    whirl *= Math.exp(-dt * BREEZE_SETTLE);
    spin = (spin + whirl * dt) % 360;
    button.style.setProperty('--cb-spin', `${spin.toFixed(2)}deg`);
    breezeFrame = Math.abs(whirl) > 4 ? requestAnimationFrame(turn) : 0;
  };
  const gust = push => {
    whirl = Math.max(-BREEZE_FASTEST, Math.min(BREEZE_FASTEST, whirl + push));
    if (!breezeFrame) {
      lastFrame = performance.now();
      breezeFrame = requestAnimationFrame(turn);
    }
  };

  stage.addEventListener('pointermove', event => {
    const here = {x:event.clientX, y:event.clientY, t:event.timeStamp};
    const before = lastPointer;
    lastPointer = here;
    if (!showing('wildflower-breeze') || !canMove() || !before) return;
    const elapsed = (here.t - before.t) / 1000;
    if (elapsed <= 0 || elapsed > .1) return;
    const middle = flower();
    const rx = here.x - middle.x;
    const ry = here.y - middle.y;
    const r = Math.hypot(rx, ry);
    if (r > BREEZE_REACH) return;
    const dx = here.x - before.x;
    const dy = here.y - before.y;
    // How far round the flower the pointer swept, in degrees, clockwise positive.
    const swept = (rx * dy - ry * dx) / (r * r + 300) * 180 / Math.PI;
    const near = (1 - r / BREEZE_REACH) ** 2;
    const pace = Math.min(2.5, Math.hypot(dx, dy) / elapsed / 500);
    gust(swept * near * pace * BREEZE_PUSH);
  });
  stage.addEventListener('pointerleave', () => { lastPointer = null; });

  addEventListener('scroll', () => {
    const moved = scrollY - lastScroll;
    lastScroll = scrollY;
    if (!showing('wildflower-breeze') || !canMove()) return;
    const box = button.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) return;
    gust(moved * BREEZE_SCROLL);
  }, {passive:true});

  // A different look starts from rest.
  preview?.addEventListener('change', () => {
    cancelAnimationFrame(faceFrame);
    cancelAnimationFrame(breezeFrame);
    faceFrame = breezeFrame = 0;
    aim = face = {x:0, y:0};
    whirl = spin = 0;
    for (const name of ['--cb-face-axis', '--cb-face-tilt', '--cb-spin']) button.style.removeProperty(name);
  });
}
