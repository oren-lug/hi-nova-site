/*
 * The liquid rings around Nova's badge in a call (owner's pick, 2026-12-10, preview "C · Liquid"): three soft rings
 * whose edges flow like liquid, stirred by the voice.
 *
 * Fast by construction: each ring is two irregular shapes drawn ONCE (liquidRingPath, at mount). Per frame only their
 * transform and opacity change (layerStyle), which the GPU composites without redrawing: redrawing SVG outlines every
 * frame was too heavy on Android (owner, 2026-12-10: "slow and heavy"). Two different shapes turning against each
 * other read as one flowing liquid edge. The per-frame functions are worklets; tests call them directly.
 */

/** The drawing is larger than the 280 px stage so a swelling ring is never clipped. */
const LIQUID_CANVAS = 344;
const CENTRE = LIQUID_CANVAS / 2;
const POINTS = 72;

                             
                 
                                           
                  
                                                                                
               
                                                          
               
                                                                           
                
                                                             
               
 

const LIQUID_RINGS                        = [
  { radius: 86, opacity: 0.75, seed: 0, freq: 1.1, reach: 1, flow: 1 },
  { radius: 104, opacity: 0.45, seed: 7.3, freq: 1.4, reach: 0.82, flow: 1.3 },
  { radius: 122, opacity: 0.28, seed: 13.9, freq: 1.7, reach: 0.64, flow: 1.6 },
];

/** A fixed shuffle of 0..255, twice over: the same rings on every phone and in every test. */
const PERM           = (() => {
  const p = Array.from({ length: 256 }, (_, i) => i);
  let s = 0x9e3779b9;
  for (let i = 255; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [p[i], p[j]] = [p[j], p[i]];
  }
  return p.concat(p);
})();

function fade(t        )         {
  'worklet';
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lattice(x        , y        , z        )         {
  'worklet';
  return PERM[PERM[PERM[x & 255] + (y & 255)] + (z & 255)] / 127.5 - 1;
}

/** Smooth 3D value noise in -1..1. */
function noise3(x        , y        , z        )         {
  'worklet';
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  const u = fade(x - X), v = fade(y - Y), w = fade(z - Z);
  const mix = (a        , b        , t        ) => {
    'worklet';
    return a + (b - a) * t;
  };
  return mix(
    mix(mix(lattice(X, Y, Z), lattice(X + 1, Y, Z), u), mix(lattice(X, Y + 1, Z), lattice(X + 1, Y + 1, Z), u), v),
    mix(mix(lattice(X, Y, Z + 1), lattice(X + 1, Y, Z + 1), u), mix(lattice(X, Y + 1, Z + 1), lattice(X + 1, Y + 1, Z + 1), u), v),
    w,
  );
}

/**
 * One ring's outline: a closed smooth curve (Catmull-Rom through POINTS points). `energy` 0..~1.3 is how much the
 * voice is stirring it; `clock` is the flow time, which runs faster while she talks.
 */
function liquidRingPath(spec            , energy        , clock        )         {
  'worklet';
  const e = Math.max(0, energy) * spec.reach;
  const amplitude = 3 + 26 * e;
  const base = spec.radius + 6 * e;
  const z = clock * spec.flow;
  const xs           = [];
  const ys           = [];
  for (let i = 0; i < POINTS; i++) {
    const a = (i / POINTS) * 2 * Math.PI;
    const c = Math.cos(a), s = Math.sin(a);
    const r = base + amplitude * noise3(c * spec.freq + spec.seed, s * spec.freq + spec.seed, z);
    xs.push(CENTRE + r * c);
    ys.push(CENTRE + r * s);
  }
  const f = (n        ) => {
    'worklet';
    return Math.round(n * 10) / 10;
  };
  let d = `M${f(xs[0])} ${f(ys[0])}`;
  for (let i = 0; i < POINTS; i++) {
    const p0 = (i - 1 + POINTS) % POINTS, p2 = (i + 1) % POINTS, p3 = (i + 2) % POINTS;
    d += `C${f(xs[i] + (xs[p2] - xs[p0]) / 6)} ${f(ys[i] + (ys[p2] - ys[p0]) / 6)} ${f(xs[p2] - (xs[p3] - xs[i]) / 6)} ${f(ys[p2] - (ys[p3] - ys[i]) / 6)} ${f(xs[p2])} ${f(ys[p2])}`;
  }
  return `${d}Z`;
}

/** What the motion remembers from one frame to the next. */
                              
                                                           
                   
                                                                             
                   
                                                                                          
                 
                   
                                     
                
                                         
                    
 

const RESTING              = { envelope: 0, baseline: 0, energy: 0, velocity: 0, clock: 0, sinceKick: 1e9 };

const STIFFNESS = 90;
const DAMPING = 11;
const KICK = 3.3;
const KICK_JUMP = 0.12;
const KICK_GAP_MS = 110;

/** Moves `m` on by `dtMs`, towards `target` (0..1, the voice level now), in place. `calm` < 1 for the person's voice. */
function stepVoiceMotion(m             , target        , dtMs        , calm        )       {
  'worklet';
  const dt = Math.min(50, Math.max(0, dtMs)) / 1000;
  const frames = dt * 60;
  const goal = Math.min(1, Math.max(0, target)) * calm;
  const rate = goal > m.envelope ? 0.6 : 0.2;
  m.envelope += (goal - m.envelope) * (1 - Math.pow(1 - rate, frames));
  m.baseline += (m.envelope - m.baseline) * (1 - Math.pow(1 - 0.04, frames));
  m.sinceKick += dt * 1000;
  const jump = m.envelope - m.baseline;
  if (jump > KICK_JUMP * calm && m.sinceKick > KICK_GAP_MS) {
    m.velocity += KICK * Math.min(1, jump * 2.2);
    m.sinceKick = 0;
  }
  m.velocity += ((m.envelope - m.energy) * STIFFNESS - m.velocity * DAMPING) * dt;
  m.energy += m.velocity * dt;
  m.clock += dt * (0.25 + 2.2 * Math.max(0, m.energy));
}

/** One of a ring's two shapes: which ring, which outline, and how it turns. */
                              
               
                                                       
                
                                                                   
               
                                        
                   
                                                               
                
 

const LIQUID_LAYERS                         = [
  { ring: 0, shape: 0.4, spin: 1, spinRate: 26, phase: 0 },
  { ring: 0, shape: 5.2, spin: -1, spinRate: 19, phase: 2.1 },
  { ring: 1, shape: 2.7, spin: -1, spinRate: 22, phase: 1.3 },
  { ring: 1, shape: 8.9, spin: 1, spinRate: 15, phase: 3.6 },
  { ring: 2, shape: 4.1, spin: 1, spinRate: 17, phase: 0.7 },
  { ring: 2, shape: 11.3, spin: -1, spinRate: 12, phase: 4.4 },
];

/** How bulgy the drawn shapes are: the voice adds motion, not new outlines. */
const SHAPE_ENERGY = 0.4;

/** The outline a layer is drawn with, once. */
function layerPath(layer             )         {
  return liquidRingPath(LIQUID_RINGS[layer.ring], SHAPE_ENERGY, layer.shape);
}

                             
                 
                 
                 
                  
 

/** Where a layer is this frame: it turns with the flow clock, swells and stretches with the voice. */
function layerStyle(layer             , energy        , clock        )             {
  'worklet';
  const spec = LIQUID_RINGS[layer.ring];
  const e = Math.min(1.3, Math.max(0, energy)) * spec.reach;
  const swell = 1 + 0.16 * e;
  const stretch = (0.015 + 0.1 * e) * Math.sin(clock * 2.3 + layer.phase);
  return {
    rotate: layer.spin * layer.spinRate * clock,
    scaleX: swell * (1 + stretch),
    scaleY: swell * (1 - stretch),
    opacity: Math.min(1, spec.opacity * (0.6 + 1.1 * e)),
  };
}

window.LQ={LIQUID_LAYERS,layerPath,layerStyle,stepVoiceMotion,RESTING};