// Shared by the two screen time tutorials (parent setup, kid daily use).
import React from 'react';
import { OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { T } from '../2026-11-18-brand-film-90s/film';
import { NUNITO } from '../../lib/fonts';
import { EASE, mix, ramp, softShadow } from '../2026-11-06-vantee-intro/polish';

export const W = 900; // iPad frame width in the right-hand column (fits the portrait cut too)

/** An Apple screen (Family Controls prompt, app picker, shield) or a native Vantee screen: these exist only on a real
 * iPhone/iPad, so they are never drawn. With the device recording at public/<slug>/clips/<name>.mp4 and `name` listed in
 * the composition's CLIPS, it plays that clip; otherwise a plainly marked placeholder says what to record. */
export const DeviceClip: React.FC<{ slug: string; name: string; have: string[]; what: string; from?: number }> = ({ slug, name, have, what, from = 0 }) => {
  const fr = useCurrentFrame();
  const p = ramp(fr, 0, 18, EASE.out);
  const box: React.CSSProperties = { width: W, height: 641, borderRadius: 64, background: '#16161d', padding: 26, boxShadow: `0 0 0 4px #2b2b35, ${softShadow(40, { color: '#191936', strength: 1 })}`, opacity: p, transform: `scale(${mix(0.96, 1, p)})` };
  if (have.includes(name))
    return <div style={box}><div style={{ width: '100%', height: '100%', borderRadius: 26, overflow: 'hidden', background: '#000' }}>
      <OffthreadVideo src={staticFile(`${slug}/clips/${name}.mp4`)} startFrom={from} muted style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
    </div></div>;
  return (
    <div style={box}>
      <div style={{ width: '100%', height: '100%', borderRadius: 26, border: '6px dashed #c62828', background: '#fff7f7', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, padding: 50, textAlign: 'center', fontFamily: NUNITO }}>
        <div style={{ fontWeight: 900, fontSize: 30, letterSpacing: 2, color: '#fff', background: '#c62828', borderRadius: 999, padding: '8px 26px' }}>PLACEHOLDER · RECORD ON DEVICE</div>
        <div style={{ fontWeight: 900, fontSize: 44, lineHeight: 1.2, color: T.ink }}>{what}</div>
        <div style={{ fontWeight: 800, fontSize: 26, color: T.sub }}>clips/{name}.mp4</div>
      </div>
    </div>
  );
};
