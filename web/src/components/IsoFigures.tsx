/*
 * Figures isométriques en traits fins, calculées au rendu serveur.
 * Repère : x vers la droite-bas, y vers la gauche-bas, z vers le haut.
 */
const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;
const S = 22; // taille d'une unité en px

type Pt = [number, number];
const P = (x: number, y: number, z: number): Pt => [(x - y) * COS * S, (x + y) * SIN * S - z * S];
const pts = (list: Pt[]) => list.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" ");

const STROKE = "rgb(255 255 255 / 0.3)";
const STROKE_LIT = "rgb(255 255 255 / 0.75)";
const TOP = "#131416";
const LEFT = "#0d0e0f";
const RIGHT = "#0a0b0c";

type Shape = { depth: number; el: React.ReactNode; bounds: Pt[] };

function box(key: string, x: number, y: number, z: number, w: number, d: number, h: number, opts: { dashed?: boolean; lit?: boolean } = {}): Shape {
  const top = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
  const left = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)];
  const right = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)];
  const stroke = opts.lit ? STROKE_LIT : STROKE;
  const dash = opts.dashed ? "3 3" : undefined;
  return {
    depth: x + y + z + (w + d) / 2,
    bounds: [...top, ...left, ...right],
    el: (
      <g key={key} stroke={stroke} strokeWidth="1" strokeDasharray={dash} strokeLinejoin="round">
        <polygon points={pts(left)} fill={LEFT} />
        <polygon points={pts(right)} fill={RIGHT} />
        <polygon points={pts(top)} fill={TOP} />
      </g>
    ),
  };
}

function stud(key: string, cx: number, cy: number, z: number, lit = false): Shape {
  const r = 0.3;
  const hs = 0.18;
  const rx = r * S * 1.2247;
  const ry = r * S * 0.7071;
  const [X, Y] = P(cx, cy, z);
  const Yt = Y - hs * S;
  const stroke = lit ? STROKE_LIT : STROKE;
  return {
    depth: cx + cy + z + 0.01,
    bounds: [
      [X - rx, Yt - ry],
      [X + rx, Y + ry],
    ],
    el: (
      <g key={key} stroke={stroke} strokeWidth="1">
        <path d={`M${X - rx},${Yt} L${X - rx},${Y} A${rx},${ry} 0 0 0 ${X + rx},${Y} L${X + rx},${Yt}`} fill={LEFT} />
        <ellipse cx={X} cy={Yt} rx={rx} ry={ry} fill={lit ? "#1d1f22" : TOP} />
      </g>
    ),
  };
}

function line(key: string, a: [number, number, number], b: [number, number, number], dashed = true): Shape {
  const [x1, y1] = P(...a);
  const [x2, y2] = P(...b);
  return {
    depth: Math.min(a[0] + a[1] + a[2], b[0] + b[1] + b[2]) - 0.5,
    bounds: [
      [x1, y1],
      [x2, y2],
    ],
    el: <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={STROKE} strokeDasharray={dashed ? "2 4" : undefined} />,
  };
}

function Scene({ shapes, label }: { shapes: Shape[]; label?: string }) {
  const all = shapes.flatMap((s) => s.bounds);
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  const pad = 4;
  const minX = Math.min(...xs) - pad;
  const minY = Math.min(...ys) - pad;
  const w = Math.max(...xs) - minX + pad;
  const h = Math.max(...ys) - minY + pad;
  return (
    <svg viewBox={`${minX.toFixed(1)} ${minY.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`} className="h-auto w-full" role={label ? "img" : undefined} aria-hidden={label ? undefined : true}>
      {[...shapes].sort((a, b) => a.depth - b.depth).map((s) => s.el)}
    </svg>
  );
}

/** Une plaque et un module posé une seule fois. */
export function FigModule() {
  const shapes: Shape[] = [box("plate", 0, 0, 0, 5, 5, 0.45)];
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) {
      const inTarget = i >= 1 && i <= 3 && j >= 1 && j <= 3;
      if (!inTarget || (i !== 2 && j !== 2)) shapes.push(stud(`p${i}${j}`, i + 0.5, j + 0.5, 0.45));
    }
  shapes.push(box("target", 1.5, 1.5, 0.45, 2, 2, 0.01, { dashed: true }));
  shapes.push(line("guide-a", [1.5, 1.5, 0.5], [1.5, 1.5, 2.6]));
  shapes.push(line("guide-b", [3.5, 3.5, 0.5], [3.5, 3.5, 2.6]));
  const m = box("module", 1.5, 1.5, 2.6, 2, 2, 1, { lit: true });
  m.depth = 100;
  shapes.push(m);
  [
    [2, 2],
    [3, 2],
    [2, 3],
    [3, 3],
  ].forEach(([a, b], k) => {
    const s = stud(`m${k}`, a, b, 3.6, true);
    s.depth = 101 + a + b;
    shapes.push(s);
  });
  return <Scene shapes={shapes} />;
}

/** Deux blocs reliés : Discord d'un côté, le jeu de l'autre. */
export function FigBridge() {
  const shapes: Shape[] = [
    box("server", 0, 3.6, 0, 2.4, 2.4, 1.6),
    box("game", 3.6, 0, 0, 2.4, 2.4, 2.4),
    box("rail", 2.4, 2.4, 0, 1.2, 1.2, 0.25),
  ];
  for (const [i, j] of [
    [0.6, 4.2],
    [1.8, 4.2],
    [0.6, 5.4],
    [1.8, 5.4],
  ])
    shapes.push(stud(`s${i}${j}`, i, j, 1.6));
  for (const [i, j] of [
    [4.2, 0.6],
    [5.4, 0.6],
    [4.2, 1.8],
    [5.4, 1.8],
  ])
    shapes.push(stud(`g${i}${j}`, i, j, 2.4, true));
  shapes.push(box("pkt1", 2.75, 2.75, 0.25, 0.5, 0.5, 0.5, { lit: true }));
  return <Scene shapes={shapes} />;
}

/** Une grille de serveurs qui s'allument ensemble. */
export function FigServers() {
  const shapes: Shape[] = [];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      const x = i * 1.9;
      const y = j * 1.9;
      shapes.push(box(`c${i}${j}`, x, y, 0, 1.3, 1.3, 1.3));
      shapes.push(stud(`t${i}${j}`, x + 0.65, y + 0.65, 1.3, true));
    }
  return <Scene shapes={shapes} />;
}
