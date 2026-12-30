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

/* Round 15: two looks that answer the pointer. Each acts only while its look
   is showing, only for a mouse or pen (a finger leaves nothing to follow),
   and only where motion is allowed or the design rail's Preview motion is
   on. Neither draws anything; they set the custom properties
   closing-button-study.css uses. */
if (button) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canMove = () => !reduced.matches || document.body.hasAttribute('data-r-preview-motion');
  const showing = look => button.dataset.look === look;
  const stage = button.closest('section') ?? document.body;
  const clamp = (value, least, most) => Math.min(most, Math.max(least, value));

  // Where the pointer is in the viewport while it is over the closing section.
  let pointer = null;
  let frame = 0;

  /* Sunlit by you: the light goes to the point of the button nearest the
     pointer, which is right under it on hover, and rests high on the left
     when there is no pointer about. The shadow falls away from it. */
  const LIGHT_REST = {x:70, y:6};
  const CAST_MOST = 7;
  let light = {...LIGHT_REST};
  let cast = 0;

  /* Comes to meet you: within PULL_REACH px of the button's edge it is drawn
     towards the pointer, at most PULL_MOST px, on a spring that overshoots a
     little; the words go half as far again. */
  const PULL_REACH = 120;
  const PULL_SHARE = .2;
  const PULL_MOST = 14;
  let pull = {x:0, y:0, vx:0, vy:0};

  const draw = () => {
    frame = 0;
    let busy = false;
    const box = button.getBoundingClientRect();

    if (showing('sunlit')) {
      let aim = LIGHT_REST;
      let lean = 0;
      if (pointer && canMove()) {
        aim = {x:clamp(pointer.x - box.left, 14, box.width - 14), y:clamp(pointer.y - box.top, 4, box.height - 4)};
        lean = clamp(-(pointer.x - (box.left + box.width / 2)) / 30, -CAST_MOST, CAST_MOST);
      }
      light = {x:light.x + (aim.x - light.x) * .18, y:light.y + (aim.y - light.y) * .18};
      cast += (lean - cast) * .18;
      busy = Math.hypot(aim.x - light.x, aim.y - light.y) > .3 || Math.abs(lean - cast) > .05;
      if (!busy) { light = {...aim}; cast = lean; }
      button.style.setProperty('--cb-light-x', `${light.x.toFixed(1)}px`);
      button.style.setProperty('--cb-light-y', `${light.y.toFixed(1)}px`);
      button.style.setProperty('--cb-cast-x', `${cast.toFixed(2)}px`);
    }

    if (showing('wildflower-magnetic')) {
      // Measured without the pull, so the button does not chase itself.
      const middle = {x:box.left + box.width / 2 - pull.x, y:box.top + box.height / 2 - pull.y};
      let aim = {x:0, y:0};
      if (pointer && canMove()) {
        const away = {x:pointer.x - middle.x, y:pointer.y - middle.y};
        const edge = Math.hypot(Math.max(0, Math.abs(away.x) - box.width / 2), Math.max(0, Math.abs(away.y) - box.height / 2));
        if (edge < PULL_REACH) {
          const near = 1 - edge / PULL_REACH;
          aim = {x:clamp(away.x * PULL_SHARE * near, -PULL_MOST, PULL_MOST), y:clamp(away.y * PULL_SHARE * near, -PULL_MOST * .6, PULL_MOST * .6)};
        }
      }
      pull.vx = (pull.vx + (aim.x - pull.x) * .16) * .74;
      pull.vy = (pull.vy + (aim.y - pull.y) * .16) * .74;
      pull.x += pull.vx;
      pull.y += pull.vy;
      busy = Math.hypot(aim.x - pull.x, aim.y - pull.y) > .05 || Math.hypot(pull.vx, pull.vy) > .05;
      if (!busy) pull = {x:aim.x, y:aim.y, vx:0, vy:0};
      button.style.setProperty('--cb-pull', `${pull.x.toFixed(2)}px ${pull.y.toFixed(2)}px`);
      button.style.setProperty('--cb-lean', `${(pull.x * .5).toFixed(2)}px ${(pull.y * .5).toFixed(2)}px`);
    }

    if (busy) frame = requestAnimationFrame(draw);
  };
  const redraw = () => { if (!frame) frame = requestAnimationFrame(draw); };

  stage.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    pointer = {x:event.clientX, y:event.clientY};
    redraw();
  }, {passive:true});
  stage.addEventListener('pointerleave', () => { pointer = null; redraw(); });
  addEventListener('scroll', () => { if (pointer) redraw(); }, {passive:true});

  // A new look starts from rest.
  new MutationObserver(() => {
    cancelAnimationFrame(frame);
    frame = 0;
    light = {...LIGHT_REST};
    cast = 0;
    pull = {x:0, y:0, vx:0, vy:0};
    for (const name of ['--cb-light-x', '--cb-light-y', '--cb-cast-x', '--cb-pull', '--cb-lean']) button.style.removeProperty(name);
    redraw();
  }).observe(button, {attributes:true, attributeFilter:['data-look']});
}
