import { useCurrentFrame } from 'remotion';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Abs, Card, CH, Checklist, FT, G4, B7, Hl, INK, L, NEVER, Neigh, O5, OK, P3, Pills, RED, Rw, Split, T, TICK, endOf, vis } from './parts';

const TEAMS = ['#ef4343', '#2f80ed', '#f59e0b', '#7b61ff', '#0aa5a5'];

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gx = 370, gy = 270, cs = 100;
  const shirt = (i: number, x: number, y: number) => (
    <div key={`${x}-${y}`} style={{ position: 'absolute', left: x - 36, top: y - 36, width: 72, height: 72, borderRadius: '50%', background: TEAMS[i], color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{'ABCDE'[i]}</div>
  );
  let k = 0;
  const cells = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const diag = r === c;
      const t = diag ? 0 : 6 + 5 * k++;
      cells.push(
        <div key={`${r}${c}`} style={{ position: 'absolute', left: gx + c * cs, top: gy + r * cs, width: cs, height: cs, boxSizing: 'border-box', border: `3px solid ${C.line}`, background: diag ? '#e4e7ef' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.muted }}>
          {diag ? '–' : <div style={{ width: 46, height: 46, borderRadius: '50%', background: '#fff', border: `5px solid ${TEAMS[r]}`, boxShadow: `inset 0 0 0 9px ${TEAMS[r]}55`, opacity: vis(f, t), transform: `scale(${0.4 + 0.6 * vis(f, t)})` }} />}
        </div>,
      );
    }
  }
  const tB = L(scene, 1, 0.45);
  return (
    <>
      <Abs x={620} y={135} t={0} w={400} center size={44} color={C.muted}>guest</Abs>
      <Abs x={70} y={490} t={0} size={44} color={C.muted}>host</Abs>
      {[0, 1, 2, 3, 4].map((i) => shirt(i, gx + i * cs + cs / 2, 225))}
      {[0, 1, 2, 3, 4].map((i) => shirt(i, 320, gy + i * cs + cs / 2))}
      {cells}
      <Rw x={1030} y={290} tex={T`5 \times 4 = 20`} t={L(scene, 1, 0.08)} size={76} />
      <Abs x={1030} y={395} t={L(scene, 1, 0.15)} size={46} color={C.muted}>5 teams, 4 guests each</Abs>
      <Rw x={1030} y={500} tex={T`n(n-1)`} t={tB} size={150} />
      <Abs x={1085} y={735} t={tB + 10} w={160} center size={48} color={INK}>hosts</Abs>
      <Abs x={1390} y={735} t={tB + 18} w={200} center size={48} color={INK}>guests</Abs>
    </>
  );
};

// ============================================================ question
const QText: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; hl?: boolean; size: number }> = ({ scene, hl = true, size }) => {
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : -99);
  const k = (s: string) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={s} size={size} /></span>;
  return (
    <>
      For how many integers {k('n')} with <Hl on={h(0, 0.5)}>{k(T`1 \le n \le 1260`)}</Hl> is <Hl on={h(1, 0.2)}>{k(T`n(n-1)`)} divisible by {k('84')}</Hl> and <Hl on={h(1, 0.65)}>{k(T`n(n+1)`)} divisible by {k('45')}</Hl>?
    </>
  );
};

export const Question: SceneComponent = ({ scene }) => (
  <>
    <Card x={110} y={130} w={1700} size={54}><QText scene={scene} size={54} /></Card>
    <Abs x={110} y={400} t={L(scene, 1, 0.85)} size={44} color={C.muted}>n(n + 1) = games in a league with one more team</Abs>
    <Pills x={110} y={560} start={(i) => L(scene, 2, 0.02 + i * 0.17)} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = f >= L(scene, 1, 0.05);
  const l2 = f >= L(scene, 2, 0);
  return (
    <>
      <Neigh
        tiles={sw ? ['20', '21', '22'] : ['n−1', 'n', 'n+1']}
        notes={[{ text: 'before', t: L(scene, 0, 0.3) }, undefined, { text: 'after', t: L(scene, 0, 0.3) }]}
        b84={{ label: '84', t: L(scene, 0, 0.55), mark: f >= L(scene, 1, 0.75) ? { ok: true, t: L(scene, 1, 0.75) } : undefined }}
        b45={{ label: '45', t: L(scene, 0, 0.7), mark: l2 ? { ok: false, t: L(scene, 2, 0.7) } : undefined }}
      />
      <Rw x={470} y={745} tex={T`21 \times 20 = 420 = 84 \times 5`} t={L(scene, 1, 0.35)} end={L(scene, 2, 0)} size={60} />
      <Rw x={420} y={745} tex={T`21 \times 22 = 462 = 45 \times 10 + 12`} t={L(scene, 2, 0.3)} size={60} />
      <Abs x={1470} y={440} t={L(scene, 2, 0.85)} size={56} color={RED} style={{ border: `6px solid ${RED}`, borderRadius: 999, padding: '4px 28px', background: '#fff', fontWeight: 900 }}>21 fails</Abs>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={110} y={130} w={1150} size={42}><QText scene={scene} hl={false} size={42} /></Card>
    <Pills x={110} y={470} start={() => -99} w={230} size={46} pitch={250} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ============================================================ sol1-split
export const SplitScene: SceneComponent = ({ scene }) => (
  <Split
    scene={scene}
    lbig="84" rbig="45"
    lparts={[['4', G4], ['3', P3], ['7', B7]]} rparts={[['9', P3], ['5', O5]]}
    lTex={T`n(n-1)`} rTex={T`n(n+1)`} lNeed="needs all three" rNeed="needs both"
    tBig={L(scene, 0, 0.5)} tL={L(scene, 1, 0.3)} tR={L(scene, 2, 0.3)} tLink={L(scene, 3, 0.35)}
  />
);
void [Checklist, FT, NEVER, OK, endOf, CH];
