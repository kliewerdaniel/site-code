#!/usr/bin/env python3
"""Generate the Qwen4-35B-A3B / Hermes hero image.

2026-12-03 -> 2026-12-04: the cover now tells the whole story: the model,
the 49,643-token Metal OOM, the 4-bit KV / 1 GB prompt-cache fix, and the
44,573-token HTTP 200 stress test.
"""
import os
from PIL import Image, ImageDraw, ImageFont

W, H = 1600, 1040
M = 120
FOOT_Y = 968

ABYSS = "#0b1119"
INK = "#111a26"
GOLD = "#d9a648"
TEXT = "#e8e2d4"
MUTED = "#8b98a8"
BLUE = "#5aa3d6"
GREEN = "#7fd1a6"

FONT = "/System/Library/Fonts/Avenir Next.ttc"
MONO = "/System/Library/Fonts/Menlo.ttc"

HEADER = "LOCAL INFERENCE LOG · 2026-12-03 to 2026-12-04"
SUB_TITLE = (
    "A 35B / 3B MoE in 4-bit MLX on a 48GB Mac — served, wired into Hermes, "
    "hit a Metal OOM on 49,643 tokens, and fixed with a 4-bit KV cache."
)
FOOT_LEFT = "M4 Pro · 48 GB · 4-bit KV · 1 GB prompt cache · mlx-lm + Unsloth patch"

LEFT_ROWS = [
    ("Total parameters", "35 B"),
    ("Active per token", "~3 B (35B-A3B MoE)"),
    ("Layers", "40"),
    ("Experts", "256 (8 routed + 1 shared)"),
    ("Native context", "1,048,576"),
    ("Tokenizer vocab", "248,077"),
    ("Weights", "34.0 GB (4-bit MLX)"),
]

RIGHT_HEADER = "THE OUTAGE / FIX"
RIGHT_LINES = [
    ("49,643-token prompt", MUTED, 20),
    ("Metal OOM / thread died", GOLD, 22),
    ("4-bit KV + 1 GB cache", MUTED, 20),
    ("44,573-token prompt", MUTED, 20),
    ("HTTP 200 in 61.7s", GREEN, 22),
    ("0 OOM in the new log", MUTED, 18),
]
VERDICT = "The setup is sound; the memory contract was missing."


def font(size):
    return ImageFont.truetype(FONT, size)


def mono(size):
    return ImageFont.truetype(MONO, size)


def small(size=20):
    return ImageFont.truetype(FONT, size)


def wrap(text, width):
    words, lines, line = text.split(), [], ""
    for word in words:
        candidate = f"{line} {word}".strip()
        if len(candidate) <= width:
            line = candidate
        else:
            lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def draw(path):
    img = Image.new("RGB", (W, H), ABYSS)
    d = ImageDraw.Draw(img)

    d.text((M, 120), HEADER, font=small(25), fill=MUTED, spacing=4)
    d.text((M, 250), "Qwen4-35B-A3B", font=font(92), fill=TEXT, spacing=2)
    d.text((M, 350), "/ Aboard Hermes", font=font(92), fill=GOLD, spacing=2)
    d.multiline_text(
        (M, 394),
        "\n".join(wrap(SUB_TITLE, 52)),
        font=font(36),
        fill=TEXT,
        spacing=10,
    )

    d.text((M, 548), "THE MODEL", font=small(20), fill=MUTED, spacing=4)
    y = 620
    for label, value in LEFT_ROWS:
        d.text((M, y), label, font=small(20), fill=MUTED, spacing=2)
        d.text((M + 300, y), value, font=font(22), fill=TEXT, spacing=2)
        y += 48

    d.text((1030, 548), RIGHT_HEADER, font=small(20), fill=MUTED, spacing=4)
    y = 600
    for line, color, size in RIGHT_LINES:
        d.text((1030, y), line, font=font(size), fill=color, spacing=2)
        y += 36

    d.text((1030, 850), "THE VERDICT", font=small(20), fill=MUTED, spacing=4)
    d.multiline_text(
        (1030, 884),
        "\n".join(wrap(VERDICT, 48)),
        font=font(16),
        fill=TEXT,
        spacing=6,
    )

    d.line((M, FOOT_Y, W - M, FOOT_Y), fill=INK, width=2)
    d.text((M, FOOT_Y + 44), FOOT_LEFT, font=mono(22), fill=MUTED, spacing=2)
    d.text((W - M, FOOT_Y + 44), "danielkliewer.com", font=mono(22), fill=MUTED, spacing=2, anchor="ra")
    img.save(path)


def esc(text):
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def write_svg(path):
    out = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
        f'<rect width="{W}" height="{H}" fill="{ABYSS}"/>',
        f'<text x="{M}" y="140" font-family="Avenir Next, DejaVu Sans, sans-serif" font-size="25" fill="{MUTED}">{esc(HEADER)}</text>',
        f'<text x="{M}" y="320" font-family="Avenir Next, DejaVu Sans, sans-serif" font-size="92" fill="{TEXT}">Qwen4-35B-A3B</text>',
        f'<text x="{M}" y="420" font-family="Avenir Next, DejaVu Sans, sans-serif" font-size="92" fill="{GOLD}">/ Aboard Hermes</text>',
    ]
    for i, line in enumerate(wrap(SUB_TITLE, 52)):
        out.append(
            f'<text x="{M}" y="{470 + i * 44}" font-family="Avenir Next, DejaVu Sans, sans-serif" '
            f'font-size="36" fill="{TEXT}">{esc(line)}</text>'
        )

    out.append(f'<text x="{M}" y="568" font-family="Avenir Next, DejaVu Sans, sans-serif" font-size="20" fill="{MUTED}">THE MODEL</text>')
    y = 620
    for label, value in LEFT_ROWS:
        out.append(f'<text x="{M}" y="{y + 20}" font-family="Avenir Next, DejaVu Sans, sans-serif" font-size="20" fill="{MUTED}">{esc(label)}</text>')
        out.append(f'<text x="{M + 300}" y="{y + 20}" font-family="Avenir Next, DejaVu Sans, sans-serif" font-size="22" fill="{TEXT}">{esc(value)}</text>')
        y += 48

    out.append(f'<text x="1030" y="568" font-family="Avenir Next, DejaVu Sans, sans-serif" font-size="20" fill="{MUTED}">{esc(RIGHT_HEADER)}</text>')
    y = 600
    for line, color, size in RIGHT_LINES:
        out.append(f'<text x="1030" y="{y + 20}" font-family="Avenir Next, DejaVu Sans, sans-serif" font-size="{size}" fill="{color}">{esc(line)}</text>')
        y += 36

    out.append(f'<text x="1030" y="850" font-family="Avenir Next, DejaVu Sans, sans-serif" font-size="20" fill="{MUTED}">THE VERDICT</text>')
    for i, line in enumerate(wrap(VERDICT, 48)):
        out.append(f'<text x="1030" y="{884 + i * 20}" font-family="Avenir Next, DejaVu Sans, sans-serif" font-size="16" fill="{TEXT}">{esc(line)}</text>')

    out.append(f'<line x1="{M}" y1="{FOOT_Y}" x2="{W - M}" y2="{FOOT_Y}" stroke="{INK}" stroke-width="2"/>')
    out.append(f'<text x="{M}" y="{FOOT_Y + 44}" font-family="DejaVu Sans Mono, monospace" font-size="22" fill="{MUTED}">{esc(FOOT_LEFT)}</text>')
    out.append(f'<text x="{W - M}" y="{FOOT_Y + 44}" text-anchor="end" font-family="DejaVu Sans Mono, monospace" font-size="22" fill="{MUTED}">danielkliewer.com</text>')
    out.append("</svg>")
    open(path, "w").write("\n".join(out))


def write():
    png = "public/images/2026-12-03-qwen4-35b-a3b-hermes-hero.png"
    svg = "public/images/2026-12-03-qwen4-35b-a3b-hermes-hero.svg"
    draw(png)
    write_svg(svg)
    print(f"wrote {png} ({os.path.getsize(png)} bytes)")
    print(f"wrote {svg} ({os.path.getsize(svg)} bytes)")


if __name__ == "__main__":
    write()