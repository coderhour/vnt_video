import { useCurrentFrame } from 'remotion';
import { ease, mulberry32, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Brk, Card, CardRow, CHOICES, ChoicePills, Chip, CutLine, CutTable, L, Lbl, Mk, NAVY, NEVER, PCard, PUR, QuestionCard, RED, STD, Slots, TICK, TexRow, Xmark, cardX, cardH, gapX, mk, win, CUT } from './parts';

const ROW = [2, 1, 5, 3, 6, 4];

// ============================================================ intro
export const BigPill: React.FC<{ x: number; y: number; w: number; h?: number; text: string; sub?: string; color: string; start: number; scale?: number; solid?: boolean }> = ({ x, y, w, h = 120, text, sub, color, start, scale = 1, solid }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 28, background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `6px solid ${color}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, lineHeight: 1.1, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px) scale(${scale})`, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
      <div>{text}</div>
      {sub && <div style={{ fontSize: 72, marginTop: 2 }}>{sub}</div>}
    </div>
  );
};

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rnd = mulberry32(11);
  const perm = range(6);
  for (let i = 5; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  const t = ease(f, 8, 56);
  const pulse = f >= L(scene, 1, 0) ? 1 + 0.05 * Math.sin(((f - L(scene, 1, 0)) / 30) * Math.PI * 2) : 1;
  const q = Math.sin((f / 30) * Math.PI * 2) * 5;
  return (
    <>
      {ROW.map((v, i) => {
        const x = cardX(STD, perm[i]) + (cardX(STD, i) - cardX(STD, perm[i])) * t;
        const hop = -Math.sin(Math.PI * t) * (30 + i * 8);
        return <PCard key={i} v={v} x={x} y={STD.y + hop} />;
      })}
      <BigPill x={400} y={640} w={470} text="No clean cut" color={PUR} start={L(scene, 0, 0.55)} scale={pulse} />
      <BigPill x={1050} y={640} w={470} text="At least one" color={CUT} start={L(scene, 0, 0.7)} scale={pulse} />
      <Lbl x={960} y={640 + q} start={L(scene, 0, 0.85)} w={100} align="center" size={96} color={RED} weight={900}>?</Lbl>
      <Chip x={820} y={790} start={L(scene, 1, 0.15)} color={C.amber} solid size={56}>Guess!</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const g = mk(630, 560, 90, 114);
  const sh = [L(scene, 5, 0.12), L(scene, 5, 0.4), L(scene, 5, 0.68), L(scene, 6, 0.12), L(scene, 6, 0.55)];
  const gapOn = L(scene, 2, 0.35);
  return (
    <>
      <QuestionCard x={110} y={110} w={1700} size={50} hl={[L(scene, 2, 0.3), L(scene, 3, 0.15), L(scene, 4, 0.45)]} />
      <CardRow g={g} vals={ROW} start={(i) => L(scene, 1, 0.55 + i * 0.07)} />
      <GapMark g={g} k={3} start={gapOn} />
      <ChoicePills x={525} y={770} start={(i) => sh[i]} size={48} />
    </>
  );
};

const GapMark: React.FC<{ g: ReturnType<typeof mk>; k: number; start: number }> = ({ g, k, start }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const x = gapX(g, k);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
        <rect x={x - 12} y={g.y - 14} width={24} height={cardH(g) + 28} rx={12} fill={C.amber} fillOpacity={0.55} stroke={C.amber} strokeWidth={4} />
      </svg>
      <Lbl x={x} y={g.y + cardH(g) + 24} start={start} w={300} align="center" size={52} color={C.amber} weight={900}>a gap</Lbl>
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = ease(f, L(scene, 2, 0.1), 16);
  const x1 = cardX(STD, 2) + 75;
  const x2 = cardX(STD, 3) + 75;
  const arcOp = win(f, L(scene, 2, 0.1));
  return (
    <>
      <CardRow g={STD} vals={ROW} start={(i) => L(scene, 0, 0.3 + i * 0.1)} />
      <CutLine g={STD} k={2} start={L(scene, 1, 0.2)} />
      <Brk x1={cardX(STD, 0)} x2={cardX(STD, 1) + 150} y={620} start={L(scene, 1, 0.55)} label="{2, 1} < the rest" />
      {arcOp > 0 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: arcOp }} width={1920} height={1080}>
          <path d={`M ${x1} 285 C ${x1 + 20} 205, ${x2 - 20} 205, ${x1 + (x2 - x1) * a} ${285 - 0 * a}`} fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" strokeDasharray="1 0" />
          <path d={`M ${x2 - 22} 262 L ${x2} 288 L ${x2 + 6} 258`} fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={a} />
        </svg>
      )}
      <Lbl x={960} y={110} start={L(scene, 2, 0.3)} w={300} align="center" size={64} color={RED} weight={900}>5 &gt; 3</Lbl>
      <Xmark g={STD} k={3} start={L(scene, 2, 0.35)} />
      <Xmark g={STD} k={1} start={L(scene, 3, 0.2)} />
      <Xmark g={STD} k={4} start={L(scene, 3, 0.4)} />
      <Xmark g={STD} k={5} start={L(scene, 3, 0.6)} />
      <Chip x={620} y={750} start={L(scene, 3, 0.75)} color={C.green} solid size={56}>exactly 1 clean cut ✓</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={110} w={1150} size={44} />
    <ChoicePills x={110} y={660} start={() => -999} always size={44} gap={14} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-key
const K = mk(200, 330, 120, 150);
const KV = [3, 1, 2, 6, 4, 5];
export const Key: SceneComponent = ({ scene }) => {
  const xl = (cardX(K, 0) + cardX(K, 2) + K.w) / 2;
  const xr = (cardX(K, 3) + cardX(K, 5) + K.w) / 2;
  return (
    <>
      <Slots g={K} n={6} />
      <CardRow g={K} vals={KV} start={(i) => L(scene, 1, 0.1 + i * 0.1)} />
      <CutLine g={K} k={3} start={L(scene, 0, 0.5)} />
      <Lbl x={xl} y={235} start={L(scene, 1, 0.6)} w={400} align="center" size={56} color={NAVY} weight={900}>{'{1, 2, 3}'}</Lbl>
      <Lbl x={xr} y={235} start={L(scene, 1, 0.35)} w={400} align="center" size={56} color={NAVY} weight={900}>{'{4, 5, 6}'}</Lbl>
      <Lbl x={gapX(K, 3)} y={235} start={L(scene, 1, 0.35)} w={80} align="center" size={64} color={C.ink} weight={900}>&lt;</Lbl>
      <Card x={100} y={640} w={1000} size={50} start={L(scene, 2, 0.45)} end={L(scene, 3, 0)} color={PUR}>
        <div>cut after <i>k</i> cards</div>
        <div><Tex tex={'\\Rightarrow\\ \\text{those } k \\text{ cards are } 1, \\ldots, k'} size={52} /></div>
      </Card>
      <Brk x1={cardX(K, 0)} x2={cardX(K, 2) + K.w} y={535} start={L(scene, 3, 0.35)} label="no cut inside" />
      <Brk x1={cardX(K, 3)} x2={cardX(K, 5) + K.w} y={535} start={L(scene, 3, 0.65)} label="no cut inside" />
      <Chip x={100} y={700} start={L(scene, 4, 0.2)} color={PUR} size={52}>cut-free = no clean cut at all</Chip>
      <CutTable start={L(scene, 4, 0.55)} vals={[NEVER, NEVER, NEVER, NEVER, NEVER]} />
    </>
  );
};

// ============================================================ sol1-small
const M = (x0: number, y: number) => mk(x0, y, 90, 110);
const ORD3: number[][] = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]];
const CUTS3: number[][] = [[1, 2], [1], [2], [], [], []];
export const Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g1 = mk(450, 300, 150);
  const gA = mk(150, 280, 110, 140);
  const gB = mk(650, 280, 110, 140);
  const t3 = [L(scene, 3, 0.08), L(scene, 3, 0.22), L(scene, 3, 0.36)];
  const fade = ease(f, L(scene, 3, 0.5), 14);
  return (
    <>
      <PCard v={1} x={cardX(g1, 0)} y={g1.y} w={150} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} />
      <Lbl x={525} y={560} start={L(scene, 0, 0.45)} end={L(scene, 1, 0)} w={700} align="center" size={52} color={PUR} weight={900}>no gaps → cut-free</Lbl>

      <CardRow g={gA} vals={[1, 2]} start={() => L(scene, 1, 0.05)} end={L(scene, 2, 0)} />
      <CutLine g={gA} k={1} start={L(scene, 1, 0.2)} end={L(scene, 2, 0)} />
      <Lbl x={gapX(gA, 1)} y={480} start={L(scene, 1, 0.35)} end={L(scene, 2, 0)} w={400} align="center" size={52} color={RED} weight={900}>has a cut</Lbl>
      <CardRow g={gB} vals={[2, 1]} start={() => L(scene, 1, 0.5)} end={L(scene, 2, 0)} />
      <Lbl x={gapX(gB, 1)} y={480} start={L(scene, 1, 0.6)} end={L(scene, 2, 0)} w={400} align="center" size={52} color={C.green} weight={900}>cut-free</Lbl>
      <Mk x={gapX(gB, 1) - 28} y={545} ok start={L(scene, 1, 0.7)} end={L(scene, 2, 0)} />

      {ORD3.map((o, i) => {
        const c = i % 3, r = Math.floor(i / 3);
        const g = M(100 + 380 * c, 210 + 270 * r);
        const dim = CUTS3[i].length > 0 ? 1 - 0.65 * fade : 1;
        return (
          <div key={i}>
            <CardRow g={g} vals={o} start={() => L(scene, 2, 0.1 + i * 0.13)} o={dim} />
            {CUTS3[i].map((k, j) => <CutLine key={j} g={g} k={k} start={t3[i]} o={dim} />)}
            {CUTS3[i].length === 0 && <Mk x={g.x0 + 322} y={g.y + 35} ok start={L(scene, 3, 0.6 + (i - 3) * 0.1)} />}
          </div>
        );
      })}
      <CutTable start={-999} vals={[L(scene, 0, 0.7), L(scene, 1, 0.85), L(scene, 3, 0.85), NEVER, NEVER]} />
    </>
  );
};

