"use client";

import { useEffect, useRef, useState } from "react";

/* Crop a picked image to a fixed shape before it's uploaded: drag to move
   it inside the frame, the slider (or the wheel) to zoom. The result is
   drawn on a canvas and handed back as a JPEG. */
export default function ImageCropper({ file, aspect, onCancel, onDone }: { file: File; aspect: number; onCancel: () => void; onDone: (blob: Blob) => void }) {
  const [src, setSrc] = useState<string | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 }); // image offset from centred, in frame px
  const [busy, setBusy] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const [fsize, setFsize] = useState({ width: 1, height: 1 });

  /* follow the frame's on-screen size */
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setFsize({ width: e.contentRect.width, height: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => {
      setImg(im);
      setSrc(url);
    };
    im.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  /* the frame's size, and how the image covers it at this zoom */
  const box = () => fsize;
  const fit = (z = zoom) => {
    const { width: fw, height: fh } = box();
    if (!img) return { w: fw, h: fh, fw, fh };
    const s = Math.max(fw / img.naturalWidth, fh / img.naturalHeight) * z;
    return { w: img.naturalWidth * s, h: img.naturalHeight * s, fw, fh };
  };
  /* keep the frame covered: the image can't be pulled past its edges */
  const clamp = (p: { x: number; y: number }, z = zoom) => {
    const { w, h, fw, fh } = fit(z);
    const mx = (w - fw) / 2;
    const my = (h - fh) / 2;
    return { x: Math.max(-mx, Math.min(mx, p.x)), y: Math.max(-my, Math.min(my, p.y)) };
  };

  const setZoomTo = (z: number) => {
    const next = Math.max(1, Math.min(4, z));
    setZoom(next);
    setPos((p) => clamp(p, next));
  };

  const confirm = () => {
    if (!img) return;
    setBusy(true);
    const { w, h, fw, fh } = fit();
    const scale = img.naturalWidth / w; // natural px per frame px
    const sx = ((w - fw) / 2 - pos.x) * scale;
    const sy = ((h - fh) / 2 - pos.y) * scale;
    const sw = fw * scale;
    const sh = fh * scale;
    const outW = Math.round(Math.min(sw, 1600));
    const outH = Math.round(outW / aspect);
    const cv = document.createElement("canvas");
    cv.width = outW;
    cv.height = outH;
    const ctx = cv.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
    cv.toBlob(
      (b) => {
        setBusy(false);
        if (b) onDone(b);
      },
      "image/jpeg",
      0.9,
    );
  };

  const { w, h } = fit();

  return (
    <div className="adm-crop" role="dialog" aria-modal="true" aria-label="برش تصویر" onKeyDown={(e) => e.key === "Escape" && onCancel()}>
      <div className="adm-crop__card">
        <p className="adm-crop__title">برش تصویر</p>
        <p className="adm-crop__hint">تصویر را بکشید تا جابه‌جا شود؛ با نوار پایین بزرگ و کوچکش کنید.</p>
        <div
          ref={frame}
          className="adm-crop__frame"
          style={{ aspectRatio: String(aspect) }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (d) setPos(clamp({ x: d.px + e.clientX - d.x, y: d.py + e.clientY - d.y }));
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onWheel={(e) => setZoomTo(zoom - e.deltaY * 0.002)}
        >
          {src && (
            // eslint-disable-next-line @next/next/no-img-element -- local preview of the picked file
            <img src={src} alt="" draggable={false} style={{ width: w, height: h, transform: `translate(-50%, -50%) translate(${pos.x}px, ${pos.y}px)` }} />
          )}
          <span className="adm-crop__grid" aria-hidden="true" />
        </div>
        <label className="adm-crop__zoom">
          <span aria-hidden="true">−</span>
          <input type="range" min={1} max={4} step={0.01} value={zoom} onChange={(e) => setZoomTo(Number(e.target.value))} aria-label="بزرگ‌نمایی" />
          <span aria-hidden="true">＋</span>
        </label>
        <div className="adm-row adm-crop__tools">
          <button type="button" className="rd-btn rd-btn--primary rd-btn--sm" onClick={confirm} disabled={!img || busy}>
            {busy ? "در حال آماده‌سازی…" : "برش و آپلود"}
          </button>
          <button type="button" className="adm-mini is-ghost" onClick={onCancel}>
            انصراف
          </button>
        </div>
      </div>
    </div>
  );
}
