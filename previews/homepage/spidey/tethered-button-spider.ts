import { createAnimations } from "./core/animation";
import { config } from "./core/config";
import { createDrag } from "./core/drag";
import { createElasticity } from "./core/elasticity";
import { carriesAnchor } from "./core/feel";
import { createMood } from "./core/mood";
import { Particles } from "./core/particles";
import { createPluck } from "./core/pluck";
import { createRenderer } from "./core/render";
import { Rope } from "./core/rope";
import { createSpeedLines } from "./core/speedlines";
import { createSpider } from "./core/spider";
import { blankLook } from "./core/wardrobe";
import { createZees } from "./core/zees";

// Fix the Web's homepage frame order and physics, in a stage beside the copy.
function mountButtonSpider(root: HTMLElement) {
  const eyelet = root.querySelector<HTMLElement>("[data-spider-anchor]");
  const canvas = root.querySelector("canvas");
  const hits = root.querySelector<HTMLElement>("[data-spider-thread-hits]");
  const bob = root.querySelector<HTMLElement>("[data-spider-bob]");
  if (!eyelet || !canvas || !hits || !bob) return;

  const cleanups: Array<() => void> = [];
  let disposed = false;
  let frame = 0;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    cleanups.reverse().forEach(cleanup => cleanup());
    delete root.dataset.ready;
  };

  try {
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const renderer = createRenderer(root, canvas);
    cleanups.push(() => renderer.dispose());

    const rope = new Rope(config.rope.segments);
    const segments = Array.from({ length: config.rope.segments }, () => document.createElement("span"));
    hits.replaceChildren(...segments);
    cleanups.push(() => hits.replaceChildren());

    let rotation = 0;
    let bodyMargin = 0;
    let stageOrigin = { x: 0, y: 0 };
    let visible = typeof IntersectionObserver === "undefined";
    const isActive = () => visible && !document.hidden && !disposed;

    const drag = createDrag(root, bob, rope, () => rotation, () => bodyMargin);
    cleanups.push(() => drag.dispose());
    const particles = new Particles();
    const pluck = createPluck(root, rope, particles);
    cleanups.push(() => pluck.dispose());
    const animations = createAnimations(rope, () => drag.held !== null, { listen: false });
    cleanups.push(() => animations.dispose());
    const mood = createMood(root, rope, () => drag.held !== null, () => drag.held === rope.points.length - 1, {
      listen: false,
      blink: () => animations.play("blink"),
      isActive,
    });
    cleanups.push(() => mood.dispose());
    const look = blankLook();
    const spider = createSpider(bob, rope, animations.state, mood.face, look, {
      grip: () => drag.grip,
      origin: () => stageOrigin,
      showFavicon: false,
      // The concepts page stays light under either OS colour preference.
      useDarkOutline: false,
      isActive,
    });
    cleanups.push(() => spider.dispose());

    const solve = createElasticity();
    const wind = new Particles();
    const speedLines = createSpeedLines(wind);
    const zees = createZees();
    let placed = false;
    let time = 0;
    let pending = 0;
    let last = performance.now();

    const syncFrame = () => {
      if (!isActive()) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    function tick(now: number) {
      frame = 0;
      if (!isActive()) return;
      try {
        const real = Math.max(0, Math.min((now - last) / 1000, config.sim.maxFrame));
        last = now;
        const bounds = root.getBoundingClientRect();
        const hook = eyelet.getBoundingClientRect();
        const bodyWidth = bounds.width < 360 ? 48 : 62;
        const unit = bodyWidth / config.look.width;
        bodyMargin = bodyWidth * 0.85;
        stageOrigin = { x: bounds.left + scrollX, y: bounds.top + scrollY };
        const hookX = hook.left + hook.width / 2;
        const hookY = hook.top + hook.height / 2;
        const a = { x: hookX + scrollX, y: hookY + scrollY, unit, maxThread: 2.5 };

        // Leave room for a full swing, including the extra reach while stretched.
        const room = Math.min(hookX - bounds.left, bounds.right - hookX, hookY - bounds.top, bounds.bottom - hookY);
        const full = Math.max(1, Math.min(config.rope.length * unit, (room - bodyMargin - 6) / (config.drag.reach + config.pull.stretch)));
        const tail = rope.tail;
        const dt = real * config.sim.timeScale;
        const step = 1 / config.sim.rate;
        animations.update(a, dt, Math.abs(tail.x - tail.px) * config.sim.rate / unit);
        const length = full * animations.state.lengthFactor * (1 + mood.face.sag);
        if (Math.abs(length - rope.length) > 0.01) rope.setLength(length);
        if (!placed) {
          rope.reset(a.x, a.y);
          placed = true;
        }

        const dx = a.x - rope.head.x;
        const dy = a.y - rope.head.y;
        if (carriesAnchor(Math.hypot(dx, dy), unit, config.anchor.snapDistance)) rope.translate(dx, dy);
        const gravity = config.rope.gravity * unit;
        const sway = reducedMotion.matches ? 0 : config.sway.strength * unit;
        let steps = 0;
        for (pending += dt; pending >= step; pending -= step, steps++) {
          time += step;
          rope.setMass(config.rope.mass);
          rope.head.x = rope.head.px = a.x;
          rope.head.y = rope.head.py = a.y;
          drag.step(a, step);
          rope.integrate(step, gravity, config.rope.drag, config.bob.drag, index => {
            const s = index / (rope.points.length - 1) * config.sway.ripple;
            const t = time * config.sway.speed * Math.PI * 2;
            return sway * (0.65 * Math.sin(t + s * 2.2) + 0.35 * Math.sin(t * 2.3 + s * 5 + 1.3));
          });
          solve(rope, drag.held, drag.stretch, step);
          if (config.edges.enabled) {
            const { x, y } = stageOrigin;
            rope.contain(x, y, x + bounds.width, y + bounds.height, config.edges.bounce, config.edges.friction, bodyMargin);
          }
        }

        const alpha = pending / step;
        hits.style.setProperty("--thread-hit-width", `${2 * config.drag.stringHitWidth * unit}px`);
        segments.forEach((hit, index) => {
          const from = rope.at(index, alpha);
          const to = rope.at(index + 1, alpha);
          hit.style.width = `${Math.hypot(to.x - from.x, to.y - from.y)}px`;
          hit.style.transform = `translate(${from.x - stageOrigin.x}px, ${from.y - stageOrigin.y}px) translateY(-50%) rotate(${Math.atan2(to.y - from.y, to.x - from.x)}rad)`;
        });

        particles.update(dt);
        const velocity: [number, number] = [
          (tail.x - tail.px) * config.sim.rate / unit,
          (tail.y - tail.py) * config.sim.rate / unit,
        ];
        mood.update(dt, {
          unit, anchor: [a.x, a.y], center: spider.center(), radius: spider.radius(),
          foodNear: 0, busy: animations.busy, windUp: drag.held === rope.points.length - 1 ? drag.tension : 0,
        });
        spider.update(a, dt, steps * step, alpha, renderer.pixelRatio);
        rotation = spider.rotation();
        speedLines.update(dt, spider.center(), velocity, unit, spider.radius());
        wind.update(dt);
        zees.update(dt, !reducedMotion.matches && mood.asleep, spider.center(), spider.radius(), unit);
        renderer.draw(rope, particles, a, alpha, ctx => {
          wind.draw(ctx);
          spider.draw(ctx);
          zees.draw(ctx);
        }, spider.tetherContact(), look.thread);
        pluck.update(a, now / 1000, real, drag.held === null);
        root.dataset.ready = "true";
        frame = requestAnimationFrame(tick);
      } catch (error) {
        dispose();
        console.error("[Villow button spider] Drawing failed", error);
      }
    }

    document.addEventListener("visibilitychange", syncFrame);
    cleanups.push(() => document.removeEventListener("visibilitychange", syncFrame));
    if (typeof IntersectionObserver !== "undefined") {
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        syncFrame();
      });
      observer.observe(root);
      cleanups.push(() => observer.disconnect());
    }
    syncFrame();
    return dispose;
  } catch (error) {
    dispose();
    console.error("[Villow button spider] Mount failed", error);
  }
}

for (const root of document.querySelectorAll<HTMLElement>("[data-button-spidey]")) {
  let dispose = mountButtonSpider(root);
  window.addEventListener("pagehide", () => dispose?.());
  window.addEventListener("pageshow", event => {
    if (event.persisted) dispose = mountButtonSpider(root);
  });
}
