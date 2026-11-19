import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AM, BOX, Card, F, GR, Pillx } from './common';
import { Chime, Eq, Say, TICK } from './parts';
import { ChoiceChip } from './s3';

const EX3 = 'x^2 - 4xy + 5y^2 = 425';
const CH3 = ['6', '8', '10', '12', '16'];

const ChipRow3: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH3.map((l, i) => {
        const o = ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 16}px)`, background: C.card, borderRadius: 18, padding: '10px 28px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {l}
          </div>
        );
      })}
    </div>
  );
};

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Say x={130} y={130} w={1500} start={a(0, 0.0)} size={56} weight={900}>
        x and y are positive integers.
      </Say>
      <Card x={130} y={240} tex={EX3} size={104} o={F(f, a(1, 0.1), 14)} pad={54} />
      <Say x={130} y={470} w={1500} start={a(2, 0.0)} size={56} weight={900}>
        How many pairs (x, y) work?
      </Say>
      <ChipRow3 x={130} y={590} start={(i) => a(2, 0.4 + i * 0.1)} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Say x={130} y={110} w={1500} start={0} size={52} weight={900}>
      x and y are positive integers.
    </Say>
    <Card x={130} y={200} tex={EX3} size={92} pad={50} />
    <Say x={130} y={420} w={1100} start={0} size={52} weight={900}>
      How many pairs (x, y) work?
    </Say>
    <ChipRow3 x={130} y={560} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

// ======================================================================= ex3-square
export const Ex3Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Pillx x={130} y={100} o={F(f, a(0, 0.05), 10)} color={C.ink} size={44}>treat y as a number</Pillx>
      <Eq x={130} y={180} start={a(0, 0.3)} tex={`x^2 - (${AM('4y')})x + 5y^2 = 425`} size={66} />
      <Eq x={130} y={285} start={a(1, 0.2)} tex={`(${AM('-4y')}) \\div 2 = ${AM('-2y')},\\quad (${AM('-2y')})^2 = ${GR('4y^2')}`} size={56} />
      <Eq x={130} y={390} start={a(2, 0.35)} tex={`x^2 - 4xy = \\colorbox{${BOX}}{$(x - 2y)^2$} - ${GR('4y^2')}`} size={56} />
      <Eq x={130} y={495} start={a(3, 0.2)} tex={`(x-2y)^2 - ${GR('4y^2')} + 5y^2 = 425`} size={56} />
      <Eq x={130} y={600} start={a(3, 0.65)} tex="(x-2y)^2 + y^2 = 425" size={60} />
      <Eq x={130} y={715} start={a(4, 0.2)} tex="d = x - 2y" size={56} />
      <Eq x={760} y={715} start={a(4, 0.55)} tex="d^2 + y^2 = 425" size={60} />
    </>
  );
};

// ======================================================================= ex3-count
const HITS: Record<number, number> = { 5: 20, 8: 19, 13: 16, 16: 13, 19: 8, 20: 5 };
const ROWS = [5, 8, 13, 16, 19, 20];
const sq = (y: number) => 425 - y * y;

export const Ex3Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const gridOut = 1 - F(f, a(2, 0.4), 12);
  const topOut = 1 - F(f, a(2, 0.2), 10);
  const TX = [1010, 1150, 1350, 1580];
  const TY = (i: number) => 230 + i * 78;
  const hdr = F(f, a(2, 0.25), 10);
  const cellIn = (i: number) => F(f, a(0, 0.4) + i * 3, 8);
  const greenAt = (k: number) => F(f, a(1, 0.1 + k * 0.05), 10);
  const glowAt = (k: number) => F(f, a(1, 0.45 + k * 0.09), 10);
  const bad = [F(f, a(3, 0.55), 8), F(f, a(4, 0.55), 8)];
  const good = F(f, a(5, 0.45), 10);
  const ring = F(f, a(5, 0.62), 10);
  const sa = a(6, 0.74);
  const sp = pop(f, sa);
  const listOut = F(f, a(7, 0.0), 10);
  const note = (t: string, start: number, out?: number) => (
    <div style={{ position: 'absolute', left: 1010, top: 700, opacity: ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 8)), color: C.ink }}>
      <Tex tex={t} size={50} />
    </div>
  );
  return (
    <>
      <div style={{ opacity: topOut }}>
        <Eq x={80} y={125} start={a(0, 0.2)} tex={`y^2 < 425:\\ 20^2 = 400,\\ 21^2 = 441 \\ \\Rightarrow\\ 1 \\le y \\le 20`} size={52} />
      </div>
      <div style={{ opacity: gridOut }}>
        <div style={{ position: 'absolute', left: 80, top: 198, fontSize: 44, fontWeight: 800, color: C.muted, opacity: cellIn(0) }}>y → 425 − y²</div>
        {Array.from({ length: 20 }, (_, i) => {
          const y = i + 1;
          const k = ROWS.indexOf(y);
          const hit = k >= 0;
          const g = hit ? greenAt(k) : 0;
          const gl = hit ? glowAt(k) : 0;
          const col = i % 4;
          const row = Math.floor(i / 4);
          const o = cellIn(i);
          return (
            <div key={y} style={{ position: 'absolute', left: 60 + col * 445, top: 278 + row * 88, width: 430, height: 76, opacity: o, transform: `scale(${0.9 + 0.1 * o})`, background: g > 0 ? `rgba(12,194,129,${0.22 * g})` : C.card, border: `4px solid ${gl > 0 ? C.primary : C.line}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: gl > 0 ? `0 0 ${24 * gl}px rgba(12,194,129,0.55)` : 'none', whiteSpace: 'nowrap' }}>
              <Tex tex={hit && g > 0.5 ? `${y} \\to ${sq(y)} = ${GR(`${HITS[y]}^2`)}` : `${y} \\to ${sq(y)}`} size={48} color={g > 0.5 ? C.primary : '#666'} />
            </div>
          );
        })}
      </div>
      {/* table */}
      <div style={{ opacity: hdr }}>
        {['y', 'd', '2y + d', '2y - d'].map((h, c) => (
          <div key={h} style={{ position: 'absolute', left: TX[c], top: 135, opacity: 1 }}>
            <Tex tex={h} size={50} color={C.muted} />
          </div>
        ))}
        <div style={{ position: 'absolute', left: 990, top: 205, width: 800, height: 4, background: C.line }} />
      </div>
      {ROWS.map((y, i) => {
        const d = HITS[y];
        const o = F(f, a(2, 0.45 + i * 0.07), 10);
        const x1 = 2 * y + d;
        const x2 = 2 * y - d;
        const isBad = (i === 0 && bad[0] > 0) || (i === 1 && bad[1] > 0);
        const badO = i === 0 ? bad[0] : bad[1];
        const okG = !isBad && x2 > 0 ? good : 0;
        return (
          <div key={y} style={{ opacity: o }}>
            <div style={{ position: 'absolute', left: TX[0], top: TY(i) }}><Tex tex={`${y}`} size={50} /></div>
            <div style={{ position: 'absolute', left: TX[1], top: TY(i) }}><Tex tex={`\\pm ${d}`} size={50} /></div>
            <div style={{ position: 'absolute', left: TX[2] - 10, top: TY(i) - 4, padding: '0 14px', borderRadius: 14, background: `rgba(33,196,93,${0.2 * okG})` }}><Tex tex={`${x1}`} size={50} /></div>
            <div style={{ position: 'absolute', left: TX[3] - 10, top: TY(i) - 4, padding: '0 14px', borderRadius: 14, background: badO > 0 && isBad ? `rgba(239,67,67,${0.2 * badO})` : `rgba(33,196,93,${0.2 * okG})`, border: i === 2 && ring > 0 ? `5px solid ${C.ink}` : '5px solid transparent', outline: i === 2 && ring > 0 ? 'none' : undefined }}>
              <Tex tex={`${x2}`} size={50} color={isBad ? C.red : C.ink} />
              {isBad && <span style={{ marginLeft: 14, fontSize: 40, fontWeight: 900, color: C.red, opacity: badO }}>Out!</span>}
            </div>
          </div>
        );
      })}
      {note('10 - 20 = -10', a(3, 0.5), a(4, 0.5))}
      {note('16 - 19 = -3', a(4, 0.5), a(5, 0.2))}
      {note('26 - 16 = 10 > 0', a(5, 0.62))}
      {/* counter and answer */}
      <div style={{ opacity: 1 - listOut }}>
        <Pillx x={110} y={250} o={F(f, a(2, 0.8), 10)} color={C.ink} size={64}>12 tries</Pillx>
        <Eq x={110} y={345} start={a(2, 0.1)} tex={`x = 2y \\pm d`} size={64} />
        <Eq x={110} y={440} start={a(6, 0.1)} tex="12 - 2 = 10" size={76} />
      </div>
      <Chime at={a(6, 0.88)} />
      {sp > 0 && (
        <>
          <div style={{ position: 'absolute', left: 110, top: 560, transform: `scale(${sp})`, transformOrigin: '0 50%', background: C.green, color: '#fff', borderRadius: 40, padding: '10px 40px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 34px rgba(33,196,93,0.35)' }}>C · 10</div>
          <Confetti x={330} y={590} start={sa} seed={9} />
        </>
      )}
      {[
        ['D', '12', 'no positive check', 0.0],
        ['A', '6', 'plus d only', 0.2],
        ['B', '8', 'dropped y = 5, 8', 0.45],
      ].map(([l, v, tag, t], i) => (
        <ChoiceChip key={l as string} x={110} y={130 + i * 100} letter={l as string} label={v as string} start={a(7, (t as number) - 0.05)} wrong={a(7, t as number)} tag={tag as string} tagAt={a(7, t as number)} />
      ))}
      <ChoiceChip x={110} y={430} letter="E" label="16" start={a(7, 0.7)} wrong={a(7, 0.75)} tag="> 12 tries" tagAt={a(7, 0.75)} />
    </>
  );
};
