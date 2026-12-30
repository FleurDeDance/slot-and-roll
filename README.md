# Slot & Roll: A West Coast Swing Dice Game
**Fleur de Dance Edition**

A modular West Coast Swing practice drill, classroom toolkit, and studio game night experience inspired by the 18th-century *Musikalisches Würfelspiel* (musical dice game).

Every pattern in all four slots obeys a strict **Universal Mechanical Lock**—starting and ending in **Open Left-to-Right (L-R) connection at Anchor** with **Lead Left / Follow Right free on Count 1**—so all **1,296** Starter combinations and **14,641** Full Mozart combinations flow cleanly with zero wrist-twists, 100% upright feet-on-floor safety, and seamless looping from Slot 4 back into Slot 1.

---

## 1. Interactive Web App (`app/` & `wordpress-plugin/`)

- **Best for Students & Studio Website (WordPress Plugin):** Upload `wordpress-plugin/slot-and-roll-wcs.zip` in **WordPress Dashboard → Plugins → Add New → Upload Plugin**, click **Activate**, and place the shortcode `[slot_and_roll]` on any page! Works on phones, iPads, and computers with zero theme conflicts and native embedded YouTube playback.
- **How to open on your Mac (with embedded YouTube):** Double-click **`Launch Slot & Roll.command`** in this folder (`http://localhost:8765`).
- **Offline fallback:** Double-click `app/index.html` directly (works 100% offline—music opens cleanly on YouTube in a separate tab).
- **Key Features:**
  - **Simple View (Default for New Dancers) vs. Studio View (Full Toolkit):** Opens in a calm, step-by-step **Simple View** that slows everything down to **one move at a time** (`Step 1 → 2 → 3 → 4 → Dance All 4`) with an **`I'm Leading` / `I'm Following`** role toggle and zero jargon. Switch to **Studio View** in one click for the complete teaching & game-night dashboard!
  - Switch between **1d6 Starter (1,296 combos)** and **2d6 Full Mozart Bell-Curve (14,641 combos)**.
  - Roll all 4 slots at once (`Spacebar`), **Lock / Re-Roll** individual slots, or click any move in the **Master Lookup Table** to build custom drills for private lessons.
  - **32-Beat Phrase Lock & Extension Tips:** Live beat equation plus beat-matched WCS extension suggestions (`+2`, `+4`, `+6`, `+8`) to finish any 32-beat musical phrase cleanly on Beat 1.
  - **Dark Mode (`D` key) & Studio Projector Mode (`P` key):** Toggle between Warm Parchment and everyday Dark Espresso Lounge mode, or launch full-screen high-contrast Projector Mode for dim dance floors.
  - **Triple Families Bonus Roller (`F` key):** Roll a functional triple variation inside **Swinging** (*stays in, then moves out*), **Springing** (*moves out, then comes back in*), or **Driving** (*continues in a direction*), with one-click family filters for targeted class drills, plus a clickable **Triple Families** reference tab.
  - **24 Game Night Twist Cards (`T` key):** Filter across **Connection & Feel**, **Musicality & Phrasing**, **Playful & Social**, and **Artistic Expression**—plus direct access to your **FDD Music 92 BPM YouTube DJ Mix (Vol. 1)**, **Round Timer**, **Saved Combos Log**, and **Studio Deck Customizer** (with JSON export/import).

---

## 2. Printable Tabletop Game Kit (`printable-kit/`)

All seven print-ready US Letter PDFs are pre-generated and ready for home or print-shop printing:

1. **`01_1d6_Starter_Table.pdf`** *(1 page, US Letter Landscape)* — Single-page laminate-ready tabletop mat for 1d6 Starter play (with Triple Family tags).
2. **`02_2d6_Mozart_Master_Table.pdf`** *(1 page, US Letter Landscape)* — Complete color-coded 2d6 Bell-Curve master reference sheet (with Triple Family tags).
3. **`03_Printable_Move_and_Twist_Cards.pdf`** *(16 pages, US Letter Portrait — 72 poker-size `2.5" × 3.5"` cards + matching duplex backs)*:
   - Includes all **44 Full Mozart Move Cards** (with `★ 1d6` tags and Triple Family badges), all **24 Game Night Twist Cards** (including **Artistic Expression** and **Slip & Grip Floor Friction**), and **4 Studio Quick-Reference Cards** (Universal Key, 32-Beat Extension Guide, Triple Families Key, Game Night Formats).
   - **Printing Tip:** Print at **100% / Actual Size** with **Double-Sided: Flip on Long Edge** (card backs are pre-mirrored for accurate duplex alignment). Fits standard `2.5" × 3.5"` playing-card sleeves.
4. **`04_Facilitator_and_Play_Guide.pdf`** *(2 pages, US Letter Portrait)* — Playbook for Private Lessons/Home Practice, Group Classes/Workshops, 3 Studio Game Night party formats (*Roll & Flow*, *The Dice Duel*, *Mozart Marathon*), and Triple Families overview.
5. **`05_Game_Night_Roll_Sheet_Scorecard.pdf`** *(1 page, 2-up half-sheets)* — Print 1 sheet per 2 couples and cut along the center dashed line.
6. **`06_Triple_Families_Reference_Chart.pdf`** *(1 page, US Letter Landscape)* — Laminate-ready 3-column tabletop chart for **Swinging**, **Springing**, and **Driving** (6 studio variations per family).
7. **`07_Triple_Families_Poker_Cards.pdf`** *(4 pages, US Letter Portrait — 18 poker-size `2.5" × 3.5"` cards + pre-mirrored duplex backs)* — Sleeve-ready bonus deck for rolling or drawing Triple Focus challenges (print double-sided, **Flip on Long Edge**, 100% scale).

---

## 3. Keeping Printables Synced After Edits

The printable HTML templates are generated directly from `app/moves-data.js`. If you ever edit `app/moves-data.js`, regenerate the HTML templates by running:

```bash
python3 "printable-kit/src/generate_printables.py"
```
