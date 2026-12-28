import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Choices } from '../../lib/ui';
import { Badge, Bars, Card, Chime, Chip, EX, Eq, GRN, L, LAY, Lamp, Lbl, Markers, PAD, PStrip, PUR, PADEX, PairBox, RED, ROWS, SLUG, Slot, Strip, TICK, Table, Tile, VLAY, lineEnd, switches, win, wf, type BarSpec } from './parts';

export { SLUG };

const eq = String.raw;
const sw = (s: string) => switches(s);
const Fade: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  return o <= 0 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Hl: React.FC<{ a: number; children: React.ReactNode }> = ({ a, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 18);
  return <span style={{ backgroundImage: 'linear-gradient(rgba(12,194,129,0.28), rgba(12,194,129,0.28))', backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};
const CH = ['330', '462', '924', '1716', '3432'];
const PAIRS = [2, 4, 10]; // tiles where HT starts in EX

// ================================================================== intro
const IY = 260;
const cardAt = (a: number, b: number) => (
  <Card x={210} y={410} w={1500} start={-20}>
    <span style={{ fontSize: 44 }}>
      A string of <Hl a={a}>12 letters</Hl> is made, each letter H or T. In how many such strings does the pair <Hl a={b}>HT (an H with a T right after it) appear exactly 3 times</Hl>?
    </span>
  </Card>
);
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = L(scene, 1, 0.55);
  return (
  <>
    {range(12).map((i) => <Lamp key={i} cx={LAY.tile(i + 1)} cy={IY} on={EX[i] === 'H'} label={f >= t ? undefined : i === 0 ? 'night 1' : i === 11 ? 'night 12' : undefined} />)}
    {PAIRS.map((a, k) => <PairBox key={a} a={a} cy={IY} h={190} start={L(scene, 1, 0.12 + 0.17 * k)} end={k === 2 ? undefined : L(scene, 1, 0.12 + 0.17 * k + 0.16)} />)}
    <Fade a={t}>{cardAt(9999, 9999)}<Choices x={380} y={690} start={() => -20} items={CH} /></Fade>
  </>
  );
};

// ================================================================== question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.5);
  const read = [wf(scene, 3, 'three hundred'), wf(scene, 3, 'four hundred'), wf(scene, 3, 'nine hundred'), wf(scene, 4, 'one thousand'), wf(scene, 4, 'three thousand')];
  return (
    <>
      {range(12).map((i) => {
        const p = ease(f, t0 + 2 * i, 12);
        return p < 0.5 ? <Lamp key={i} cx={LAY.tile(i + 1)} cy={IY} on={EX[i] === 'H'} sx={1 - 2 * p} /> : <Tile key={i} cx={LAY.tile(i + 1)} cy={IY} ch={EX[i]} sx={2 * p - 1} />;
      })}
      {cardAt(L(scene, 1, 0.35), L(scene, 2, 0.4))}
      <Choices x={380} y={690} start={() => -20} items={CH.map((c, i) => <span key={c} style={{ color: f >= read[i] && f < read[i] + 30 ? PUR : C.ink }}>{c}</span>)} />
    </>
  );
};

// ================================================================== asked
export const Asked: SceneComponent = ({ scene }) => {
  const cy = 360;
  return (
    <>
      <Strip s={EX} cy={cy} />
      {PAIRS.map((a, k) => {
        const t = wf(scene, 1, 'here', 0, -4, k);
        return (
          <div key={a}>
            <PairBox a={a} cy={cy} start={t} end={L(scene, 2, 0.3)} />
            <Lbl x={(LAY.tile(a) + LAY.tile(a + 1)) / 2} y={190} w={120} align="center" size={72} color={GRN} weight={900} start={t + 2} end={L(scene, 2, 0.3)}>{k + 1}</Lbl>
          </div>
        );
      })}
      <PairBox a={3} cy={cy} start={L(scene, 2, 0.4)} color={PUR} />
      <Lbl x={960} y={462} w={1500} align="center" size={48} start={-20}>12 letters, each H or T. HT exactly 3 times: how many strings?</Lbl>
      <Choices x={380} y={690} start={() => -20} items={CH} />
      <Chip x={330} y={560} color={GRN} solid start={L(scene, 2, 0.08)}>HT ✓</Chip>
      <Chip x={640} y={560} color={PUR} start={L(scene, 2, 0.45)}>TH: a different pair</Chip>
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 120, top: 180, width: 1300, lineHeight: 1.25, fontSize: 52, fontWeight: 800 }}>A string of 12 letters, each H or T.<br />In how many strings does the pair HT<br />appear exactly 3 times?</div>
    <Countdown scene={scene} seconds={5} x={1500} y={520} tick={TICK} />
    <Choices x={120} y={530} start={() => 0} items={CH} />
    <Lbl x={120} y={655} size={48} color={C.muted} start={-20}>one that counts:</Lbl>
    {[...EX].map((ch, i) => <Tile key={i} cx={160 + 90 * i} cy={775} ch={ch} w={78} />)}
  </>
);

// ================================================================== sol1-switch
export const Sol1Switch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cy = 360;
  const S = sw(EX);
  const T = S.map((_, k) => L(scene, 3, 0.06 + 0.19 * k));
  const list: BarSpec[] = S.map((b, k) => ({ g: b.g, kind: b.kind, start: L(scene, 0, 0.35 + 0.1 * k), colorAt: L(scene, 1, 0.25), hot: T[k] }));
  // ball hopping from bar to bar
  const n = T.filter((t) => f >= t).length;
  let bx = 0, by = 160;
  const show = f >= T[0] - 8;
  if (show) {
    const k = Math.min(n, S.length) - 1;
    if (k < 0) { bx = LAY.gap(S[0].g); }
    else if (k >= S.length - 1) bx = LAY.gap(S[S.length - 1].g);
    else {
      const p = Math.min(1, (f - T[k]) / (T[k + 1] - T[k] - 4));
      bx = LAY.gap(S[k].g) + (LAY.gap(S[k + 1].g) - LAY.gap(S[k].g)) * ease(f, T[k], T[k + 1] - T[k] - 4);
      by = 160 - 60 * Math.sin(Math.PI * Math.max(0, p));
    }
  }
  const lampOn = f < L(scene, 2, 0.2) || (f >= L(scene, 2, 0.5) && f < L(scene, 2, 0.8));
  return (
    <>
      <Strip s={EX} cy={cy} />
      <Bars list={list} cy={cy} />
      <Chip x={300} y={540} color={GRN} solid start={L(scene, 1, 0.35)}>HT</Chip>
      <Chip x={470} y={540} color={PUR} solid start={L(scene, 1, 0.65)}>TH</Chip>
      <Fade a={L(scene, 2, 0)} b={L(scene, 3, 0)}>
        <Lamp cx={1560} cy={600} on={lampOn} w={110} label={lampOn ? 'on' : 'off'} />
      </Fade>
      {show && <div style={{ opacity: 1 - ease(f, L(scene, 4, 0), 8), position: 'absolute', left: bx - 22, top: by - 22, width: 44, height: 44, borderRadius: '50%', background: '#fff', border: `8px solid ${C.violet}`, boxSizing: 'border-box', boxShadow: '0 6px 14px rgba(0,0,0,0.2)' }} />}
      <Chip x={300} y={660} color={GRN} start={L(scene, 4, 0.2)}>3 × HT</Chip>
      <Chip x={620} y={660} color={PUR} start={L(scene, 4, 0.42)}>2 × TH</Chip>
      <Chip x={940} y={660} color={C.ink} solid start={L(scene, 4, 0.7)}>at least 5 switches</Chip>
    </>
  );
};

// ================================================================== sol1-ends
const CX = (k: number) => 960 + (k - 3) * 250;
export const Sol1Ends: SceneComponent = ({ scene }) => {
  const cy = 340;
  const mid = ['HT', 'TH', 'HT', 'TH', 'HT'];
  return (
    <>
      <Slot cx={CX(0)} cy={cy} kind="TH" fillAt={L(scene, 1, 0.5)} emptyAt={L(scene, 2, 0.02)} />
      {mid.map((k, i) => <Slot key={i} cx={CX(i + 1)} cy={cy} kind={k} />)}
      <Slot cx={CX(6)} cy={cy} kind="TH" fillAt={L(scene, 2, 0.55)} />
      <Lbl x={CX(0)} y={430} w={400} align="center" size={52} color={PUR} start={L(scene, 1, 0.6)} end={L(scene, 2, 0.02)}>starts with T</Lbl>
      <Lbl x={CX(6)} y={430} w={400} align="center" size={52} color={PUR} start={L(scene, 2, 0.6)}>ends with H</Lbl>
    </>
  );
};

// ================================================================== sol1-gaps
const GY = 300, GM = 435;
export const Sol1Gaps: SceneComponent = ({ scene }) => {
  const S = sw(EX);
  const list: BarSpec[] = S.map((b, k) => ({ g: b.g, kind: b.kind, start: L(scene, 0, 0.6 + 0.04 * k) }));
  return (
    <>
      <Strip s={EX} cy={GY} reveal={(i) => (i === 0 ? L(scene, 0, 0.52) : L(scene, 0, 0.8 + 0.015 * i))} />
      <Markers n={11} cy={GM} start={(j) => L(scene, 0, 0.05 + 0.04 * j)} sw={S} swAt={L(scene, 0, 0.6)} />
      <Bars list={list} cy={GY} />
      <Table x={110} y={520} start={L(scene, 1, 0.15)} />
    </>
  );
};

// ================================================================== sol1-cases
const CASES = [
  { s: 'HHTHTTTHHHTT', ln: 0, end: 3 },
  { s: 'THHTHTTTHHTT', ln: 3, end: 5 },
  { s: 'HTTHHTHHTTHH', ln: 5, end: 6 },
  { s: 'THTTHHTHTTHH', ln: 6, end: 8 },
];
const LEFT_OUT = [0, 5, 5, 4];
export const Sol1Cases: SceneComponent = ({ scene }) => {
  const cell = (r: number, c: number) => {
    const fr = [[L(scene, 0, 0.5), wf(scene, 2, 'four hundred')], [L(scene, 3, 0.4), wf(scene, 4, 'four hundred')], [L(scene, 5, 0.3), wf(scene, 5, 'four hundred')], [L(scene, 6, 0.3), wf(scene, 7, 'three hundred')]];
    return c === 3 ? fr[r][1] : fr[r][0];
  };
  return (
    <>
      {CASES.map((cs, k) => {
        const a = L(scene, cs.ln, 0), b = k < 3 ? L(scene, cs.end, 0) : undefined;
        const S = sw(cs.s);
        return (
          <Fade key={k} a={a} b={b}>
            <Strip s={cs.s} cy={GY} ringFirstLast={PUR} />
            <Bars list={S.map((x, m) => ({ g: x.g, kind: x.kind, start: a + 4 + 4 * m }))} cy={GY} />
            <Markers n={11} cy={GM} start={() => a + 2} sw={S} swAt={a + 6} outAt={k === 0 ? undefined : L(scene, cs.ln, 0.4)} />
            {k > 0 && <Lbl x={1130} y={480} size={52} color={RED} start={L(scene, cs.ln, 0.45)} end={k === 1 ? L(scene, 4, 0.05) : undefined}>left out: {LEFT_OUT[k]}</Lbl>}
          </Fade>
        );
      })}
      <Table x={110} y={520} start={0} cell={cell} />
      {/* H...T */}
      <Chip x={1130} y={484} size={52} color={GRN} solid start={L(scene, 0, 0.55)} end={L(scene, 1, 0)}>pick 5 of 11</Chip>
      <Lbl x={1130} y={480} size={52} color={C.muted} start={wf(scene, 1, 'picks')} end={L(scene, 2, 0)}>5 gaps, in order</Lbl>
      <Eq x={1130} y={555} size={62} tex={eq`11\cdot10\cdot9\cdot8\cdot7`} start={wf(scene, 1, 'eleven')} end={L(scene, 2, 0)} />
      <Eq x={1130} y={555} size={62} tex={eq`\dfrac{11\cdot10\cdot9\cdot8\cdot7}{120}`} start={wf(scene, 2, 'divide')} end={L(scene, 3, 0)} />
      <Eq x={1660} y={585} size={62} tex={eq`=462`} start={wf(scene, 2, 'four hundred')} end={L(scene, 3, 0)} />
      <Lbl x={1130} y={730} size={48} color={C.muted} start={wf(scene, 2, 'one hundred')} end={L(scene, 3, 0)}>5 · 4 · 3 · 2 · 1 = 120 orders</Lbl>
      {/* T...T */}
      <Chip x={1130} y={484} size={52} color={RED} solid start={L(scene, 4, 0.1)} end={L(scene, 5, 0)}>leave out 5 = pick 5</Chip>
      <Eq x={1130} y={585} size={62} tex={eq`462`} start={wf(scene, 4, 'four hundred')} end={L(scene, 5, 0)} />
      {/* H...H */}
      <Eq x={1130} y={585} size={62} tex={eq`462`} start={wf(scene, 5, 'four hundred')} end={L(scene, 6, 0)} />
      {/* T...H */}
      <Eq x={1130} y={555} size={62} tex={eq`\dfrac{11\cdot10\cdot9\cdot8}{24}`} start={wf(scene, 7, 'divided')} />
      <Eq x={1580} y={585} size={62} tex={eq`=330`} start={wf(scene, 7, 'three hundred')} />
      <Lbl x={1130} y={730} size={48} color={C.muted} start={wf(scene, 7, 'twenty four')}>4 · 3 · 2 · 1 = 24 orders</Lbl>
    </>
  );
};

// ================================================================== sol1-total
export const Sol1Total: SceneComponent = ({ scene }) => (
  <>
    <Table x={110} y={200} start={0} cell={() => 0} strPulse={L(scene, 0, 0.3)} />
    <Eq x={110} y={560} size={76} tex={eq`462+462+462+330`} start={L(scene, 0, 0.3)} />
    <Eq x={1060} y={540} size={100} color={C.green} tex={eq`=1716`} start={wf(scene, 1, 'one thousand')} />
    <Badge x={1450} y={770} start={lineEnd(scene, 1)} text="D  1716" />
  </>
);

// ================================================================== sol2-pad
export const Sol2Pad: SceneComponent = ({ scene }) => (
  <>
    <Fade a={0} b={L(scene, 1, 0)}><Table x={110} y={200} start={0} cell={() => 0} endsPulse={L(scene, 0, 0.5)} /></Fade>
    <Fade a={L(scene, 1, 0)}>
      <PStrip s={PADEX} cy={360} slideT={wf(scene, 1, 't')} slideH={wf(scene, 1, 'h')} />
    </Fade>
    <Chip x={90} y={455} size={56} color={C.ink} start={L(scene, 2, 0.1)}>TT</Chip>
    <Lbl x={264} y={465} size={48} color={C.muted} start={L(scene, 2, 0.15)}>not HT</Lbl>
    <Chip x={90} y={565} size={56} color={C.ink} start={L(scene, 2, 0.25)}>TH</Chip>
    <Lbl x={264} y={575} size={48} color={C.muted} start={L(scene, 2, 0.3)}>not HT</Lbl>
    <Chip x={1420} y={455} size={56} color={C.ink} start={L(scene, 2, 0.45)}>TH</Chip>
    <Lbl x={1596} y={465} size={48} color={C.muted} start={L(scene, 2, 0.5)}>not HT</Lbl>
    <Chip x={1420} y={565} size={56} color={C.ink} start={L(scene, 2, 0.6)}>HH</Chip>
    <Lbl x={1596} y={575} size={48} color={C.muted} start={L(scene, 2, 0.65)}>not HT</Lbl>
    <Chip x={720} y={470} size={64} color={GRN} solid start={L(scene, 2, 0.82)}>new HT: 0</Chip>
  </>
);

// ================================================================== sol2-seven
const PS = sw(PADEX); // padded gaps 1 TH, 3 HT, 4 TH, 5 HT, 8 TH, 11 HT, 13 TH
export const Sol2Seven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const colorAt = (g: number, k: number) => (g === 1 ? L(scene, 0, 0.5) : g === 13 ? L(scene, 0, 0.7) : L(scene, 1, 0.12 + 0.06 * k));
  const list: BarSpec[] = PS.map((b, k) => ({ g: b.g, kind: b.kind, start: L(scene, 0, 0.05 + 0.02 * k), colorAt: colorAt(b.g, k) }));
  const merge = ease(f, L(scene, 2, 0.6), 18);
  return (
    <>
      <PStrip s={PADEX} cy={360} />
      <Bars list={list} lay={PAD} cy={360} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 470, textAlign: 'center', fontSize: 64, fontWeight: 900, opacity: win(f, L(scene, 1, 0.5)), whiteSpace: 'nowrap' }}>
        {PS.map((b, k) => <span key={k} style={{ color: b.kind === 'HT' ? GRN : PUR, marginRight: 26 }}>{b.kind}</span>)}
      </div>
      <Chip x={300} y={560} color={GRN} start={L(scene, 1, 0.35)} end={L(scene, 2, 0)}>3 × HT</Chip>
      <Chip x={620} y={560} color={PUR} start={L(scene, 1, 0.7)} end={L(scene, 2, 0)}>4 × TH</Chip>
      <Eq x={560} y={570} size={72} tex={eq`3+4=7\text{ switches}`} start={wf(scene, 2, 'seven')} />
      {ROWS.map((r, k) => (
        <div key={k} style={{ position: 'absolute', left: 140 + 360 * k + (700 - 140 - 360 * k) * merge, top: 740, opacity: win(f, L(scene, 2, 0.35)) * (1 - merge), width: 320, height: 84, boxSizing: 'border-box', borderRadius: 22, background: '#fff', boxShadow: '0 4px 14px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>
          {r.e}: {r.sw}
        </div>
      ))}
      <Lbl x={960} y={755} w={1200} align="center" size={56} color={C.green} start={L(scene, 2, 0.75)}>with the extra letters: 7 switches, every time</Lbl>
    </>
  );
};

// ================================================================== sol2-count
export const Sol2Count: SceneComponent = ({ scene }) => (
  <>
    <PStrip s={PADEX} cy={360} blankAt={L(scene, 3, 0)} reveal={(k) => (k === 0 ? 0 : L(scene, 3, 0.1 + 0.05 * k))} fadeAt={L(scene, 3, 0.9)} />
    <Markers n={13} lay={PAD} cy={495} start={(j) => L(scene, 0, 0.04 + 0.03 * j)} sw={PS} swAt={L(scene, 0, 0.55)} outAt={L(scene, 0, 0.78)} end={L(scene, 4, 0.05)} />
    <Chip x={400} y={590} size={56} color={GRN} solid start={L(scene, 0, 0.55)} end={L(scene, 1, 0.05)}>pick 7</Chip>
    <Chip x={680} y={590} size={56} color={RED} solid start={L(scene, 0, 0.78)} end={L(scene, 1, 0.05)}>leave out 6</Chip>
    <Eq x={400} y={610} size={64} tex={eq`\dfrac{13\cdot12\cdot11\cdot10\cdot9\cdot8}{720}`} start={wf(scene, 1, 'multiply')} end={L(scene, 4, 0.05)} />
    <Lbl x={400} y={785} size={48} color={C.muted} start={wf(scene, 1, 'seven hundred')} end={L(scene, 4, 0.05)}>6 · 5 · 4 · 3 · 2 · 1 = 720 orders</Lbl>
    <Eq x={1120} y={640} size={64} color={C.green} tex={eq`=1716`} start={wf(scene, 2, 'one thousand')} end={L(scene, 4, 0.05)} />
    <Chime at={lineEnd(scene, 2)} />
    <Chip x={400} y={590} size={60} color={C.violet} solid start={L(scene, 4, 0.25)}>messy ends? → add extra letters</Chip>
  </>
);

// ================================================================== traps
const Trap: React.FC<{ k: number; letter: string; val: string; start: number; park: number }> = ({ k, letter, val, start, park }) => {
  const f = useCurrentFrame();
  const p = ease(f, park, 18);
  const x = 100 + (90 + k * 455 - 100) * p, y = 140 + (715 - 140) * p;
  const o = win(f, start);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 380, height: 110, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${RED}`, opacity: o, display: 'flex', alignItems: 'center', gap: 20, padding: '0 24px', fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(239,67,67,0.18)' }}>
      <span style={{ color: C.muted, fontSize: 52 }}>{letter}</span>{val}<span style={{ marginLeft: 'auto', color: RED }}>✗</span>
    </div>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const sA = wf(scene, 0, 'start with'), sB = wf(scene, 1, 'start with'), sC = wf(scene, 2, 'two cases');
  return (
    <>
      <Trap k={0} letter="A" val="330" start={L(scene, 0, 0)} park={L(scene, 1, 0)} />
      <Trap k={1} letter="B" val="462" start={L(scene, 1, 0)} park={L(scene, 2, 0)} />
      <Trap k={2} letter="C" val="924" start={L(scene, 2, 0)} park={L(scene, 3, 0)} />
      <Trap k={3} letter="E" val="3432" start={L(scene, 3, 0)} park={L(scene, 4, 0)} />
      <Fade a={0} b={L(scene, 3, 0)}>
        <Table x={860} y={150} start={0} cell={() => 0} lit={[[3, sA, L(scene, 1, 0)], [0, sB, L(scene, 2, 0)], [0, sC], [1, sC]]} />
      </Fade>
      <Lbl x={100} y={290} size={56} start={wf(scene, 0, 'end with')} end={L(scene, 1, 0)}>7 of the 11 gaps: 330</Lbl>
      <Lbl x={100} y={290} size={56} start={wf(scene, 1, 'end with')} end={L(scene, 2, 0)}>5 of the 11 gaps: 462</Lbl>
      <Lbl x={100} y={400} size={52} color={C.muted} start={wf(scene, 2, 'end with')} end={L(scene, 3, 0)}>never ends with H</Lbl>
      <Eq x={100} y={280} size={72} tex={eq`462+462=924`} start={sC} end={L(scene, 3, 0)} />
      <Lbl x={100} y={480} size={52} color={RED} start={L(scene, 2, 0.8)} end={L(scene, 3, 0)}>HH and TH: missing</Lbl>
      {/* E: seven gaps out of fourteen */}
      <Markers n={14} lay={PAD} cy={470} start={(j) => L(scene, 3, 0.1 + 0.03 * j)} end={L(scene, 4, 0)} />
      <Chip x={560} y={560} size={60} color={C.ink} solid start={wf(scene, 3, 'seven')} end={L(scene, 4, 0)}>7 gaps out of 14: 3432</Chip>
      {/* the slip: 14 letters, 13 gaps */}
      <Eq x={560} y={130} size={64} tex={eq`2\times1716=3432`} start={wf(scene, 4, 'doubles')} />
      <Fade a={L(scene, 4, 0)}>
        <PStrip s={PADEX} cy={330} />
        <Markers n={13} lay={PAD} cy={470} start={(j) => L(scene, 4, 0.05 + 0.04 * j)} />
        <Lbl x={960} y={560} w={900} align="center" size={64} color={RED} start={wf(scene, 4, 'thirteen')}>13 gaps, not 14</Lbl>
      </Fade>
    </>
  );
};

// ================================================================== variant
const VARCARD = (
  <span style={{ fontSize: 56 }}>8 letters, each H or T. <span style={{ color: PUR, fontWeight: 900 }}>TH</span> exactly 2 times.<br />How many strings?</span>
);
export const Variant: SceneComponent = ({ scene }) => {
  const o = win(useCurrentFrame(), L(scene, 0, 0.1));
  return (
    <>
      {range(8).map((i) => <Tile key={i} cx={VLAY.tile(i + 1)} cy={200} o={o} />)}
      <Card x={100} y={360} w={1200} start={L(scene, 1, 0.15)}>{VARCARD}</Card>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    {range(8).map((i) => <Tile key={i} cx={VLAY.tile(i + 1)} cy={200} />)}
    <Card x={100} y={360} w={1200} start={0}>{VARCARD}</Card>
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

// ================================================================== variant-answer
const VS = 'THTTTHHT', VP = 'H' + VS + 'T';
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = sw(VP); // padded gaps 1 HT, 2 TH, 3 HT, 6 TH, 8 HT
  const ca = (g: number, k: number) => (g === 1 ? L(scene, 1, 0.3) : g === 8 ? L(scene, 1, 0.6) : L(scene, 2, 0.12 + 0.1 * k));
  const list: BarSpec[] = S.map((b, k) => ({ g: b.g, kind: b.kind, start: L(scene, 1, 0.05 + 0.03 * k), colorAt: ca(b.g, k) }));
  const ph = ease(f, L(scene, 0, 0.3), 16), pt = ease(f, L(scene, 0, 0.6), 16);
  const hx = 200 + (VLAY.tile(0) - 200) * ph, tx = 1720 + (VLAY.tile(9) - 1720) * pt;
  return (
    <>
      <Strip s={VS} lay={VLAY} cy={360} />
      <Tile cx={hx} cy={360} ch="H" dashed o={ph} />
      <Tile cx={tx} cy={360} ch="T" dashed o={pt} />
      <Lbl x={960} y={500} w={700} align="center" size={56} color={GRN} start={L(scene, 0, 0.8)} end={L(scene, 1, 0.0)}>new TH: 0</Lbl>
      <Bars list={list} lay={VLAY} cy={360} />
      <Eq x={420} y={560} size={72} tex={eq`2+3=5\text{ switches}`} start={wf(scene, 2, 'five')} end={L(scene, 3, 0)} />
      <Markers n={9} lay={VLAY} cy={495} start={(j) => L(scene, 3, 0.05 + 0.045 * j)} sw={S} swAt={L(scene, 3, 0.4)} outAt={L(scene, 3, 0.7)} end={L(scene, 4, 0)} />
      <Chip x={540} y={590} size={56} color={C.ink} solid start={L(scene, 3, 0.7)} end={L(scene, 4, 0)}>pick 5 = leave out 4</Chip>
      <Eq x={420} y={600} size={72} tex={eq`\dfrac{9\cdot8\cdot7\cdot6}{24}`} start={L(scene, 4, 0.1)} />
      <Eq x={850} y={630} size={72} tex={eq`=126`} start={wf(scene, 4, 'one hundred')} />
      <Lbl x={420} y={785} size={48} color={C.muted} start={wf(scene, 4, 'twenty four')}>4 · 3 · 2 · 1 = 24 orders</Lbl>
      <Badge x={1450} y={700} start={lineEnd(scene, 4)} text="126" />
    </>
  );
};

// ================================================================== recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = sw(EX);
  const merge = ease(f, L(scene, 1, 0.45), 18);
  return (
    <>
      <Fade a={0} b={L(scene, 1, 0)}>
        <Strip s={EX} cy={GY} />
        <PairBox a={1} n={1} cy={GY} start={L(scene, 0, 0.2)} color={PUR} />
        <Markers n={11} cy={GM} start={() => L(scene, 0, 0.3)} sw={S} swAt={L(scene, 0, 0.45)} />
        <Chip x={430} y={540} size={60} color={C.violet} solid start={L(scene, 0, 0.55)}>first letter + where it switches</Chip>
      </Fade>
      {ROWS.map((r, k) => (
        <div key={k} style={{ position: 'absolute', left: 340 + 320 * k + (810 - 340 - 320 * k) * merge, top: 480, width: 300, height: 100, boxSizing: 'border-box', borderRadius: 24, background: '#fff', boxShadow: '0 4px 14px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', opacity: win(f, L(scene, 1, 0.05), L(scene, 2, 0)) * (k === 3 ? 1 : 1 - merge) }}>
          {k === 3 && merge > 0.6 ? 'one case' : r.e}
        </div>
      ))}
      <Fade a={L(scene, 1, 0.7)} b={L(scene, 2, 0)}>
        <Tile cx={660} cy={530} ch="T" dashed />
        <Tile cx={1260} cy={530} ch="H" dashed />
      </Fade>
      <Fade a={L(scene, 2, 0)}>
        {range(12).map((i) => <Lamp key={i} cx={LAY.tile(i + 1)} cy={IY} on={EX[i] === 'H'} />)}
        <Lbl x={960} y={500} w={1200} align="center" size={110} color={GRN} weight={900} start={wf(scene, 2, 'one thousand')}>1716 patterns</Lbl>
      </Fade>
      <SignOff start={wf(scene, 2, 'now', 0, 10)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-switch': Sol1Switch, 'sol1-ends': Sol1Ends, 'sol1-gaps': Sol1Gaps, 'sol1-cases': Sol1Cases,
  'sol1-total': Sol1Total, 'sol2-pad': Sol2Pad, 'sol2-seven': Sol2Seven, 'sol2-count': Sol2Count, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: HHTHTT / THHHTT in two rows, each HT pair outlined green. No answer. */
export const Thumb: React.FC = () => {
  const rows = ['HHTHTT', 'THHHTT'];
  const W = 88, G = 10, X0 = 24, Y0 = [150, 300];
  const pairs: [number, number][] = [[0, 1], [0, 3], [1, 3]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>How Many</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Patterns?</span>]}>
      <div style={{ position: 'relative', width: 600, height: 600 }}>
        {rows.map((r, ri) => [...r].map((ch, i) => <Tile key={`${ri}${i}`} cx={X0 + W / 2 + i * (W + G)} cy={Y0[ri] + W / 2} ch={ch} w={W} />))}
        {pairs.map(([ri, i], k) => <div key={k} style={{ position: 'absolute', left: X0 + i * (W + G) - 10, top: Y0[ri] - 10, width: 2 * W + G + 20, height: W + 20, boxSizing: 'border-box', borderRadius: 30, border: `10px solid ${GRN}` }} />)}
      </div>
    </ThumbFrame>
  );
};
