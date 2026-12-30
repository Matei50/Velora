import { useLayoutEffect, useRef } from 'react';

const LANES = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((lane) => {
  const inset = lane * 34;

  return {
    x: 60 + inset,
    y: -540 + inset,
    width: 900 - inset * 2,
    height: 1240 - inset * 2,
    rx: 450 - inset,
  };
});

const NEARBY_LANES = LANES.slice(-4, -1);
const TRAIL = Array.from({ length: 16 }, (_, index) => index + 1);

// Milliseconds
const DELAY = 200;
const ENTRANCE = 2500;
const RIDE = 4000;
const TRAIL_LAG = 30;

// Same curve as CSS ease-in-out
function easeInOut(x) {
  let t = x;

  for (let step = 0; step < 6; step += 1) {
    const error = ((0.52 * t - 0.78) * t + 1.26) * t - x;
    t -= error / ((1.56 * t - 1.56) * t + 1.26);
  }

  return t * t * (3 - 2 * t);
}

// 0 is the upper left end of the track, 1 is the upper right end
function getProgress(elapsed) {
  const time = elapsed - DELAY;

  if (time <= 0) return 0;
  if (time < ENTRANCE) return easeInOut(time / ENTRANCE);

  const ride = ((time - ENTRANCE) / RIDE) % 2;
  return ride < 1 ? 1 - easeInOut(ride) : easeInOut(ride - 1);
}

// Hidden on the way back, where it would light up the erased track
function getTrailOpacity(elapsed) {
  const time = elapsed - DELAY - ENTRANCE;
  if (time < 0) return 1;

  const ride = (time / RIDE) % 2;
  return ride < 1 ? Math.max(0, 1 - ride / 0.06) : Math.min(1, (ride - 1) / 0.12);
}

export default function AuthTrack() {
  const lineRef = useRef(null);
  const dotRef = useRef(null);
  const spotRef = useRef(null);
  const trailRef = useRef(null);

  useLayoutEffect(() => {
    const line = lineRef.current;
    const trail = trailRef.current;
    const total = line.getTotalLength();
    const start = performance.now();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame;

    function place(circle, length) {
      const { x, y } = line.getPointAtLength(length);
      circle.setAttribute('cx', x);
      circle.setAttribute('cy', y);
    }

    function draw(elapsed) {
      const visibleLength = getProgress(elapsed) * total;

      line.setAttribute('stroke-dasharray', `${visibleLength} ${total}`);
      place(dotRef.current, visibleLength);
      place(spotRef.current, visibleLength);

      trail.setAttribute('opacity', getTrailOpacity(elapsed));
      TRAIL.forEach((lag, index) => {
        place(trail.children[index], getProgress(elapsed - lag * TRAIL_LAG) * total);
      });
    }

    function tick() {
      draw(performance.now() - start);
      frame = requestAnimationFrame(tick);
    }

    function update() {
      cancelAnimationFrame(frame);

      if (reducedMotion.matches) {
        line.removeAttribute('stroke-dasharray');
        place(dotRef.current, total);
      } else {
        tick();
      }
    }

    update();
    reducedMotion.addEventListener('change', update);

    return () => {
      cancelAnimationFrame(frame);
      reducedMotion.removeEventListener('change', update);
    };
  }, []);

  return (
    <svg
      className="auth-lanes"
      viewBox="0 0 800 836"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="auth-spot-fade">
          <stop offset="0.2" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="auth-spot" maskUnits="userSpaceOnUse" x="0" y="-540" width="1000" height="1400">
          <circle ref={spotRef} r="130" fill="url(#auth-spot-fade)" stroke="none" />
        </mask>
      </defs>

      {LANES.map((lane, index) => (
        <rect
          key={lane.x}
          {...lane}
          pathLength="1"
          style={{ '--wave': LANES.length - 1 - index }}
        />
      ))}
      <g className="auth-lit" mask="url(#auth-spot)">
        {NEARBY_LANES.map((lane) => (
          <rect key={lane.x} {...lane} />
        ))}
      </g>
      <path ref={lineRef} className="auth-run" d="M332 0V250a178 178 0 0 0 356 0V150" />
      <g className="auth-trail">
        <g ref={trailRef}>
          {TRAIL.map((lag) => (
            <circle key={lag} r="11" style={{ '--lag': lag }} />
          ))}
        </g>
      </g>
      <circle ref={dotRef} className="auth-dot" cx="688" cy="150" r="12" />
    </svg>
  );
}
