import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { SFX, Sfx } from '../../lib/Short';
import { C } from '../../lib/theme';
import { BLU, Built, Cell, Chime, Chip, Coin, Stamp, Tag, Txt, VIO, cue, seq, tA, tB, tG } from './kit';

const FORM_PARTS = (a = tA('a'), b = tB('b')) => [`\\text{largest gap} =`, `${a}${b}`, `-\\,${a}`, `-\\,${b}`];
export const COUNT_PARTS = [`\\#\\,\\text{gaps} =`, `\\dfrac{(${tA('a')}-1)`, `(${tB('b')}-1)}{2}`];
// the fraction must be built in one piece: use stages with phantoms inside one string
export const COUNT_STAGES = (k: number) => {
  const a = `(${tA('a')}-1)`;
  const b = `(${tB('b')}-1)`;
  const ph = (s: string, on: boolean) => (on ? s : `\\phantom{${s}}`);
  return `\\#\\,\\text{gaps} \\,=\\, \\dfrac{${ph(a, k >= 2)}${ph(b, k >= 3)}}{${ph('2', k >= 4)}}`;
};
export const CountCard: React.FC<{ x: number; y: number; starts: number[]; size?: number; out?: number }> = ({ x, y, starts, size = 72, out }) => {
  const f = useCurrentFrame();
  const k = starts.filter((t) => f >= t).length;
  const parts = [COUNT_STAGES(k)];
  return <Built x={x} y={y} parts={parts} starts={[Math.min(...starts)]} size={size} card out={out} />;
};

/** Figure S: amounts 1..30 in two rows of 15. */
export const strip = (n: number) => ({ x: 120 + 112 * ((n - 1) % 15), y: n <= 15 ? 420 : 540 });
export const Strip: React.FC<{ st: (n: number) => { g?: number; a?: number; pulses?: number[]; big?: number; q?: [number, number] } }> = ({ st }) => (
  <>
    {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => {
      const s = st(n);
      return <Cell key={n} x={strip(n).x} y={strip(n).y} w={104} h={92} n={n} size={50} g={s.g} a={s.a} pulses={s.pulses} big={s.big} qtag={s.q} />;
    })}
  </>
);

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = cue(scene, 0, 'Twenty-three?');
  const imp = cue(scene, 0, 'Impossible');
  const up = cue(scene, 0, 'Twenty-four and up');
  const al = cue(scene, 0, 'ALWAYS');
  const sweep = (n: number) => up + (n - 24) * 4;
  const forever = ease(f, sweep(30) + 6, 10);
  return (
    <>
      <Sfx at={imp} src={SFX.buzz} volume={0.25} />
      <Sfx at={al} src={SFX.whoosh} volume={0.25} />
      <Stamp x={760} y={215} color={BLU} label="5¢" start={-30} />
      <Stamp x={1160} y={215} color={VIO} label="7¢" start={-30} />
      <Strip
        st={(n) => ({
          g: n >= 24 ? sweep(n) : undefined,
          a: n === 23 ? imp : undefined,
          q: n === 23 ? [q, imp] : undefined,
          pulses: n >= 24 ? [al] : undefined,
        })}
      />
      {f >= imp && (
        <div style={{ position: 'absolute', left: strip(23).x + 66, top: strip(23).y + 62, width: 50, height: 50, borderRadius: 25, background: C.red, color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${ease(f, imp, 6)})`, zIndex: 5 }}>✗</div>
      )}
      <div style={{ position: 'absolute', left: 1360, top: 650, fontSize: 56, fontWeight: 900, color: C.primary, opacity: forever, transform: `translateX(${(1 - forever) * -30}px)` }}>→ forever</div>
    </>
  );
};

export const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = ease(f, 0, 24);
  const t2 = at2(scene);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 480px', transform: `translateY(${-100 * s}px) scale(${1 - 0.1 * s})` }}>
        <Strip st={(n) => ({ g: n >= 24 ? -100 : undefined, a: n === 23 ? -100 : undefined, pulses: n === 23 ? [cue(scene, 1, 'show up')] : undefined })} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 118, textAlign: 'center', fontSize: 104, fontWeight: 900, opacity: ease(f, t2, 12), transform: `translateY(${(1 - ease(f, t2, 12)) * 24}px)` }}>Coin Problems</div>
      <Txt x={960} y={246} anchor="c" start={t2 + 6} size={42} weight={700} color={C.muted}>the Chicken McNugget theorem</Txt>
    </>
  );
};
const at2 = (scene: { lines: { from: number }[] }) => scene.lines[1].from;

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const move = ease(f, scene.lines[4].from, 16);
  const fy = 440 - 290 * move;
  const ry = fy + 190;
  const [tF1, tF2, tF3, tF4] = seq(scene, 2, ['a times b', 'minus a', 'minus b'], { from: 'is' }).concat([0]);
  const [t5, t6a, t6b] = [cue(scene, 4, 'a minus one'), cue(scene, 4, 'times b minus one'), cue(scene, 4, 'divide by two')];
  const gone = 1 - move;
  const [c35, c23] = [cue(scene, 3, 'thirty-five', { end: true }), cue(scene, 3, 'twenty-three', { last: true })];
  const [m24, m12] = [cue(scene, 5, 'twenty-four'), cue(scene, 5, 'twelve', { last: true })];
  void tF4;
  return (
    <>
      {gone > 0 && (
        <div style={{ opacity: gone }}>
          <Coin x={300} y={230} r={72} color={BLU} label="a¢" start={0} />
          <Tag x={400} y={206} start={20} color={BLU} light size={40}>× any number, even 0</Tag>
          <Coin x={1060} y={230} r={72} color={VIO} label="b¢" start={cue(scene, 0, 'and b cents')} />
          <Tag x={1160} y={206} start={cue(scene, 0, 'even none')} color={VIO} light size={40}>× any number, even 0</Tag>
          <Tag x={330} y={326} start={scene.lines[1].from} color={C.violet} size={44}>a and b share no factor &gt; 1</Tag>
          <Chip x={1190} y={316} start={cue(scene, 1, 'Five and seven')} color={BLU} size={50}>5</Chip>
          <Chip x={1290} y={316} start={cue(scene, 1, 'Five and seven') + 4} color={VIO} size={50}>7</Chip>
          <Tag x={1390} y={322} start={cue(scene, 1, 'are fine')} color={C.green} size={40}>✓ fine</Tag>
        </div>
      )}
      <Built x={960} y={fy} parts={FORM_PARTS()} starts={[cue(scene, 2, 'the largest'), tF1, tF2, tF3]} size={96} card />
      <Built
        x={960}
        y={ry}
        size={72}
        parts={[`${tA('5')}\\cdot${tB('7')} - ${tA('5')} - ${tB('7')}`, `= 35 - 5 - 7`, `= ${tG('23')}`]}
        starts={[cue(scene, 3, 'Five times'), c35 - 10, c23 - 8]}
      />
      <Chime at={c23 + 10} />
      <CountCard x={960} y={440} starts={[t5 - 10, t5, t6a, t6b]} size={64} />
      <Built
        x={960}
        y={630}
        size={64}
        parts={[`\\dfrac{4 \\cdot 6}{2}`, `= \\dfrac{24}{2}`, `= ${tG('12')}`]}
        starts={[m24 - 15, m24 + 15, m12 - 4]}
      />
    </>
  );
};
