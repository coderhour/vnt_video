import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at as Z, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { CHIME, ClueCards, Eq, GRN, Lab, NEVER, OK, RED, Show, TICK, Tbl, Tile, VIO } from './parts';

const VQ = [
  'N is a multiple of 3.', '2N leaves a remainder of 3 when divided by 5,', 'and 3N leaves a remainder of 5 when divided by 7.',
];
export const QCard: React.FC<{ x: number; y: number; w: number; size: number; variant?: boolean; hl?: [number, number, number] }> = ({ x, y, w, size, variant, hl = [NEVER, NEVER, NEVER] }) => {
  const f = useCurrentFrame();
  const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
    const p = ease(f, on, 18);
    return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {variant ? (
        <>{VQ[0]} {VQ[1]} {VQ[2]} What is the <Hl on={hl[0]}>smallest positive N</Hl>?</>
      ) : (
        <>A positive whole number N leaves a remainder of 2 when divided by 3. Also, 2N leaves a remainder of 1 when divided by 5, and 3N leaves a remainder of 2 when divided by 7. What is the <Hl on={hl[0]}>smallest possible N</Hl>?</>
      )}
    </div>
  );
};

export const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number }> = ({ x, y, show }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {[17, 23, 38, 73, 108].map((c, i) => {
        const o = ease(f, show(i), 10);
        const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - show(i)) / 20)));
        return (
          <div key={c} style={{ opacity: o, transform: `translateY(${(1 - o) * 16}px) scale(${1 + 0.1 * pl})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 20, padding: '8px 22px', fontSize: 54, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 38, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

// ============================================================ intro: a door, two shadows behind it
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s2 = ease(f, Z(scene, 0, 0.35), 20), s3 = ease(f, Z(scene, 0, 0.6), 20);
  return (
    <>
      <div style={{ position: 'absolute', left: 1000 + 400 * s3, top: 300, width: 190, height: 330, background: 'rgba(90,100,130,0.35)', borderRadius: '100px 100px 0 0', opacity: s3, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 100, fontSize: 80, fontWeight: 900, color: '#fff' }}>3N</div>
      <div style={{ position: 'absolute', left: 1000 + 150 * s2, top: 300, width: 190, height: 330, background: 'rgba(90,100,130,0.5)', borderRadius: '100px 100px 0 0', opacity: s2, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 100, fontSize: 80, fontWeight: 900, color: '#fff' }}>2N</div>
      <div style={{ position: 'absolute', left: 560, top: 200, width: 520, height: 600, background: C.card, border: `10px solid ${VIO}`, borderRadius: '260px 260px 20px 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, boxShadow: '0 10px 30px rgba(30,40,80,0.12)' }}>
        N = ?
      </div>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nO = ease(f, Z(scene, 1, 0.4), 14) * (1 - ease(f, Z(scene, 2, 0), 10));
  return (
    <>
      {nO > 0 && <div style={{ position: 'absolute', left: 190, top: 270, width: 300, height: 300, borderRadius: '50%', background: C.violetSoft, border: `8px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 200, fontWeight: 900, color: VIO, opacity: nO }}>N</div>}
      <ClueCards col show={[Z(scene, 2, 0.1), Z(scene, 3, 0.1), Z(scene, 4, 0.1)]} />
      <div style={{ opacity: ease(f, Z(scene, 0, 0), 14) }}>
        <QCard x={760} y={110} w={1090} size={42} hl={[Z(scene, 5, 0.05), NEVER, NEVER]} />
      </div>
      <ChoiceRow x={760} y={600} show={(i) => Z(scene, 5, 0.3 + 0.1 * i)} />
      <Lab x={190} y={740} start={Z(scene, 5, 0.02)} size={52} color={VIO} w={600}>smallest N = ?</Lab>
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dots = Array.from({ length: 11 }, (_, i) => i);
  const dx = (i: number) => (i < 5 ? 180 + i * 90 : i < 10 ? 180 + (i - 5) * 90 : 180);
  const dy = (i: number) => (i < 5 ? 330 : i < 10 ? 440 : 570);
  const box = ease(f, Z(scene, 0, 0.55), 16);
  return (
    <>
      <ClueCards pulse={[Z(scene, 1, 0.3), Z(scene, 1, 0.58), Z(scene, 1, 0.78)]} />
      {dots.map((i) => (
        <div key={i} style={{ position: 'absolute', left: dx(i), top: dy(i), width: 64, height: 64, borderRadius: '50%', background: i === 10 ? VIO : GRN, opacity: ease(f, Z(scene, 0, 0.3 + i * 0.02), 8) }} />
      ))}
      <div style={{ position: 'absolute', left: 160, top: 310, width: 470, height: 100, border: `6px solid ${GRN}`, borderRadius: 24, opacity: box }} />
      <div style={{ position: 'absolute', left: 160, top: 420, width: 470, height: 100, border: `6px solid ${GRN}`, borderRadius: 24, opacity: box }} />
      <Lab x={700} y={380} start={Z(scene, 0, 0.5)} size={52} color={GRN} w={700}>2 fives</Lab>
      <Lab x={700} y={560} start={Z(scene, 0, 0.7)} size={52} color={VIO} w={700}>1 left over</Lab>
      <Eq x={1150} y={440} start={Z(scene, 0, 0.8)} tex="11 \div 5 \text{ leaves } 1" size={60} />
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <ClueCards />
    <QCard x={60} y={210} w={1130} size={38} />
    <Countdown scene={scene} seconds={5} x={1590} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-five
const Blocks: React.FC<{ x: number; y: number; n: number; left: number; start: number; leftStart: number }> = ({ x, y, n, left, start, leftStart }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, b) => (
        <div key={b} style={{ position: 'absolute', left: x + b * 154, top: y, width: 140, height: 44, display: 'flex', gap: 3, padding: 4, boxSizing: 'border-box', background: C.primarySoft, border: `4px solid ${GRN}`, borderRadius: 12, opacity: ease(f, start + b * 4, 10) }}>
          {[0, 1, 2, 3, 4].map((k) => <div key={k} style={{ flex: 1, background: GRN, borderRadius: 4 }} />)}
        </div>
      ))}
      {Array.from({ length: left }, (_, b) => (
        <div key={b} style={{ position: 'absolute', left: x + n * 154 + b * 154, top: y, width: 140, height: 44, boxSizing: 'border-box', border: `5px dashed ${VIO}`, borderRadius: 12, opacity: ease(f, leftStart + b * 6, 10) }} />
      ))}
    </>
  );
};

export const Sol1Five: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => Z(scene, i, k);
  const L3 = t(3);
  const row = (k: number) => (i: number) => t(3, k + 0.07 * i);
  return (
    <>
      <ClueCards flips={[t(4, 0.72), NEVER]} />
      <Show to={L3}>
        <Lab x={670} y={205} start={t(0, 0.6)} size={44} color={C.red} w={580} align="center">clue about N?</Lab>
        <Lab x={1280} y={205} start={t(0, 0.8)} size={44} color={C.red} w={580} align="center">clue about N?</Lab>
        <Lab x={100} y={290} start={t(1, 0.05)} size={64} color={C.ink} w={90}>N</Lab>
        <Blocks x={190} y={300} n={3} left={1} start={t(1, 0.2)} leftStart={t(1, 0.45)} />
        <Lab x={190} y={360} start={t(1, 0.25)} size={40} color={GRN} w={460}>some fives</Lab>
        <Lab x={650} y={360} start={t(1, 0.5)} size={40} color={VIO} w={300}>a leftover</Lab>
        <Eq x={880} y={275} start={t(1, 0.62)} tex="0,\ 1,\ 2,\ 3 \text{ or } 4" size={56} color={VIO} />
        <Lab x={100} y={470} start={t(2, 0.05)} size={64} color={C.ink} w={90}>2N</Lab>
        <Blocks x={190} y={480} n={6} left={2} start={t(2, 0.15)} leftStart={t(2, 0.5)} />
        <Lab x={190} y={540} start={t(2, 0.35)} size={40} color={GRN} w={700}>fives still make fives</Lab>
        <Lab x={1114} y={540} start={t(2, 0.7)} size={40} color={VIO} w={400}>two leftovers</Lab>
      </Show>
      <Tbl x={100} y={250} lw={430} hide={NEVER} hl={{ col: 3, at: t(4, 0.38) }}
        rows={[
          { label: 'leftover', vals: ['0', '1', '2', '3', '4'], at: (i) => L3 + 8 + i * 3, color: VIO },
          { label: 'doubled', vals: ['0', '2', '4', '6', '8'], at: row(0.1), color: C.ink },
          { label: 'take out 5', vals: ['0', '2', '4', '1', '3'], at: row(0.52), color: GRN },
        ]} />
    </>
  );
};

// ============================================================ sol1-seven
export const Sol1Seven: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => Z(scene, i, k);
  return (
    <>
      <ClueCards flips={[0, t(2, 0.3)]} />
      <Tbl x={100} y={250} lw={430} cw={118} hl={{ col: 3, at: t(1, 0.62) }}
        rows={[
          { label: 'leftover', vals: ['0', '1', '2', '3', '4', '5', '6'], at: (i) => t(0, 0.02 + 0.03 * i), color: VIO },
          { label: 'tripled', vals: ['0', '3', '6', '9', '12', '15', '18'], at: (i) => t(0, 0.3 + 0.09 * i), color: C.ink },
          { label: 'take out 7', vals: ['0', '3', '6', '2', '5', '1', '4'], at: (i) => t(1, 0.04 + 0.08 * i), color: GRN },
        ]} />
    </>
  );
};

// ============================================================ sol1-merge
export const Sol1Merge: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => Z(scene, i, k);
  return (
    <>
      <ClueCards flips={[0, 0]} />
      <Eq x={100} y={215} start={t(0, 0.25)} tex="N - 3 \text{ is a multiple of } 5 \text{ and } 7" size={60} />
      <Eq x={100} y={310} start={t(0, 0.6)} tex="\text{so a multiple of } 35" size={64} color={VIO} />
      <Lab x={1130} y={316} start={t(0, 0.8)} size={40} color={C.muted} w={700}>5 and 7 are different primes</Lab>
      <Tile x={100} y={470} w={170} start={t(1, 0.25)} text="3" mark="x" markAt={t(2, 0.5)} />
      <Tile x={310} y={470} w={330} start={t(1, 0.45)} text="3 + 35" glowAt={t(3, 0.1)} />
      <Tile x={680} y={470} w={470} start={t(1, 0.68)} text="3 + 2 × 35" />
      <Lab x={1190} y={480} start={t(1, 0.85)} size={64} w={120}>…</Lab>
      <Lab x={80} y={590} start={t(2, 0.4)} size={48} color={RED} w={300}>÷ 3 leaves 0</Lab>
      <Eq x={440} y={600} start={t(3, 0.2)} tex="3 + 35 \text{ is } 36 + 2" size={60} color={VIO} />
      <Lab x={440} y={700} start={t(3, 0.6)} size={52} color={GRN} w={500}>leaves 2: it fits!</Lab>
      <Show from={t(4, 0)}>
        <Tile x={310} y={470} w={330} start={t(4, 0)} text="38" color={GRN} fill="#e8faf1" size={70} />
        <Lab x={1260} y={490} start={t(4, 0.3)} size={56} color={GRN} w={300}>choice C</Lab>
      </Show>
      <Answer x={1690} y={640} value="38" start={t(4, 0.95)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => Z(scene, i, k);
  const L3 = t(3, 0);
  return (
    <>
      <ClueCards />
      <Show to={L3}>
        <Eq x={100} y={215} start={t(0, 0.4)} tex="2N \text{ ends in } 1 \text{ or } 6" size={60} color={VIO} />
        <Tile x={100} y={320} w={120} h={96} start={t(1, 0.1)} text="1" mark="x" markAt={t(1, 0.22)} />
        <Tile x={260} y={320} w={120} h={96} start={t(1, 0.1)} text="6" color={GRN} />
        <Lab x={400} y={335} start={t(1, 0.28)} size={44} color={RED} w={500}>1 is odd</Lab>
        <Eq x={1000} y={215} start={t(1, 0.55)} tex="N \text{ ends in } 3 \text{ or } 8" size={60} color={GRN} />
        <Eq x={1000} y={310} start={t(1, 0.65)} tex="3 \xrightarrow{\times 2} 6" size={56} />
        <Eq x={1000} y={410} start={t(1, 0.8)} tex="8 \xrightarrow{\times 2} 16" size={56} />
        {[3, 8, 13].map((v, k) => (
          <div key={v}>
            <Tile x={100 + k * 330} y={560} w={200} h={100} start={t(2, 0.25 + 0.06 * k)} text={String(v)} mark={v === 8 ? 'ok' : 'x'} markAt={t(2, 0.55 + 0.12 * k)} />
            <Lab x={100 + k * 330 - 40} y={680} start={t(2, 0.55 + 0.12 * k)} size={44} w={280} align="center" color={v === 8 ? GRN : RED}>{`leaves ${[0, 2, 1][k]}`}</Lab>
          </div>
        ))}
      </Show>
      <Show from={L3}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={120} y1={340} x2={1800} y2={340} stroke={C.muted} strokeWidth={6} />
          {[[250, 0], [840, 1], [1430, 2]].map(([x]) => <line key={x} x1={x} y1={320} x2={x} y2={360} stroke={C.ink} strokeWidth={6} />)}
          <path d="M 250 300 Q 545 235 840 300" stroke={VIO} strokeWidth={6} fill="none" opacity={ease(f, t(3, 0.45), 14)} />
          <path d="M 840 300 Q 1135 235 1430 300" stroke={VIO} strokeWidth={6} fill="none" opacity={ease(f, t(3, 0.7), 14)} />
        </svg>
        <Lab x={200} y={365} start={t(3, 0.2)} size={60} w={100} align="center" weight={900}>8</Lab>
        <Lab x={790} y={365} start={t(3, 0.35)} size={60} w={100} align="center" weight={900}>23</Lab>
        <Lab x={1380} y={365} start={t(3, 0.6)} size={60} w={100} align="center" weight={900}>38</Lab>
        <Lab x={500} y={205} start={t(3, 0.5)} size={52} color={VIO} w={100} align="center">+15</Lab>
        <Lab x={1090} y={205} start={t(3, 0.75)} size={52} color={VIO} w={100} align="center">+15</Lab>
        <Eq x={100} y={450} start={t(3, 0.8)} tex="15 = 3 \times 5" size={56} color={VIO} />
        <Eq x={100} y={560} start={t(4, 0.35)} tex="3 \times 8 = 24 = 21 + 3" size={56} color={RED} />
        <Eq x={100} y={650} start={t(4, 0.65)} tex="3 \times 23 = 69 = 63 + 6" size={56} color={RED} />
        <Lab x={1000} y={560} start={t(4, 0.5)} size={60} color={RED} w={100}>✗</Lab>
        <Lab x={1000} y={650} start={t(4, 0.8)} size={60} color={RED} w={100}>✗</Lab>
        <Eq x={100} y={745} start={t(5, 0.5)} tex="3 \times 38 = 114 = 112 + 2" size={56} color={C.green} />
        <Lab x={1130} y={745} start={t(5, 0.8)} size={52} color={OK} w={500}>✓ leaves 2</Lab>
      </Show>
    </>
  );
};
