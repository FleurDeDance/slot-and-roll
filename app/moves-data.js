/*
 * Slot & Roll: A West Coast Swing Dice Game — Fleur de Dance Edition
 * Single Source of Truth for both the Interactive Web App and Printable Kit.
 *
 * Universal Mechanical Key (WCS Slot Lock):
 * Every move enters and exits in Open Left-to-Right (L-R) connection at Anchor,
 * Lead Left foot free / Follow Right foot free on Count 1.
 */

window.SLOT_AND_ROLL_DATA = {
  "meta": {
    "title": "Slot & Roll",
    "subtitle": "A West Coast Swing Dice Game",
    "studio": "Fleur de Dance",
    "mechanicalKey": {
      "hold": "Open L-to-R at Anchor (facing down the slot)",
      "weight": "Lead Left / Follow Right free on Count 1",
      "safety": "100% upright, feet-on-floor social WCS patterns",
      "looping": "Slot 4 resolves to neutral Open L-to-R so you can loop straight back into Slot 1"
    }
  },
  "slots": [
    {
      "id": "setup",
      "number": 1,
      "name": "Setup",
      "shortJob": "Establish Slot & Connection",
      "entryExit": "Open L-R Anchor → Open L-R Anchor",
      "color": "#8B4A2B",
      "accentBg": "#F7ECE6"
    },
    {
      "id": "redirect",
      "number": 2,
      "name": "Redirect",
      "shortJob": "Turns, Whips & Rotational Flow",
      "entryExit": "Open L-R Anchor → Open L-R Anchor",
      "color": "#48607A",
      "accentBg": "#E9EEF4"
    },
    {
      "id": "accent",
      "number": 3,
      "name": "Accent",
      "shortJob": "Musicality, Pause & Texture",
      "entryExit": "Open L-R Anchor → Open L-R Anchor",
      "color": "#7A2333",
      "accentBg": "#F6E7EA"
    },
    {
      "id": "reset",
      "number": 4,
      "name": "Reset",
      "shortJob": "Resolve, Breathe & Re-Center",
      "entryExit": "Open L-R Anchor → Neutral Open L-R",
      "color": "#2F6E5B",
      "accentBg": "#E6F1ED"
    }
  ],
  "bellCurve2d6": {
    "2": {
      "ways": 1,
      "pct": 2.8,
      "tier": "wildcard"
    },
    "3": {
      "ways": 2,
      "pct": 5.6,
      "tier": "wildcard"
    },
    "4": {
      "ways": 3,
      "pct": 8.3,
      "tier": "tweak"
    },
    "5": {
      "ways": 4,
      "pct": 11.1,
      "tier": "tweak"
    },
    "6": {
      "ways": 5,
      "pct": 13.9,
      "tier": "core"
    },
    "7": {
      "ways": 6,
      "pct": 16.7,
      "tier": "core"
    },
    "8": {
      "ways": 5,
      "pct": 13.9,
      "tier": "core"
    },
    "9": {
      "ways": 4,
      "pct": 11.1,
      "tier": "tweak"
    },
    "10": {
      "ways": 3,
      "pct": 8.3,
      "tier": "tweak"
    },
    "11": {
      "ways": 2,
      "pct": 5.6,
      "tier": "wildcard"
    },
    "12": {
      "ways": 1,
      "pct": 2.8,
      "tier": "wildcard"
    }
  },
  "mozart2d6": {
    "setup": [
      {
        "roll": 2,
        "name": "Double-Hand Shadow Walk-In to Open",
        "beats": 8,
        "tier": "wildcard",
        "cueWord": "Glide",
        "leadCue": "Collect both hands on 1–2 into brief side-by-side shadow walks (3–4), then open smoothly to L-R by 7&8.",
        "followCue": "Stay grounded in your slot as Lead steps beside you; ride the shared momentum back to your L-R anchor.",
        "floorcraft": "Check beside you before stepping into shadow alignment.",
        "tripleFamily": "driving"
      },
      {
        "roll": 3,
        "name": "Rolling-Count Sugar Push (Slow 1–4)",
        "beats": 8,
        "tier": "wildcard",
        "cueWord": "Stretch",
        "leadCue": "Stretch counts 1–4 into two syrupy, slow walks into compression before releasing cleanly on 5–6, anchor 7&8.",
        "followCue": "Don't rush the arrival—match Lead's slowed center through count 4, then rebound crisply into 7&8.",
        "floorcraft": "Great for crowded floors—stays compact in place.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 4,
        "name": "Passing Tuck (Two-Hand → L-R)",
        "beats": 6,
        "tier": "tweak",
        "cueWord": "Crisp",
        "leadCue": "Clear the Left Side Pass lane, offer a clean two-hand tuck prep on 3&4, and release right hand for L-R anchor.",
        "followCue": "Travel down the slot on 1–2, collect into the brief tuck on 3&4, and turn cleanly into your 5&6 anchor.",
        "tripleFamily": "springing"
      },
      {
        "roll": 5,
        "name": "Handshake (R-to-R) Pass to L-R",
        "beats": 6,
        "tier": "tweak",
        "cueWord": "Flight",
        "leadCue": "Switch cleanly to Right-to-Right on the anchor prep, pass down the slot, and trade back to L-R on 5&6.",
        "followCue": "Keep your frame calm through the hand switch and glide straight down the slot without overturning.",
        "tripleFamily": "driving"
      },
      {
        "roll": 6,
        "name": "Left Side Pass",
        "beats": 6,
        "tier": "core",
        "cueWord": "Roll",
        "leadCue": "Step off the rail on 1–2 to invite Follow cleanly down your left side; re-center into L-R anchor on 5&6.",
        "followCue": "Roll heel-to-toe straight down the slot on 1–2 and settle smoothly behind your front foot on 5&6.",
        "tripleFamily": "driving"
      },
      {
        "roll": 7,
        "name": "Basic Sugar Push",
        "beats": 6,
        "tier": "core",
        "cueWord": "Press",
        "leadCue": "Stay grounded through the floor as Follow arrives into 3&4 compression; avoid chasing or gripping the hands.",
        "followCue": "Walk forward with floor pressure into soft compression on 3&4, then absorb away into a settled 5&6 anchor.",
        "tripleFamily": "springing"
      },
      {
        "roll": 8,
        "name": "Underarm Pass (Right Side)",
        "beats": 6,
        "tier": "core",
        "cueWord": "Flight",
        "leadCue": "Open the right lane early on 1–2, lift the L-R window above head level on 3&4, and lower smoothly for 5&6.",
        "followCue": "Keep walking forward under the raised frame on 1–2 before turning calmly to face Lead on 5&6.",
        "tripleFamily": "driving"
      },
      {
        "roll": 9,
        "name": "Sugar Tuck (to L-R Exit)",
        "beats": 6,
        "tier": "tweak",
        "cueWord": "Snap",
        "leadCue": "Build Sugar Push compression on 3, add a subtle upward tuck-prep on 4, and release into a clean L-R anchor.",
        "followCue": "Wait for the compression peak on 3–4 before pivoting cleanly out of the tuck and grounding your 5&6 anchor.",
        "tripleFamily": "springing"
      },
      {
        "roll": 10,
        "name": "Two-Hand Sugar Push (to L-R Release)",
        "beats": 6,
        "tier": "tweak",
        "cueWord": "Press",
        "leadCue": "Connect both hands lightly on 1–2 for balanced double-hand compression on 3&4; drop right hand for L-R anchor.",
        "followCue": "Feel even, cushiony tone across both palms on 3&4—no pushing—then settle cleanly into your left-to-right anchor.",
        "tripleFamily": "springing"
      },
      {
        "roll": 11,
        "name": "Behind-the-Back Hand-Change Pass",
        "beats": 6,
        "tier": "wildcard",
        "cueWord": "Flight",
        "leadCue": "Lead a smooth pass, pass Follow's hand behind your back from left to right and back to L-R by count 5&6.",
        "followCue": "Keep your hand quiet and predictable at waist height as you pass—trust Lead to pick up the connection.",
        "floorcraft": "Keep elbows close to your torso on busy floors.",
        "tripleFamily": "driving"
      },
      {
        "roll": 12,
        "name": "Checked Sugar Push w/ Hip Catch",
        "beats": 8,
        "tier": "wildcard",
        "cueWord": "Settle",
        "leadCue": "Absorb compression on 3–4, add a playful second check/rebound on 5–6 with relaxed hips, then anchor 7&8.",
        "followCue": "Stay elastic through the double-check—let your hips settle through the floor before releasing to 7&8.",
        "floorcraft": "Keep checks small and centered inside your own slot.",
        "tripleFamily": "springing"
      }
    ],
    "redirect": [
      {
        "roll": 2,
        "name": "Reverse Whip w/ Free Spin Exit",
        "beats": 8,
        "tier": "wildcard",
        "cueWord": "Spot",
        "leadCue": "Rotate smoothly through Reverse Whip (1–4), release gently into a free spin on 5–6, and catch L-R cleanly on 7&8.",
        "followCue": "Keep your axis stacked and spot the slot on 5–6; offer a quiet right hand on 7&8 to reconnect.",
        "floorcraft": "Verify the far end of your slot is clear before releasing.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 3,
        "name": "Basket Whip w/ Double Outside Turn",
        "beats": 8,
        "tier": "wildcard",
        "cueWord": "Spot",
        "leadCue": "Load a cushiony Basket on 3&4, give a crisp vertical frame cue on 5 for a clean double turn, reconnect L-R on 7&8.",
        "followCue": "Use the floor rebound out of 4 to power compact turns on 5–6, spotting down the slot into your anchor.",
        "floorcraft": "Keep turns tight on your center line.",
        "tripleFamily": "springing"
      },
      {
        "roll": 4,
        "name": "Whip w/ Inside Turn",
        "beats": 8,
        "tier": "tweak",
        "cueWord": "Rotate",
        "leadCue": "Bring Follow cleanly across on 3&4, raise L-R frame early on 5 to guide a smooth inside turn, and anchor 7&8.",
        "followCue": "Complete your 3&4 redirect before turning inside on 5–6; let your ribs lead the rotation into 7&8.",
        "tripleFamily": "driving"
      },
      {
        "roll": 5,
        "name": "Basic Reverse Whip",
        "beats": 8,
        "tier": "tweak",
        "cueWord": "Rotate",
        "leadCue": "Step across the slot on 1–2 into counter-clockwise rotation on 3&4, unwind down the slot on 5–6, anchor 7&8.",
        "followCue": "Walk forward on 1–2 and allow Lead to wrap/rotate around your center on 3&4 before walking out cleanly on 5–6.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 6,
        "name": "Basic Whip",
        "beats": 8,
        "tier": "core",
        "cueWord": "Rotate",
        "leadCue": "Clear the rail on 1–2, catch gently in closed on 3&4 with rotational body lead, and release straight on 5–6 to 7&8.",
        "followCue": "Drive forward down the slot on 1–2, absorb into closed connection on 4, and glide straight out into your 7&8 anchor.",
        "tripleFamily": "driving"
      },
      {
        "roll": 7,
        "name": "Underarm Outside Turn",
        "beats": 6,
        "tier": "core",
        "cueWord": "Spot",
        "leadCue": "Send Follow down your right side on 1–2, shape a clean overhead halo on 3&4 for an outside turn, anchor L-R on 5&6.",
        "followCue": "Keep your turn narrow down the slot as you pass under the raised arm, landing centered on 5&6.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 8,
        "name": "Left Side Pass w/ Inside Turn",
        "beats": 6,
        "tier": "core",
        "cueWord": "Rotate",
        "leadCue": "Open the left rail on 1–2 and offer an early, relaxed overhead prep on 2–3 to guide a smooth inside turn into 5&6.",
        "followCue": "Finish walking past on 2 before turning counter-clockwise smoothly through 3&4 into your grounded L-R anchor.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 9,
        "name": "Whip w/ Outside Turn",
        "beats": 8,
        "tier": "tweak",
        "cueWord": "Shape",
        "leadCue": "Hit a grounded closed catch on 4, then guide a smooth clockwise outside turn on 5–6, catching L-R on 7&8.",
        "followCue": "Stay connected through your back on 4 so the outside turn on 5–6 flows effortlessly out of your center.",
        "tripleFamily": "driving"
      },
      {
        "roll": 10,
        "name": "Basic Basket Whip",
        "beats": 8,
        "tier": "tweak",
        "cueWord": "Press",
        "leadCue": "Use two-hand entry to guide Follow into a soft shoulder-height basket on 3&4, release straight out on 5–6 to L-R anchor.",
        "followCue": "Settle gently into the basket stretch on 4 with soft elbows before launching cleanly down the slot on 5–6.",
        "tripleFamily": "springing"
      },
      {
        "roll": 11,
        "name": "Double-Turn Left Side Pass",
        "beats": 6,
        "tier": "wildcard",
        "cueWord": "Snap",
        "leadCue": "Prep cleanly on 2 with quiet vertical framing so Follow has clear space for a crisp double inside turn into 5&6.",
        "followCue": "Pull your arms close to your frame and spot the far wall twice through 3&4 before braking into 5&6.",
        "floorcraft": "Leave extra overhead space and avoid drifting sideways.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 12,
        "name": "Hammerlock / Cuddle Whip to Open",
        "beats": 8,
        "tier": "wildcard",
        "cueWord": "Shape",
        "leadCue": "Keep Follow's arm completely relaxed at waist level into the cuddle/hammerlock on 3&4; unwind cleanly to L-R on 5–8.",
        "followCue": "Never force the shoulder—let your torso turn with the wrap on 3&4 and unroll smoothly into your 7&8 anchor.",
        "floorcraft": "Zero arm-pulling; move strictly from the torso.",
        "tripleFamily": "swinging"
      }
    ],
    "accent": [
      {
        "roll": 2,
        "name": "Slingshot (Elastic Launch to Anchor)",
        "beats": 8,
        "tier": "wildcard",
        "cueWord": "Stretch",
        "leadCue": "Build deep, upright elastic leverage on 3–4 as Follow draws back, then glide past cleanly into a dramatic 7&8 anchor.",
        "followCue": "Stay 100% upright over your own feet as you load the elastic stretch on 3–4, then release smoothly down the slot.",
        "floorcraft": "100% feet-on-floor; verify clear slot behind Follow.",
        "tripleFamily": "springing"
      },
      {
        "roll": 3,
        "name": "Reverse Same Side Whip (Stop-and-Go)",
        "beats": 8,
        "tier": "wildcard",
        "cueWord": "Snap",
        "leadCue": "Start a Right Side Pass on 1–2, softly check Follow's shoulder blade on count 4, rebound down the slot 5–6, anchor 7&8.",
        "followCue": "Travel down the slot on 1–2, hit a crisp grounded forward check on 4 when caught, then rebound back cleanly into 7&8.",
        "floorcraft": "Keep the count-4 check cushioned and compact.",
        "tripleFamily": "springing"
      },
      {
        "roll": 4,
        "name": "Body Roll / Wave in Sugar Push",
        "beats": 8,
        "tier": "tweak",
        "cueWord": "Shape",
        "leadCue": "Hold steady, grounded compression on 3–4–5–6 so Follow (or both partners) can ripple a slow wave before anchoring 7&8.",
        "followCue": "Initiate the wave smoothly from ribs to hips on 3–6 while keeping weight anchored through your feet into 7&8.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 5,
        "name": "Delayed Walks (Slow-Slow 1–4) Pass",
        "beats": 8,
        "tier": "tweak",
        "cueWord": "Roll",
        "leadCue": "Take two lush, slow 2-beat walks on 1–2 and 3–4 before finishing the pass on 5&6 and anchoring 7&8.",
        "followCue": "Stretch every inch of your heel-to-toe roll across counts 1–4; resist rushing into the triple until Lead accelerates.",
        "tripleFamily": "driving"
      },
      {
        "roll": 6,
        "name": "Anchor Play (Hitch / Slide)",
        "beats": 6,
        "tier": "core",
        "cueWord": "Crisp",
        "leadCue": "Dance a clean Sugar Push or Side Pass (1–4) and leave calm space on 5&6 for crisp anchor footwork or slides.",
        "followCue": "Keep your anchor grounded in place on 5&6 while playing with a clean hitch, heel-slide, or crisp rhythm variation.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 7,
        "name": "Sugar Push w/ Level Settle",
        "beats": 6,
        "tier": "core",
        "cueWord": "Settle",
        "leadCue": "Soften your knees slightly into the floor on 3&4 compression to create a smooth downward musical accent, then rise on 5&6.",
        "followCue": "Mirror the soft knee settle into the floor on 3&4 without hunching your posture, gliding back up into 5&6.",
        "tripleFamily": "springing"
      },
      {
        "roll": 8,
        "name": "Hesitation / Check & Release",
        "beats": 6,
        "tier": "core",
        "cueWord": "Breathe",
        "leadCue": "Create a brief, unmistakable hover/hesitation on beat 3 or 4 mid-pattern, then release smoothly into your 5&6 anchor.",
        "followCue": "Listen for the sudden quiet pause on 3–4—fill the stillness with poise rather than stepping early.",
        "tripleFamily": "springing"
      },
      {
        "roll": 9,
        "name": "Syncopated Walks (1–&2–3&4)",
        "beats": 6,
        "tier": "tweak",
        "cueWord": "Crisp",
        "leadCue": "Cue a crisp ball-change or quick-quick syncopation on counts 1–&2 down the slot, resolving cleanly to L-R anchor on 5&6.",
        "followCue": "Stay light on the balls of your feet for the quick syncopation while keeping your upper frame quiet and connected.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 10,
        "name": "Cut-Off / Redirected Pass",
        "beats": 8,
        "tier": "tweak",
        "cueWord": "Snap",
        "leadCue": "Start a pass on 1–2, gently step across the slot on 3–4 to redirect Follow back the opposite way on 5–6, anchor 7&8.",
        "followCue": "Stay centered over your feet on 3–4 so you can pivot smoothly when Lead closes the lane and sends you back.",
        "tripleFamily": "driving"
      },
      {
        "roll": 11,
        "name": "Rondé / Sweep into Anchor",
        "beats": 8,
        "tier": "wildcard",
        "cueWord": "Shape",
        "leadCue": "Offer an open, unhurried anchor window on 5–6 before settling on 7&8 so a low floor rondé can sweep cleanly.",
        "followCue": "Trace a controlled, low-to-the-floor semicircle with your free toe on 5–6, keeping the sweep strictly inside your slot.",
        "floorcraft": "Keep the sweeping toe glued to the floor and tight to your slot.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 12,
        "name": "Full 2-Beat Musical Freeze & Break",
        "beats": 8,
        "tier": "wildcard",
        "cueWord": "Snap",
        "leadCue": "Hit a crisp, total body freeze on counts 4–5 (2 full beats of stillness), then melt smoothly into your 7&8 anchor.",
        "followCue": "Lock your frame into sharp, balanced stillness on counts 4–5—no wobbling—and breathe back into motion on 6–7&8.",
        "floorcraft": "Stop over your own standing foot so zero momentum spills.",
        "tripleFamily": "springing"
      }
    ],
    "reset": [
      {
        "roll": 2,
        "name": "Shadow Walk-Around to Open Release",
        "beats": 8,
        "tier": "wildcard",
        "cueWord": "Glide",
        "leadCue": "Curve gently around a shared center axis for 4 smooth counts, opening out effortlessly to Neutral Open L-R on 7&8.",
        "followCue": "Match Lead's curved walking arc with calm posture, re-establishing the main slot cleanly on 7&8.",
        "floorcraft": "Keep the walk-around circle tight and centered.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 3,
        "name": "Slow 4-Count Gather to Stillness Anchor",
        "beats": 8,
        "tier": "wildcard",
        "cueWord": "Breathe",
        "leadCue": "Take 4 unhurried counts to gather close and drift back to Open L-R, finishing in a whisper-quiet 7&8 anchor.",
        "followCue": "Exhale and let all leftover rotational energy dissolve—arrive at 7&8 completely neutral and ready for Count 1.",
        "floorcraft": "Ideal reset after a high-energy Accent.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 4,
        "name": "Two-Hand Gather, Sway & Release",
        "beats": 6,
        "tier": "tweak",
        "cueWord": "Breathe",
        "leadCue": "Offer both hands on 1–2, share one easy side-to-side sway on 3–4, and release right hand to Neutral Open L-R on 5&6.",
        "followCue": "Let your ribcage follow the soft sway on 3–4 before settling cleanly back into L-R anchor.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 5,
        "name": "Inside Roll / Sugar Roll",
        "beats": 6,
        "tier": "tweak",
        "cueWord": "Roll",
        "leadCue": "Bring Follow in like a Sugar Push on 1–2, guide a soft, unhurried inside roll out on 3&4, and settle to Neutral L-R on 5&6.",
        "followCue": "Keep the inside roll smooth and low-effort—no forced spin—letting it unwind naturally into your calm 5&6 anchor.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 6,
        "name": "Clean Left Side Pass",
        "beats": 6,
        "tier": "core",
        "cueWord": "Roll",
        "leadCue": "Zero flash—just a silky, well-timed Left Side Pass that restores clean slot alignment and neutral L-R anchor.",
        "followCue": "Enjoy the simplicity: smooth heel-to-toe walks down the slot and a grounded, balanced 5&6 anchor.",
        "tripleFamily": "driving"
      },
      {
        "roll": 7,
        "name": "Neutral Sugar Push (Breath & Re-Center)",
        "beats": 6,
        "tier": "core",
        "cueWord": "Breathe",
        "leadCue": "Re-establish comfortable everyday tone on 3&4 compression and take a shared breath into Neutral L-R on 5&6.",
        "followCue": "Reset your posture, soften your shoulders, and meet Lead in an effortless, centered 5&6 anchor.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 8,
        "name": "Easy Underarm Walk-Through",
        "beats": 6,
        "tier": "core",
        "cueWord": "Flight",
        "leadCue": "Lift a relaxed L-R arch and let Follow stroll cleanly under to the other end of the slot, settling into Neutral L-R.",
        "followCue": "Keep the turn unhurried and linear—walk straight through the frame and land calmly on 5&6.",
        "tripleFamily": "driving"
      },
      {
        "roll": 9,
        "name": "Closed-Position Sway to Open",
        "beats": 8,
        "tier": "tweak",
        "cueWord": "Shape",
        "leadCue": "Gather softly into Closed Position on 1–2, take a calm 2-beat sway on 3–4, and open smoothly back to L-R on 5–8.",
        "followCue": "Melt comfortably into closed connection on 3–4 before opening out with fresh, neutral leverage on 7&8.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 10,
        "name": "Extended 8-Count Anchor Reset",
        "beats": 8,
        "tier": "tweak",
        "cueWord": "Settle",
        "leadCue": "Finish a basic pass or push by count 4, then add two grounded, unhurried anchor triples (5&6, 7&8) to re-sync with the music.",
        "followCue": "Stay back in your anchor through both triples—feel the floor beneath you and wait cleanly for the next Count 1.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 11,
        "name": "No-Hands Anchor Catch & Reconnect",
        "beats": 6,
        "tier": "wildcard",
        "cueWord": "Breathe",
        "leadCue": "Release L-R briefly on 3–4 during a calm pass, anchor face-to-face with eye contact, and reconnect L-R smoothly on 6.",
        "followCue": "Keep your own rhythm and slot line steady while disconnected, offering a quiet right hand on beat 6.",
        "floorcraft": "Stay strictly inside your own slot while hands-free.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 12,
        "name": "360° Walk-Around (opt. Role-Switch)",
        "beats": 8,
        "tier": "wildcard",
        "cueWord": "Glide",
        "leadCue": "Walk smoothly 360° around your partner into Neutral L-R on 7&8. Optional Game Night bonus: smoothly steal/switch roles!",
        "followCue": "Match the playful 360° orbit to neutral L-R—or accept the playful role-switch if you're both game for the next roll!",
        "floorcraft": "Keep the orbit compact; confirm role-switch with eye contact.",
        "tripleFamily": "swinging"
      }
    ]
  },
  "starter1d6": {
    "setup": [
      {
        "roll": 1,
        "name": "Left Side Pass",
        "beats": 6,
        "tier": "core",
        "cueWord": "Roll",
        "leadCue": "Step off the rail on 1–2 to invite Follow cleanly down your left side; settle into L-R anchor on 5&6.",
        "followCue": "Roll heel-to-toe straight down the slot on 1–2 and settle smoothly into your 5&6 anchor.",
        "tripleFamily": "driving"
      },
      {
        "roll": 2,
        "name": "Basic Sugar Push",
        "beats": 6,
        "tier": "core",
        "cueWord": "Press",
        "leadCue": "Stay grounded through the floor on 3&4 compression; avoid gripping or pulling the hands.",
        "followCue": "Walk forward into soft compression on 3&4, then absorb smoothly back into your 5&6 anchor.",
        "tripleFamily": "springing"
      },
      {
        "roll": 3,
        "name": "Underarm Pass (Right Side)",
        "beats": 6,
        "tier": "core",
        "cueWord": "Flight",
        "leadCue": "Open the right lane early on 1–2, lift a relaxed overhead window on 3&4, and lower smoothly for 5&6.",
        "followCue": "Walk straight forward under the raised arm before turning calmly to face Lead on 5&6.",
        "tripleFamily": "driving"
      },
      {
        "roll": 4,
        "name": "Sugar Tuck",
        "beats": 6,
        "tier": "core",
        "cueWord": "Snap",
        "leadCue": "Build Sugar Push compression on 3, add a subtle upward tuck-prep on 4, and release into a clean L-R anchor.",
        "followCue": "Wait for compression on 3–4 before pivoting smoothly out of the tuck into your 5&6 anchor.",
        "tripleFamily": "springing"
      },
      {
        "roll": 5,
        "name": "Passing Tuck",
        "beats": 6,
        "tier": "tweak",
        "cueWord": "Crisp",
        "leadCue": "Clear the Left Side Pass lane, offer a clean two-hand tuck prep on 3&4, and release to L-R anchor on 5&6.",
        "followCue": "Travel down the slot on 1–2, collect briefly into the passing tuck on 3&4, and finish cleanly on 5&6.",
        "tripleFamily": "springing"
      },
      {
        "roll": 6,
        "name": "Two-Hand Sugar Push (to L-R Release)",
        "beats": 6,
        "tier": "tweak",
        "cueWord": "Press",
        "leadCue": "Connect both hands lightly on 1–2 for even double-hand compression on 3&4; release right hand for L-R anchor.",
        "followCue": "Keep both arms soft and responsive on 3&4, then settle back smoothly into your L-R anchor.",
        "tripleFamily": "springing"
      }
    ],
    "redirect": [
      {
        "roll": 1,
        "name": "Basic Whip",
        "beats": 8,
        "tier": "core",
        "cueWord": "Rotate",
        "leadCue": "Clear the slot on 1–2, catch gently in closed on 3&4, and lead Follow straight out on 5–6 to anchor 7&8.",
        "followCue": "Walk forward confidently on 1–2, absorb into closed frame on 4, and glide straight out into 7&8.",
        "tripleFamily": "driving"
      },
      {
        "roll": 2,
        "name": "Underarm Outside Turn",
        "beats": 6,
        "tier": "core",
        "cueWord": "Spot",
        "leadCue": "Send Follow down your right side on 1–2, shape an easy overhead halo on 3&4, and settle to L-R on 5&6.",
        "followCue": "Stay tall and centered down the slot as you turn smoothly under the arm into 5&6.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 3,
        "name": "Left Side Pass w/ Inside Turn",
        "beats": 6,
        "tier": "core",
        "cueWord": "Rotate",
        "leadCue": "Open the left rail on 1–2 and offer an early, gentle overhead prep on 2–3 for a smooth inside turn.",
        "followCue": "Walk past on 1–2 before turning counter-clockwise smoothly through 3&4 into your 5&6 anchor.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 4,
        "name": "Inside Roll / Sugar Roll",
        "beats": 6,
        "tier": "core",
        "cueWord": "Roll",
        "leadCue": "Invite Follow in like a Sugar Push on 1–2, then guide a smooth, unhurried inside roll out on 3&4 to L-R anchor.",
        "followCue": "Let the gentle compression roll smoothly into an easy inside turn on 3&4 and settle on 5&6.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 5,
        "name": "Basic Basket Whip",
        "beats": 8,
        "tier": "tweak",
        "cueWord": "Press",
        "leadCue": "Guide Follow with both hands into a soft basket catch on 3&4, then release straight down the slot to L-R on 7&8.",
        "followCue": "Keep elbows soft and relaxed in the basket on 4 before gliding forward into your 7&8 anchor.",
        "tripleFamily": "springing"
      },
      {
        "roll": 6,
        "name": "Whip w/ Outside Turn",
        "beats": 8,
        "tier": "tweak",
        "cueWord": "Shape",
        "leadCue": "Land a calm closed catch on 4, then guide a clean clockwise outside turn on 5–6, catching L-R on 7&8.",
        "followCue": "Wait for the clear redirect on 4 so your outside turn on 5–6 flows easily into your 7&8 anchor.",
        "tripleFamily": "driving"
      }
    ],
    "accent": [
      {
        "roll": 1,
        "name": "Sugar Push w/ Anchor Tap/Slide",
        "beats": 6,
        "tier": "core",
        "cueWord": "Crisp",
        "leadCue": "Dance a clean Sugar Push (1–4) and leave calm space on 5&6 for playful anchor footwork.",
        "followCue": "Add a crisp toe-tap or smooth heel-slide on 5&6 while keeping your weight settled in place.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 2,
        "name": "Hesitation / Pause on 3–4",
        "beats": 6,
        "tier": "core",
        "cueWord": "Breathe",
        "leadCue": "Create a brief, clear pause on beat 3 or 4 mid-pattern, then release smoothly into your 5&6 anchor.",
        "followCue": "Listen for the quiet hover on 3–4 and hold your poise until Lead resumes motion.",
        "tripleFamily": "springing"
      },
      {
        "roll": 3,
        "name": "Slow-Slow Walk Extension",
        "beats": 8,
        "tier": "core",
        "cueWord": "Roll",
        "leadCue": "Add two extra relaxed walks (1–2, 3–4) before your triple and anchor (5&6, 7&8).",
        "followCue": "Keep walking forward smoothly whenever Lead keeps clearing the slot—don't rush to anchor early.",
        "tripleFamily": "driving"
      },
      {
        "roll": 4,
        "name": "Soft Knee Settle on Anchor",
        "beats": 6,
        "tier": "core",
        "cueWord": "Settle",
        "leadCue": "Sink gently into a grounded knee settle on 5&6 to give the end of the pattern rich downward texture.",
        "followCue": "Keep your spine tall while letting your knees soften through the floor on 5&6.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 5,
        "name": "Kick-Ball-Change Triple",
        "beats": 6,
        "tier": "tweak",
        "cueWord": "Crisp",
        "leadCue": "Keep your frame quiet and steady on 5&6 while adding a playful low kick-ball-change rhythm.",
        "followCue": "Keep the kick small, low, and crisp inside your own space without pulling on the hand.",
        "tripleFamily": "springing"
      },
      {
        "roll": 6,
        "name": "Body Roll in Compression",
        "beats": 6,
        "tier": "tweak",
        "cueWord": "Shape",
        "leadCue": "Hold steady Sugar Push compression on 3&4 to invite a subtle body wave before releasing to 5&6.",
        "followCue": "Ripple smoothly through your ribs and hips on 3&4 while staying balanced over your feet.",
        "tripleFamily": "swinging"
      }
    ],
    "reset": [
      {
        "roll": 1,
        "name": "Clean Left Side Pass",
        "beats": 6,
        "tier": "core",
        "cueWord": "Roll",
        "leadCue": "Zero flash—just a smooth, well-timed Left Side Pass back to Neutral Open L-R.",
        "followCue": "Reset your alignment with silky walks down the slot and a grounded 5&6 anchor.",
        "tripleFamily": "driving"
      },
      {
        "roll": 2,
        "name": "Neutral Sugar Push (Breath & Re-Center)",
        "beats": 6,
        "tier": "core",
        "cueWord": "Breathe",
        "leadCue": "Re-establish comfortable everyday tone on 3&4 and share an easy exhale into 5&6.",
        "followCue": "Soften your shoulders, reset your posture, and meet Lead in a calm 5&6 anchor.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 3,
        "name": "Easy Underarm Walk-Through",
        "beats": 6,
        "tier": "core",
        "cueWord": "Flight",
        "leadCue": "Lift a relaxed L-R arch and let Follow stroll calmly under to Neutral Open L-R.",
        "followCue": "Walk straight through the raised frame and land unhurried on your 5&6 anchor.",
        "tripleFamily": "driving"
      },
      {
        "roll": 4,
        "name": "Two-Hand Gather & Release",
        "beats": 6,
        "tier": "core",
        "cueWord": "Breathe",
        "leadCue": "Offer both hands on 1–2 for a brief, balanced breath on 3–4, then release to Neutral L-R on 5&6.",
        "followCue": "Feel the centered two-hand balance on 3–4 before settling cleanly back to L-R anchor.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 5,
        "name": "Closed-Position Sway to Open",
        "beats": 8,
        "tier": "tweak",
        "cueWord": "Shape",
        "leadCue": "Gather softly into Closed Position on 1–2, share a gentle sway on 3–4, and open smoothly to L-R by 7&8.",
        "followCue": "Relax into closed connection on 3–4 before opening out with fresh leverage on 7&8.",
        "tripleFamily": "swinging"
      },
      {
        "roll": 6,
        "name": "Extended Grounded Anchor",
        "beats": 8,
        "tier": "tweak",
        "cueWord": "Settle",
        "leadCue": "Finish a simple pass or push on count 4, then hold two calm anchor triples (5&6, 7&8) to re-center.",
        "followCue": "Stay patiently back in your anchor through both triples until Count 1 begins again.",
        "tripleFamily": "swinging"
      }
    ]
  },
  "twistCards": [
    {
      "id": "tw-01",
      "category": "Connection & Feel",
      "title": "Softest Frame Possible",
      "prompt": "Dance the entire 4-slot sequence at 30% tone—featherlight connection, zero gripping.",
      "cueWord": "Breathe"
    },
    {
      "id": "tw-02",
      "category": "Connection & Feel",
      "title": "No-Look Anchor",
      "prompt": "Find Slot 4's final anchor purely through body and hand connection (eyes straight ahead).",
      "cueWord": "Press"
    },
    {
      "id": "tw-03",
      "category": "Connection & Feel",
      "title": "Featherweight Compression",
      "prompt": "Make your next Sugar Push or compression moment quiet and cushioned—imagine holding a delicate pastry between your palms.",
      "cueWord": "Settle"
    },
    {
      "id": "tw-04",
      "category": "Connection & Feel",
      "title": "Slip & Grip (Floor Friction)",
      "prompt": "Play with foot-to-floor friction: glide with silky, low-friction slides on Slots 1–2, then press and grip decisively into the floor on Slots 3–4.",
      "cueWord": "Press"
    },
    {
      "id": "tw-05",
      "category": "Connection & Feel",
      "title": "Two-Finger Connection",
      "prompt": "Whenever you're in L-to-R hand hold, connect with just two relaxed fingers (no thumbs!) for effortless responsiveness.",
      "cueWord": "Flight"
    },
    {
      "id": "tw-06",
      "category": "Connection & Feel",
      "title": "Breathe Together on Slot 4",
      "prompt": "Take one shared, audible exhale together as you settle into Slot 4's final anchor.",
      "cueWord": "Breathe"
    },
    {
      "id": "tw-07",
      "category": "Musicality & Phrasing",
      "title": "Quiet Hush on Slot 3",
      "prompt": "Make Slot 3's Accent tiny, understated, and whisper-quiet instead of big.",
      "cueWord": "Settle"
    },
    {
      "id": "tw-08",
      "category": "Musicality & Phrasing",
      "title": "Double-Time Your Anchor",
      "prompt": "Add a crisp syncopation or double-time rhythm to at least one anchor in your sequence.",
      "cueWord": "Crisp"
    },
    {
      "id": "tw-09",
      "category": "Musicality & Phrasing",
      "title": "Crisp Freeze on 4",
      "prompt": "Hit one clean, deliberate micro-freeze on beat 4 of Slot 3 before releasing.",
      "cueWord": "Snap"
    },
    {
      "id": "tw-10",
      "category": "Musicality & Phrasing",
      "title": "Stretch Slot 1",
      "prompt": "Dance Slot 1's opening walks with relaxed half-time energy, then snap cleanly into Slot 2.",
      "cueWord": "Stretch"
    },
    {
      "id": "tw-11",
      "category": "Musicality & Phrasing",
      "title": "Match the Vocal",
      "prompt": "Shape Slot 3's Accent to mirror the singer or lead instrument in the music right now.",
      "cueWord": "Shape"
    },
    {
      "id": "tw-12",
      "category": "Musicality & Phrasing",
      "title": "+2 Beat Phrase Extension",
      "prompt": "Add a smooth 2-beat walk-walk or anchor extension anywhere to land squarely on the next musical 1.",
      "cueWord": "Glide"
    },
    {
      "id": "tw-13",
      "category": "Playful & Social",
      "title": "Hold Eye Contact Through Slot 2",
      "prompt": "Maintain warm, playful eye contact all the way through your Slot 2 Redirect.",
      "cueWord": "Spot"
    },
    {
      "id": "tw-14",
      "category": "Playful & Social",
      "title": "Mirror Your Partner",
      "prompt": "On Slot 4's final anchor, mirror whatever footwork or styling your partner offers.",
      "cueWord": "Shape"
    },
    {
      "id": "tw-15",
      "category": "Playful & Social",
      "title": "Trade a Smile on Every Anchor",
      "prompt": "Reset connection with a genuine smile at the end of all four slots.",
      "cueWord": "Breathe"
    },
    {
      "id": "tw-16",
      "category": "Playful & Social",
      "title": "Swap Partners After Slot 4",
      "prompt": "After resolving cleanly to Neutral Open L-R, rotate to a new partner for the next roll!",
      "cueWord": "Flight",
      "studioOnly": true
    },
    {
      "id": "tw-17",
      "category": "Playful & Social",
      "title": "Micro-Pause Before Slot 1",
      "prompt": "Hold 2 beats of playful anticipation in your opening anchor before launching Count 1.",
      "cueWord": "Breathe"
    },
    {
      "id": "tw-18",
      "category": "Playful & Social",
      "title": "Floorcraft Ninja",
      "prompt": "Shrink your entire slot by 30% as if dancing on a packed Saturday-night social floor.",
      "cueWord": "Crisp"
    },
    {
      "id": "tw-19",
      "category": "Artistic Expression",
      "title": "Contrast Your Texture",
      "prompt": "Dance Slots 1–2 with liquid, legato smoothness, then make Slot 3 sharp, crisp, and staccato.",
      "cueWord": "Shape"
    },
    {
      "id": "tw-20",
      "category": "Artistic Expression",
      "title": "Storyteller’s Mood",
      "prompt": "Choose a clear character—playful, sultry, dramatic, or joyful—and color every walk and posture line with that mood.",
      "cueWord": "Breathe"
    },
    {
      "id": "tw-21",
      "category": "Artistic Expression",
      "title": "Paint With Your Free Arm",
      "prompt": "Let your free arm finish each line organically from your ribcage and back—never frozen, never rushed.",
      "cueWord": "Shape"
    },
    {
      "id": "tw-22",
      "category": "Artistic Expression",
      "title": "Shadow & Light (Dynamic Scale)",
      "prompt": "Make Slots 1–2 bold and expansive down the slot, then draw Slot 3 into an intimate, magnetic whisper.",
      "cueWord": "Stretch"
    },
    {
      "id": "tw-23",
      "category": "Artistic Expression",
      "title": "Own the Stillness",
      "prompt": "Claim one moment of complete, poised stillness on an anchor—let the music breathe around your shape.",
      "cueWord": "Settle"
    },
    {
      "id": "tw-24",
      "category": "Artistic Expression",
      "title": "Echo the Instrument",
      "prompt": "Trace a guitar riff, horn swell, or vocal run with your styling or upper body during Slot 3.",
      "cueWord": "Glide"
    }
  ],
  "tripleFamilies": [
    {
      "id": "swinging",
      "name": "Swinging",
      "tagline": "Stays in, then moves out",
      "description": "Collects and stays grounded in place through the first two weight shifts, then projects cleanly out of the space on the exit.",
      "color": "#8B4A2B",
      "accentBg": "#F8EDE6",
      "variations": [
        {
          "roll": 1,
          "name": "5th Position Back Rock → Side Step",
          "isBasic": true,
          "cueWord": "Settle",
          "mechanicCue": "Settle snugly into a 5th-position back rock in place (3& / 5&), then step cleanly out to the side on the exit beat.",
          "applicationTip": "The foundational Swinging feel—use in anchors or resets to gather energy before opening."
        },
        {
          "roll": 2,
          "name": "5th Position → Forward Step",
          "isBasic": false,
          "cueWord": "Roll",
          "mechanicCue": "Stay compact in 5th position through the first two beats, then project smoothly forward down the slot on beat 3.",
          "applicationTip": "Great for transitioning smoothly out of an anchor or launching forward with poise."
        },
        {
          "roll": 3,
          "name": "5th Position → Back Step",
          "isBasic": false,
          "cueWord": "Breathe",
          "mechanicCue": "Collect tightly in 5th position in place, then release smoothly backward away from your partner on the exit.",
          "applicationTip": "Creates lush, unhurried anchor stretch without rushing away on the first beat."
        },
        {
          "roll": 4,
          "name": "Forward Check → Step Out",
          "isBasic": false,
          "cueWord": "Press",
          "mechanicCue": "Press softly into a contained forward check in place, then step smoothly out of the check to resolve.",
          "applicationTip": "Adds crisp musical punctuation before exiting a Sugar Push or Hesitation."
        },
        {
          "roll": 5,
          "name": "Sailor / Cross-Behind Out",
          "isBasic": false,
          "cueWord": "Shape",
          "mechanicCue": "Cross snugly behind while staying centered in place, then step cleanly out to open the lane.",
          "applicationTip": "Classic WCS anchor styling—keep the cross tight under your hips before stepping out."
        },
        {
          "roll": 6,
          "name": "Hitch & Step-Out",
          "isBasic": false,
          "cueWord": "Crisp",
          "mechanicCue": "Gather energy with a tiny, grounded in-place knee hitch, then glide smoothly out on the third beat.",
          "applicationTip": "Playful rhythmic accent that stays compact until the final outward step."
        }
      ]
    },
    {
      "id": "springing",
      "name": "Springing",
      "tagline": "Moves out, then comes back in",
      "description": "Projects outward into space, compression, or a reach on the opening beat, then rebounds cleanly back under your center.",
      "color": "#7A2333",
      "accentBg": "#F7E8EB",
      "variations": [
        {
          "roll": 1,
          "name": "Side Rock & Recover",
          "isBasic": true,
          "cueWord": "Press",
          "mechanicCue": "Step cleanly out laterally to the side, absorb into the floor, and spring smoothly back in under your center.",
          "applicationTip": "The foundational Springing action—feel the elastic rebound out and back in."
        },
        {
          "roll": 2,
          "name": "Forward Check & Rebound",
          "isBasic": false,
          "cueWord": "Snap",
          "mechanicCue": "Step out into a grounded forward check (as in compression or a Stop-and-Go), then spring straight back in.",
          "applicationTip": "Ideal for Sugar Push compression, Checked Push, or Reverse Same Side Whip."
        },
        {
          "roll": 3,
          "name": "Tap-Step-Collect",
          "isBasic": false,
          "cueWord": "Crisp",
          "mechanicCue": "Reach a light toe-tap outward into the slot, step, and collect smoothly back under your hips.",
          "applicationTip": "Clean, low-risk way to play with anchor musicality without drifting off your base."
        },
        {
          "roll": 4,
          "name": "Heel-Dig & Pull-Back",
          "isBasic": false,
          "cueWord": "Settle",
          "mechanicCue": "Extend the heel out into the floor with soft knees, then draw it crisply back in under your center.",
          "applicationTip": "Pairs beautifully with bluesy tracks and grounded anchor settles."
        },
        {
          "roll": 5,
          "name": "Kick-Ball-Change",
          "isBasic": false,
          "cueWord": "Crisp",
          "mechanicCue": "Flick a small, low kick outward into the space, then ball-change right back in under your frame.",
          "applicationTip": "Keep the kick low and your upper connection calm so it never tugs on your partner."
        },
        {
          "roll": 6,
          "name": "Swirling Spring",
          "isBasic": false,
          "cueWord": "Rotate",
          "mechanicCue": "Rock back out of center and rotate around at the end: Lead lands in a crossed-foot position while Follow finishes facing a 180° turn down the slot.",
          "applicationTip": "Fleur de Dance signature variation—keep the rotation smooth and grounded into the final anchor."
        }
      ]
    },
    {
      "id": "driving",
      "name": "Driving",
      "tagline": "Continues to move in a direction",
      "description": "Sustains uninterrupted progressive travel in one direction—forward, backward, or sideways—without stopping or reversing.",
      "color": "#2F6E5B",
      "accentBg": "#E7F2EE",
      "variations": [
        {
          "roll": 1,
          "name": "Progressive Passing Triple",
          "isBasic": true,
          "cueWord": "Flight",
          "mechanicCue": "Dance a smooth, continuous step-together-step driving steadily in one direction straight down the slot.",
          "applicationTip": "The foundational Driving triple—powers Left Side Passes, Underarm Passes, and Whip exits."
        },
        {
          "roll": 2,
          "name": "Grapevine Crossing in Front",
          "isBasic": false,
          "cueWord": "Glide",
          "mechanicCue": "Drive laterally in one continuous direction by stepping side, crossing cleanly in front, and continuing side.",
          "applicationTip": "Great for clearing the rail smoothly or styling a wide pass with lateral travel."
        },
        {
          "roll": 3,
          "name": "Grapevine Crossing in Back",
          "isBasic": false,
          "cueWord": "Glide",
          "mechanicCue": "Drive laterally in one continuous direction by stepping side, crossing smoothly behind, and continuing side.",
          "applicationTip": "Keeps hips open down the slot while traveling effortlessly across the lane."
        },
        {
          "roll": 4,
          "name": "Traveling Chassé",
          "isBasic": false,
          "cueWord": "Press",
          "mechanicCue": "Drive continuously sideways or diagonally (side-close-side) using steady floor pressure through all three steps.",
          "applicationTip": "Creates silky body flight across the slot—keep knees soft and frame level."
        },
        {
          "roll": 5,
          "name": "Forward Lock Step",
          "isBasic": false,
          "cueWord": "Roll",
          "mechanicCue": "Drive continuously forward down the slot: step forward, lock the back foot snugly behind, and drive forward again.",
          "applicationTip": "Adds crisp forward momentum to passes, whips, and extended walks."
        },
        {
          "roll": 6,
          "name": "Back Lock Step",
          "isBasic": false,
          "cueWord": "Roll",
          "mechanicCue": "Glide continuously backward down the slot: step back, lock the front foot snugly across, and continue gliding back.",
          "applicationTip": "Classic smooth Leader rail-clearing action or Follower traveling exit."
        }
      ]
    }
  ],
  "phraseExtensions": {
    "2": [
      {
        "name": "Walk-Walk Extension (+2)",
        "detail": "Add two extra smooth walks (1–2, 3–4) before your triple in Slot 1 or Slot 3."
      },
      {
        "name": "Extended Anchor Triple (+2)",
        "detail": "Add one extra grounded anchor triple (7&8) at the end of Slot 4 to settle right onto Beat 1."
      },
      {
        "name": "2-Beat Compression Hover (+2)",
        "detail": "Stretch a Sugar Push or Hesitation by 2 beats in soft compression before releasing."
      }
    ],
    "4": [
      {
        "name": "Slow-Slow Walk Stretch (+4)",
        "detail": "Turn two quick walks into two lush 2-beat slows (1–2, 3–4) on Slot 1 or Slot 3."
      },
      {
        "name": "Split Extensions (+2 +2)",
        "detail": "Add a +2 walk extension in Slot 1 and a +2 extended anchor triple at the end of Slot 4."
      },
      {
        "name": "4-Beat Gather & Sway (+4)",
        "detail": "Pause in Closed or Two-Hand during Slot 4 Reset for a smooth 4-count musical sway."
      }
    ],
    "6": [
      {
        "name": "Bonus 6-Count Basic (+6)",
        "detail": "Add one clean 6-count Left Side Pass or Neutral Sugar Push right after Slot 4 to close the 32."
      },
      {
        "name": "4-Beat Walk + 2-Beat Anchor (+6)",
        "detail": "Layer a +4 slow-walk stretch in Slot 3 plus a +2 extended anchor on Slot 4."
      },
      {
        "name": "Anchor-Play Tag (+6)",
        "detail": "Finish the phrase with a playful 6-count Sugar Push & Anchor Play right into the chorus break."
      }
    ],
    "8": [
      {
        "name": "Bonus 8-Count Whip (+8)",
        "detail": "Your 24-beat combo already hits Beat 1 of the 4th 8-count! Add one 8-count Basic Whip to complete 32."
      },
      {
        "name": "6-Count Pass + 2-Beat Anchor (+8)",
        "detail": "Add an effortless Left Side Pass (6) with a 2-beat extended anchor (2) to close out 32 beats."
      },
      {
        "name": "8-Count Slow Gather Reset (+8)",
        "detail": "Take a full 8-count Closed Sway or Slow Gather to breathe into the next major phrase."
      }
    ]
  }
};
