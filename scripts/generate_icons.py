#!/usr/bin/env python3
"""
Generates Say-AI app icons for iOS and Android.
Design: ink (#1A1814) background, accent (#E8553A) mic/wave shape, white "S·AI" mark.
"""
import os
import math
from PIL import Image, ImageDraw

# ── Brand colours ────────────────────────────────────────────────────────────
BG       = (26, 24, 20)       # colors.ink  #1A1814
ACCENT   = (232, 85, 58)      # colors.accent #E8553A
ACCENT2  = (196, 61, 36)      # darker accent for gradient effect
WHITE    = (255, 255, 255)
CREAM    = (245, 240, 232)     # colors.cream

def draw_icon(size: int) -> Image.Image:
    """Draw one square icon at `size` × `size` px."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    s = size

    # ── Background rounded rect ──────────────────────────────────────────────
    radius = s * 0.22
    d.rounded_rectangle([0, 0, s, s], radius=radius, fill=BG)

    # ── Orange glow circle (background halo) ────────────────────────────────
    cx, cy = s * 0.5, s * 0.46
    glow_r = s * 0.30
    glow_box = [cx - glow_r, cy - glow_r, cx + glow_r, cy + glow_r]
    # Soft glow layers
    for i in range(6, 0, -1):
        alpha = int(30 + i * 8)
        gr = glow_r + (6 - i) * s * 0.02
        gb = [cx - gr, cy - gr, cx + gr, cy + gr]
        glow_color = (*ACCENT, alpha)
        d.ellipse(gb, fill=glow_color)

    # ── Microphone body ──────────────────────────────────────────────────────
    mic_w  = s * 0.18
    mic_h  = s * 0.28
    mic_x  = cx - mic_w / 2
    mic_y  = cy - mic_h * 0.6
    mic_r  = mic_w * 0.5
    d.rounded_rectangle(
        [mic_x, mic_y, mic_x + mic_w, mic_y + mic_h],
        radius=mic_r,
        fill=WHITE,
    )

    # ── Mic arc (stand) ──────────────────────────────────────────────────────
    arc_r     = s * 0.155
    arc_thick = s * 0.038
    arc_top   = cy - mic_h * 0.05
    arc_box   = [cx - arc_r, arc_top - arc_r, cx + arc_r, arc_top + arc_r]
    # Draw arc as a thick semi-circle using multiple lines
    for i in range(0, 181, 4):
        angle = math.radians(i)
        x1 = cx + (arc_r - arc_thick) * math.cos(angle)
        y1 = arc_top - (arc_r - arc_thick) * math.sin(angle)
        x2 = cx + arc_r * math.cos(angle)
        y2 = arc_top - arc_r * math.sin(angle)
        lw = max(1, int(s * 0.012))
        d.line([x1, y1, x2, y2], fill=WHITE, width=lw)

    # Mic stand vertical line
    stem_x    = cx
    stem_top  = arc_top + arc_r * 0.02
    stem_bot  = arc_top + arc_r + s * 0.045
    stem_w    = max(1, int(s * 0.038))
    d.line([stem_x, stem_top, stem_x, stem_bot], fill=WHITE, width=stem_w)

    # Mic stand horizontal base
    base_w = arc_r * 0.85
    base_y = stem_bot
    base_thick = max(1, int(s * 0.038))
    d.line([cx - base_w, base_y, cx + base_w, base_y], fill=WHITE, width=base_thick)

    # ── Three sound wave arcs (left side) ───────────────────────────────────
    wave_cx   = cx
    wave_cy   = cy - mic_h * 0.05
    for i, (wave_r, alpha) in enumerate([(0.34, 200), (0.41, 140), (0.48, 80)]):
        wr = s * wave_r
        wbox = [wave_cx - wr, wave_cy - wr, wave_cx + wr, wave_cy + wr]
        # Left arc: 120°–240° (pointing left)
        lw = max(1, int(s * 0.025))
        # Draw arc segment manually
        for angle_deg in range(120, 241, 3):
            angle = math.radians(angle_deg)
            px = wave_cx + wr * math.cos(angle)
            py = wave_cy - wr * math.sin(angle)
            angle2 = math.radians(angle_deg + 3)
            px2 = wave_cx + wr * math.cos(angle2)
            py2 = wave_cy - wr * math.sin(angle2)
            arc_color = (*ACCENT, alpha)
            d.line([px, py, px2, py2], fill=arc_color, width=lw)
        # Right arc: -60°–60° (pointing right)
        for angle_deg in range(-60, 61, 3):
            angle = math.radians(angle_deg)
            px = wave_cx + wr * math.cos(angle)
            py = wave_cy - wr * math.sin(angle)
            angle2 = math.radians(angle_deg + 3)
            px2 = wave_cx + wr * math.cos(angle2)
            py2 = wave_cy - wr * math.sin(angle2)
            arc_color = (*ACCENT, alpha)
            d.line([px, py, px2, py2], fill=arc_color, width=lw)

    # ── Accent dot (bottom-right branding mark) ──────────────────────────────
    dot_r = s * 0.055
    dot_cx = cx + s * 0.20
    dot_cy = cy + s * 0.30
    d.ellipse([dot_cx - dot_r, dot_cy - dot_r, dot_cx + dot_r, dot_cy + dot_r], fill=ACCENT)

    return img


def save_png(img: Image.Image, path: str):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, "PNG")
    print(f"  ✓  {path}")


def generate_ios(base_dir: str):
    """Generate all required iOS icon sizes."""
    specs = [
        # (size_px, scale, usage)
        (20, 1), (20, 2), (20, 3),
        (29, 1), (29, 2), (29, 3),
        (40, 1), (40, 2), (40, 3),
        (60, 2), (60, 3),
        (76, 1), (76, 2),
        (83, 2),   # 83.5@2x iPad Pro — use 167
        (1024, 1),
    ]
    icon_dir = os.path.join(base_dir, "ios", "MurmurApp", "Images.xcassets",
                            "AppIcon.appiconset")
    os.makedirs(icon_dir, exist_ok=True)

    contents = {"images": [], "info": {"version": 1, "author": "xcode"}}
    sizes_done = set()

    for pt, scale in specs:
        px = pt * scale if pt != 83 else 167
        if px in sizes_done:
            continue
        sizes_done.add(px)
        filename = f"Icon-{px}.png"
        img = draw_icon(px)
        # iOS icons must be non-transparent (no alpha)
        bg = Image.new("RGB", img.size, BG)
        bg.paste(img, mask=img.split()[3])
        save_png(bg, os.path.join(icon_dir, filename))

    # Generate Contents.json
    icon_entries = [
        # idiom, size_pt, scale, px
        ("iphone", 20, "2x", 40),
        ("iphone", 20, "3x", 60),
        ("iphone", 29, "2x", 58),
        ("iphone", 29, "3x", 87),
        ("iphone", 40, "2x", 80),
        ("iphone", 40, "3x", 120),
        ("iphone", 60, "2x", 120),
        ("iphone", 60, "3x", 180),
        ("ipad",   20, "1x", 20),
        ("ipad",   20, "2x", 40),
        ("ipad",   29, "1x", 29),
        ("ipad",   29, "2x", 58),
        ("ipad",   40, "1x", 40),
        ("ipad",   40, "2x", 80),
        ("ipad",   76, "1x", 76),
        ("ipad",   76, "2x", 152),
        ("ipad",   83, "2x", 167),
        ("ios-marketing", 1024, "1x", 1024),
    ]

    # Generate the missing sizes
    extra_sizes = {58, 87, 120, 152, 167, 180}
    for px in extra_sizes:
        if px not in sizes_done:
            filename = f"Icon-{px}.png"
            img = draw_icon(px)
            bg = Image.new("RGB", img.size, BG)
            bg.paste(img, mask=img.split()[3])
            save_png(bg, os.path.join(icon_dir, filename))
            sizes_done.add(px)

    import json
    contents_data = {
        "images": [
            {
                "idiom": idiom,
                "size": f"{size}x{size}",
                "scale": scale,
                "filename": f"Icon-{px}.png",
            }
            for idiom, size, scale, px in icon_entries
        ],
        "info": {"version": 1, "author": "xcode"},
    }
    contents_path = os.path.join(icon_dir, "Contents.json")
    with open(contents_path, "w") as f:
        json.dump(contents_data, f, indent=2)
    print(f"  ✓  {contents_path}")


def generate_android(base_dir: str):
    """Generate Android mipmap icons (legacy + adaptive)."""
    densities = {
        "mipmap-mdpi":    48,
        "mipmap-hdpi":    72,
        "mipmap-xhdpi":   96,
        "mipmap-xxhdpi":  144,
        "mipmap-xxxhdpi": 192,
    }
    res_dir = os.path.join(base_dir, "android", "app", "src", "main", "res")

    for folder, px in densities.items():
        img = draw_icon(px)
        # Android launcher icons support transparency in newer versions but
        # traditional ic_launcher should have opaque background.
        bg = Image.new("RGBA", img.size, (*BG, 255))
        bg.paste(img, mask=img.split()[3])

        # ic_launcher.png
        save_png(bg, os.path.join(res_dir, folder, "ic_launcher.png"))
        # ic_launcher_round.png (circular crop)
        round_img = Image.new("RGBA", img.size, (0, 0, 0, 0))
        mask = Image.new("L", img.size, 0)
        ImageDraw.Draw(mask).ellipse([0, 0, px, px], fill=255)
        round_img.paste(bg, mask=mask)
        round_bg = Image.new("RGBA", img.size, (*BG, 255))
        round_bg.paste(round_img, mask=round_img.split()[3])
        save_png(round_bg, os.path.join(res_dir, folder, "ic_launcher_round.png"))

    # Adaptive icon foreground (just the mic/wave on transparent)
    for folder, px in densities.items():
        fg = draw_icon(px)
        save_png(fg, os.path.join(res_dir, folder, "ic_launcher_foreground.png"))

    # Adaptive icon background colour XML
    values_dir = os.path.join(res_dir, "values")
    os.makedirs(values_dir, exist_ok=True)
    ic_bg_xml = os.path.join(res_dir, "mipmap-anydpi-v26", "ic_launcher.xml")
    os.makedirs(os.path.dirname(ic_bg_xml), exist_ok=True)
    with open(ic_bg_xml, "w") as f:
        f.write("""<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
""")
    round_xml = os.path.join(res_dir, "mipmap-anydpi-v26", "ic_launcher_round.xml")
    with open(round_xml, "w") as f:
        f.write("""<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
""")
    colors_xml = os.path.join(values_dir, "colors.xml")
    with open(colors_xml, "w") as f:
        f.write("""<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#1A1814</color>
</resources>
""")
    print(f"  ✓  Android adaptive icon XMLs written")


if __name__ == "__main__":
    base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    print("\n── iOS icons ──────────────────────────────────────")
    generate_ios(base)
    print("\n── Android icons ──────────────────────────────────")
    generate_android(base)
    print("\n✅  Done! Rebuild the app to apply icons.\n")
