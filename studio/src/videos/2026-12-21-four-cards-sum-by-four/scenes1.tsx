import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import type { Scene, SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { BOARD, Card, ChoiceRow, Chip, Label, MarkSvg, Pieces, QuestionCard, RC, COLX, RowLabels, T, TICK, boardPos, cx, rowX, win, type Fx } from './parts';

const Q = { x: 110, y: 130, w: 1700, size: 54 };

/** n cards in one row. */
export const NumRow: React.FC<{ n?: number; y: number; w?: number; h?: number; fs?: number; gap?: number; fx?: Record<number, Fx> }> = ({ n = 12, y, w = 130, h = 170, fs = 76, gap = 14, fx = {} }) => (
  <>
    {Array.from({ length: n }, (_, i) => i + 1).map((k) => (
      <Card key={k} k={k} x={rowX(k, w, gap, n)} y={y} w={w} h={h} fs={fs} fx={fx[k]} />
    ))}
  </>
);

const lifted = (ks: number[], t: (i: number) => number, end?: number): Record<number, Fx> =>
  Object.fromEntries(ks.map((k, i) => [k, { ring: { c: C.ink, t: t(i), end }, lift: { t: t(i), end, dy: -60 } }]));

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const fx = lifted([1, 2, 5, 8], (i) => T(scene, 0, 0.3 + i * 0.13));
  return (
    <>
      <NumRow y={300} fx={fx} />
      <Pieces
        x={960}
        y={570}
        w={1700}
        size={72}
        pieces={[
          { tex: '1+2+5+8=16', t: T(scene, 1, 0.04) },
          { tex: '\\to', t: T(scene, 1, 0.14) },
          { tex: '16\\div 4=4', t: T(scene, 1, 0.2) },
          { node: <MarkSvg ok size={64} />, t: T(scene, 1, 0.3) },
        ]}
      />
      <Label x={960} y={700} w={1700} align="center" size={88} weight={900} start={T(scene, 1, 0.5)}>
        How many <span style={{ color: C.primary }}>winning</span> hands?
      </Label>
    </>
  );
};

// ============================================================ question / name
export const QuestionView: React.FC<{ scene: Scene; still?: boolean }> = ({ scene, still }) => {
  const s = (a: number) => (still ? -60 : a);
  const sh = [T(scene, 2, 0.12), T(scene, 2, 0.42), T(scene, 2, 0.72), T(scene, 3, 0.1), T(scene, 3, 0.5)];
  const f = useCurrentFrame();
  const fx: Record<number, Fx> = {};
  for (let k = 1; k <= 12; k++) fx[k] = { pulse: still ? undefined : T(scene, 0, 0.55 + k * 0.025) };
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 112 - 70, display: 'flex', justifyContent: 'center', ...fadeUp(f, s(4)) }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '2px 28px', fontSize: 38, fontWeight: 800 }}>AMC 10-style</div>
      </div>
      <QuestionCard {...Q} y={140} hl={[s(T(scene, 1, 0.45)), s(T(scene, 0, 0.7)), s(T(scene, 1, 0.8))]} />
      <ChoiceRow x={960} w={1700} y={420} size={60} gap={26} show={(i) => (still ? -60 : sh[i])} />
      <NumRow y={620} h={150} fs={70} fx={fx} />
    </>
  );
};
export const Question: SceneComponent = ({ scene }) => <QuestionView scene={scene} />;
export const Name: SceneComponent = ({ scene }) => <QuestionView scene={scene} still />;

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e1 = T(scene, 1, 0);
  const e2 = T(scene, 2, 0);
  const t1 = T(scene, 1, 0.3);
  const fx: Record<number, Fx> = {};
  [1, 2, 5, 8].forEach((k, i) => {
    fx[k] = { ring: { c: C.ink, t: T(scene, 0, 0.35 + i * 0.1) }, lift: { t: t1 + i * 4, dy: -50 } };
  });
  return (
    <>
      <QuestionCard {...Q} y={100} size={46} hl={[T(scene, 0, 0.1)]} />
      <Chip x={430} y={300} start={T(scene, 0, 0.35)} end={e1} color={C.ink} size={56}>
        <Tex tex="\{1, 2, 5, 8\}" size={56} />
      </Chip>
      <Label x={820} y={308} start={T(scene, 0, 0.55)} end={e1} size={56} color={C.muted} w={80} align="center">
        =
      </Label>
      <Chip x={920} y={300} start={T(scene, 0, 0.6)} end={e1} color={C.ink} size={56}>
        <Tex tex="\{8, 5, 2, 1\}" size={56} />
      </Chip>
      <Label x={1290} y={308} start={T(scene, 0, 0.75)} end={e1} color={C.muted} size={50} w={500}>
        same set
      </Label>
      <NumRow y={470} h={150} fs={70} fx={fx} />
      <Pieces
        x={960}
        y={640}
        w={1700}
        size={66}
        pieces={[
          { tex: '1+2+5+8=16=4\\times 4', t: T(scene, 1, 0.55) },
          { node: <MarkSvg ok size={60} />, t: T(scene, 1, 0.8) },
        ]}
      />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 735, display: 'flex', justifyContent: 'center', ...fadeUp(f, e2 + 4) }}>
        <div style={{ background: C.card, borderRadius: 28, padding: '10px 40px', fontSize: 50, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          count every 4-group with sum a multiple of 4
        </div>
      </div>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={110} w={1180} size={48} />
    <ChoiceRow x={110} y={430} size={52} gap={16} show={() => -30} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ groups (Solution 1, part 1)
export const Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const RY = 640;
  const CW = 130;
  const CH = 110;
  const mv: Record<number, number> = {};
  [4, 8, 12].forEach((k, i) => (mv[k] = T(scene, 2, 0.15 + i * 0.09)));
  [1, 5, 9].forEach((k, i) => (mv[k] = T(scene, 2, 0.58 + i * 0.09)));
  [2, 6, 10].forEach((k, i) => (mv[k] = T(scene, 3, 0.15 + i * 0.09)));
  [3, 7, 11].forEach((k, i) => (mv[k] = T(scene, 3, 0.58 + i * 0.09)));
  const lbl = [T(scene, 2, 0.08), T(scene, 2, 0.5), T(scene, 3, 0.08), T(scene, 3, 0.5)];
  const bt = (k: number) => T(scene, 1, 0.4 + (k - 1) * 0.04);
  const bd = (k: number) => mv[k] - 2; // badge goes away as the card leaves
  return (
    <>
      <Label x={960} y={300} w={1500} align="center" size={64} color={C.muted} start={T(scene, 0, 0.3)} end={T(scene, 1, 0)}>
        listing every group takes forever
      </Label>
      <Chip x={COLX} y={130} start={T(scene, 1, 0.1)} color={C.ink} size={46}>
        n ÷ 4 → remainder 0, 1, 2, 3
      </Chip>
      <RowLabels start={lbl} />
      {Array.from({ length: 12 }, (_, i) => i + 1).map((k) => {
        const p = ease(f, mv[k], 22);
        const bp = boardPos(k);
        const x = rowX(k, CW, 14) + (bp.x - rowX(k, CW, 14)) * p;
        const y = RY + (bp.y - RY) * p;
        const w = CW + (BOARD.w - CW) * p;
        const h = CH + (100 - CH) * p;
        const ring = [1, 2, 5, 8].includes(k) ? { c: C.ink, t: T(scene, 5, 0.25 + [1, 2, 5, 8].indexOf(k) * 0.08) } : undefined;
        return <Card key={k} k={k} x={x} y={y} w={w} h={h} fs={64} fx={{ colorAt: bt(k), badge: { t: bt(k), end: bd(k) }, ring }} />;
      })}
      <Chip x={COLX} y={200} start={T(scene, 4, 0.1)} color={C.ink} size={50}>
        4 groups × 3 numbers
      </Chip>
      <Label x={COLX} y={300} start={T(scene, 4, 0.55)} size={52} color={C.primary} w={880}>
        only the remainders matter
      </Label>
      <Pieces x={COLX} y={420} size={62} pieces={[{ tex: '1+2+5+8=16', t: T(scene, 5, 0.15) }]} />
      <Pieces
        x={COLX}
        y={530}
        size={66}
        pieces={[
          { tex: `${cx(1, 1)}+${cx(2, 2)}+${cx(1, 1)}+${cx(0, 0)}=4`, t: T(scene, 5, 0.5) },
          { node: <MarkSvg ok size={58} />, t: T(scene, 5, 0.75) },
        ]}
      />
      {void [RC, win]}
    </>
  );
};
