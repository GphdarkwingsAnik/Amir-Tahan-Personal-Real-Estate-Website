import { ASPECTS, type PortraitSettings } from "@/config/portrait";

export interface RenderOptions {
  width: number;
  backdrop: "navy" | "black";
  rounded?: boolean;
}

let noiseTile: HTMLCanvasElement | null = null;

function getNoiseTile(): HTMLCanvasElement | null {
  if (noiseTile) return noiseTile;
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const cx = c.getContext("2d");
  if (!cx) return null;
  const data = cx.createImageData(128, 128);
  for (let i = 0; i < data.data.length; i += 4) {
    const v = 110 + Math.random() * 145;
    data.data[i] = v;
    data.data[i + 1] = v;
    data.data[i + 2] = v;
    data.data[i + 3] = 255;
  }
  cx.putImageData(data, 0, 0);
  noiseTile = c;
  return c;
}

export function coverRect(
  iw: number,
  ih: number,
  ow: number,
  oh: number,
  zoom: number,
  focalX: number,
  focalY: number,
) {
  const scale = Math.max(ow / iw, oh / ih) * zoom;
  const w = iw * scale;
  const h = ih * scale;
  return { x: -(w - ow) * (focalX / 100), y: -(h - oh) * (focalY / 100), w, h };
}

function roundedPath(ctx: CanvasRenderingContext2D, w: number, h: number, r: number) {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(0, 0, w, h, r);
    return;
  }
  ctx.moveTo(r, 0);
  ctx.arcTo(w, 0, w, h, r);
  ctx.arcTo(w, h, 0, h, r);
  ctx.arcTo(0, h, 0, 0, r);
  ctx.arcTo(0, 0, w, 0, r);
  ctx.closePath();
}

/**
 * تنها منبع رندر تصویر: پیش‌نمایش استودیو و فایل خروجی دقیقاً از همین تابع
 * تولید می‌شوند تا نتیجه منتشرشده با آنچه کاربر دیده یکسان باشد.
 */
export function renderPortrait(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement | HTMLCanvasElement,
  s: PortraitSettings,
  opts: RenderOptions,
): void {
  const ratio = ASPECTS[s.aspect];
  const ow = Math.round(opts.width);
  const oh = Math.round(ow / ratio);
  if (canvas.width !== ow) canvas.width = ow;
  if (canvas.height !== oh) canvas.height = oh;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const iw = "naturalWidth" in img ? img.naturalWidth : img.width;
  const ih = "naturalHeight" in img ? img.naturalHeight : img.height;
  if (!iw || !ih) return;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.filter = "none";
  ctx.clearRect(0, 0, ow, oh);

  ctx.save();
  if (opts.rounded) {
    roundedPath(ctx, ow, oh, (s.radius / 100) * ow * 0.5);
    ctx.clip();
  }

  if (opts.backdrop === "navy") {
    const g = ctx.createLinearGradient(ow * 0.15, 0, ow * 0.9, oh);
    g.addColorStop(0, "#16294C");
    g.addColorStop(0.48, "#101D38");
    g.addColorStop(1, "#0B1220");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, ow, oh);

    const glow = ctx.createRadialGradient(ow * 0.74, oh * 0.2, 0, ow * 0.74, oh * 0.2, ow * 0.85);
    glow.addColorStop(0, "rgba(34,80,143,0.55)");
    glow.addColorStop(1, "rgba(34,80,143,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, ow, oh);
  } else {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, ow, oh);
  }

  const r = coverRect(iw, ih, ow, oh, s.zoom, s.focalX, s.focalY);

  ctx.save();
  ctx.filter = `brightness(${s.brightness}) contrast(${s.contrast}) saturate(${s.saturation})`;
  ctx.globalCompositeOperation =
    opts.backdrop === "navy" && s.blend !== "none" ? s.blend : "source-over";
  ctx.drawImage(img, r.x, r.y, r.w, r.h);
  ctx.restore();

  if (s.warmth !== 0) {
    ctx.save();
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = Math.min(0.6, (Math.abs(s.warmth) / 100) * 0.9);
    ctx.fillStyle = s.warmth > 0 ? "#F0B429" : "#2E7BC4";
    ctx.fillRect(0, 0, ow, oh);
    ctx.restore();
  }

  if (s.vignette > 0) {
    ctx.save();
    const v = ctx.createRadialGradient(
      ow * 0.5,
      oh * 0.42,
      Math.min(ow, oh) * 0.24,
      ow * 0.5,
      oh * 0.5,
      Math.max(ow, oh) * 0.78,
    );
    v.addColorStop(0, "rgba(4,8,16,0)");
    v.addColorStop(1, `rgba(4,8,16,${(s.vignette / 100) * 0.92})`);
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, ow, oh);
    ctx.restore();
  }

  if (s.grain > 0) {
    const tile = getNoiseTile();
    if (tile) {
      const pattern = ctx.createPattern(tile, "repeat");
      if (pattern) {
        ctx.save();
        ctx.globalCompositeOperation = "overlay";
        ctx.globalAlpha = (s.grain / 100) * 0.5;
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, ow, oh);
        ctx.restore();
      }
    }
  }

  ctx.restore();
}

/** پوستر برند: پرتره روی زمینه سرمه‌ای همراه نشان اختصاصی */
export function renderPoster(
  img: HTMLImageElement | HTMLCanvasElement,
  s: PortraitSettings,
  width = 1080,
): HTMLCanvasElement {
  const base = document.createElement("canvas");
  renderPortrait(base, img, s, { width, backdrop: "navy" });

  const out = document.createElement("canvas");
  out.width = width;
  out.height = base.height;
  const ctx = out.getContext("2d");
  if (!ctx) return base;
  ctx.drawImage(base, 0, 0);

  const fade = ctx.createLinearGradient(0, out.height * 0.55, 0, out.height);
  fade.addColorStop(0, "rgba(11,18,32,0)");
  fade.addColorStop(1, "rgba(11,18,32,0.94)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, out.height * 0.5, out.width, out.height * 0.5);

  const u = out.width / 100;
  const mx = u * 8;
  const my = out.height - u * 22;
  const size = u * 12;

  ctx.save();
  ctx.translate(mx, my);
  ctx.strokeStyle = "rgba(233,197,46,0.6)";
  ctx.lineWidth = u * 0.22;
  roundedPath(ctx, size, size, size * 0.24);
  ctx.stroke();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = size * 0.062;
  ctx.strokeStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.moveTo(size * 0.28, size * 0.76);
  ctx.lineTo(size * 0.5, size * 0.24);
  ctx.lineTo(size * 0.72, size * 0.76);
  ctx.stroke();
  ctx.strokeStyle = "#E9C52E";
  ctx.beginPath();
  ctx.moveTo(size * 0.275, size * 0.55);
  ctx.lineTo(size * 0.725, size * 0.55);
  ctx.moveTo(size * 0.5, size * 0.55);
  ctx.lineTo(size * 0.5, size * 0.76);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 ${u * 5}px Sora, sans-serif`;
  ctx.direction = "ltr";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("AMIR TAHAN", mx + size + u * 4, my + size * 0.48);
  ctx.fillStyle = "#E9C52E";
  ctx.font = `600 ${u * 2.1}px Sora, sans-serif`;
  ctx.letterSpacing = `${u * 0.7}px`;
  ctx.fillText("REAL ESTATE & INVESTMENT ADVISOR", mx + size + u * 4, my + size * 0.86);
  ctx.restore();

  return out;
}
