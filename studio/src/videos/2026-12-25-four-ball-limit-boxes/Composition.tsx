import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-four-ball-limit-boxes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet;
const GRN = '#0cc281';
const AMB = '#f59e0b';
const OK = C.green;
const BAD = C.red;
const GREY = '#9aa3b5';
const L = at;
const BIG = 1e6;

// ---------- boxes and balls (stage coordinates) ----------
const BXS = [180, 380, 640, 840];
const spY = (k: number) => 650 - 100 * k;
const spXY = (i: number, k: number): Pt => [BXS[i], spY(k)];
const pileXY = (j: number): Pt => [180 + 90 * (j % 5), j < 5 ? 158 : 252];
const FL = 14;

type Wp = { f: number; x: number; y: number; box: number };
type Step = { f: number; c: number[] };

/** Every ball keeps one path of waypoints, so a ball is never in two places. A box that loses a ball while another gains one passes it over directly. */
const simulate = (T: number, init: number[], steps: Step[]) => {
  const balls: Wp[][] = [];
  const boxes: number[][] = [[], [], [], []];
  const pile: number[] = [];
  init.forEach((n, i) => range(n).forEach((k) => { balls.push([{ f: -1e9, x: spXY(i, k)[0], y: spXY(i, k)[1], box: i }]); boxes[i].push(balls.length - 1); }));
  const loose = T - init.reduce((a, b) => a + b, 0);
  range(loose).forEach((j) => { balls.push([{ f: -1e9, x: pileXY(j)[0], y: pileXY(j)[1], box: -1 }]); pile.push(balls.length - 1); });
  const go = (b: number, st: number, to: Pt, box: number) => {
    const p = balls[b];
    const last = p[p.length - 1];
    p.push({ f: st, x: last.x, y: last.y, box: last.box }, { f: st + FL, x: to[0], y: to[1], box });
  };
  for (const s of steps) {
    const moving: number[] = [];
    let n = 0;
    for (let i = 0; i < 4; i++) while (boxes[i].length > s.c[i]) moving.push(boxes[i].pop()!);
    for (let i = 0; i < 4; i++) {
      while (boxes[i].length < s.c[i]) {
        const b = moving.length ? moving.shift()! : pile.pop()!;
        go(b, s.f + 3 * n++, spXY(i, boxes[i].length), i);
        boxes[i].push(b);
      }
    }
    moving.forEach((b) => { go(b, s.f + 3 * n++, pileXY(pile.length), -1); pile.push(b); });
  }
  return balls;
};

const ballAt = (p: Wp[], f: number) => {
  let k = 0;
  while (k < p.length && p[k].f <= f) k++;
  if (k === 0) return { x: p[0].x, y: p[0].y, box: p[0].box, t: 0 };
  if (k === p.length) { const l = p[k - 1]; return { x: l.x, y: l.y, box: l.box, t: 0 }; }
  const a = p[k - 1], b = p[k];
  const t = Math.min(1, Math.max(0, (f - a.f) / (b.f - a.f)));
  const e = t * t * (3 - 2 * t);
  return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e - (t > 0 && t < 1 && b.f - a.f <= FL ? 36 * Math.sin(Math.PI * t) : 0), box: t > 0 ? b.box : a.box, t };
};

type BoxesProps = {
  T?: number; cap?: number; init?: number[]; steps?: Step[]; team?: number; spaces?: number; pile?: number;
  hidePile?: number[]; glow?: { a: number; b: number; c: number[] }; pulse?: number; swap?: number; skip?: number[]; children?: React.ReactNode;
};
const Boxes: React.FC<BoxesProps> = ({ T = 10, cap = 4, init = [0, 0, 0, 0], steps = [], team = 0, spaces = 0.4, pile = 1, hidePile = [], glow, pulse, swap, skip = [], children }) => {
  const f = useCurrentFrame();
  const balls = simulate(T, init, steps);
  const H = cap * 100;
  const off = init.reduce((a, b) => a + b, 0);
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 30)));
  const gl = glow ? ease(f, glow.a, 12) * (1 - ease(f, glow.b, 12)) : 0;
  const sw = swap === undefined ? 0 : ease(f, swap, 36);
  return (
    <>
      {BXS.map((cx, i) => {
        const d = `M ${cx - 55} ${700 - H} L ${cx - 55} 700 L ${cx + 55} 700 L ${cx + 55} ${700 - H}`;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={GREY} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
            {i < 2 && team > 0 && <path d={d} fill="none" stroke={GRN} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" opacity={team} />}
            <text x={cx} y={760} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">{i + 1}</text>
            {range(cap).map((k) => {
              const empty = glow ? k >= glow.c[i] : false;
              return (
                <g key={k}>
                  <circle cx={cx} cy={spY(k)} r={42 + pl * 5} fill="none" stroke={pl > 0 ? PUR : '#b9bfcc'} strokeWidth={4 + pl * 3} strokeDasharray="9 9" opacity={spaces + pl * 0.6} />
                  {empty && gl > 0 && <circle cx={cx} cy={spY(k)} r={42 + gl * 4 * (1 + Math.sin(f / 5) * 0.4)} fill={AMB} fillOpacity={0.3 * gl} stroke={AMB} strokeWidth={6} opacity={gl} />}
                </g>
              );
            })}
          </g>
        );
      })}
      {balls.map((p, id) => {
        if (id >= off && hidePile.includes(id - off) && p.length === 1) return null;
        const b = ballAt(p, f);
        if (b.box >= 0 && skip.includes(b.box)) return null;
        const swapped = swap !== undefined && (b.box === 0 || b.box === 1);
        const x = swapped ? b.x + (BXS[1 - b.box] - BXS[b.box]) * sw : b.x;
        const op = b.box === -1 ? pile : 1;
        return op > 0 ? <circle key={id} cx={x} cy={b.y} r={42} fill={PUR} opacity={op} /> : null;
      })}
      {children}
    </>
  );
};

// ---------- html helpers (panel from x = 1000) ----------
const win = (f: number, a: number, b = BIG) => ease(f, a, 8) * (1 - ease(f, b, 8));
const Pn: React.FC<{ x: number; y: number; a: number; b?: number; w?: number; children: React.ReactNode }> = ({ x, y, a, b = BIG, w, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', opacity: p * (1 - ease(f, b, 8)), transform: `translateY(${(1 - p) * 16}px)` }}>{children}</div>;
};
const M: React.FC<{ x?: number; y: number; a: number; b?: number; tex: string; size?: number; color?: string }> = ({ x = 1000, y, a, b, tex, size = 52, color = C.ink }) => (
  <Pn x={x} y={y} a={a} b={b}><Tex tex={tex} size={size} color={color} /></Pn>
);
const T: React.FC<{ x?: number; y: number; a: number; b?: number; w?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x = 1000, y, a, b, w = 860, size = 44, color = C.ink, children }) => (
  <Pn x={x} y={y} a={a} b={b} w={w}><div style={{ fontSize: size, fontWeight: 800, color, lineHeight: 1.25 }}>{children}</div></Pn>
);
const Card: React.FC<{ x: number; y: number; w: number; a: number; b?: number; border?: string; children: React.ReactNode }> = ({ x, y, w, a, b, border, children }) => (
  <Pn x={x} y={y} a={a} b={b} w={w}>
    <div style={{ background: C.card, borderRadius: 24, padding: '16px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', borderLeft: border ? `10px solid ${border}` : undefined }}>{children}</div>
  </Pn>
);
const Pill: React.FC<{ x: number; y: number; a: number; b?: number; color: string; size?: number; strike?: boolean; children: React.ReactNode }> = ({ x, y, a, b, color, size = 44, strike, children }) => (
  <Pn x={x} y={y} a={a} b={b}>
    <div style={{ display: 'inline-block', background: color, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, textDecoration: strike ? 'line-through' : undefined }}>{children}</div>
  </Pn>
);

const CHOICES = ['28', '34', '40', '56', '68'];
const ChoiceRow: React.FC<{ x: number; y: number; start: number; step?: number; hi?: number; hiAt?: number }> = ({ x, y, start, step = 8, hi, hiAt = BIG }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12 }}>
      {CHOICES.map((c, i) => {
        const on = hi === i && f >= hiAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * step, 10), background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 18px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 30, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Q1 = (m: number[]) => (
  <>
    <Mark on={m[0]}>Ten identical balls</Mark> are put into <Mark on={m[1]}>4 boxes</Mark>, numbered 1 to 4. Each box gets <Mark on={m[2]}>at most 4 balls</Mark>, and <Mark on={m[3]}>box 1 gets more balls than box 2</Mark>. <Mark on={m[4]}>In how many ways</Mark> can this be done?
  </>
);
const Q2 = (m: number[]) => (
  <>
    <Mark on={m[0]}>Eight identical balls</Mark> are put into 4 boxes, numbered 1 to 4. Each box gets <Mark on={m[1]}>at most 3 balls</Mark>, and <Mark on={m[2]}>box 1 gets more balls than box 2</Mark>. In how many ways can this be done?
  </>
);
const QCard: React.FC<{ x: number; y: number; w: number; size: number; body: React.ReactNode }> = ({ x, y, w, size, body }) => (
  <Card x={x} y={y} w={w} a={0}><div style={{ fontSize: size, fontWeight: 600, lineHeight: 1.4 }}>{body}</div></Card>
);

const Rule: React.FC<{ x: number; y: number; a: number; b?: number; dim?: number; color?: string; strike?: boolean }> = ({ x, y, a, b, color = GRN, strike }) => (
  <Pill x={x} y={y} a={a} b={b} color={color} strike={strike}>box 1 &gt; box 2</Pill>
);

// ---------- team chips and table ----------
const ROWS: Record<number, { f: number[][]; o: number[][]; tie?: number }> = {
  2: { f: [[2, 0]], o: [[4, 4]] },
  3: { f: [[3, 0], [2, 1]], o: [[4, 3], [3, 4]] },
  4: { f: [[4, 0], [3, 1], [2, 2]], o: [[4, 2], [3, 3], [2, 4]], tie: 2 },
  5: { f: [[4, 1], [3, 2]], o: [[4, 1], [3, 2], [2, 3], [1, 4]] },
  6: { f: [[4, 2]], o: [[4, 0], [3, 1], [2, 2], [1, 3], [0, 4]] },
  7: { f: [[4, 3]], o: [[3, 0], [2, 1], [1, 2], [0, 3]] },
  8: { f: [[4, 4]], o: [[2, 0], [1, 1], [0, 2]], tie: 0 },
};
type Ev = { f: number; fi?: number; oi?: number };
const rowSteps = (r: number, evs: Ev[]): Step[] => {
  let fi = 0, oi = 0;
  return evs.map((e) => {
    if (e.fi !== undefined) fi = e.fi;
    if (e.oi !== undefined) oi = e.oi;
    return { f: e.f, c: [...ROWS[r].f[fi], ...ROWS[r].o[oi]] };
  });
};
const RowChips: React.FC<{ r: number; evs: Ev[]; end?: number }> = ({ r, evs, end = BIG }) => {
  const f = useCurrentFrame();
  const fade = 1 - ease(f, end, 8);
  const side = (key: 'fi' | 'oi', list: number[][], x0: number) => {
    const cur = evs.filter((e) => e[key] !== undefined && e.f <= f).map((e) => e[key]).pop();
    return list.map((s, j) => {
      const ev = evs.find((e) => e[key] === j);
      if (!ev) return null;
      const o = ease(f, ev.f - 4, 8) * fade;
      const tie = key === 'fi' && ROWS[r].tie === j;
      const on = cur === j;
      const x = x0 + (j % 2) * 150, y = 118 + Math.floor(j / 2) * 60;
      const col = tie ? AMB : PUR;
      return (
        <g key={`${key}${j}`} opacity={o}>
          <rect x={x} y={y} width={132} height={52} rx={26} fill={on ? col : '#fff'} stroke={col} strokeWidth={5} />
          <text x={x + 66} y={y + 27} fill={on ? '#fff' : col} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">{s[0]}-{s[1]}</text>
          {tie && <line x1={x + 14} y1={y + 42} x2={x + 118} y2={y + 10} stroke={BAD} strokeWidth={6} strokeLinecap="round" opacity={ease(f, ev.f + 6, 8)} />}
          {tie && <text x={x + 150} y={y + 27} fill={AMB} fontFamily={NUNITO} fontWeight={900} fontSize={40} dominantBaseline="central" opacity={ease(f, ev.f + 4, 8)}>tie</text>}
        </g>
      );
    });
  };
  return <>{side('fi', ROWS[r].f, 128)}{side('oi', ROWS[r].o, 585)}</>;
};

const COLX = [1040, 1290, 1580, 1800];
type Cell = { a: number; t: string; c?: string };
const Tbl: React.FC<{ hdr: number; lab: (i: number) => number; cells: Record<number, { b?: Cell; o?: Cell; w?: Cell }>; hi: { r: number; a: number; b: number }[]; lit?: { r: number; a: number }[]; b?: number }> = ({ hdr, lab, cells, hi, lit = [], b = BIG }) => {
  const f = useCurrentFrame();
  const txt = (x: number, y: number, o: number, t: string, size: number, color: string, weight = 900) => (
    <div style={{ position: 'absolute', left: x - 120, top: y - 36, width: 240, lineHeight: '72px', textAlign: 'center', fontSize: size, fontWeight: weight, color, opacity: o }}>{t}</div>
  );
  const fo = 1 - ease(f, b, 8);
  return (
    <div style={{ opacity: fo }}>
      {['first team', 'box 1 ahead', 'other team', 'ways'].map((h, i) => <div key={h}>{txt(COLX[i], 110, ease(f, hdr + i * 5, 10), h, 40, C.muted, 800)}</div>)}
      {range(7).map((i) => {
        const r = i + 2, y = 200 + 80 * i;
        const h = hi.reduce((s, e) => s + win(f, e.a, e.b) * (e.r === r ? 1 : 0), 0);
        const lt = lit.some((e) => e.r === r && f >= e.a);
        const cs = cells[r] ?? {};
        return (
          <div key={r}>
            <div style={{ position: 'absolute', left: 930, top: y - 38, width: 950, height: 76, borderRadius: 22, background: lt ? 'rgba(33,196,93,0.2)' : C.violetSoft, opacity: lt ? 1 : h }} />
            {txt(COLX[0], y, ease(f, lab(i), 10), String(r), 48, C.ink)}
            {cs.b && txt(COLX[1], y, ease(f, cs.b.a, 10), cs.b.t, 48, cs.b.c ?? PUR)}
            {cs.o && txt(COLX[2], y, ease(f, cs.o.a, 10), cs.o.t, 48, cs.o.c ?? PUR)}
            {cs.w && txt(COLX[3], y, ease(f, cs.w.a, 10), cs.w.t, 52, cs.w.c ?? OK)}
          </div>
        );
      })}
    </div>
  );
};

// ---------- bad-box figure (box with too many empties) ----------
const TGT: Pt[] = [[1100, 0], [1360, 650], [1560, 650], [1760, 650]];
const BadFig: React.FC<{ cap: number; n: number; a: number; b?: number; hops: number[]; ring?: boolean; label?: number }> = ({ cap, n, a, b = BIG, hops, ring, label }) => {
  const f = useCurrentFrame();
  const H = cap * 100, cx = 1100;
  const o = ease(f, a, 12) * (1 - ease(f, b, 8));
  const k = hops.filter((h) => f >= h).length - 1;
  const tgt = (i: number): Pt => (i === 0 ? [cx, spY(n)] : TGT[i]);
  const from = k <= 0 ? [1000 + 30, 300] as Pt : tgt(k - 1);
  const to = k < 0 ? ([1280, 150] as Pt) : tgt(k);
  const t = k < 0 ? 0 : ease(f, hops[k], 10);
  const hp: Pt = k < 0 ? to : [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - 40 * Math.sin(Math.PI * t)];
  const box = (x: number, h: number, i: number) => (
    <g key={i}>
      <path d={`M ${x - 55} ${700 - h} L ${x - 55} 700 L ${x + 55} 700 L ${x + 55} ${700 - h}`} fill="none" stroke={GREY} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
      <text x={x} y={760} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">{i + 1}</text>
    </g>
  );
  return (
    <g opacity={o}>
      {box(cx, H, 0)}
      {range(n).map((i) => (
        <g key={i}>
          <circle cx={cx} cy={spY(i)} r={42} fill={i >= cap ? BAD : AMB} fillOpacity={0.2} stroke={i >= cap ? BAD : AMB} strokeWidth={5} strokeDasharray="9 9" />
          {i >= cap && <><line x1={cx - 20} y1={spY(i) - 20} x2={cx + 20} y2={spY(i) + 20} stroke={BAD} strokeWidth={8} strokeLinecap="round" /><line x1={cx - 20} y1={spY(i) + 20} x2={cx + 20} y2={spY(i) - 20} stroke={BAD} strokeWidth={8} strokeLinecap="round" /></>}
        </g>
      ))}
      {[1, 2, 3].map((i) => box(TGT[i][0], 200, i))}
      {!ring && k >= 0 && <circle cx={hp[0]} cy={hp[1]} r={42} fill={AMB} fillOpacity={0.35} stroke={AMB} strokeWidth={6} strokeDasharray="9 9" />}
      {!ring && k === 0 && label !== undefined && <text x={cx + 70} y={spY(n)} fill={BAD} fontFamily={NUNITO} fontWeight={900} fontSize={52} dominantBaseline="central">{label}</text>}
      {ring && k >= 0 && (
        k === 0
          ? <rect x={cx - 85} y={spY(n - 1) - 60} width={170} height={700 - spY(n - 1) + 90} rx={30} fill="none" stroke={BAD} strokeWidth={8} />
          : <rect x={TGT[k][0] - 85} y={500} width={170} height={300} rx={30} fill="none" stroke={BAD} strokeWidth={8} />
      )}
    </g>
  );
};

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (t: number) => L(scene, 0, t);
  return (
    <>
      <Stage><Boxes /></Stage>
      <div style={{ position: 'absolute', left: 1000, top: 150, width: 860, textAlign: 'center', fontSize: 280, fontWeight: 900, color: PUR, opacity: ease(f, l(0.2), 12), transform: `scale(${0.8 + 0.2 * ease(f, l(0.2), 12)})` }}>34</div>
      <div style={{ position: 'absolute', left: 1180, top: 390, width: 500, height: 18, borderRadius: 9, background: BAD, transform: 'rotate(-14deg)', transformOrigin: 'left center', opacity: ease(f, l(0.55), 8), clipPath: `inset(0 ${100 - 100 * ease(f, l(0.55), 10)}% 0 0)` }} />
      <Pill x={1130} y={520} a={l(0.75)} color={AMB} size={60}>one small word ?</Pill>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Stage><Boxes /></Stage>
      <QCard x={1000} y={110} w={860} size={42} body={Q1([l(0, 0.1), l(0, 0.65), l(1, 0.25), l(1, 0.6), l(2, 0.1)])} />
      <ChoiceRow x={1000} y={640} start={l(3, 0.1)} step={Math.round(scene.lines[3].frames * 0.12)} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const steps: Step[] = [
    { f: l(1, 0.25), c: [4, 0, 0, 0] }, { f: l(1, 0.48), c: [4, 1, 0, 0] }, { f: l(1, 0.68), c: [4, 1, 2, 0] }, { f: l(1, 0.85), c: [4, 1, 2, 3] },
  ];
  // line 0: two balls (slots 3 and 4) trade places, tinted so the swap can be seen
  const sw = ease(f, l(0, 0.35), 30);
  const tint = ease(f, l(0, 0.3), 8) * (1 - ease(f, l(0, 0.8), 10));
  const p3 = pileXY(3), p4 = pileXY(4);
  const hop = Math.sin(Math.PI * sw) * 50;
  const hy = 230 + 70 * Math.abs(Math.sin(Math.PI * Math.min(2, Math.max(0, (f - l(2, 0.12)) / 50))));
  return (
    <>
      <Stage>
        <Boxes steps={steps} hidePile={f < l(1) ? [3, 4] : []}>
          {f < l(1) && (
            <>
              <circle cx={p3[0] + (p4[0] - p3[0]) * sw} cy={p3[1] - hop} r={42} fill={tint > 0 ? AMB : PUR} />
              <circle cx={p4[0] + (p3[0] - p4[0]) * sw} cy={p4[1] + hop} r={42} fill={tint > 0 ? GRN : PUR} />
            </>
          )}
          {f >= l(2, 0.12) && f < l(2, 0.62) && <circle cx={180} cy={hy} r={42} fill="none" stroke={BAD} strokeWidth={6} strokeDasharray="9 9" opacity={ease(f, l(2, 0.12), 6)} />}
        </Boxes>
      </Stage>
      <T y={150} a={l(0, 0.55)} b={l(1)} size={52} color={PUR}>same way: balls are identical</T>
      <M y={150} a={l(1, 0.88)} tex={'4 + 1 + 2 + 3 = 10'} />
      <Check x={1000} y={260} start={l(1, 0.93)}><Tex tex={'4 > 1'} size={52} /></Check>
      <T y={430} a={l(2, 0.12)} size={52} color={BAD}>5: too many</T>
      <Pn x={1000} y={540} a={l(2, 0.62)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <svg width={120} height={140} viewBox="0 0 120 140"><path d="M 15 20 L 15 125 L 105 125 L 105 20" fill="none" stroke={GREY} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" /></svg>
          <div style={{ fontSize: 52, fontWeight: 900, color: OK }}>0 is okay</div>
        </div>
      </Pn>
    </>
  );
};

// ============================================================ try1 / try2
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1000} size={46} body={Q1([BIG, BIG, BIG, BIG, BIG])} />
    <ChoiceRow x={100} y={560} start={0} step={0} />
    <Countdown scene={scene} seconds={5} x={1530} y={500} tick={TICK} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={150} w={1000} size={46} body={Q2([BIG, BIG, BIG])} />
    <Countdown scene={scene} seconds={5} x={1530} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1-teams
const Sol1Teams: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const tm = ease(f, l(0, 0.4), 16);
  const steps: Step[] = [{ f: l(1, 0.25), c: [0, 0, 4, 4] }, { f: l(2, 0.02), c: [0, 0, 0, 0] }];
  const brk = (x1: number, x2: number, label: string, col: string, a: number) => (
    <g opacity={ease(f, a, 12)}>
      <path d={`M ${x1} 790 L ${x1} 803 L ${x2} 803 L ${x2} 790`} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <text x={(x1 + x2) / 2} y={827} fill={col} fontFamily={NUNITO} fontWeight={900} fontSize={36} textAnchor="middle" dominantBaseline="central">{label}</text>
    </g>
  );
  return (
    <>
      <Stage>
        <Boxes steps={steps} team={tm}>
          {brk(125, 435, 'first team', GRN, l(0, 0.3))}
          {brk(585, 895, 'other team', GREY, l(0, 0.6))}
        </Boxes>
      </Stage>
      <M y={150} a={l(1, 0.35)} b={l(2, 0.1)} tex={'4 + 4 = 8'} size={64} />
      <T y={260} a={l(1, 0.5)} b={l(2, 0.1)} size={52} color={C.muted}>8 at most</T>
      <M y={380} a={l(1, 0.65)} b={l(2, 0.1)} tex={'10 - 8 = 2'} size={64} />
      <T y={490} a={l(1, 0.82)} b={l(2, 0.1)} size={52} color={PUR}>at least 2</T>
      <Tbl hdr={l(2, 0.15)} lab={(i) => l(2, 0.35 + i * 0.07)} cells={{}} hi={[]} />
    </>
  );
};

// ============================================================ sol1-start
const Sol1Start: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const f = useCurrentFrame();
  const ev2: Ev[] = [{ f: l(0, 0.35), fi: 0 }, { f: l(1, 0.3), oi: 0 }];
  const ev3: Ev[] = [{ f: l(2, 0.3), fi: 0 }, { f: l(2, 0.6), fi: 1 }, { f: l(3, 0.3), oi: 0 }, { f: l(3, 0.62), oi: 1 }];
  const steps: Step[] = [{ f: l(0, 0.06), c: [0, 0, 4, 4] }, { f: l(0, 0.4), c: [2, 0, 4, 4] }, ...rowSteps(3, ev3)];
  const grid = (i: number) => ease(f, l(4, 0.45 + i * 0.1), 10);
  return (
    <>
      <Stage>
        <Boxes init={[0, 0, 0, 0]} team={1} steps={steps} />
        <RowChips r={2} evs={ev2} end={l(2, 0.05)} />
        <RowChips r={3} evs={ev3} />
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={1360 + (i % 2) * 70} cy={745 + Math.floor(i / 2) * 60} r={24} fill={PUR} opacity={grid(i)} />)}
      </Stage>
      <Tbl hdr={-100} lab={() => -100} hi={[{ r: 2, a: l(0), b: l(2, 0.05) }, { r: 3, a: l(2, 0.05), b: BIG }]} cells={{
        2: { b: { a: l(0, 0.85), t: '1' }, o: { a: l(1, 0.4), t: '1' }, w: { a: l(1, 0.78), t: '1' } },
        3: { b: { a: l(2, 0.88), t: '2' }, o: { a: l(3, 0.55), t: '2' }, w: { a: l(4, 0.75), t: '4' } },
      }} />
      <M y={745} a={l(1, 0.65)} b={l(2, 0.05)} tex={'1 \\times 1 = 1'} />
      <M y={745} a={l(4, 0.2)} tex={'2 \\times 2 = 4'} />
    </>
  );
};

// ============================================================ sol1-rest
const Sol1Rest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const e4: Ev[] = [{ f: l(0, 0.3), fi: 0 }, { f: l(0, 0.55), fi: 1 }, { f: l(0, 0.8), fi: 2 }, { f: l(1, 0.04), fi: 0, oi: 0 }, { f: l(1, 0.35), oi: 1 }, { f: l(1, 0.62), oi: 2 }];
  const e5: Ev[] = [{ f: l(2, 0.1), fi: 0 }, { f: l(2, 0.28), fi: 1 }, { f: l(2, 0.5), fi: 0, oi: 0 }, { f: l(2, 0.6), oi: 1 }, { f: l(2, 0.7), oi: 2 }, { f: l(2, 0.8), oi: 3 }];
  const e6: Ev[] = [{ f: l(3, 0.12), fi: 0 }, { f: l(3, 0.4), oi: 0 }, { f: l(3, 0.5), oi: 1 }, { f: l(3, 0.6), oi: 2 }, { f: l(3, 0.7), oi: 3 }, { f: l(3, 0.8), oi: 4 }];
  const e7: Ev[] = [{ f: l(4, 0.12), fi: 0 }, { f: l(4, 0.4), oi: 0 }, { f: l(4, 0.52), oi: 1 }, { f: l(4, 0.64), oi: 2 }, { f: l(4, 0.76), oi: 3 }];
  const e8: Ev[] = [{ f: l(5, 0.25), fi: 0, oi: 0 }, { f: l(5, 0.4), oi: 1 }, { f: l(5, 0.5), oi: 2 }];
  const steps = [...rowSteps(4, e4), ...rowSteps(5, e5), ...rowSteps(6, e6), ...rowSteps(7, e7), ...rowSteps(8, e8)].sort((a, b) => a.f - b.f);
  const terms = [1, 4, 6, 8, 5, 4];
  const tk = terms.filter((_, i) => f >= l(6, 0.25 + i * 0.11)).length;
  const sum = terms.slice(0, tk).join(' + ');
  const lit = range(6).map((i) => ({ r: i + 2, a: l(6, 0.25 + i * 0.11) }));
  const endChime = scene.lines[7].from + scene.lines[7].frames - 25;
  const showTbl = 1 - ease(f, l(7, 0.05), 8);
  return (
    <>
      <Stage>
        <Boxes init={[2, 1, 3, 4]} team={1} steps={steps} />
        <RowChips r={4} evs={e4} end={l(2, 0.02)} />
        <RowChips r={5} evs={e5} end={l(3, 0.02)} />
        <RowChips r={6} evs={e6} end={l(4, 0.02)} />
        <RowChips r={7} evs={e7} end={l(5, 0.02)} />
        <RowChips r={8} evs={e8} />
      </Stage>
      <Tbl hdr={-100} lab={() => -100} b={l(7, 0.05)} lit={lit}
        hi={[{ r: 4, a: l(0), b: l(2) }, { r: 5, a: l(2), b: l(3) }, { r: 6, a: l(3), b: l(4) }, { r: 7, a: l(4), b: l(5) }, { r: 8, a: l(5), b: l(6) }]}
        cells={{
          2: { b: { a: -1, t: '1' }, o: { a: -1, t: '1' }, w: { a: -1, t: '1' } },
          3: { b: { a: -1, t: '2' }, o: { a: -1, t: '2' }, w: { a: -1, t: '4' } },
          4: { b: { a: l(0, 0.5), t: '2' }, o: { a: l(1, 0.6), t: '3' }, w: { a: l(1, 0.9), t: '6' } },
          5: { b: { a: l(2, 0.3), t: '2' }, o: { a: l(2, 0.72), t: '4' }, w: { a: l(2, 0.92), t: '8' } },
          6: { b: { a: l(3, 0.2), t: '1' }, o: { a: l(3, 0.62), t: '5' }, w: { a: l(3, 0.92), t: '5' } },
          7: { b: { a: l(4, 0.2), t: '1' }, o: { a: l(4, 0.55), t: '4' }, w: { a: l(4, 0.9), t: '4' } },
          8: { b: { a: l(5, 0.6), t: '0', c: BAD }, o: { a: l(5, 0.55), t: '3' }, w: { a: l(5, 0.8), t: '0', c: BAD } },
        }} />
      <T y={755} a={l(0, 0.9)} b={l(1, 0.6)} size={48} color={AMB}>tie, so out</T>
      <M y={745} a={l(1, 0.6)} b={l(2, 0.3)} tex={'2 \\times 3 = 6'} />
      <M y={745} a={l(2, 0.85)} b={l(3, 0.2)} tex={'2 \\times 4 = 8'} />
      <M y={745} a={l(3, 0.85)} b={l(4, 0.2)} tex={'1 \\times 5 = 5'} />
      <M y={745} a={l(4, 0.85)} b={l(5, 0.2)} tex={'1 \\times 4 = 4'} />
      <M y={745} a={l(5, 0.7)} b={l(6, 0.1)} tex={'0 \\times 3 = 0'} />
      {tk > 0 && <div style={{ opacity: showTbl }}><M y={745} a={l(6, 0.25)} b={l(7, 0.05)} tex={sum + (tk === 6 ? ' + 0' : '')} /></div>}
      <M y={200} a={l(7, 0.1)} tex={'1 + 4 + 6 + 8 + 5 + 4'} size={60} />
      <M y={300} a={l(7, 0.14)} tex={'= 28'} size={110} color={OK} />
      <ChoiceRow x={1000} y={520} start={l(7, 0.05)} step={4} hi={0} hiAt={l(7, 0.6)} />
      <Sequence from={endChime} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ sol2-empties
const EMP: Pt[] = [[380, 550], [380, 450], [380, 350], [640, 450], [640, 350], [840, 350]];
const ARR = ['b', 'o', 'o', 'o', 'b', 'o', 'o', 'b', 'o'];
const sx = (i: number) => 1030 + 95 * i;
const Sol2Empties: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const steps: Step[] = [{ f: l(0, 0.3), c: [0, 0, 0, 0] }, { f: l(1, 0.45), c: [4, 1, 2, 3] }];
  const park = ease(f, l(0, 0.3), 20);
  const rx = 1000 + (1260 - 1000) * park, ry = 300 + (28 - 300) * park;
  const oPos = ARR.map((s, i) => [s, i] as const).filter(([s]) => s === 'o').map(([, i]) => i);
  const bPos = ARR.map((s, i) => [s, i] as const).filter(([s]) => s === 'b').map(([, i]) => i);
  const rowOn = ease(f, l(3, 0.0), 1);
  const fly = (j: number) => ease(f, l(2, 0.12 + 0.05 * j), 14);
  const re = ease(f, l(3, 0.18), 24);
  const lbl = ease(f, l(3, 0.5), 10);
  const labX = [975, sx(2), sx(5.5), sx(8)];
  const rowFade = 1 - ease(f, l(5, 0.02), 8);
  const bad = ease(f, l(5, 0), 1);
  void rowOn; void bad;
  return (
    <>
      <Stage>
        <g opacity={1 - 0.8 * ease(f, l(5, 0.05), 8) * (1 - ease(f, l(8), 8))}><Boxes init={[4, 4, 2, 0]} team={1} steps={steps} pulse={l(1, 0.15)} glow={{ a: l(1, 0.72), b: l(2, 0.1), c: [4, 1, 2, 3] }} /></g>
        <g opacity={rowFade}>
          {oPos.map((p, j) => {
            const x0 = sx(j), x1 = sx(p), fl = fly(j);
            const x = f < l(3, 0.18) ? EMP[j][0] + (x0 - EMP[j][0]) * fl : x0 + (x1 - x0) * re;
            const y = f < l(3, 0.18) ? EMP[j][1] + (200 - EMP[j][1]) * fl : 200;
            return fl > 0 ? <circle key={j} cx={x} cy={y} r={36} fill={AMB} fillOpacity={0.3} stroke={AMB} strokeWidth={5} strokeDasharray="9 9" /> : null;
          })}
          {bPos.map((p, j) => {
            const x0 = sx(6 + j), x1 = sx(p), o = ease(f, l(2, 0.65 + 0.08 * j), 10);
            const x = x0 + (x1 - x0) * re;
            return <rect key={j} x={x - 7} y={150} width={14} height={100} rx={7} fill={PUR} opacity={o} />;
          })}
          {['box 1', 'box 2', 'box 3', 'box 4'].map((t, i) => <text key={t} x={labX[i]} y={285} fill={PUR} fontFamily={NUNITO} fontWeight={900} fontSize={38} textAnchor="middle" dominantBaseline="central" opacity={lbl}>{t}</text>)}
        </g>
        <BadFig cap={4} n={5} a={l(5, 0.1)} b={l(8)} hops={f < l(7) ? [l(6, 0.45), l(6, 0.6), l(6, 0.75), l(6, 0.9)] : [l(7, 0.1), l(7, 0.22), l(7, 0.34), l(7, 0.46)]} ring={f >= l(7)} label={6} />
      </Stage>
      <div style={{ position: 'absolute', left: rx, top: ry, opacity: 1 - ease(f, l(8, 0), 8) }}>
        <Rule x={0} y={0} a={0} color={park > 0.9 ? GREY : GRN} />
      </div>
      <T x={1120} y={42} a={l(0, 0.5)} b={l(8)} w={130} size={36} color={C.muted}>parked</T>
      <M y={130} x={1000} a={l(1, 0.3)} b={l(2, 0.05)} tex={'4 \\times 4 = 16'} />
      <M y={230} x={1000} a={l(1, 0.78)} b={l(2, 0.05)} tex={'16 - 10 = 6'} />
      <T y={330} a={l(2, 0.55)} b={l(3, 0.05)} size={44} color={PUR}>know the empties, know the balls</T>
      <T y={340} a={l(3, 0.7)} b={l(5, 0.02)} size={52} color={PUR}>9 spots</T>
      <T y={410} a={l(3, 0.88)} b={l(5, 0.02)} size={38} color={C.muted}>stars and bars</T>
      <M y={470} a={l(4, 0.25)} b={l(5, 0.02)} tex={'\\dfrac{9 \\times 8 \\times 7}{3 \\times 2 \\times 1}'} />
      <M x={1280} y={500} a={l(4, 0.8)} b={l(5, 0.02)} tex={'= 84'} size={60} />
      <T y={640} a={l(4, 0.3)} b={l(5, 0.02)} size={38} color={C.muted}>divide by 6: the order we pick the 3 spots doesn't matter</T>
      <M x={1300} y={150} a={l(6, 0.4)} b={l(7, 0.02)} tex={'\\text{bad ways: }' + (f >= l(6, 0.9) ? '4' : f >= l(6, 0.75) ? '3' : f >= l(6, 0.6) ? '2' : '1')} size={52} color={BAD} />
      <M x={1300} y={150} a={l(7, 0.4)} b={l(8)} tex={'4 \\times 4 = 16'} color={BAD} />
      <M x={1300} y={260} a={l(7, 0.7)} b={l(8)} tex={'5 + 5 = 10 > 6'} size={48} color={BAD} />
      <M y={280} a={l(8, 0.15)} tex={'84 - 16 = 68'} size={80} />
      <T y={440} a={l(8, 0.55)} size={52} color={PUR}>all ways that fit</T>
    </>
  );
};

// ============================================================ sol2-swap
const TIE = [
  { e: '1', l: '8', w: '1', s: '4-4' },
  { e: '2', l: '6', w: '3', s: '4-2, 3-3, 2-4' },
  { e: '3', l: '4', w: '5', s: '4-0, 3-1, 2-2, 1-3, 0-4' },
  { e: '4', l: '2', w: '3', s: '2-0, 1-1, 0-2' },
];
const Sol2Swap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const steps: Step[] = [
    { f: l(0, 0.45), c: [1, 1, 4, 4] }, { f: l(1, 0.58), c: [2, 2, 4, 2] }, { f: l(2, 0.08), c: [3, 3, 4, 0] }, { f: l(2, 0.55), c: [4, 4, 2, 0] },
    { f: l(4, 0.4), c: [4, 1, 2, 3] },
  ];
  const A: number[][] = [[0.12, 0.28, 0.5], [0.55, 0.7, 0.9]];
  const tAt = (i: number) => (i < 2 ? [l(1, A[i][0]), l(1, A[i][1]), l(1, A[i][2])] : i === 2 ? [l(2, 0.05), l(2, 0.15), l(2, 0.4)] : [l(2, 0.55), l(2, 0.65), l(2, 0.9)]);
  const cx = (i: number) => [1040, 1170, 1300][i];
  const ty = (i: number) => 250 + 75 * i;
  const cell = (x: number, y: number, a: number, t: string, size: number, color: string, left = false) => (
    <div style={{ position: 'absolute', left: left ? x : x - 60, top: y - 36, width: left ? 520 : 120, lineHeight: '72px', textAlign: left ? 'left' : 'center', fontSize: size, fontWeight: 900, color, opacity: ease(f, a, 10), whiteSpace: 'nowrap' }}>{t}</div>
  );
  const tblO = 1 - ease(f, l(4, 0), 8);
  const sums = ['1', '1 + 3', '1 + 3 + 5', '1 + 3 + 5 + 3'];
  const sumK = TIE.filter((_, i) => f >= tAt(i)[2]).length;
  const swapAt = l(5, 0.12);
  const bar = (y: number, label: string, col: string, a: number) => (
    <>
      <T y={y} a={a} size={44} w={300}>{label}</T>
      <Pn x={1330} y={y + 4} a={a}><div style={{ height: 44, width: 420 * ease(f, a, 20), borderRadius: 22, background: col }} /></Pn>
    </>
  );
  return (
    <>
      <Stage>
        <Boxes init={[4, 1, 2, 3]} team={1} steps={steps} swap={swapAt} pulse={undefined}>
          <text x={280} y={450} fill={AMB} fontFamily={NUNITO} fontWeight={900} fontSize={120} textAnchor="middle" dominantBaseline="central" opacity={ease(f, l(0, 0.6), 10) * (1 - ease(f, l(4), 8))}>=</text>
          {f >= l(5, 0.1) && f < l(5, 0.6) && (
            <>
              <rect x={115} y={290} width={130} height={420} rx={24} fill="none" stroke={AMB} strokeWidth={7} opacity={win(f, l(5, 0.1), l(5, 0.6))} />
              <rect x={315} y={290} width={130} height={420} rx={24} fill="none" stroke={AMB} strokeWidth={7} opacity={win(f, l(5, 0.1), l(5, 0.6))} />
            </>
          )}
        </Boxes>
      </Stage>
      <Rule x={1000} y={60} a={l(0, 0.25)} />
      <div style={{ opacity: tblO }}>
        {['each', 'left', 'ways'].map((h, i) => <div key={h}>{cell(cx(i), 190, l(1, 0.05), h, 40, C.muted)}</div>)}
        {TIE.map((r, i) => (
          <div key={i}>
            {cell(cx(0), ty(i), tAt(i)[0], r.e, 48, C.ink)}
            {cell(cx(1), ty(i), tAt(i)[1], r.l, 48, PUR)}
            {cell(cx(2), ty(i), tAt(i)[2], r.w, 52, OK)}
            {cell(1345, ty(i), tAt(i)[1], r.s, 48, C.ink, true)}
          </div>
        ))}
        <div>
          {cell(cx(0), ty(4), l(3, 0.1), '0', 48, C.ink)}{cell(cx(1), ty(4), l(3, 0.1), '10', 48, PUR)}
          <div style={{ position: 'absolute', left: 1000, top: ty(4) - 2, width: 210, height: 5, background: BAD, opacity: ease(f, l(3, 0.25), 8) }} />
        </div>
        {cell(1380, ty(4), l(3, 0.25), '8 at most', 40, BAD, true)}
        {sumK > 0 && cell(1000, 640, tAt(sumK - 1)[2], sums[sumK - 1], 52, C.ink, true)}
        {cell(1380, 640, l(3, 0.85), '= 12', 60, AMB, true)}
      </div>
      <M y={260} x={1000} a={l(4, 0.05)} tex={'68 - 12 ='} size={72} b={l(6, 0.02)} />
      <M y={260} x={1420} a={l(4, 0.5)} tex={'56'} size={72} b={l(6, 0.02)} color={PUR} />
      <T y={400} a={l(4, 0.75)} b={l(5, 0.4)} size={44} color={C.muted}>box 1 or box 2 is ahead</T>
      {bar(450, 'box 1 ahead', PUR, l(5, 0.72))}
      {bar(530, 'box 2 ahead', GRN, l(5, 0.8))}
      <M y={260} x={1000} a={l(6, 0.1)} tex={'56 \\div 2 ='} size={72} />
      <M y={260} x={1360} a={l(6, 0.55)} tex={'28'} size={72} color={OK} />
      <Check x={1000} y={380} start={l(6, 0.82)}>matches solution 1</Check>
      <Card x={1000} y={620} w={860} a={l(7, 0.4)} border={PUR}><div style={{ fontSize: 44, fontWeight: 800 }}>Use it when swapping two boxes keeps every other rule.</div></Card>
    </>
  );
};

// ============================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const card = (i: number, letter: string, tex: string, extra: React.ReactNode, ea: number) => (
    <Card key={letter} x={1000} y={130 + 190 * i} w={860} a={l(i, 0.1)} border={BAD}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28, minHeight: 100 }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: BAD }}>{letter}</div>
        <Tex tex={tex} size={60} />
        <div style={{ opacity: ease(useCurrentFrame(), ea, 10) }}>{extra}</div>
      </div>
    </Card>
  );
  return (
    <>
      <Card x={100} y={220} w={780} a={0}><div style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.3 }}>Box 1 gets <Mark on={l(0, 0.72)}>more</Mark> balls than box 2.</div></Card>
      <T x={100} y={420} a={l(0, 0.8)} w={780} size={56} color={BAD}>a tie is not more</T>
      {card(0, 'B', '68 \\div 2 = 34', <span style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '6px 22px', fontSize: 40, fontWeight: 900 }}>12 ties inside</span>, l(0, 0.55))}
      {card(1, 'C', '28 + 12 = 40', null, 0)}
      {card(2, 'D', '68 - 12 = 56', <span style={{ border: `4px dashed ${BAD}`, borderRadius: 18, padding: '4px 18px', fontSize: 44, fontWeight: 900, color: C.muted }}>÷ 2 missing</span>, l(2, 0.45))}
      {card(3, 'E', '68', <span style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '6px 22px', fontSize: 40, fontWeight: 900, textDecoration: 'line-through', textDecorationColor: BAD, textDecorationThickness: 5 }}>box 1 &gt; box 2</span>, l(3, 0.45))}
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Stage><Boxes T={8} cap={3} team={1} /></Stage>
      <QCard x={1000} y={120} w={860} size={46} body={Q2([l(0, 0.35), l(0, 0.8), l(1, 0.2)])} />
    </>
  );
};

// ============================================================ variant-ans
const VROW = ['b', 'o', 'o', 'b', 'o', 'b', 'o'];
const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const steps: Step[] = [
    { f: l(0, 0.5), c: [3, 1, 2, 2] }, { f: l(3, 0.12), c: [1, 1, 3, 3] }, { f: l(3, 0.42), c: [2, 2, 3, 1] }, { f: l(3, 0.7), c: [3, 3, 2, 0] },
  ];
  const vx = (i: number) => 1030 + 110 * i;
  const rowO = ease(f, l(1, 0.15), 12) * (1 - ease(f, l(2, 0.02), 8));
  const V = [
    { e: '1', l: '6', w: '1', s: '3-3' }, { e: '2', l: '4', w: '3', s: '3-1, 2-2, 1-3' }, { e: '3', l: '2', w: '3', s: '2-0, 1-1, 0-2' },
  ];
  const t = (i: number) => [l(3, 0.1 + i * 0.3), l(3, 0.2 + i * 0.3), l(3, 0.3 + i * 0.3)];
  const cell = (x: number, y: number, a: number, s: string, size: number, color: string, left = false) => (
    <div style={{ position: 'absolute', left: left ? x : x - 60, top: y - 36, width: left ? 520 : 120, lineHeight: '72px', textAlign: left ? 'left' : 'center', fontSize: size, fontWeight: 900, color, opacity: ease(f, a, 10) * (1 - ease(f, l(4, 0), 8)), whiteSpace: 'nowrap' }}>{s}</div>
  );
  return (
    <>
      <Stage>
        <g opacity={1 - 0.8 * ease(f, l(2, 0.05), 8) * (1 - ease(f, l(3, 0.02), 8))}><Boxes T={8} cap={3} team={1} steps={steps}>
          <g opacity={rowO}>
            {VROW.map((s, i) => s === 'o'
              ? <circle key={i} cx={vx(i)} cy={200} r={36} fill={AMB} fillOpacity={0.3} stroke={AMB} strokeWidth={5} strokeDasharray="9 9" />
              : <rect key={i} x={vx(i) - 7} y={150} width={14} height={100} rx={7} fill={PUR} />)}
          </g>
        </Boxes></g>
        <BadFig cap={3} n={4} a={l(2, 0.1)} b={l(3, 0.02)} hops={f < l(3) ? [l(2, 0.35), l(2, 0.5), l(2, 0.65), l(2, 0.8)] : [BIG]} ring />
      </Stage>
      <M y={110} a={l(0, 0.3)} b={l(1, 0.1)} tex={'4 \\times 3 = 12'} />
      <M y={210} a={l(0, 0.75)} b={l(1, 0.1)} tex={'12 - 8 = 4'} />
      <M y={290} a={l(1, 0.3)} b={l(2, 0.02)} tex={'\\dfrac{7 \\times 6 \\times 5}{3 \\times 2 \\times 1}'} />
      <M x={1360} y={320} a={l(1, 0.8)} b={l(2, 0.02)} tex={'= 35'} size={60} />
      <M x={1300} y={160} a={l(2, 0.8)} b={l(3, 0.02)} tex={'35 - 4 = 31'} />
      {['each', 'left', 'ways'].map((h, i) => <div key={h}>{cell(1050 + i * 130, 190, l(3, 0.05), h, 40, C.muted)}</div>)}
      {V.map((r, i) => (
        <div key={i}>
          {cell(1050, 270 + 75 * i, t(i)[0], r.e, 48, C.ink)}{cell(1180, 270 + 75 * i, t(i)[1], r.l, 48, PUR)}{cell(1310, 270 + 75 * i, t(i)[2], r.w, 52, OK)}
          {cell(1400, 270 + 75 * i, t(i)[1], r.s, 48, C.ink, true)}
        </div>
      ))}
      <T y={520} a={l(3, 0.85)} b={l(4, 0)} size={36} color={C.muted}>0 each would leave 8, and two boxes hold 6</T>
      <M y={170} a={l(4, 0.15)} b={l(5)} tex={'1 + 3 + 3 = 7'} />
      <M y={290} a={l(4, 0.4)} b={l(5)} tex={'31 - 7 = 24'} />
      <M y={410} a={l(4, 0.72)} b={l(5)} tex={'24 \\div 2 = ?'} size={64} />
      <M y={300} a={l(5, 0.1)} tex={'24 \\div 2 ='} size={72} />
      <M x={1400} y={285} a={l(5, 0.2)} tex={'12'} size={110} color={OK} />
      <Sequence from={scene.lines[5].from + scene.lines[5].frames - 20} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const chips = ['count all', 'take out ties', 'halve'];
  return (
    <>
      <Stage>
        <Boxes init={[4, 1, 2, 3]} team={1} swap={l(1, 0.3)}>
          <rect x={115} y={290} width={130} height={420} rx={24} fill="none" stroke={AMB} strokeWidth={7} opacity={win(f, l(1, 0.25), l(1, 0.75))} />
          <rect x={315} y={290} width={130} height={420} rx={24} fill="none" stroke={AMB} strokeWidth={7} opacity={win(f, l(1, 0.25), l(1, 0.75))} />
        </Boxes>
      </Stage>
      {chips.map((c, i) => (
        <div key={c}>
          <Pill x={1000} y={150 + 150 * i} a={l(0, 0.2 + 0.25 * i)} color={[PUR, AMB, GRN][i]} size={52}>{i + 1}. {c}</Pill>
        </div>
      ))}
      <T y={620} a={l(1, 0.5)} size={46} color={C.muted}>4-1 and 1-4 swap into each other</T>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-teams': Sol1Teams,
  'sol1-start': Sol1Start,
  'sol1-rest': Sol1Rest,
  'sol2-empties': Sol2Empties,
  'sol2-swap': Sol2Swap,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-ans': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: four empty numbered boxes with ">" between 1 and 2, ten loose balls above. No fills, no numbers from the choices. */
export const Thumb: React.FC = () => {
  const xs = [60, 260, 430, 570];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Keep #1', <span key="a" style={{ color: BAD }}>Ahead</span>]}>
      <svg width={640} height={620} viewBox="0 0 640 620">
        {range(10).map((i) => <circle key={i} cx={95 + 112 * (i % 5)} cy={i < 5 ? 50 : 140} r={36} fill={PUR} />)}
        {xs.map((x, i) => (
          <g key={i}>
            <path d={`M ${x - 48} 230 L ${x - 48} 540 L ${x + 48} 540 L ${x + 48} 230`} fill="none" stroke={i < 2 ? GRN : GREY} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
            <text x={x} y={590} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={60} textAnchor="middle" dominantBaseline="central">{i + 1}</text>
          </g>
        ))}
        <text x={160} y={400} fill={GRN} fontFamily={NUNITO} fontWeight={900} fontSize={130} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke="#fff" strokeWidth={10}>&gt;</text>
      </svg>
    </ThumbFrame>
  );
};
