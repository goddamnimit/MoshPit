// Shared look for the still pictures and reel headers.
import { SITE_URL } from "../../website/video/js/timeline.js";
export { SITE_URL };

export const css = (origin, width, height) => `<style>
*{box-sizing:border-box;margin:0}
body{width:${width}px;height:${height}px;overflow:hidden;position:relative;background:#0D0D0F;color:#F4F1EE;font-family:system-ui,-apple-system,sans-serif}
.h1{font-weight:800;letter-spacing:-.045em;line-height:1.02}.h1 em{font-style:normal;color:#FF3B59}
.sub{font-weight:500;color:#AAA5B1;line-height:1.4}.sub b{color:#F4F1EE;font-weight:700}
.label{display:inline-block;padding:12px 28px;border-radius:100px;border:2px solid rgba(255,59,89,.5);background:#221016;color:#FF3B59;font:600 25px 'SF Mono',Menlo,monospace;letter-spacing:.1em;text-transform:uppercase}
.pill{display:inline-block;padding:24px 50px;border-radius:100px;background:#FF3B59;color:#fff;font-weight:700}
.mono{font-family:'SF Mono',Menlo,monospace}.mono:empty{display:none}
.glow{position:absolute;left:50%;width:1500px;height:1500px;transform:translate(-50%,-50%);background:radial-gradient(circle,rgba(255,59,89,.26),rgba(255,59,89,0) 65%)}
.sq{position:absolute;background:#FF3B59}
</style>`;

/** Scattered macroblocks, placed the same way every time. */
export function blocks(width, height, count = 38, seed = 5) {
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: count }, () => {
    const s = [12, 24, 48, 72][Math.floor(random() * 4)];
    const edge = random() < 0.5 ? random() * 0.14 : 0.86 + random() * 0.14;
    return `<i class="sq" style="left:${Math.round(edge * width)}px;top:${Math.round(random() * height)}px;width:${s * (random() < 0.15 ? 3 : 1)}px;height:${s}px;opacity:${(0.07 + random() * 0.25).toFixed(2)};background:${random() < 0.7 ? "#FF3B59" : "#F4F1EE"}"></i>`;
  }).join("");
}

export const sign = (origin, size = 46) => `<span style="display:inline-flex;align-items:center;gap:18px;font-weight:800;font-size:${size}px;letter-spacing:-.03em"><img src="${origin}/img/icon.png" style="width:${size * 1.35}px;height:${size * 1.35}px;border-radius:${size * 0.3}px">MoshPit</span>`;
export const photo = (origin, name, style) => `<img src="${origin}/__work/still-${name}.png" style="display:block;${style};-webkit-mask-image:radial-gradient(ellipse 62% 62% at center,#000 76%,transparent 100%)">`;
