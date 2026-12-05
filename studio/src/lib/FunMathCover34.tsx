// 3:4 Xiaohongshu cover (1080×1440, `ShortCover34`) for a Fun Math China cut: its 9:16 cover (content within y 280…1350)
// shifted up into the 3:4 frame, plus a "guess first" line under it for the feed.
import { AbsoluteFill } from 'remotion';
import { ZH_FONT } from './fonts';
import { C } from './theme';

export const FunMathCover34: React.FC<{ children: React.ReactNode; shift?: number; line?: string }> = ({ children, shift = 190, line = '先猜再看，答案在视频里' }) => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: ZH_FONT, color: C.ink, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', left: 0, top: -shift, width: 1080, height: 1920 }}>{children}</div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1240, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.ink, color: '#fff', borderRadius: 999, padding: '14px 46px', fontSize: 56, fontWeight: 900 }}>{line}</div>
    </div>
  </AbsoluteFill>
);
