#!/usr/bin/env python3
"""
Generate all 5 print-ready HTML templates for Slot & Roll: A West Coast Swing Dice Game
directly from ../app/moves-data.js so the web app and printable kit stay 100% synced.
"""

import html
import json
import os
import re

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
DATA_JS_PATH = os.path.join(PROJECT_DIR, "app", "moves-data.js")
OUT_SRC_DIR = SCRIPT_DIR


def load_data():
    with open(DATA_JS_PATH, "r", encoding="utf-8") as f:
        text = f.read()
    m = re.search(r"window\.SLOT_AND_ROLL_DATA\s*=\s*(\{.*\})\s*;", text, re.DOTALL)
    if not m:
        raise RuntimeError("Could not extract SLOT_AND_ROLL_DATA JSON from moves-data.js")
    return json.loads(m.group(1))


def esc(val):
    return html.escape(str(val or ""))


BASE_PRINT_CSS = """
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    background: #FFFFFF;
    color: #2A2024;
    font-family: 'Avenir Next', 'Helvetica Neue', Arial, sans-serif;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .serif { font-family: 'Baskerville', 'GFS Baskerville', Georgia, 'Times New Roman', serif; }
  .gold-rule { width: 1.5in; height: 1.5pt; background: #B08A3E; margin: 6pt auto 0; }
"""


TF_LABELS = {"swinging": "Swinging", "springing": "Springing", "driving": "Driving"}
TF_COLORS = {"swinging": "#8B4A2B", "springing": "#7A2333", "driving": "#2F6E5B"}
TF_BG = {"swinging": "#FAF0EA", "springing": "#FAEBEE", "driving": "#EAF4F0"}


def build_starter_table(data):
    slots = data["slots"]
    starter = data["starter1d6"]

    headers = "".join(
        f'<th style="border-top: 3pt solid {s["color"]};">'
        f'<div class="slot-h-num">{s["number"]}. {esc(s["name"])}</div>'
        f'<div class="slot-h-job">{esc(s["shortJob"])}</div>'
        f"</th>"
        for s in slots
    )

    rows_html = []
    for roll in range(1, 7):
        cells = []
        for s in slots:
            mv = next(m for m in starter[s["id"]] if m["roll"] == roll)
            tf = mv.get("tripleFamily", "swinging")
            cells.append(
                f"<td>"
                f'<div class="mv-name serif">{esc(mv["name"])}</div>'
                f'<div class="mv-meta">'
                f'<span class="pill-ct">{mv["beats"]}-ct</span>'
                f'<span class="pill-cue" style="background:{s["accentBg"]};color:{s["color"]};">Cue: {esc(mv["cueWord"])}</span>'
                f'<span class="pill-tf" style="background:{TF_BG[tf]};color:{TF_COLORS[tf]};">&#9672; {TF_LABELS[tf]}</span>'
                f"</div>"
                f"</td>"
            )
        tier_bar = "#2F6E5B" if roll <= 4 else "#B08A3E"
        rows_html.append(
            f'<tr><td class="roll-td" style="border-left:4pt solid {tier_bar};">{roll}</td>{"".join(cells)}</tr>'
        )

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Slot &amp; Roll — 1d6 Starter Table</title>
<style>
  @page {{ size: 11in 8.5in; margin: 0; }}
  {BASE_PRINT_CSS}
  body {{ width: 11in; height: 8.5in; background: #F1E7D3; padding: 0.28in; }}
  .sheet {{
    width: 100%; height: 100%;
    background: #FAF5EA;
    border: 1.5pt solid #B08A3E;
    padding: 0.24in 0.34in 0.2in;
    display: flex; flex-direction: column; justify-content: space-between;
  }}
  header {{ text-align: center; }}
  .eyebrow {{ font-size: 7.5pt; letter-spacing: 2.5pt; text-transform: uppercase; color: #8B4A2B; font-weight: 700; }}
  h1 {{ font-size: 22pt; font-weight: 600; color: #2A2024; margin-top: 2pt; line-height: 1.1; }}
  .sub {{ font-size: 9.5pt; font-style: italic; color: #5B4A50; margin-top: 2pt; }}
  .key-strip {{
    margin-top: 8pt;
    background: #F1E7D3;
    border: 0.75pt solid #D2BE95;
    border-radius: 4pt;
    padding: 5pt 12pt;
    display: flex; justify-content: space-between; align-items: center;
    font-size: 8pt;
  }}
  .key-strip strong {{ color: #8B4A2B; text-transform: uppercase; font-size: 7pt; letter-spacing: 0.6pt; margin-right: 4pt; }}
  table {{ width: 100%; border-collapse: collapse; margin-top: 10pt; flex: 1; }}
  th {{
    background: #EFE4CE;
    padding: 6pt 8pt;
    text-align: left;
    border-bottom: 1.5pt solid #B08A3E;
    width: 23.2%;
  }}
  th.roll-th {{ width: 7.2%; text-align: center; border-top: 3pt solid #B08A3E; }}
  .slot-h-num {{ font-family: 'Baskerville', Georgia, serif; font-size: 10.5pt; font-weight: 700; color: #2A2024; }}
  .slot-h-job {{ font-size: 7pt; color: #5B4A50; font-weight: 500; }}
  td {{
    padding: 7pt 8pt;
    border-bottom: 0.75pt solid #DDD0B5;
    border-right: 0.5pt solid #E7DCC6;
    vertical-align: middle;
  }}
  td:last-child {{ border-right: none; }}
  td.roll-td {{
    text-align: center;
    font-family: 'Baskerville', Georgia, serif;
    font-size: 15pt;
    font-weight: 700;
    background: #F5ECDC;
    color: #2A2024;
  }}
  .mv-name {{ font-size: 10.5pt; font-weight: 600; color: #2A2024; line-height: 1.22; }}
  .mv-meta {{ margin-top: 3.5pt; display: flex; gap: 5pt; align-items: center; }}
  .pill-ct {{
    font-size: 6.8pt; font-weight: 700; background: #EAE0CA; color: #2A2024;
    padding: 1.5pt 5pt; border-radius: 99pt;
  }}
  .pill-cue {{
    font-size: 6.8pt; font-weight: 700; padding: 1.5pt 6pt; border-radius: 99pt;
  }}
  .pill-tf {{
    font-size: 6.3pt; font-weight: 700; padding: 1.5pt 5.5pt; border-radius: 99pt;
    border: 0.5pt solid currentColor;
  }}
  footer {{
    margin-top: 8pt;
    padding-top: 6pt;
    border-top: 0.75pt solid #D9C7A3;
    display: flex; justify-content: space-between; align-items: center;
    font-size: 7.5pt; color: #5B4A50;
  }}
</style>
</head>
<body>
  <div class="sheet">
    <div>
      <header>
        <div class="eyebrow">Fleur de Dance &middot; West Coast Swing &middot; 1d6 Starter Edition</div>
        <h1 class="serif">Slot &amp; Roll &mdash; Quick-Play Tabletop Mat</h1>
        <div class="sub">Roll 1 six-sided die four times (Slots 1 &rarr; 4) for 1,296 seamless West Coast Swing sequences</div>
      </header>
      <div class="key-strip">
        <div><strong>Entry/Exit Lock:</strong> Open L-to-R at Anchor</div>
        <div><strong>Free Foot (Ct 1):</strong> Lead Left / Follow Right</div>
        <div><strong>Safety:</strong> 100% Upright, Feet-on-Floor</div>
        <div><strong>Looping:</strong> Slot 4 flows straight back to Slot 1</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th class="roll-th"><div class="slot-h-num">1d6</div><div class="slot-h-job">Roll</div></th>
          {headers}
        </tr>
      </thead>
      <tbody>
        {"".join(rows_html)}
      </tbody>
    </table>

    <footer>
      <div><strong>How to Play:</strong> Roll 1 die for Slot 1, then Slots 2, 3, and 4. Dance the phrase twice! Lock 3 slots and re-roll 1 slot to break autopilot.</div>
      <div><strong>Legend:</strong> Green bar = Core (1&ndash;4) &middot; Gold bar = Approachable Tweaks (5&ndash;6)</div>
    </footer>
  </div>
</body>
</html>
"""


def build_mozart_table(data):
    slots = data["slots"]
    mozart = data["mozart2d6"]
    bell = data["bellCurve2d6"]

    tier_colors = {"core": "#2F6E5B", "tweak": "#B08A3E", "wildcard": "#7A2333"}
    tier_bg = {"core": "#EEF5F2", "tweak": "#FAF4E5", "wildcard": "#F8ECEE"}
    tier_labels = {"core": "Core", "tweak": "Tweak", "wildcard": "Wild"}

    headers = "".join(
        f'<th style="border-top: 2.5pt solid {s["color"]};">'
        f'<div class="slot-h-num">{s["number"]}. {esc(s["name"])}</div>'
        f'<div class="slot-h-job">{esc(s["shortJob"])}</div>'
        f"</th>"
        for s in slots
    )

    rows_html = []
    for roll in range(2, 13):
        info = bell[str(roll)]
        t = info["tier"]
        cells = []
        for s in slots:
            mv = next(m for m in mozart[s["id"]] if m["roll"] == roll)
            tf = mv.get("tripleFamily", "swinging")
            cells.append(
                f"<td>"
                f'<div class="mv-line">'
                f'<span class="mv-name serif">{esc(mv["name"])}</span>'
                f"</div>"
                f'<div class="mv-sub">{mv["beats"]}-ct &middot; Cue: <strong>{esc(mv["cueWord"])}</strong> &middot; <span style="color:{TF_COLORS[tf]};font-weight:700;">{TF_LABELS[tf]}</span></div>'
                f"</td>"
            )
        rows_html.append(
            f'<tr style="background:{tier_bg[t]};">'
            f'<td class="roll-td" style="border-left:4pt solid {tier_colors[t]};">'
            f'<div class="roll-n serif">{roll}</div>'
            f'<div class="roll-p" style="color:{tier_colors[t]};">{tier_labels[t]} &middot; {info["pct"]}%</div>'
            f"</td>"
            f'{"".join(cells)}'
            f"</tr>"
        )

    bell_bars = "".join(
        f'<div class="b-col">'
        f'<div class="b-bar" style="height:{round((bell[str(n)]["ways"]/6)*24)+6}pt;background:{tier_colors[bell[str(n)]["tier"]]};"></div>'
        f'<div class="b-num">{n}</div>'
        f"</div>"
        for n in range(2, 13)
    )

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Slot &amp; Roll — 2d6 Full Mozart Master Table</title>
<style>
  @page {{ size: 11in 8.5in; margin: 0; }}
  {BASE_PRINT_CSS}
  body {{ width: 11in; height: 8.5in; background: #F1E7D3; padding: 0.22in; }}
  .sheet {{
    width: 100%; height: 100%;
    background: #FAF5EA;
    border: 1.5pt solid #B08A3E;
    padding: 0.16in 0.24in 0.14in;
    display: flex; flex-direction: column; justify-content: space-between;
  }}
  .top-row {{
    display: flex; justify-content: space-between; align-items: center; gap: 14pt;
    border-bottom: 1pt solid #D6C39E; padding-bottom: 6pt;
  }}
  .eyebrow {{ font-size: 6.8pt; letter-spacing: 2pt; text-transform: uppercase; color: #8B4A2B; font-weight: 700; }}
  h1 {{ font-size: 18pt; font-weight: 600; color: #2A2024; line-height: 1.05; }}
  .sub {{ font-size: 8pt; font-style: italic; color: #5B4A50; margin-top: 1pt; }}
  .key-box {{
    background: #F1E7D3; border: 0.75pt solid #CBB68A; border-radius: 4pt;
    padding: 5pt 9pt; font-size: 7.2pt; line-height: 1.4;
  }}
  .key-box strong {{ color: #8B4A2B; }}
  .bell-mini {{
    display: flex; flex-direction: column; align-items: center;
    background: #F5ECDC; border: 0.75pt solid #D6C39E; border-radius: 4pt; padding: 4pt 8pt 3pt;
  }}
  .bell-title {{ font-size: 6.4pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.6pt; color: #5B4A50; margin-bottom: 3pt; }}
  .bell-chart {{ display: flex; align-items: flex-end; gap: 3pt; height: 32pt; }}
  .b-col {{ display: flex; flex-direction: column; align-items: center; width: 11pt; }}
  .b-bar {{ width: 9pt; border-radius: 2pt 2pt 0 0; }}
  .b-num {{ font-size: 5.8pt; font-weight: 700; color: #2A2024; margin-top: 1pt; }}

  table {{ width: 100%; border-collapse: collapse; margin-top: 6pt; flex: 1; }}
  th {{
    background: #EFE4CE;
    padding: 4.5pt 6pt;
    text-align: left;
    border-bottom: 1.25pt solid #B08A3E;
    width: 22.8%;
  }}
  th.roll-th {{ width: 8.8%; text-align: center; border-top: 2.5pt solid #B08A3E; }}
  .slot-h-num {{ font-family: 'Baskerville', Georgia, serif; font-size: 9.2pt; font-weight: 700; color: #2A2024; }}
  .slot-h-job {{ font-size: 6.3pt; color: #5B4A50; font-weight: 500; }}
  td {{
    padding: 3.4pt 6pt;
    border-bottom: 0.6pt solid #DED1B8;
    border-right: 0.5pt solid #E6DAC4;
    vertical-align: middle;
  }}
  td:last-child {{ border-right: none; }}
  td.roll-td {{ text-align: center; padding: 2.5pt 4pt; }}
  .roll-n {{ font-size: 11.5pt; font-weight: 700; line-height: 1; color: #2A2024; }}
  .roll-p {{ font-size: 5.8pt; font-weight: 700; margin-top: 1pt; text-transform: uppercase; }}
  .mv-name {{ font-size: 8.3pt; font-weight: 600; color: #2A2024; line-height: 1.15; }}
  .mv-sub {{ font-size: 6.4pt; color: #5B4A50; margin-top: 1pt; }}
  .mv-sub strong {{ color: #2A2024; }}
  footer {{
    margin-top: 5pt;
    display: flex; justify-content: space-between; align-items: center;
    font-size: 6.9pt; color: #5B4A50;
  }}
  .swatch {{ display: inline-block; width: 7pt; height: 7pt; border-radius: 2pt; vertical-align: middle; margin-right: 3pt; }}
</style>
</head>
<body>
  <div class="sheet">
    <div class="top-row">
      <div>
        <div class="eyebrow">Fleur de Dance &middot; West Coast Swing &middot; 2d6 Full Mozart Master Table</div>
        <h1 class="serif">Slot &amp; Roll &mdash; Bell-Curve Master Sheet</h1>
        <div class="sub">Roll 2 dice per slot (11 options &times; 4 slots = 14,641 seamless WCS sequences)</div>
      </div>
      <div class="key-box">
        <div><strong>Entry/Exit Lock:</strong> Open L-to-R at Anchor &middot; Lead L / Follow R free on Ct 1</div>
        <div><strong>Safety:</strong> 100% Upright, Feet-on-Floor &middot; <strong>Loop:</strong> Slot 4 &rarr; Slot 1 seamless</div>
      </div>
      <div class="bell-mini">
        <div class="bell-title">2d6 Bell Curve (7 is 6&times; likelier than 2/12)</div>
        <div class="bell-chart">{bell_bars}</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th class="roll-th"><div class="slot-h-num">2d6</div><div class="slot-h-job">Sum</div></th>
          {headers}
        </tr>
      </thead>
      <tbody>
        {"".join(rows_html)}
      </tbody>
    </table>

    <footer>
      <div>
        <span class="swatch" style="background:#2F6E5B;"></span><strong>Core (6&ndash;8 &middot; 44.4%):</strong> Effortless groove &nbsp;&nbsp;
        <span class="swatch" style="background:#B08A3E;"></span><strong>Tweaks (4&ndash;5, 9&ndash;10 &middot; 38.9%):</strong> Timing &amp; texture &nbsp;&nbsp;
        <span class="swatch" style="background:#7A2333;"></span><strong>Wildcards (2&ndash;3, 11&ndash;12 &middot; 16.7%):</strong> Musical fireworks (check floorcraft!)
      </div>
      <div><strong>Fleur de Dance</strong> &middot; Slot &amp; Roll WCS Edition</div>
    </footer>
  </div>
</body>
</html>
"""


def build_cards_deck(data):
    slots = data["slots"]
    mozart = data["mozart2d6"]
    starter = data["starter1d6"]
    twists = data["twistCards"]

    # Build lookup of starter move names per slot so matching cards get a Starter badge
    starter_map = {}
    for s in slots:
        starter_map[s["id"]] = {m["name"]: m["roll"] for m in starter[s["id"]]}

    cards = []

    # 1. All 44 Full Mozart Move Cards
    for s in slots:
        for mv in mozart[s["id"]]:
            starter_roll = starter_map[s["id"]].get(mv["name"])
            cards.append({
                "kind": "move",
                "slot": s,
                "move": mv,
                "starterRoll": starter_roll
            })

    # 2. All 24 Twist Cards (6 Connection, 6 Musicality, 6 Playful, 6 Artistic Expression)
    for tw in twists:
        cards.append({
            "kind": "twist",
            "twist": tw
        })

    # 3. 4 Studio Reference Cards -> Total = 44 + 24 + 4 = 72 cards = 8 exact 3x3 pages!
    cards.append({"kind": "ref_key"})
    cards.append({"kind": "ref_extensions"})
    cards.append({"kind": "ref_triples"})
    cards.append({"kind": "ref_gamenight"})

    assert len(cards) == 72, f"Expected 72 cards, got {len(cards)}"

    tier_badge_style = {
        "core": "background:#E5F0EC;color:#225646;",
        "tweak": "background:#F7EDD5;color:#7F5512;",
        "wildcard": "background:#F7E4E8;color:#7A2333;"
    }
    tier_text = {"core": "Core", "tweak": "Tweak", "wildcard": "Wildcard"}

    def render_front(card):
        if card["kind"] == "move":
            s = card["slot"]
            mv = card["move"]
            st_pill = (
                f'<span class="st-pill">&#9733; 1d6 #{card["starterRoll"]}</span>'
                if card["starterRoll"]
                else ""
            )
            fc_html = (
                f'<div class="card-fc"><strong>Floorcraft:</strong> {esc(mv["floorcraft"])}</div>'
                if mv.get("floorcraft")
                else ""
            )
            tf = mv.get("tripleFamily", "swinging")
            return f"""
            <div class="card card-move" style="border-top: 4pt solid {s["color"]};">
              <div class="card-head">
                <span class="c-slot" style="color:{s["color"]};">{s["number"]}. {esc(s["name"])}</span>
                <span class="c-roll serif">{mv["roll"]}</span>
              </div>
              <div class="c-badges">
                <span class="c-tier" style="{tier_badge_style[mv["tier"]]}">{tier_text[mv["tier"]]}</span>
                <span class="c-ct">{mv["beats"]}-ct</span>
                {st_pill}
              </div>
              <div class="c-title serif">{esc(mv["name"])}</div>
              <div class="c-pill-row">
                <span class="c-cueword" style="background:{s["accentBg"]};color:{s["color"]};">Cue: {esc(mv["cueWord"])}</span>
                <span class="c-tf" style="background:{TF_BG[tf]};color:{TF_COLORS[tf]};">&#9672; {TF_LABELS[tf]}</span>
              </div>
              <div class="c-cues">
                <div><strong>Lead:</strong> {esc(mv["leadCue"])}</div>
                <div><strong>Follow:</strong> {esc(mv["followCue"])}</div>
              </div>
              {fc_html}
              <div class="c-foot">Open L-R Anchor &rarr; Open L-R Anchor</div>
            </div>
            """
        elif card["kind"] == "twist":
            tw = card["twist"]
            return f"""
            <div class="card card-twist">
              <div class="tw-top">
                <span class="tw-kicker">GAME NIGHT TWIST</span>
                <span class="tw-cat">{esc(tw["category"])}</span>
              </div>
              <div class="tw-ornament">&#10022;</div>
              <div class="tw-title serif">{esc(tw["title"])}</div>
              <div class="tw-prompt">{esc(tw["prompt"])}</div>
              <div class="tw-cue">Cue Word: <strong>{esc(tw["cueWord"])}</strong></div>
              <div class="tw-foot">Fleur de Dance &middot; Slot &amp; Roll</div>
            </div>
            """
        elif card["kind"] == "ref_key":
            return """
            <div class="card card-ref">
              <div class="ref-kicker">UNIVERSAL KEY &amp; RULES</div>
              <div class="ref-title serif">Slot &amp; Roll</div>
              <div class="ref-rule"></div>
              <ul class="ref-list">
                <li><strong>Lock:</strong> Every card starts &amp; ends in Open L-R Anchor (Lead L / Follow R free).</li>
                <li><strong>4 Slots:</strong> 1. Setup &rarr; 2. Redirect &rarr; 3. Accent &rarr; 4. Reset.</li>
                <li><strong>2d6 Curve:</strong> 6&ndash;8 Core (44%) &middot; 4&ndash;5, 9&ndash;10 Tweaks (39%) &middot; 2&ndash;3, 11&ndash;12 Wildcards (17%).</li>
                <li><strong>Loop:</strong> Slot 4 resolves cleanly back into Slot 1.</li>
                <li><strong>Safety:</strong> 100% upright, feet-on-floor WCS.</li>
              </ul>
              <div class="c-foot">Fleur de Dance &middot; WCS Dice Game</div>
            </div>
            """
        elif card["kind"] == "ref_extensions":
            return """
            <div class="card card-ref">
              <div class="ref-kicker">32-BEAT PHRASE FINISHER</div>
              <div class="ref-title serif">Extension Guide</div>
              <div class="ref-rule"></div>
              <ul class="ref-list">
                <li><strong>Need +2 (30 &rarr; 32):</strong> Add a 2-beat Walk-Walk extension, an extra Anchor Triple (7&amp;8), or a 2-beat compression hover.</li>
                <li><strong>Need +4 (28 &rarr; 32):</strong> Stretch walks into Slow-Slow (1&ndash;4), split +2/+2 across Slots 1 &amp; 4, or add a 4-beat Sway.</li>
                <li><strong>Need +6 (26 &rarr; 32):</strong> Tag on one 6-ct Left Side Pass or Neutral Sugar Push after Slot 4.</li>
                <li><strong>Need +8 (24 &rarr; 32):</strong> Add an 8-ct Basic Whip or a 6-ct Pass + 2-beat Anchor Hold!</li>
              </ul>
              <div class="c-foot">Land cleanly on Beat 1 of the next phrase</div>
            </div>
            """
        elif card["kind"] == "ref_triples":
            return """
            <div class="card card-ref">
              <div class="ref-kicker">FLEUR DE DANCE TAXONOMY</div>
              <div class="ref-title serif">Triple Families</div>
              <div class="ref-rule"></div>
              <ul class="ref-list">
                <li><strong style="color:#8B4A2B;">Swinging:</strong> Stays in, then moves out <em>(Basic: 5th Position Back Rock &rarr; Side Step)</em>.</li>
                <li><strong style="color:#7A2333;">Springing:</strong> Moves out, then comes back in <em>(Basic: Side Rock &amp; Recover · Swirling Spring)</em>.</li>
                <li><strong style="color:#2F6E5B;">Driving:</strong> Continues to move in one direction <em>(Basic: Progressive Pass, Grapevines, Chass&eacute;, Locks)</em>.</li>
              </ul>
              <div class="c-foot">See Deck 07 for all 18 Triple Variation Cards</div>
            </div>
            """
        else:
            return """
            <div class="card card-ref">
              <div class="ref-kicker">STUDIO GAME NIGHT</div>
              <div class="ref-title serif">3 Party Formats</div>
              <div class="ref-rule"></div>
              <ul class="ref-list">
                <li><strong>Roll &amp; Flow:</strong> 2-min rounds. Roll 4 slots + 1 Twist Card. Clean phrase = +2 pts, Twist = +1 bonus pt!</li>
                <li><strong>The Dice Duel:</strong> 2&ndash;3 couples dance the same 2d6 roll + Twist live to a surprise track; room cheers for connection &amp; musicality!</li>
                <li><strong>Mozart Marathon:</strong> Pre-roll 3 sequences (12 slots) and chain them seamlessly without stopping!</li>
              </ul>
              <div class="c-foot">Fleur de Dance &middot; Floorcraft First</div>
            </div>
            """

    def render_back(card):
        if card["kind"] == "move":
            s = card["slot"]
            return f"""
            <div class="card card-back" style="--bk-accent:{s["color"]};">
              <div class="bk-frame">
                <div class="bk-studio">FLEUR DE DANCE</div>
                <div class="bk-ornament">&#10022;</div>
                <div class="bk-title serif">Slot &amp; Roll</div>
                <div class="bk-slot-pill" style="background:{s["color"]};">SLOT {s["number"]} &middot; {esc(s["name"]).upper()}</div>
                <div class="bk-sub">{esc(s["shortJob"])}</div>
              </div>
            </div>
            """
        elif card["kind"] == "twist":
            return """
            <div class="card card-back card-back-twist">
              <div class="bk-frame">
                <div class="bk-studio">FLEUR DE DANCE</div>
                <div class="bk-ornament">&#10022;</div>
                <div class="bk-title serif">Twist Card</div>
                <div class="bk-slot-pill" style="background:#B08A3E;color:#2A2024;">GAME NIGHT CHALLENGE</div>
                <div class="bk-sub">Draw 1 per round for bonus style</div>
              </div>
            </div>
            """
        else:
            return """
            <div class="card card-back">
              <div class="bk-frame">
                <div class="bk-studio">FLEUR DE DANCE</div>
                <div class="bk-ornament">&#10022;</div>
                <div class="bk-title serif">Slot &amp; Roll</div>
                <div class="bk-slot-pill" style="background:#2A2024;">QUICK REFERENCE</div>
                <div class="bk-sub">West Coast Swing Dice Game</div>
              </div>
            </div>
            """

    pages_html = []
    for page_idx in range(0, len(cards), 9):
        chunk = cards[page_idx : page_idx + 9]
        # Front sheet
        fronts = "".join(f'<div class="cell">{render_front(c)}</div>' for c in chunk)
        pages_html.append(f'<div class="sheet">{fronts}</div>')

        # Matching duplex back sheet: mirror each 3-card row horizontally [2,1,0] for long-edge duplex alignment
        mirrored = []
        for r in range(0, 9, 3):
            row = chunk[r : r + 3]
            mirrored.extend(reversed(row))
        backs = "".join(f'<div class="cell">{render_back(c)}</div>' for c in mirrored)
        pages_html.append(f'<div class="sheet sheet-back">{backs}</div>')

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Slot &amp; Roll — Printable Poker-Size Move &amp; Twist Cards (3x3 Duplex)</title>
<style>
  @page {{ size: 8.5in 11in; margin: 0; }}
  {BASE_PRINT_CSS}
  body {{ width: 8.5in; background: #FFFFFF; }}
  .sheet {{
    width: 8.5in;
    height: 11in;
    padding: 0.25in 0.5in;
    display: grid;
    grid-template-columns: repeat(3, 2.5in);
    grid-template-rows: repeat(3, 3.5in);
    page-break-after: always;
    break-after: page;
  }}
  .sheet:last-child {{ page-break-after: auto; break-after: auto; }}
  .cell {{
    width: 2.5in;
    height: 3.5in;
    border: 0.4pt dashed #C9B99B;
    padding: 0.08in;
    position: relative;
  }}
  .card {{
    width: 100%;
    height: 100%;
    border-radius: 7pt;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }}
  /* Move Card Front */
  .card-move {{
    background: #FAF5EA;
    border: 1pt solid #CBB68A;
    padding: 7pt 8pt 6pt;
  }}
  .card-head {{
    display: flex; justify-content: space-between; align-items: center;
  }}
  .c-slot {{
    font-size: 6.7pt; font-weight: 800; letter-spacing: 0.9pt; text-transform: uppercase;
  }}
  .c-roll {{
    font-size: 13pt; font-weight: 700; color: #2A2024;
    background: #EFE4CE; border: 0.75pt solid #B08A3E;
    width: 20pt; height: 20pt; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
  }}
  .c-badges {{
    display: flex; gap: 3.5pt; align-items: center; margin-top: 3pt; flex-wrap: wrap;
  }}
  .c-tier, .c-ct, .st-pill {{
    font-size: 5.8pt; font-weight: 700; text-transform: uppercase;
    padding: 1.5pt 4.5pt; border-radius: 99pt;
  }}
  .c-ct {{ background: #EAE0CA; color: #2A2024; }}
  .st-pill {{ background: #2A2024; color: #F5E1A8; }}
  .c-title {{
    font-size: 10.6pt; font-weight: 700; color: #2A2024; line-height: 1.18;
    margin-top: 5pt; min-height: 26pt;
  }}
  .c-pill-row {{
    display: flex; flex-wrap: wrap; gap: 3.5pt; align-items: center; margin-top: 3pt;
  }}
  .c-cueword {{
    display: inline-block;
    font-size: 6.5pt; font-weight: 700; padding: 1.8pt 6.5pt; border-radius: 99pt;
    border: 0.5pt solid rgba(176,138,62,0.4);
  }}
  .c-tf {{
    display: inline-block;
    font-size: 6.1pt; font-weight: 700; padding: 1.8pt 5.5pt; border-radius: 99pt;
    border: 0.5pt solid currentColor;
  }}
  .c-cues {{
    margin-top: 5pt; padding-top: 4.5pt; border-top: 0.6pt dashed #D6C39E;
    font-size: 6.4pt; line-height: 1.32; color: #4B3C41;
    display: flex; flex-direction: column; gap: 3.5pt;
  }}
  .c-cues strong {{ color: #2A2024; }}
  .card-fc {{
    margin-top: 4pt; background: #FBF0D9; border-left: 2pt solid #C98A1F;
    padding: 2.5pt 4.5pt; font-size: 5.9pt; color: #6B4710; line-height: 1.25;
  }}
  .c-foot {{
    margin-top: auto; padding-top: 4pt;
    font-size: 5.7pt; text-align: center; color: #7B6970;
    border-top: 0.5pt solid #E5D7BC;
  }}

  /* Twist Card Front */
  .card-twist {{
    background: linear-gradient(160deg, #2A2024 0%, #3F2C33 100%);
    border: 1.2pt solid #B08A3E;
    color: #FAF5EA;
    padding: 10pt 10pt 7pt;
    text-align: center;
  }}
  .tw-top {{ display: flex; flex-direction: column; gap: 2pt; }}
  .tw-kicker {{ font-size: 6pt; letter-spacing: 1.6pt; font-weight: 700; color: #E8C97E; }}
  .tw-cat {{ font-size: 6.8pt; font-style: italic; color: #DDD0B8; }}
  .tw-ornament {{ font-size: 13pt; color: #C99A3B; margin: 7pt 0 5pt; }}
  .tw-title {{ font-size: 12.5pt; font-weight: 700; color: #FFFDF8; line-height: 1.18; }}
  .tw-prompt {{ font-size: 7.8pt; color: #ECE1CD; line-height: 1.38; margin-top: 8pt; }}
  .tw-cue {{
    margin-top: auto; background: rgba(201,154,59,0.2); border: 0.6pt solid #C99A3B;
    border-radius: 99pt; padding: 3pt 8pt; font-size: 6.8pt; color: #F7E0A3; align-self: center;
  }}
  .tw-foot {{ font-size: 5.8pt; color: #C7B69C; margin-top: 8pt; letter-spacing: 0.5pt; }}

  /* Reference Card */
  .card-ref {{
    background: #F4EAD6; border: 1.2pt solid #B08A3E; padding: 9pt 9pt 6pt;
  }}
  .ref-kicker {{ font-size: 6pt; letter-spacing: 1.2pt; font-weight: 700; color: #8B4A2B; text-align: center; }}
  .ref-title {{ font-size: 14pt; font-weight: 700; text-align: center; color: #2A2024; margin-top: 1pt; }}
  .ref-rule {{ width: 0.9in; height: 1.2pt; background: #B08A3E; margin: 5pt auto 7pt; }}
  .ref-list {{ padding-left: 11pt; font-size: 6.7pt; line-height: 1.38; color: #3D3035; display: flex; flex-direction: column; gap: 4pt; }}
  .ref-list strong {{ color: #2A2024; }}

  /* Card Backs */
  .card-back {{
    background: #F1E7D3;
    border: 1.2pt solid #B08A3E;
    padding: 7pt;
  }}
  .card-back-twist {{
    background: #241B1F;
    border-color: #C99A3B;
  }}
  .bk-frame {{
    width: 100%; height: 100%;
    border: 1pt solid #B08A3E;
    border-radius: 4pt;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 10pt; text-align: center;
  }}
  .bk-studio {{ font-size: 6.4pt; letter-spacing: 1.8pt; font-weight: 700; color: #8B4A2B; }}
  .card-back-twist .bk-studio {{ color: #E8C97E; }}
  .bk-ornament {{ font-size: 16pt; color: #B08A3E; margin: 8pt 0; }}
  .bk-title {{ font-size: 15pt; font-weight: 700; color: #2A2024; }}
  .card-back-twist .bk-title {{ color: #FFFDF8; }}
  .bk-slot-pill {{
    margin-top: 10pt; color: #FFFDF8; font-size: 6.4pt; font-weight: 800;
    letter-spacing: 1pt; padding: 3pt 9pt; border-radius: 99pt;
  }}
  .bk-sub {{ font-size: 6.6pt; font-style: italic; color: #5B4A50; margin-top: 7pt; }}
  .card-back-twist .bk-sub {{ color: #DCD0BC; }}
</style>
</head>
<body>
  {"".join(pages_html)}
</body>
</html>
"""


def build_facilitator_guide(data):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Slot &amp; Roll — Facilitator &amp; Play Guide</title>
<style>
  @page {{ size: 8.5in 11in; margin: 0; }}
  {BASE_PRINT_CSS}
  body {{ width: 8.5in; background: #F1E7D3; }}
  .page {{
    width: 8.5in; height: 11in;
    background: #F1E7D3;
    padding: 0.28in;
    overflow: hidden;
    page-break-after: always; break-after: page;
  }}
  .page:last-child {{ page-break-after: auto; break-after: auto; }}
  .frame {{
    width: 100%; height: 100%;
    background: #FAF5EA;
    border: 1.5pt solid #B08A3E;
    padding: 0.26in 0.38in 0.22in;
    display: flex; flex-direction: column;
  }}
  header {{ text-align: center; margin-bottom: 10pt; }}
  .eyebrow {{ font-size: 7.5pt; letter-spacing: 2.3pt; text-transform: uppercase; color: #8B4A2B; font-weight: 700; }}
  h1 {{ font-size: 21pt; font-weight: 600; color: #2A2024; margin-top: 2pt; }}
  .tagline {{ font-size: 9.2pt; font-style: italic; color: #5B4A50; margin-top: 2pt; }}
  h2 {{
    font-family: 'Baskerville', Georgia, serif;
    font-size: 12.2pt; color: #2A2024;
    border-bottom: 1pt solid #D9C7A3;
    padding-bottom: 2.5pt; margin: 9pt 0 5pt;
  }}
  h3 {{ font-size: 9.2pt; color: #8B4A2B; margin: 2pt 0 3pt; font-weight: 700; }}
  p {{ font-size: 8.4pt; line-height: 1.42; color: #3A2E33; margin-bottom: 4.5pt; }}
  ul, ol {{ padding-left: 15pt; font-size: 8.3pt; line-height: 1.4; color: #3A2E33; }}
  li {{ margin-bottom: 3pt; }}
  .two-col {{ display: grid; grid-template-columns: 1fr 1fr; gap: 11pt; margin-top: 4pt; }}
  .box {{
    background: #F4EAD6; border: 0.8pt solid #D4C19B; border-radius: 5pt; padding: 8pt 10pt;
  }}
  .box-accent {{ border-left: 3.5pt solid #7A2333; background: #F8ECEE; }}
  .box-gold {{ border-left: 3.5pt solid #B08A3E; background: #FAF3E2; }}
  .slot-flow {{
    display: grid; grid-template-columns: repeat(4, 1fr); gap: 7pt; margin: 6pt 0;
  }}
  .sf-card {{
    background: #FFFFFF; border: 0.8pt solid #D9C7A3; border-top: 3pt solid var(--c);
    border-radius: 4pt; padding: 6pt 7pt;
  }}
  .sf-num {{ font-size: 6.8pt; font-weight: 800; letter-spacing: 0.8pt; text-transform: uppercase; color: var(--c); }}
  .sf-job {{ font-size: 7.4pt; color: #3A2E33; margin-top: 2pt; line-height: 1.28; }}
  .game-card {{
    background: #F4EAD6; border: 0.8pt solid #D4C19B; border-left: 3.5pt solid #48607A;
    border-radius: 4pt; padding: 6.5pt 10pt; margin-bottom: 6pt;
  }}
  .game-card strong.g-name {{ color: #2A2024; font-family: 'Baskerville', Georgia, serif; font-size: 9.8pt; }}
  .pg-foot {{
    margin-top: auto; padding-top: 6pt; border-top: 0.75pt solid #D9C7A3;
    display: flex; justify-content: space-between; font-size: 7.2pt; color: #7B6970;
  }}
</style>
</head>
<body>
  <!-- PAGE 1: The System & Core Mechanics -->
  <div class="page">
    <div class="frame">
      <header>
        <div class="eyebrow">Fleur de Dance &middot; Facilitator &amp; Play Guide</div>
        <h1 class="serif">Slot &amp; Roll</h1>
        <div class="tagline">A Modular West Coast Swing Dice Game for Practice, Classes &amp; Game Nights</div>
        <div class="gold-rule"></div>
      </header>

      <div class="box box-gold">
        <p style="margin-bottom:0;"><strong>The Secret Behind the Dice:</strong> Inspired by the 18th-century <em>Musikalisches W&uuml;rfelspiel</em> (musical dice game), Slot &amp; Roll works not because of magic dice, but because of an <strong>invisible mechanical skeleton</strong>. Every column locks the exact same entry and exit conditions so any move in Slot 1 plugs seamlessly into any move in Slot 2, 3, and 4&mdash;with zero twisted wrists and zero awkward stops.</p>
      </div>

      <h2>1. The Universal WCS Mechanical Key</h2>
      <div class="two-col">
        <div class="box">
          <h3>Every Pattern Obeys 4 Rules</h3>
          <ul>
            <li><strong>Entry &amp; Exit Hold:</strong> Open Left-to-Right (L-R) connection at Anchor, facing down the slot.</li>
            <li><strong>Free Foot on Count 1:</strong> Lead Left / Follow Right.</li>
            <li><strong>100% Upright Safety:</strong> Zero lifts, drops, or dips&mdash;all patterns stay feet-on-floor.</li>
            <li><strong>Seamless Loop:</strong> Slot 4 resolves to neutral L-R so you can chain straight back into Slot 1.</li>
          </ul>
        </div>
        <div class="box">
          <h3>Choose Your Dice Mode</h3>
          <ul>
            <li><strong>1d6 Starter (1,296 combos):</strong> Roll 1 six-sided die per slot. Curated for Beginner/Novice classes, warm-ups, and date-night couples.</li>
            <li><strong>2d6 Full Mozart (14,641 combos):</strong> Roll 2 dice per slot. Uses the natural dice bell curve so your sequence breathes like a real social dance!</li>
          </ul>
        </div>
      </div>

      <h2>2. The 4-Slot Modular Phrase</h2>
      <div class="slot-flow">
        <div class="sf-card" style="--c:#8B4A2B;">
          <div class="sf-num">1. Setup</div>
          <div class="sf-job">Establish slot clarity, tone, and compression/stretch.</div>
        </div>
        <div class="sf-card" style="--c:#48607A;">
          <div class="sf-num">2. Redirect</div>
          <div class="sf-job">Build momentum with turns, whips, and rotational flow.</div>
        </div>
        <div class="sf-card" style="--c:#7A2333;">
          <div class="sf-num">3. Accent</div>
          <div class="sf-job">Add musical contrast: pause, level settle, wave, or hit.</div>
        </div>
        <div class="sf-card" style="--c:#2F6E5B;">
          <div class="sf-num">4. Reset</div>
          <div class="sf-job">Resolve energy, breathe, and return to neutral Open L-R.</div>
        </div>
      </div>

      <h2>3. Why the 2d6 Bell Curve Feels Like Real Social WCS</h2>
      <p>Rolling two dice does not produce flat randomness&mdash;a <strong>7 is six times more likely</strong> to land than a 2 or a 12. Slot &amp; Roll puts that math to work on purpose:</p>
      <ul>
        <li><strong>6, 7, 8 &mdash; Core Fundamentals (44.4%):</strong> Bread-and-butter WCS grooves that feel effortless with any partner and keep the dance grounded.</li>
        <li><strong>4, 5, 9, 10 &mdash; Stylistic Tweaks (38.9%):</strong> Timing shifts, extensions, hand changes, and <em>Borrowed Body</em> mechanical textures.</li>
        <li><strong>2, 3, 11, 12 &mdash; High-Commitment Wildcards (16.7%):</strong> Dramatic freezes, slingshots, blind hand changes, and musical fireworks&mdash;rare enough to feel exciting, never exhausting.</li>
      </ul>

      <h2>4. The Three Triple Families (Bonus Expansion — 06 &amp; 07)</h2>
      <p>Layer intentional triple footwork onto any rolled sequence by rolling 1d6 inside one of Fleur de Dance's three functional triple families:</p>
      <ul>
        <li><strong style="color:#8B4A2B;">Swinging</strong> <em>(stays in, then moves out)</em> &mdash; Basic: 5th Position Back Rock &rarr; Side Step.</li>
        <li><strong style="color:#7A2333;">Springing</strong> <em>(moves out, then comes back in)</em> &mdash; Basic: Side Rock &amp; Recover (includes studio signature <em>Swirling Spring</em>!).</li>
        <li><strong style="color:#2F6E5B;">Driving</strong> <em>(continues to move in a direction)</em> &mdash; Basic: Progressive Passing Triple, Grapevines, Chass&eacute;s &amp; Locks.</li>
      </ul>
      <p style="margin-top:2pt;"><strong>Printing Tip:</strong> Mats (<code>01</code>, <code>02</code>, <code>06</code>) print Landscape; Poker Cards (<code>03</code>, <code>07</code>) print Portrait double-sided (<strong>Flip on Long Edge</strong>, 100% scale) to fit standard 2.5"&times;3.5" sleeves. Open <code>app/index.html</code> for offline dice, Dark Mode, 32-Beat tips &amp; Projector Mode.</p>

      <div class="pg-foot">
        <span>Fleur de Dance &middot; Slot &amp; Roll West Coast Swing Dice Game</span>
        <span>Page 1 of 2</span>
      </div>
    </div>
  </div>

  <!-- PAGE 2: Teaching & Game Night Playbooks -->
  <div class="page">
    <div class="frame">
      <header style="margin-bottom:10pt;">
        <div class="eyebrow">Fleur de Dance &middot; Teaching &amp; Event Playbook</div>
        <h1 class="serif" style="font-size:20pt;">Three Ways to Run Slot &amp; Roll</h1>
        <div class="gold-rule"></div>
      </header>

      <h2>A. Private Lessons &amp; Home Partner Practice</h2>
      <p><em>Goal: Break muscle-memory autopilot and build genuine lead/follow listening inside a safe structure.</em></p>
      <ol>
        <li><strong>The Base Roll (5 min):</strong> Roll all 4 slots (1d6 or 2d6). Dance the sequence twice to a slow-to-mid track (90&ndash;104 BPM), speaking each card's <strong>Cue Word</strong> aloud (e.g., <em>Press &rarr; Rotate &rarr; Settle &rarr; Breathe</em>).</li>
        <li><strong>The Single-Slot Swap (10 min):</strong> Keep Slots 1, 2, and 4 <strong>locked</strong>, then re-roll only <strong>Slot 3 (Accent)</strong> four times in a row. Notice how returning cleanly to the Open L-R Anchor makes every surprise swap feel effortless.</li>
        <li><strong>The Blind Lead Drill (5 min):</strong> Only the Leader looks at the newly re-rolled Slot 2 or Slot 3 card. Follow dances purely off frame and connection&mdash;zero guessing!</li>
      </ol>

      <h2>B. Group Class &amp; Studio Practice Jam</h2>
      <div class="two-col">
        <div class="box">
          <h3>10-Minute Warm-Up</h3>
          <ol>
            <li>Launch <strong>Studio Projector Mode</strong> in 1d6 Starter.</li>
            <li>Roll 1 sequence for the whole room.</li>
            <li>Dance for 90 seconds, rotate partners, hit <strong>Spacebar</strong> for a fresh roll.</li>
            <li>Repeat 4 rounds&mdash;instant laughter and warm connections!</li>
          </ol>
        </div>
        <div class="box">
          <h3>45-Minute Modular Phrasing Workshop</h3>
          <ol>
            <li><strong>Hook (5 min):</strong> Explain the Locked Anchor skeleton.</li>
            <li><strong>Core Round (10 min):</strong> Drill a 6-7-7-6 sequence focusing on Cue Words.</li>
            <li><strong>Accent Lab (15 min):</strong> Lock 1, 2, 4; let students roll giant dice for Slot 3.</li>
            <li><strong>32-Beat Phrase Challenge (15 min):</strong> Toggle <em>Phrase Lock</em> and practice hitting Beat 1 of the chorus!</li>
          </ol>
        </div>
      </div>

      <h2>C. Studio Game Night — 3 Ready-to-Run Party Formats</h2>
      <p>Hand each couple a half-sheet <strong>Game Night Roll Sheet Scorecard</strong> (<code>05_Game_Night_Roll_Sheet_Scorecard.pdf</code>) and a pair of dice (or project the app on the big screen):</p>

      <div class="game-card">
        <strong class="g-name">1. Roll &amp; Flow (All-Levels Social Mixer)</strong>
        <p style="margin:3pt 0 0;">Each round (2 minutes), couples roll their 4 slots and draw <strong>1 Twist Card</strong>. Complete the full 4-slot sequence cleanly to the music to earn <strong>+2 pts</strong> (plus <strong>+1 bonus pt</strong> for nailing the Twist!). Rotate partners between rounds so everyone mixes.</p>
      </div>

      <div class="game-card" style="border-left-color:#7A2333;">
        <strong class="g-name">2. The Dice Duel (Spotlight Showdown)</strong>
        <p style="margin:3pt 0 0;">Two or three couples take the center floor and roll <strong>one shared 2d6 sequence + one Twist Card</strong>. They get 30 seconds to whisper their plan, then dance the phrase live to a surprise DJ track. The room votes by applause for <em>Smoothest Connection</em> and <em>Best Musical Hit</em>!</p>
      </div>

      <div class="game-card" style="border-left-color:#2F6E5B;">
        <strong class="g-name">3. The Mozart Marathon (Endurance Jam)</strong>
        <p style="margin:3pt 0 0;">Because Slot 4 loops right back into Slot 1, challenge couples to roll <strong>three sequences in advance</strong> (12 slots total!) and dance all three back-to-back without breaking flow during a single 3-minute song.</p>
      </div>

      <div class="box box-gold" style="margin-top:6pt;padding:6pt 10pt;">
        <p style="margin-bottom:0;font-size:8pt;"><strong>32-Beat Phrase Finisher Cheat Sheet:</strong> Rolled <strong>30 beats (+2)</strong> &rarr; add a 2-beat walk extension or extra anchor triple. Rolled <strong>28 (+4)</strong> &rarr; stretch walks into Slow-Slow (1&ndash;4) or add a 4-ct sway. Rolled <strong>26 (+6)</strong> &rarr; tag on a 6-ct Left Side Pass or Sugar Push. Rolled <strong>24 (+8)</strong> &rarr; add an 8-ct Basic Whip or 6-ct Pass + 2-beat anchor hold.</p>
      </div>

      <div class="box box-accent" style="margin-top:6pt;">
        <h3 style="color:#7A2333;margin-top:0;">The Practical Reality Check (Floorcraft First)</h3>
        <p style="margin-bottom:0;">Slot &amp; Roll is a brilliant practice and game-night engine, <strong>never a mandate to ignore the room</strong>. If you roll a Wildcard (2, 3, 11, or 12) and another couple is right behind you, scale the pattern down by 30%, keep turns tight on your center line, or sub in your favorite Core move with a smile. Real WCS connection always beats executing a script!</p>
      </div>

      <div class="pg-foot">
        <span>Fleur de Dance &middot; Slot &amp; Roll Facilitator &amp; Play Guide</span>
        <span>Page 2 of 2</span>
      </div>
    </div>
  </div>
</body>
</html>
"""


def build_scorecard(data):
    def render_half(label):
        rows = "".join(
            f"""
            <tr>
              <td class="rnd-td">{i}</td>
              <td></td><td></td><td></td><td></td>
              <td class="tw-td"></td>
              <td class="pts-td">&#9744; +2 &nbsp; &#9744; +1</td>
            </tr>
            """
            for i in range(1, 7)
        )
        return f"""
        <div class="half-sheet">
          <div class="sc-frame">
            <div class="sc-top">
              <div>
                <div class="eyebrow">FLEUR DE DANCE &middot; GAME NIGHT ROLL SHEET</div>
                <div class="sc-title serif">Slot &amp; Roll Scorecard</div>
              </div>
              <div class="mode-checks">
                <span>&#9744; 1d6 Starter</span>
                <span>&#9744; 2d6 Full Mozart</span>
              </div>
            </div>

            <div class="names-row">
              <div class="name-line"><strong>Lead / Partner A:</strong> <span class="blank"></span></div>
              <div class="name-line"><strong>Follow / Partner B:</strong> <span class="blank"></span></div>
            </div>

            <table class="sc-table">
              <thead>
                <tr>
                  <th style="width:7%;">Rnd</th>
                  <th style="width:11%;border-top:2pt solid #8B4A2B;">1. Setup</th>
                  <th style="width:12%;border-top:2pt solid #48607A;">2. Redirect</th>
                  <th style="width:11%;border-top:2pt solid #7A2333;">3. Accent</th>
                  <th style="width:11%;border-top:2pt solid #2F6E5B;">4. Reset</th>
                  <th style="width:30%;border-top:2pt solid #B08A3E;">Twist Card / Cue Word</th>
                  <th style="width:18%;border-top:2pt solid #2A2024;">Flow / Twist</th>
                </tr>
              </thead>
              <tbody>
                {rows}
              </tbody>
            </table>

            <div class="sc-bottom">
              <div class="sc-note"><strong>Scoring:</strong> Complete 4-slot sequence cleanly = <strong>+2 pts</strong> &middot; Nail Twist Card = <strong>+1 bonus pt</strong> &middot; Lock: Open L-R Anchor</div>
              <div class="total-box">Total: <span class="tot-blank"></span></div>
            </div>
          </div>
        </div>
        """

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Slot &amp; Roll — Game Night Roll Sheet &amp; Scorecard (2-Up)</title>
<style>
  @page {{ size: 8.5in 11in; margin: 0; }}
  {BASE_PRINT_CSS}
  body {{ width: 8.5in; height: 11in; background: #FFFFFF; display: flex; flex-direction: column; }}
  .half-sheet {{
    width: 8.5in; height: 5.5in;
    padding: 0.28in 0.36in;
    background: #F1E7D3;
  }}
  .cut-line {{
    width: 8.5in; height: 0;
    border-top: 1pt dashed #9B8868;
    position: relative;
  }}
  .cut-label {{
    position: absolute; top: -6.5pt; right: 0.4in;
    background: #F1E7D3; padding: 0 5pt;
    font-size: 6.5pt; color: #7B6970; letter-spacing: 0.8pt; text-transform: uppercase;
  }}
  .sc-frame {{
    width: 100%; height: 100%;
    background: #FAF5EA;
    border: 1.5pt solid #B08A3E;
    padding: 0.2in 0.26in 0.16in;
    display: flex; flex-direction: column; justify-content: space-between;
  }}
  .sc-top {{
    display: flex; justify-content: space-between; align-items: flex-end;
    border-bottom: 1pt solid #D9C7A3; padding-bottom: 6pt;
  }}
  .eyebrow {{ font-size: 6.8pt; letter-spacing: 1.8pt; color: #8B4A2B; font-weight: 700; }}
  .sc-title {{ font-size: 16pt; font-weight: 700; color: #2A2024; line-height: 1.1; }}
  .mode-checks {{ display: flex; gap: 12pt; font-size: 8.5pt; font-weight: 600; color: #2A2024; }}
  .names-row {{
    display: grid; grid-template-columns: 1fr 1fr; gap: 16pt;
    margin: 8pt 0 7pt; font-size: 8.5pt;
  }}
  .name-line {{ display: flex; align-items: flex-end; gap: 6pt; }}
  .blank {{ flex: 1; border-bottom: 0.9pt solid #8C7B65; height: 11pt; }}
  .sc-table {{ width: 100%; border-collapse: collapse; flex: 1; }}
  .sc-table th {{
    background: #EFE4CE; font-size: 7.4pt; padding: 4.5pt 4pt;
    text-align: center; border-bottom: 1.2pt solid #B08A3E; color: #2A2024;
  }}
  .sc-table td {{
    border: 0.6pt solid #D6C4A3; height: 26pt; text-align: center; font-size: 8pt; color: #5B4A50;
  }}
  .rnd-td {{ font-family: 'Baskerville', Georgia, serif; font-weight: 700; font-size: 9.5pt; background: #F5ECDC; color: #2A2024; }}
  .pts-td {{ font-size: 7.5pt; color: #5B4A50; }}
  .sc-bottom {{
    margin-top: 8pt; display: flex; justify-content: space-between; align-items: center;
  }}
  .sc-note {{ font-size: 7.2pt; color: #5B4A50; }}
  .total-box {{
    font-family: 'Baskerville', Georgia, serif; font-size: 11pt; font-weight: 700;
    background: #F1E7D3; border: 1pt solid #B08A3E; border-radius: 4pt;
    padding: 3pt 10pt; display: flex; align-items: flex-end; gap: 6pt;
  }}
  .tot-blank {{ display: inline-block; width: 32pt; border-bottom: 1pt solid #2A2024; }}
</style>
</head>
<body>
  {render_half("Top")}
  <div class="cut-line"><span class="cut-label">&#9986; Cut along dashed line</span></div>
  {render_half("Bottom")}
</body>
</html>
"""


def build_triple_families_chart(data):
    fams = data["tripleFamilies"]
    cols_html = []
    for fam in fams:
        rows = []
        for v in fam["variations"]:
            basic_tag = ' <span class="basic-pill">Basic</span>' if v.get("isBasic") else ""
            rows.append(
                f"""
                <div class="tf-row">
                  <div class="tf-num serif" style="border-color:{fam["color"]};color:{fam["color"]};">{v["roll"]}</div>
                  <div class="tf-text">
                    <div class="tf-name serif">{esc(v["name"])}{basic_tag}</div>
                    <div class="tf-cue">{esc(v["mechanicCue"])}</div>
                    <div class="tf-meta">Cue: <strong>{esc(v["cueWord"])}</strong></div>
                  </div>
                </div>
                """
            )
        cols_html.append(
            f"""
            <div class="tf-col" style="border-top: 4pt solid {fam["color"]};">
              <div class="tf-col-head" style="background:{fam["accentBg"]};">
                <div class="tf-col-title serif" style="color:{fam["color"]};">{esc(fam["name"])} Triples</div>
                <div class="tf-col-tag">{esc(fam["tagline"])}</div>
              </div>
              <div class="tf-col-body">
                {"".join(rows)}
              </div>
            </div>
            """
        )

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Slot &amp; Roll — Three Triple Families Reference Chart</title>
<style>
  @page {{ size: 11in 8.5in; margin: 0; }}
  {BASE_PRINT_CSS}
  body {{ width: 11in; height: 8.5in; background: #F1E7D3; padding: 0.24in; }}
  .sheet {{
    width: 100%; height: 100%;
    background: #FAF5EA;
    border: 1.5pt solid #B08A3E;
    padding: 0.18in 0.26in 0.15in;
    display: flex; flex-direction: column; justify-content: space-between;
  }}
  header {{ text-align: center; border-bottom: 1pt solid #D6C39E; padding-bottom: 6pt; }}
  .eyebrow {{ font-size: 7pt; letter-spacing: 2.2pt; text-transform: uppercase; color: #8B4A2B; font-weight: 700; }}
  h1 {{ font-size: 19pt; font-weight: 600; color: #2A2024; line-height: 1.08; margin-top: 1pt; }}
  .sub {{ font-size: 8.4pt; font-style: italic; color: #5B4A50; margin-top: 1.5pt; }}
  .grid {{
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 12pt;
    flex: 1; margin-top: 9pt;
  }}
  .tf-col {{
    background: #FFFFFF; border: 0.8pt solid #D6C39E; border-radius: 5pt;
    display: flex; flex-direction: column; overflow: hidden;
  }}
  .tf-col-head {{
    padding: 7pt 10pt; border-bottom: 0.8pt solid #DFD2B8; text-align: center;
  }}
  .tf-col-title {{ font-size: 13pt; font-weight: 700; line-height: 1.1; }}
  .tf-col-tag {{ font-size: 7.8pt; font-weight: 700; color: #3A2E33; margin-top: 2pt; font-style: italic; }}
  .tf-col-body {{
    padding: 6pt 9pt; display: flex; flex-direction: column; justify-content: space-between; flex: 1; gap: 4pt;
  }}
  .tf-row {{
    display: flex; align-items: flex-start; gap: 7pt;
    padding-bottom: 4.5pt; border-bottom: 0.5pt dashed #E3D6BE;
  }}
  .tf-row:last-child {{ border-bottom: none; padding-bottom: 0; }}
  .tf-num {{
    width: 19pt; height: 19pt; border-radius: 50%; border: 1.2pt solid;
    background: #FAF5EA; font-size: 10.5pt; font-weight: 700;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 1pt;
  }}
  .tf-name {{ font-size: 8.8pt; font-weight: 700; color: #2A2024; line-height: 1.15; }}
  .basic-pill {{
    font-family: 'Avenir Next', Arial, sans-serif;
    font-size: 5.8pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5pt;
    background: #F5E8C8; color: #6B4710; border: 0.5pt solid #B08A3E;
    padding: 0.8pt 4pt; border-radius: 99pt; vertical-align: middle; margin-left: 3pt;
  }}
  .tf-cue {{ font-size: 6.9pt; color: #4B3C41; line-height: 1.3; margin-top: 1.5pt; }}
  .tf-meta {{ font-size: 6.4pt; color: #7B6970; margin-top: 1pt; }}
  .tf-meta strong {{ color: #2A2024; }}
  footer {{
    margin-top: 7pt; padding-top: 5pt; border-top: 0.75pt solid #D9C7A3;
    display: flex; justify-content: space-between; font-size: 7.3pt; color: #5B4A50;
  }}
</style>
</head>
<body>
  <div class="sheet">
    <header>
      <div class="eyebrow">Fleur de Dance &middot; West Coast Swing Triple Taxonomy &middot; Expansion Chart</div>
      <h1 class="serif">Slot &amp; Roll &mdash; The Three Triple Families</h1>
      <div class="sub">Pick a family to drill (or roll a bonus die) &mdash; then roll 1d6 to layer that triple variation onto your 4-slot sequence</div>
    </header>

    <div class="grid">
      {"".join(cols_html)}
    </div>

    <footer>
      <div><strong>How to Use:</strong> Roll your normal 4-slot sequence, then roll 1d6 inside <strong>Swinging</strong>, <strong>Springing</strong>, or <strong>Driving</strong> and weave that triple action into every matching pattern or anchor!</div>
      <div><strong>Fleur de Dance</strong> &middot; Slot &amp; Roll Triple Expansion</div>
    </footer>
  </div>
</body>
</html>
"""


def build_triple_families_cards(data):
    fams = data["tripleFamilies"]
    cards = []
    for fam in fams:
        for v in fam["variations"]:
            cards.append({"fam": fam, "v": v})

    assert len(cards) == 18, f"Expected 18 triple cards, got {len(cards)}"

    def render_front(c):
        fam = c["fam"]
        v = c["v"]
        basic_pill = '<span class="tc-basic">Basic Action</span>' if v.get("isBasic") else ""
        return f"""
        <div class="card card-tf" style="border-top: 4.5pt solid {fam["color"]};">
          <div class="tc-top">
            <span class="tc-fam" style="color:{fam["color"]};">{esc(fam["name"]).upper()} TRIPLE</span>
            <span class="tc-roll serif" style="border-color:{fam["color"]};color:{fam["color"]};">{v["roll"]}</span>
          </div>
          <div class="tc-tagline">{esc(fam["tagline"])}</div>
          <div class="tc-badges">
            <span class="tc-cue-pill" style="background:{fam["accentBg"]};color:{fam["color"]};">Cue: {esc(v["cueWord"])}</span>
            {basic_pill}
          </div>
          <div class="tc-title serif">{esc(v["name"])}</div>
          <div class="tc-mech">
            <div class="tc-lbl">MECHANIC</div>
            <p>{esc(v["mechanicCue"])}</p>
          </div>
          <div class="tc-app">
            <div class="tc-lbl">IN YOUR SEQUENCE</div>
            <p>{esc(v["applicationTip"])}</p>
          </div>
          <div class="tc-foot">Fleur de Dance &middot; Triple Families Bonus Deck</div>
        </div>
        """

    def render_back(c):
        fam = c["fam"]
        return f"""
        <div class="card card-back">
          <div class="bk-frame" style="border-color:{fam["color"]};">
            <div class="bk-studio">FLEUR DE DANCE</div>
            <div class="bk-ornament" style="color:{fam["color"]};">&#9672;</div>
            <div class="bk-title serif">Triple Focus</div>
            <div class="bk-pill" style="background:{fam["color"]};">{esc(fam["name"]).upper()} TRIPLE</div>
            <div class="bk-sub">{esc(fam["tagline"])}</div>
          </div>
        </div>
        """

    pages_html = []
    for i in range(0, len(cards), 9):
        chunk = cards[i : i + 9]
        fronts = "".join(f'<div class="cell">{render_front(c)}</div>' for c in chunk)
        pages_html.append(f'<div class="sheet">{fronts}</div>')
        mirrored = []
        for r in range(0, 9, 3):
            mirrored.extend(reversed(chunk[r : r + 3]))
        backs = "".join(f'<div class="cell">{render_back(c)}</div>' for c in mirrored)
        pages_html.append(f'<div class="sheet">{backs}</div>')

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Slot &amp; Roll — Triple Families Poker Cards (18 Cards, 3x3 Duplex)</title>
<style>
  @page {{ size: 8.5in 11in; margin: 0; }}
  {BASE_PRINT_CSS}
  body {{ width: 8.5in; background: #FFFFFF; }}
  .sheet {{
    width: 8.5in; height: 11in;
    padding: 0.25in 0.5in;
    display: grid;
    grid-template-columns: repeat(3, 2.5in);
    grid-template-rows: repeat(3, 3.5in);
    page-break-after: always; break-after: page;
  }}
  .sheet:last-child {{ page-break-after: auto; break-after: auto; }}
  .cell {{
    width: 2.5in; height: 3.5in;
    border: 0.4pt dashed #C9B99B;
    padding: 0.08in;
  }}
  .card {{
    width: 100%; height: 100%; border-radius: 7pt; overflow: hidden;
    display: flex; flex-direction: column;
  }}
  .card-tf {{
    background: #FAF5EA; border: 1pt solid #CBB68A; padding: 8pt 9pt 6pt;
  }}
  .tc-top {{ display: flex; justify-content: space-between; align-items: center; }}
  .tc-fam {{ font-size: 6.8pt; font-weight: 800; letter-spacing: 0.9pt; }}
  .tc-roll {{
    width: 20pt; height: 20pt; border-radius: 50%; border: 1pt solid;
    background: #EFE4CE; font-size: 12.5pt; font-weight: 700;
    display: flex; align-items: center; justify-content: center;
  }}
  .tc-tagline {{ font-size: 6.8pt; font-style: italic; color: #5B4A50; margin-top: 1pt; }}
  .tc-badges {{ display: flex; gap: 4pt; align-items: center; margin-top: 5pt; }}
  .tc-cue-pill {{
    font-size: 6.5pt; font-weight: 700; padding: 1.8pt 6.5pt; border-radius: 99pt;
    border: 0.5pt solid rgba(176,138,62,0.35);
  }}
  .tc-basic {{
    font-size: 5.8pt; font-weight: 800; text-transform: uppercase;
    background: #2A2024; color: #F5E1A8; padding: 1.8pt 5.5pt; border-radius: 99pt;
  }}
  .tc-title {{
    font-size: 11.5pt; font-weight: 700; color: #2A2024; line-height: 1.18;
    margin-top: 6pt; min-height: 28pt;
  }}
  .tc-mech, .tc-app {{
    margin-top: 6pt; padding-top: 5pt; border-top: 0.6pt dashed #D6C39E;
  }}
  .tc-lbl {{ font-size: 5.8pt; font-weight: 800; letter-spacing: 0.9pt; color: #8B4A2B; margin-bottom: 2pt; }}
  .tc-mech p {{ font-size: 6.9pt; line-height: 1.35; color: #2A2024; }}
  .tc-app p {{ font-size: 6.6pt; line-height: 1.32; color: #5B4A50; font-style: italic; }}
  .tc-foot {{
    margin-top: auto; padding-top: 4pt; border-top: 0.5pt solid #E5D7BC;
    font-size: 5.6pt; text-align: center; color: #7B6970;
  }}
  .card-back {{ background: #F1E7D3; border: 1.2pt solid #B08A3E; padding: 7pt; }}
  .bk-frame {{
    width: 100%; height: 100%; border: 1pt solid #B08A3E; border-radius: 4pt;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 10pt; text-align: center;
  }}
  .bk-studio {{ font-size: 6.4pt; letter-spacing: 1.8pt; font-weight: 700; color: #8B4A2B; }}
  .bk-ornament {{ font-size: 18pt; margin: 8pt 0; }}
  .bk-title {{ font-size: 15pt; font-weight: 700; color: #2A2024; }}
  .bk-pill {{
    margin-top: 10pt; color: #FFFDF8; font-size: 6.4pt; font-weight: 800;
    letter-spacing: 0.9pt; padding: 3pt 9pt; border-radius: 99pt;
  }}
  .bk-sub {{ font-size: 6.8pt; font-style: italic; color: #5B4A50; margin-top: 7pt; }}
</style>
</head>
<body>
  {"".join(pages_html)}
</body>
</html>
"""


def main():
    data = load_data()
    outputs = {
        "starter-table.html": build_starter_table(data),
        "mozart-table.html": build_mozart_table(data),
        "move-and-twist-cards.html": build_cards_deck(data),
        "facilitator-guide.html": build_facilitator_guide(data),
        "scorecard.html": build_scorecard(data),
        "triple-families-chart.html": build_triple_families_chart(data),
        "triple-families-cards.html": build_triple_families_cards(data),
    }
    for filename, html_str in outputs.items():
        path = os.path.join(OUT_SRC_DIR, filename)
        with open(path, "w", encoding="utf-8") as f:
            f.write(html_str)
        print(f"Generated {path}")


if __name__ == "__main__":
    main()
