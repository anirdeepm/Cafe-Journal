'use dom';
// The brand's own 3D bean (Three.js), unchanged from the web app, running in a small transparent web view.
import '../../vendor/rig.min.js';
import { useEffect, useRef, type PointerEvent } from 'react';

type Rig = { attach(el: Element): void; detach(): void; look(x: number, y: number): void; hop(): void };
type Props = { active: boolean; onLive: () => Promise<void>; onTap: () => Promise<void>; dom?: import('expo/dom').DOMProps };
const rig = () => (window as unknown as { BeanRig?: Rig }).BeanRig;

export default function BeanDom({ active, onLive, onTap }: Props) {
  const base = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  useEffect(() => {
    if (!active || !base.current) return;
    rig()?.attach(base.current);
    // The rig marks itself live only once the first frame is drawn; without 3D the still picture stays.
    if (base.current.classList.contains('live')) onLive().catch(() => {});
    return () => rig()?.detach();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
  const cap = (n: number) => Math.min(1, Math.max(-1, n));
  const look = (e: PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    rig()?.look(cap(((e.clientX - r.x) / r.width) * 2 - 1), cap(((e.clientY - r.y) / r.height) * 2 - 1));
  };
  const end = (e: PointerEvent) => {
    const tapped = e.type === 'pointerup' && touch.current && !touch.current.moved;
    touch.current = null;
    rig()?.look(0, 0);
    if (tapped) { rig()?.hop(); onTap().catch(() => {}); }
  };
  return (
    <>
      <style>{'html,body,#root{height:100%;margin:0;background:transparent!important;overflow:hidden}.bean canvas{position:absolute;inset:0;width:100%!important;height:100%!important}.bean:not(.live) canvas{display:none}'}</style>
      <div ref={base} className="bean" style={{ position: 'relative', width: '100%', height: '100%', minHeight: 100, touchAction: 'none', userSelect: 'none', WebkitTapHighlightColor: 'transparent' }}
        onPointerDown={(e) => { touch.current = { x: e.clientX, y: e.clientY, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); look(e); }}
        onPointerMove={(e) => { const s = touch.current; if (!s) return; s.moved ||= Math.hypot(e.clientX - s.x, e.clientY - s.y) > 10; look(e); }}
        onPointerUp={end} onPointerCancel={end} />
    </>
  );
}
