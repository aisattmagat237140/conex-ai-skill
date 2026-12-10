"""Pull a brand's real colours out of its own files (logo, brand sheet, product photo, site screenshot).

Usage:
  python -I .claude/skills/conex-ai/scripts/brand_palette.py <out_dir> <image> [<image> ...] [--k 8]

Writes <out_dir>/palette.json and <out_dir>/palette.png (a swatch sheet to show the user).
For each colour found: hex, share of the opaque pixels, whether it is a neutral or a chromatic
brand hue, WCAG contrast against white and near-black, and two derived shades (a lighter glow
and a darker deep) made from that same hue - never a new hue.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont


def srgb_to_lin(c):
    c = c / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def luminance(rgb):
    r, g, b = srgb_to_lin(np.array(rgb, dtype=float))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b):
    la, lb = luminance(a), luminance(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def to_lab(rgb):
    lin = srgb_to_lin(np.asarray(rgb, dtype=float))
    m = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = lin @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def saturation(rgb):
    mx, mn = max(rgb) / 255, min(rgb) / 255
    return 0.0 if mx == 0 else (mx - mn) / mx


def hexof(rgb):
    return "#{:02X}{:02X}{:02X}".format(*[int(round(v)) for v in rgb])


def mix(rgb, target, t):
    return [a + (b - a) * t for a, b in zip(rgb, target)]


def load_pixels(paths):
    px = []
    for p in paths:
        im = Image.open(p).convert("RGBA")
        im.thumbnail((600, 600))
        a = np.asarray(im).reshape(-1, 4)
        px.append(a[a[:, 3] > 200][:, :3])  # opaque ink only; logos on transparency drop their background
    return np.concatenate(px).astype(np.uint8)


def main():
    args = sys.argv[1:]
    k = 8
    if "--k" in args:
        i = args.index("--k")
        k = int(args[i + 1])
        del args[i : i + 2]
    if len(args) < 2:
        print(__doc__)
        sys.exit(1)
    out = Path(args[0])
    out.mkdir(parents=True, exist_ok=True)
    px = load_pixels(args[1:])

    # Median-cut quantise, then merge clusters that are visually the same colour (Lab distance < 10)
    q = Image.fromarray(px.reshape(1, -1, 3)).quantize(colors=k * 2, method=Image.Quantize.MEDIANCUT)
    pal = np.array(q.getpalette()[: k * 2 * 3]).reshape(-1, 3)
    counts = np.bincount(np.asarray(q).ravel(), minlength=len(pal))
    clusters = []
    for idx in np.argsort(-counts):
        if counts[idx] == 0:
            continue
        rgb, n = pal[idx].astype(float), counts[idx]
        lab = to_lab(rgb)
        for c in clusters:
            if np.linalg.norm(c["lab"] - lab) < 10:
                c["rgb"] = (c["rgb"] * c["n"] + rgb * n) / (c["n"] + n)
                c["n"] += n
                c["lab"] = to_lab(c["rgb"])
                break
        else:
            clusters.append({"rgb": rgb, "n": n, "lab": lab})

    total = sum(c["n"] for c in clusters)
    white, ink = (255, 255, 255), (11, 11, 11)
    colours = []
    for c in sorted(clusters, key=lambda c: -c["n"])[:k]:
        rgb = c["rgb"]
        share = c["n"] / total
        if share < 0.01:
            continue
        chroma = saturation(rgb) > 0.25 and 40 < max(rgb) and min(rgb) < 235
        colours.append(
            {
                "hex": hexof(rgb),
                "share": round(share, 3),
                "kind": "brand-hue" if chroma else "neutral",
                "contrast_on_white": round(contrast(rgb, white), 2),
                "contrast_on_ink": round(contrast(rgb, ink), 2),
                "derived_glow": hexof(mix(rgb, white, 0.45)) if chroma else None,
                "derived_deep": hexof(mix(rgb, (0, 0, 0), 0.45)) if chroma else None,
            }
        )

    (out / "palette.json").write_text(json.dumps({"sources": args[1:], "colours": colours}, indent=2))

    # Swatch sheet
    w, h = 220, 260
    sheet = Image.new("RGB", (w * max(1, len(colours)), h), (245, 245, 245))
    d = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("arial.ttf", 18)
    except OSError:
        font = ImageFont.load_default()
    for i, c in enumerate(colours):
        x = i * w
        d.rectangle([x, 0, x + w, 160], fill=c["hex"])
        if c["derived_glow"]:
            d.rectangle([x, 160, x + w // 2, 190], fill=c["derived_glow"])
            d.rectangle([x + w // 2, 160, x + w, 190], fill=c["derived_deep"])
        d.text((x + 10, 198), f'{c["hex"]}  {c["share"]*100:.0f}%', fill=(20, 20, 20), font=font)
        d.text((x + 10, 224), f'{c["kind"]}  w{c["contrast_on_white"]}', fill=(90, 90, 90), font=font)
    sheet.save(out / "palette.png")

    for c in colours:
        print(f'{c["hex"]}  {c["share"]*100:5.1f}%  {c["kind"]:9s}  on-white {c["contrast_on_white"]:5.2f}  on-ink {c["contrast_on_ink"]:5.2f}')
    print(f"wrote {out / 'palette.json'} and {out / 'palette.png'}")


if __name__ == "__main__":
    main()
