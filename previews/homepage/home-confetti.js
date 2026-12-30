// The selected Burst uses mixed dots and strips in the Classic colours.
// All pieces start together. Spread, burst speed, flutter and spin are at 100%.
const colours = ['#078269','#fba625','#db5248','#6386cb','#e4719a','#72b997','#8e67b5'];
const arc = 186, duration = 1120, fadeStart = .45, count = 76;
const size = 1.05, lift = .95, variation = 1.15, fall = 1.45;

const demo = document.querySelector('[data-wf-demo]');
const complete = demo.querySelector('[data-wf-complete]');
const canvas = complete.querySelector('.finish-burst');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// Celebrate once, after the final card leaves the stack.
const observer = new MutationObserver(() => {
  if (demo.dataset.wfCount !== '0') return;
  observer.disconnect();
  if (!reduced.matches || document.body.hasAttribute('data-r-preview-motion')) celebrate();
});
observer.observe(demo, {attributes:true, attributeFilter:['data-wf-count']});

function celebrate() {
  const width = canvas.clientWidth, height = canvas.clientHeight;
  const scale = Math.min(2, devicePixelRatio);
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.scale(scale, scale);
  const icon = complete.querySelector('.finish-icon');
  const bounds = icon.getBoundingClientRect();
  const top = canvas.getBoundingClientRect().top;
  const cy = bounds.top + bounds.height/2 - top;
  const message = complete.querySelector('h3').getBoundingClientRect();
  const pop = icon.animate([
    {transform:'scale(.92)'}, {transform:'scale(1.06)'}, {transform:'none'}
  ], {duration:175,easing:'ease-out'});

  const radius = Math.min(width*.43, height*.56);
  const pieces = Array.from({length:count}, (_,i) => {
    const side = i % 2 ? 1 : -1;
    const heightOffset = (Math.random()-.5)*variation;
    const reach = Math.random();
    // Start around the rim of the tick, with a little extra lift at the sides.
    const angle = reach*arc*Math.PI/360;
    const lower = Math.max(0,-Math.cos(angle));
    const x0 = side*.41*bounds.width*Math.sin(angle);
    const y0 = -.41*bounds.height*Math.cos(angle);
    const dx = side*radius*(reach-lower*Math.random()*.43)-x0;
    const elevation = .62-.32*reach+.62*heightOffset+.12*lower;
    const headroom = Math.max(0,cy+y0-10);
    const rise = Math.min(headroom, Math.max(.1,elevation)*Math.min(headroom,105)*lift);
    return {
      x0, y0, dx, rise, peak:.27+.13*Math.random(), outward:5+lower*6,
      speed:(98+Math.random()*65)*fall, phase:Math.random()*Math.PI*2,
      spin:side*(5+Math.random()*5), size:(6+Math.random()*6)*size,
      colour:colours[i%colours.length], dot:i%5===0,
    };
  });

  let frame;
  function stop() {
    cancelAnimationFrame(frame);
    reduced.removeEventListener('change', stop);
    pop.cancel();
    canvas.width = 0;
  }
  reduced.addEventListener('change', stop);
  const start = performance.now();
  function draw(now) {
    const elapsed = Math.max(0,now-start);
    const age = elapsed/duration;
    if (age >= 1) return stop();
    const seconds = elapsed/1000;
    const progress = Math.max(0,(age-fadeStart)/(1-fadeStart));
    const opacity = 1-progress*progress*(3-2*progress);
    ctx.clearRect(0,0,width,height);
    for (const piece of pieces) {
      const travel = 1-Math.exp(-piece.outward*seconds);
      const up = Math.min(1,age/piece.peak);
      const ascent = up*(2-up);
      const down = Math.max(0,age-piece.peak)*duration/1000;
      const drift = down - .07*(1-Math.exp(-down/.07));
      const turn = piece.phase + seconds*piece.spin;
      const x = width/2 + piece.x0 + travel*piece.dx + (5+9*age)*Math.sin(turn);
      const y = cy + piece.y0 - ascent*piece.rise + piece.speed*drift + 3*Math.cos(turn);
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(turn);
      // Fade a little sooner where the paper would cross the words.
      const clearance = Math.max(message.top-top-y,Math.abs(x-width/2)-message.width/2);
      ctx.globalAlpha = opacity*Math.min(1,Math.max(0,clearance/28));
      ctx.fillStyle = piece.colour;
      const d = piece.size;
      if (piece.dot) {
        ctx.beginPath();
        ctx.arc(0,0,d*.34,0,Math.PI*2);
        ctx.fill();
      } else {
        ctx.scale(1,Math.cos(turn*.8));
        ctx.fillRect(-d/2,-d*.26,d,d*.52);
      }
      ctx.restore();
    }
    frame = requestAnimationFrame(draw);
  }
  draw(start);
}
