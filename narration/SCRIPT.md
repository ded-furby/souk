# The Souk of Stolen Wishes: narration script

Two voices guide the walkthrough:

- **The Storyteller** tells the story and tells the visitor where to go and what to do.
- **The Genie** speaks when she appears at the start and the end, plus two short reactions.

The Monkey has no words. His reactions are chatters and gasps, which are already in the game.

Every line below already plays in the game as a subtitle, at a calm reading pace. Once a recording is added, the game times the subtitle and the scene to the recording's real length.

## How to deliver it

- **Very soft and understated.** Think of a storyteller beside you in a quiet room, not an announcer. Never push the voice.
- **A warm Arabic tone and rhythm.** Unhurried, slightly lyrical, with a gentle accent. Let the pauses breathe, especially at the "…" in the script.
- **The Genie** is calm, old and kind: a little slower and lower than the Storyteller, with a hint of a smile in the reactions.
- Instructions ("hold to pour…") should sound like a kind suggestion, never a command.

## How to record and deliver files

- Record each line as its own file, with about half a second of silence at the start and end.
- Name each file `vo_<line id>.mp3`, for example `vo_nar_welcome_1.mp3`.
- Use a quiet room and a consistent distance from the microphone. MP3 at 128 kbps or better, or WAV, is fine.
- To add them to the game: put the files in `assets/audio/`, run `node tools/voice/register.mjs`, then `npm run build`. The script lists any lines still missing.
- **Or record each voice in one take,** reading its lines in the order below with a short pause between them. Then cut the take into line files with `python3 tools/voice/split.py storyteller <take>` (and `genie <take>`), followed by the two commands above. It checks every piece's length against its line and flags anything suspicious. The current temporary voices (HeyGen) were made this way. Their full takes, and the word-timed cut points used to split them, are in `narration/source/`.
- The music dips automatically under every spoken line, so there's no need to mix around it.

## 01 · The Welcome

| Line id | Voice | When it plays | Line |
|---|---|---|---|
| `nar_welcome_1` | Storyteller | The journey begins; the monkey is sitting by the lamp | Long ago, in a city of gold and lamplight, a treasure was lost — and the souk has been waiting ever since. |
| `nar_welcome_2` | Storyteller | The monkey settles by the lamp; the visitor is asked to approach it | Something stirs in the old lamp. Walk up to it and look closely, or reach out and touch it. |
| `welcome1` | Genie | She rises from the lamp | Welcome, traveller. I am the keeper of forgotten things. |
| `welcome2` | Genie | | Beyond this arch lies the old Gold Souk. Every treasure in it remembers the hands that made it. |
| `gen_eager` | Genie | The monkey jumps up and down, excited | Ha — he is eager already. |
| `welcome3` | Genie | | My little friend knows its every corner. Follow him — and stay curious. |
| `nar_welcome_3` | Storyteller | The Genie vanishes; the arch to the souk opens | The arch is open. Follow the little monkey; he knows every lane of the Gold Souk. |

## 02 · The Gold Souk

| Line id | Voice | When it plays | Line |
|---|---|---|---|
| `nar_souk_1` | Storyteller | Entering the souk | This is the Gold Souk. Here brass is beaten by hand, pearls are strung one by one, and every lantern was once a flat sheet of metal. |
| `nar_souk_2` | Storyteller | The monkey spins a brass ornament on a stall | Anything that glints can be held. Point at it and select to look closer — there are curiosities on every stall. |
| `nar_souk_3` | Storyteller | A golden shimmer swirls in the lane | Do you feel that shimmer? Something here still remembers what was lost. |
| `nar_souk_4` | Storyteller | The monkey heads on toward the courtyard | Keep close to your guide. The lanes open onto a courtyard, and something there is ready to fly. |

## 03 · The Flying Carpet

| Line id | Voice | When it plays | Line |
|---|---|---|---|
| `nar_carpet_1` | Storyteller | The carpet waits in the courtyard | A flying carpet, woven with patterns older than the city. Step onto it to ride. |
| `nar_carpet_2` | Storyteller | The carpet lifts off | Below you lies the lower town — rooftops, domes and the long road to the craftsmen's quarter. |
| `nar_carpet_3` | Storyteller | Midway through the flight | Every jewel in the souk begins down there, as molten gold in patient hands. |
| `nar_carpet_4` | Storyteller | The carpet lands | Gently down, at the edge of the craftsmen's quarter. |

## 04 · The Workshop

| Line id | Voice | When it plays | Line |
|---|---|---|---|
| `nar_workshop_1` | Storyteller | Hammers ring from the workshop | Listen… follow the sound of the hammers to the workshop door. |
| `nar_workshop_2` | Storyteller | The door opens on the artisans | Walk among the artisans. Each bench is one step of the craft: shaping, engraving and setting. |
| `nar_workshop_3` | Storyteller | The monkey points to the central bench | Now it is your turn. Stand at the long bench in the middle, and make the piece yourself. |
| `nar_workshop_pour` | Storyteller | Step 1: the crucible | First, the gold. Point at the glowing crucible and hold to pour it into the mould. |
| `nar_workshop_strike` | Storyteller | Step 2: the hammer | Strike the gold three times. Each blow coaxes a petal from the metal. |
| `nar_workshop_engrave` | Storyteller | Step 3: the graver | Now hold, and trace the dotted line slowly from base to tip, to cut the vein of the leaf. |
| `nar_workshop_blossom` | Storyteller | Step 4: the blossom | Pick up the gold blossom from the little brass dish, then set it on the cuff. |
| `nar_workshop_done` | Storyteller | The cuff is finished; the doorway motif glows | The cuff is whole. And look — the same flower is waking on the doorway. |
| `nar_workshop_door` | Storyteller | The door to the jewellery quarter opens | The door opens onto the jewellery quarter. Go through. |

## 05 · The Gallery

| Line id | Voice | When it plays | Line |
|---|---|---|---|
| `nar_gallery_1` | Storyteller | Entering the gallery | This is the gallery of Kavya Potluri: a mask of gold lace, a crown of roses, a cage of filigree for the hair. |
| `nar_gallery_2` | Storyteller | Straight after | Walk up to any lit niche and select a piece to hold it. Turn it in your hands — every detail was made to be seen up close. |
| `nar_gallery_3` | Storyteller | Reaching the central pedestal | But the pedestal in the centre… is empty. |
| `nar_gallery_4` | Storyteller | The missing piece is named; the exit opens after this line | The Floral Ear Cuff is gone. Only the maker's drawing remains. |
| `nar_gallery_5` | Storyteller | A golden trail appears through the exit | A golden trail leads out, beyond the walls of the souk. Follow it. |

## 06 · The Golden Desert

| Line id | Voice | When it plays | Line |
|---|---|---|---|
| `nar_desert_1` | Storyteller | Stepping out onto the sand | The Golden Desert. The wind has buried many things out here. Follow the trail across the sand. |
| `nar_desert_2` | Storyteller | The trail fades out | The trail has vanished beneath the dunes. Watch the monkey — he can sense where it leads. |
| `nar_desert_3` | Storyteller | A glimmer appears | There — a glimmer in the sand. Follow it. |
| `nar_desert_4` | Storyteller | The monkey starts digging | He has found something. Help him: hold to brush the sand away. |
| `nar_desert_5` | Storyteller | The pearl is uncovered | A pearl. Lost, but never forgotten. |

## 07 · The Restoration

| Line id | Voice | When it plays | Line |
|---|---|---|---|
| `nar_finale_1` | Storyteller | The pearl rises and the ear cuff forms around it | Watch. Gold remembers the hands that shaped it. |
| `finale1` | Genie | She rises from the lamp once more | You found it. Nothing made with such care is ever truly lost. |
| `finale2` | Genie | | I keep the treasures the world forgets, so that their stories are kept too. |
| `finale3` | Genie | She turns to the ear cuff | Look closely. Every petal was shaped by patient hands. Every leaf carries the memory of its maker. |
| `finale4` | Genie | She raises her hand | Let it show you what it carries. |
| `gen_awe` | Genie | The golden arch grows | Ahh… there it is. |
| `finale5` | Genie | | Gold can be melted, and pearls can be lost. But craft — craft is remembered. |
| `finale6` | Genie | She bows | This is the work of Kavya Potluri. And now, it is part of your story too. |
| `nar_finale_2` | Storyteller | The title appears; the visitor can hold the cuff | Hold the ear cuff and look as long as you like. The souk is yours to wander. |

## Take 2 · The world explained

Added after the first recording session. These 27 Storyteller lines explain each world and voice the things a visitor meets: the souk's curiosities, lanterns, boxes and carpets, each artisan in the workshop, and each piece in the gallery. A line about something the visitor did is skipped if it couldn't play within a few seconds, so it never lags the picture. Record them as one take, in this order, with the Storyteller's voice. Cut the take with `tools/voice/split.py … --take=2`; `tools/voice/align.py` gives word-accurate cut points.

| Line id | Voice | When it plays | Line |
|---|---|---|---|
| `nar_welcome_hall` | Storyteller | Right after the opening line, while the monkey sits by the lamp | This is the entrance hall of the old city. For centuries, every traveller who came looking for gold passed beneath these arches. |
| `nar_souk_world` | Storyteller | After the monkey spins the brass ornament, walking deeper into the souk | Every stall here belongs to a family of makers — brass-beaters, potters, pearl-stringers — and each has kept its craft alive for generations. |
| `nar_souk_brass` | Storyteller | The visitor first picks up the chased brass ornament | A chased brass ornament. Hammered from a single sheet, then shaped with a blunt tool, one small dent at a time. |
| `nar_souk_oillamp` | Storyteller | The visitor first picks up the oil lamp | An oil lamp, spun on a lathe from one disc of brass. The spout is soldered on, and the seam hidden with a file. |
| `nar_souk_bowl` | Storyteller | The visitor first picks up the glazed bowl | A glazed bowl, thrown on a kick wheel. The copper in its glaze is what the kiln turns this deep sea-green. |
| `nar_souk_pearls` | Storyteller | The visitor first picks up the seed-pearl strand | A strand of seed pearls. Each one is drilled by hand and knotted on silk, so a broken thread never loses more than one. |
| `nar_souk_scoop` | Storyteller | The visitor first picks up the spice scoop | A spice scoop: copper beaten into a cup over a wooden form, with a handle of olive wood worn smooth by years of use. |
| `nar_souk_lantern` | Storyteller | The visitor first brightens a lantern | Each lantern is pierced by hand, hole by hole, so its light falls across the stone in patterns. |
| `nar_souk_box` | Storyteller | The visitor first opens a jewellery box | Jewellers keep their finest pieces in boxes like this, lined in velvet and closed with brass. |
| `nar_souk_carpet` | Storyteller | The visitor first selects a carpet on a stall | Every knot in this carpet was tied by hand. A single rug can take a weaver a whole season. |
| `nar_carpet_world` | Storyteller | Late in the flight, before the carpet descends | From up here you can see how the city grew around its craft: the souk at its heart, the workshops below, and the desert waiting beyond. |
| `nar_workshop_shaping` | Storyteller | Walking up to the shaping bench | Here, the shaping. Thin gold is coaxed into petals with a small hammer. |
| `nar_workshop_engraving` | Storyteller | Walking up to the engraving bench | The engraver cuts every leaf vein by hand, with a fine steel graver. |
| `nar_workshop_setting` | Storyteller | Walking up to the setting bench | And the setter pushes tiny claws over each pearl, to hold it for a lifetime. |
| `nar_workshop_cooled` | Storyteller | The poured gold cools in the mould | The gold cools into the frame of a flower. |
| `nar_workshop_petals` | Storyteller | After the third hammer strike | There — the petals are taking shape. |
| `nar_workshop_veined` | Storyteller | The leaf vein is engraved | Every leaf now carries the line of a maker's hand. |
| `nar_workshop_set` | Storyteller | The blossom is set on the cuff | Set by hand, the blossom holds. |
| `nar_gallery_world` | Storyteller | Entering the gallery, after its opening line | Every piece here began as a drawing, then passed through the same steps you have just tried: pouring, shaping, engraving and setting. |
| `nar_gallery_mask` | Storyteller | The visitor holds the Filigree Mask | The Filigree Mask. Gold wire flows from the bridge of the nose into a lace of buds, leaves and granulation, with crimped roses at the jaw. |
| `nar_gallery_crown` | Storyteller | The visitor holds the Floral Crown | The Floral Crown: a halo of gold roses, beaded sprays and veined leaves, rising from a single slim band. |
| `nar_gallery_glasses` | Storyteller | The visitor holds the Filigree Sunglasses | The Filigree Sunglasses. Round dark lenses framed in gold, wreathed in leaves and buds, with a granulated medallion at the bridge. |
| `nar_gallery_buncage` | Storyteller | The visitor holds the Filigree Bun Cage | The Filigree Bun Cage: an openwork dome of gold leaves, florets and bead sprays, crowned by a winged creature. |
| `nar_gallery_armour` | Storyteller | The visitor holds the Filigree Finger Armour | The Filigree Finger Armour. An openwork shield for the index finger, and fine vine rings for the others, ending in bead-tipped tendrils. |
| `nar_gallery_study` | Storyteller | The visitor holds the maker's drawing of the ear cuff | The maker's own drawing of the Floral Ear Cuff — the piece that belongs on the empty pedestal. |
| `nar_desert_world` | Storyteller | Stepping out onto the sand, after its opening line | Long ago, caravans carried the souk's treasures across these dunes. The sand keeps what the wind takes, and gives it back to those who look closely. |
| `nar_finale_cuff` | Storyteller | The visitor holds the restored ear cuff | The Floral Ear Cuff: gold leaves, blossoms and beaded sprays, climbing the ear from a single sculpted cuff. |

The script runs to about 1,100 words in all, roughly 8 minutes of speech, though no visitor hears every line: the explainers depend on what they pick up and explore. To change a line, edit it in `src/story.js` (the Genie's own lines are in `src/app.js`) and update this file to match.
