#!/usr/bin/env python3
"""Generate pixel-art OpenClaw-matched ClawdOS icon, dual-theme hero banner, and architecture diagram."""

import os

ROOT = "/Users/claude/repos/jarvis-md"
OUT = os.path.join(ROOT, "assets")
os.makedirs(OUT, exist_ok=True)

FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Helvetica, Arial, sans-serif"
MONO = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"

# 16x16 Pixel-Art Lobster faithful to official OpenClaw silhouette & palette:
# Legend:
#   . = transparent
#   h = #ff7a7a (bright specular coral highlight)
#   r = #ff4d4d (OpenClaw primary coral red)
#   m = #dc2626 (mid crimson)
#   d = #991b1b (OpenClaw deep shadow crimson)
#   k = #050810 (OpenClaw obsidian eye)
#   c = #00e5cc (OpenClaw electric cyan-mint eye glint)
LOBSTER_GRID = [
    "...r........r...",
    "....r......r....",
    ".....hrrrrh.....",
    "....hrrrrrrh....",
    "...hrrrrrrrrd...",
    "..r.rkcrrcrk.r..",
    ".rr.rkkrrkkr.rr.",
    ".rr.rrrrrrrr.rr.",
    ".md.rmmmmmmd.dm.",
    "..m..rmmmmd..m..",
    ".....rmmmmd.....",
    ".....dmmmmdd....",
    "......dddd......",
    ".....dd..dd.....",
    ".....dd..dd.....",
    "................",
]

PALETTE = {
    "h": "#ff7a7a",
    "r": "#ff4d4d",
    "m": "#dc2626",
    "d": "#991b1b",
    "k": "#050810",
    "c": "#00e5cc",
}


def render_pixel_lobster(ox: float, oy: float, px: float) -> str:
    rects = []
    for y, row in enumerate(LOBSTER_GRID):
        for x, ch in enumerate(row):
            if ch in PALETTE:
                # Slight overlap (+0.2) prevents subpixel hairlines between pixels
                rects.append(
                    f'    <rect x="{ox + x * px:.1f}" y="{oy + y * px:.1f}" '
                    f'width="{px + 0.25:.2f}" height="{px + 0.25:.2f}" fill="{PALETTE[ch]}"/>'
                )
    return "\n".join(rects)


def build_icon() -> str:
    pixels = render_pixel_lobster(16, 18, 6)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128" role="img" aria-label="ClawdOS Pixel Lobster Icon">
  <defs>
    <radialGradient id="iconGlow" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#ff4d4d" stop-opacity="0.30"/>
      <stop offset="65%" stop-color="#00e5cc" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#0b0d12" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect x="0" y="0" width="128" height="128" rx="28" fill="#0b0d12"/>
  <rect x="0" y="0" width="128" height="128" rx="28" fill="url(#iconGlow)"/>
  <rect x="1" y="1" width="126" height="126" rx="27" fill="none" stroke="#272c38" stroke-width="2"/>
  <g shape-rendering="crispEdges">
{pixels}
  </g>
</svg>
'''


def build_hero(theme: str) -> str:
    dark = theme == "dark"
    bg = "#0d1117" if dark else "#fafafa"
    border = "#262c36" if dark else "#e4e4e7"
    title_fg = "#f8fafc" if dark else "#09090b"
    sub_fg = "#a1a1aa" if dark else "#52525b"
    chip_bg = "#161b22" if dark else "#ffffff"
    chip_border = "#2b323d" if dark else "#e4e4e7"
    chip_fg = "#e4e4e7" if dark else "#27272a"
    tile_bg = "#090b10" if dark else "#11131a"
    tile_border = "#2e3542" if dark else "#27272a"
    grid_line = "#1e2430" if dark else "#eceef2"
    glow_op = "0.26" if dark else "0.14"

    # Subtle pixel-grid background texture on right side
    grid_lines = []
    for gx in range(28, 900, 28):
        grid_lines.append(f'    <line x1="{gx}" y1="0" x2="{gx}" y2="264" stroke="{grid_line}" stroke-width="1" opacity="0.45"/>')
    for gy in range(28, 264, 28):
        grid_lines.append(f'    <line x1="0" y1="{gy}" x2="900" y2="{gy}" stroke="{grid_line}" stroke-width="1" opacity="0.45"/>')

    pixels = render_pixel_lobster(54, 62, 8.5)

    chips = [
        ("Per-User Workspaces", 232, 148),
        ("SSE Streaming", 390, 114),
        ("Telegram + Web", 514, 122),
        ("800+ Tool Integrations", 646, 158),
    ]
    chip_svg = []
    for label, cx, cw in chips:
        chip_svg.append(
            f'  <rect x="{cx}" y="196" width="{cw}" height="28" rx="8" fill="{chip_bg}" stroke="{chip_border}"/>\n'
            f'  <text x="{cx + cw / 2:.1f}" y="214" text-anchor="middle" font-family="{MONO}" font-size="11.5" font-weight="600" fill="{chip_fg}">{label}</text>'
        )

    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="900" height="264" viewBox="0 0 900 264" role="img" aria-label="ClawdOS Open-Source Control Plane for OpenClaw">
  <defs>
    <radialGradient id="redGlow" cx="14%" cy="50%" r="48%">
      <stop offset="0%" stop-color="#ff4d4d" stop-opacity="{glow_op}"/>
      <stop offset="55%" stop-color="#991b1b" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="{bg}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="cyanGlow" cx="85%" cy="18%" r="40%">
      <stop offset="0%" stop-color="#00e5cc" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="{bg}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="heroFrame">
      <rect x="0.5" y="0.5" width="899" height="263" rx="20"/>
    </clipPath>
  </defs>

  <rect x="0.5" y="0.5" width="899" height="263" rx="20" fill="{bg}" stroke="{border}"/>
  <g clip-path="url(#heroFrame)">
{chr(10).join(grid_lines)}
    <rect x="0" y="0" width="900" height="264" fill="url(#redGlow)"/>
    <rect x="0" y="0" width="900" height="264" fill="url(#cyanGlow)"/>
  </g>

  <!-- Pixel Lobster Mascot Tile -->
  <rect x="36" y="44" width="172" height="172" rx="28" fill="{tile_bg}" stroke="{tile_border}" stroke-width="1.5"/>
  <g shape-rendering="crispEdges">
{pixels}
  </g>

  <!-- Status Pill -->
  <rect x="232" y="44" width="234" height="26" rx="13" fill="{chip_bg}" stroke="{chip_border}"/>
  <circle cx="247" cy="57" r="4" fill="#00e5cc"/>
  <text x="259" y="61" font-family="{MONO}" font-size="11.5" font-weight="600" fill="{chip_fg}">OPENCLAW RUNTIME · MIT</text>

  <!-- Brand Title -->
  <text x="232" y="120" font-family="{FONT}" font-size="48" font-weight="850" letter-spacing="-1.4" fill="{title_fg}">Clawd<tspan fill="#ff4d4d">OS</tspan></text>

  <!-- Tagline -->
  <text x="232" y="152" font-family="{FONT}" font-size="17" font-weight="500" fill="{sub_fg}">Open-source, self-hosted control plane and multi-tenant</text>
  <text x="232" y="175" font-family="{FONT}" font-size="17" font-weight="500" fill="{sub_fg}">agent runtime for OpenClaw.</text>

  <!-- Feature Chips -->
{chr(10).join(chip_svg)}

  <!-- Top-right domain pill -->
  <rect x="762" y="44" width="104" height="26" rx="13" fill="{chip_bg}" stroke="{chip_border}"/>
  <text x="814" y="61" text-anchor="middle" font-family="{MONO}" font-size="11.5" font-weight="600" fill="#ff4d4d">clawdos.com</text>
</svg>
'''


def build_arch(theme: str) -> str:
    dark = theme == "dark"
    bg = "#0d1117" if dark else "#fafafa"
    box_bg = "#141922" if dark else "#ffffff"
    border = "#262c36" if dark else "#e4e4e7"
    title_fg = "#f8fafc" if dark else "#09090b"
    sub_fg = "#94a3b8" if dark else "#52525b"
    line_fg = "#475569" if dark else "#94a3b8"
    red = "#ff4d4d"
    cyan = "#00e5cc" if dark else "#0d9488"

    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="900" height="316" viewBox="0 0 900 316" role="img" aria-label="ClawdOS System Architecture">
  <defs>
    <marker id="arrRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0 1 L10 5 L0 9 z" fill="{red}"/>
    </marker>
    <marker id="arrCyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0 1 L10 5 L0 9 z" fill="{cyan}"/>
    </marker>
    <marker id="arrMuted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0 1 L10 5 L0 9 z" fill="{line_fg}"/>
    </marker>
  </defs>

  <rect x="0.5" y="0.5" width="899" height="315" rx="18" fill="{bg}" stroke="{border}"/>
  <text x="28" y="34" font-family="{MONO}" font-size="11.5" font-weight="700" letter-spacing="1.2" fill="{sub_fg}">SYSTEM ARCHITECTURE</text>

  <!-- Column 1: Channels -->
  <rect x="28" y="56" width="184" height="84" rx="14" fill="{box_bg}" stroke="{border}"/>
  <rect x="28" y="72" width="3.5" height="52" rx="2" fill="{cyan}"/>
  <text x="46" y="88" font-family="{FONT}" font-size="15" font-weight="700" fill="{title_fg}">Web Chat &amp; Admin</text>
  <text x="46" y="108" font-family="{MONO}" font-size="11" fill="{sub_fg}">SSE Streaming UI</text>
  <text x="46" y="124" font-family="{MONO}" font-size="11" fill="{sub_fg}">/chat · /admin</text>

  <rect x="28" y="160" width="184" height="84" rx="14" fill="{box_bg}" stroke="{border}"/>
  <rect x="28" y="176" width="3.5" height="52" rx="2" fill="{cyan}"/>
  <text x="46" y="192" font-family="{FONT}" font-size="15" font-weight="700" fill="{title_fg}">Telegram Channels</text>
  <text x="46" y="212" font-family="{MONO}" font-size="11" fill="{sub_fg}">User Bots &amp; Webhooks</text>
  <text x="46" y="228" font-family="{MONO}" font-size="11" fill="{sub_fg}">Master Claw Admin Bot</text>

  <!-- Arrows Col 1 -> Col 2 -->
  <path d="M212 98 H266" stroke="{cyan}" stroke-width="2" marker-end="url(#arrCyan)"/>
  <path d="M212 202 H242 V132 H266" fill="none" stroke="{cyan}" stroke-width="2" marker-end="url(#arrCyan)"/>

  <!-- Column 2: Control Plane + Data -->
  <rect x="272" y="56" width="276" height="110" rx="14" fill="{box_bg}" stroke="{red}" stroke-width="1.5"/>
  <text x="292" y="86" font-family="{FONT}" font-size="17" font-weight="800" fill="{title_fg}">Clawd<tspan fill="{red}">OS</tspan> Control Plane</text>
  <text x="292" y="108" font-family="{MONO}" font-size="11.5" fill="{sub_fg}">Next.js 14 App Router · NextAuth</text>
  <text x="292" y="128" font-family="{MONO}" font-size="11.5" fill="{sub_fg}">Billing · Credits · Model Routing</text>
  <text x="292" y="148" font-family="{MONO}" font-size="11.5" fill="{sub_fg}">Composio REST (800+ tools)</text>

  <!-- Postgres + Redis under Control Plane -->
  <rect x="272" y="198" width="130" height="90" rx="12" fill="{box_bg}" stroke="{border}"/>
  <text x="288" y="226" font-family="{FONT}" font-size="14" font-weight="700" fill="{title_fg}">PostgreSQL 16</text>
  <text x="288" y="246" font-family="{MONO}" font-size="11" fill="{sub_fg}">Prisma ORM</text>
  <text x="288" y="264" font-family="{MONO}" font-size="11" fill="{sub_fg}">Users · Chats</text>

  <rect x="418" y="198" width="130" height="90" rx="12" fill="{box_bg}" stroke="{border}"/>
  <text x="434" y="226" font-family="{FONT}" font-size="14" font-weight="700" fill="{title_fg}">Redis + BullMQ</text>
  <text x="434" y="246" font-family="{MONO}" font-size="11" fill="{sub_fg}">Async Worker</text>
  <text x="434" y="264" font-family="{MONO}" font-size="11" fill="{sub_fg}">Alerts · Cron</text>

  <!-- Vertical links Control Plane <-> DB/Redis -->
  <path d="M337 166 V192" stroke="{line_fg}" stroke-width="1.8" marker-end="url(#arrMuted)"/>
  <path d="M483 166 V192" stroke="{line_fg}" stroke-width="1.8" marker-end="url(#arrMuted)"/>

  <!-- Arrow Col 2 -> Col 3 -->
  <path d="M548 111 H604" stroke="{red}" stroke-width="2.2" marker-end="url(#arrRed)"/>
  <text x="576" y="102" text-anchor="middle" font-family="{MONO}" font-size="10" font-weight="600" fill="{red}">WS v3</text>

  <!-- Column 3: OpenClaw Runtime -->
  <rect x="610" y="56" width="262" height="106" rx="14" fill="{box_bg}" stroke="{border}"/>
  <rect x="610" y="72" width="3.5" height="74" rx="2" fill="{red}"/>
  <text x="628" y="88" font-family="{FONT}" font-size="16" font-weight="750" fill="{title_fg}">OpenClaw Gateway</text>
  <text x="628" y="109" font-family="{MONO}" font-size="11.5" fill="{sub_fg}">WebSocket Gateway :18790</text>
  <text x="628" y="129" font-family="{MONO}" font-size="11.5" fill="{sub_fg}">Multi-LLM Router (BYOK / Managed)</text>
  <text x="628" y="147" font-family="{MONO}" font-size="11.5" fill="{sub_fg}">Container Orchestrator</text>

  <path d="M741 162 V192" stroke="{red}" stroke-width="2" marker-end="url(#arrRed)"/>

  <rect x="610" y="198" width="262" height="90" rx="14" fill="{box_bg}" stroke="{border}"/>
  <rect x="610" y="214" width="3.5" height="58" rx="2" fill="{cyan}"/>
  <text x="628" y="226" font-family="{FONT}" font-size="15" font-weight="700" fill="{title_fg}">Isolated Agent Workspaces</text>
  <text x="628" y="247" font-family="{MONO}" font-size="11" fill="{sub_fg}">Per-User Container &amp; Volume</text>
  <text x="628" y="266" font-family="{MONO}" font-size="11" fill="{sub_fg}">Persistent Memory · Skills · Cron</text>
</svg>
'''


def main():
    with open(os.path.join(OUT, "clawdos-icon.svg"), "w") as f:
        f.write(build_icon())
    for theme in ("dark", "light"):
        with open(os.path.join(OUT, f"clawdos-hero-{theme}.svg"), "w") as f:
            f.write(build_hero(theme))
        with open(os.path.join(OUT, f"clawdos-arch-{theme}.svg"), "w") as f:
            f.write(build_arch(theme))
    print(f"Generated ClawdOS visuals in {OUT}")


if __name__ == "__main__":
    main()
