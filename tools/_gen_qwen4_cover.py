#!/usr/bin/env python3
"""Cover for the 'Qwen4-35B-A3B Aboard Hermes' post.

Every number here is real, collected on 2026-12-03 on the same M4 Pro 48 GB
Mac that ran the Flint post:
  - /v1/models 200; the full local model path in the model list
  - plain chat: content "OK"; usage 24 in / 51 out / 75 total
  - tool call: finish_reason tool_calls; get_weather -> {"city": "Paris"};
    usage 174 in / 39 out / 213 total
  - Hermes: `OK`; exit 0; 3s; 2 messages (1 user, 0 tool calls)
  - model: 35B total / 3B active, 40 layers, 256 experts (8 routed + 1
    shared), 1,048,576 native context, 248,077 tokenizer vocab, 34.0 GB
    4-bit MLX
Palette matches the site: --color-abyss #0b1119, --color-gold #d9a648.
"""

import os
import subprocess
import textwrap

OUT_SVG = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "public",
    "images",
    "2026-12-03-qwen4-35b-a3b-hermes-hero.svg",
)
OUT_PNG = OUT_SVG[:-4] + ".png"

W, H = 1600, 1040
ABYSS = "#0b1119"
INK = "#101825"
GOLD = "#d9a648"
TEXT = "#e8e4da"
MUTED = "#8b93a3"
BLUE = "#5aa3d6"
GREEN = "#4fbf8f"


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


p = []
p.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
p.append(f'<rect width="{W}" height="{H}" fill="{ABYSS}"/>')

p.append(f'<g stroke="{INK}" stroke-width="1">')
for x in range(0, W, 80):
    p.append(f'<line x1="{x}" y1="0" x2="{x}" y2="{H}"/>')
for y in range(0, H, 80):
    p.append(f'<line x1="0" y1="{y}" x2="{W}" y2="{y}"/>')
p.append('</g>')

p.append(f'<rect x="0" y="0" width="{W}" height="6" fill="{GOLD}"/>')

# ---- header --------------------------------------------------------------
p.append(f'<text x="120" y="128" font-family="Menlo, monospace" font-size="25" '
         f'letter-spacing="6" fill="{MUTED}">LOCAL INFERENCE LOG · 2026-12-03</text>')

p.append(f'<text x="118" y="226" font-family="Georgia, serif" font-weight="bold" '
         f'font-size="76" fill="{TEXT}">Qwen4-35B-A3B</text>')
p.append(f'<text x="118" y="312" font-family="Georgia, serif" font-weight="bold" '
         f'font-size="76" fill="{TEXT}">Aboard Hermes</text>')
p.append(f'<rect x="120" y="344" width="360" height="4" fill="{GOLD}"/>')

sub = ("A 35B / 3B MoE in 4-bit MLX on a 48GB Mac — served, wired into Hermes, "
       "and verified with a tool call.")
p.append(f'<text font-family="Georgia, serif" font-size="28" fill="{MUTED}">')
for i, line in enumerate(textwrap.wrap(sub, 58)):
    p.append(f'<tspan x="120" y="{394 + i * 38}">{esc(line)}</tspan>')
p.append('</text>')

# ---- left: the model ------------------------------------------------------
LX = 120
HEADER_Y = 548
FIRST_Y = 620
ROW_DY = 48

p.append(f'<text x="{LX}" y="{HEADER_Y}" font-family="Menlo, monospace" font-size="23" '
         f'letter-spacing="3" fill="{MUTED}">THE MODEL</text>')

rows = [
    ("Total parameters", "35 B", TEXT),
    ("Active per token", "3 B", TEXT),
    ("Layers", "40", TEXT),
    ("Experts", "256 (8 routed + 1 shared)", TEXT),
    ("Native context", "1,048,576", TEXT),
    ("Tokenizer vocab", "248,077", BLUE),
    ("Weights", "34.0 GB (4-bit MLX)", GOLD),
]
for i, (label, value, color) in enumerate(rows):
    y = FIRST_Y + i * ROW_DY
    p.append(f'<text x="{LX}" y="{y}" font-family="Menlo, monospace" font-size="20" fill="{MUTED}">{esc(label)}</text>')
    p.append(f'<text x="400" y="{y}" font-family="Georgia, serif" font-size="24" fill="{color}">{esc(value)}</text>')

# ---- right: verified --------------------------------------------------------
RX = 1030
p.append(f'<text x="{RX}" y="{HEADER_Y}" font-family="Menlo, monospace" font-size="23" '
         f'letter-spacing="3" fill="{MUTED}">VERIFIED</text>')

right_rows = [
    ("/v1/models", "200", TEXT, None),
    ("Chat", "OK", BLUE, "24 in / 51 out / 75 total"),
    ("Tool call", "get_weather → Paris", GOLD, "174 in / 39 out / 213 total"),
    ("Hermes", "OK in 3s (exit 0)", GREEN, "1 user, 0 tool calls"),
]
for i, (label, value, color, subline) in enumerate(right_rows):
    y = FIRST_Y + i * 84
    p.append(f'<text x="{RX}" y="{y}" font-family="Menlo, monospace" font-size="20" fill="{MUTED}">{esc(label)}</text>')
    p.append(f'<text x="1210" y="{y}" font-family="Georgia, serif" font-size="24" fill="{color}">{esc(value)}</text>')
    if subline:
        p.append(f'<text x="1210" y="{y + 30}" font-family="Menlo, monospace" font-size="18" fill="{MUTED}">{esc(subline)}</text>')

# ---- footer ---------------------------------------------------------------
FOOT_Y = H - 72
p.append(f'<rect x="0" y="{FOOT_Y}" width="{W}" height="{H - FOOT_Y}" fill="{INK}"/>')
p.append(f'<text x="120" y="{FOOT_Y + 44}" font-family="Menlo, monospace" font-size="22" '
         f'fill="{MUTED}">M4 Pro · 48 GB unified · mlx-lm git main + Unsloth MoE patch</text>')
p.append(f'<text x="{W - 120}" y="{FOOT_Y + 44}" text-anchor="end" font-family="Georgia, serif" '
         f'font-size="24" fill="{GOLD}">danielkliewer.com</text>')

p.append('</svg>')

with open(OUT_SVG, "w") as f:
    f.write("\n".join(p))

r = subprocess.run(
    ["rsvg-convert", "-w", str(W), "-h", str(H), "-o", OUT_PNG, OUT_SVG],
    capture_output=True,
    text=True,
)
print("rsvg exit", r.returncode, r.stderr[:400])
print("png:", OUT_PNG, os.path.getsize(OUT_PNG), "bytes")