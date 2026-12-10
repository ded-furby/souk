// Guided narration for the whole walkthrough, plus the characters' small spoken reactions.
//
// Every line has an id. When `assets/audio/vo_<id>.mp3` exists and is listed in assets/audio/manifest.json
// (drop the recordings into assets/audio and run `node tools/voice/register.mjs`), that recording plays and the
// subtitle stays up for exactly its length. Without a recording the subtitle alone shows, for a calm reading time,
// so the timing can be judged before anything is recorded.
//
// All speech (the Storyteller and the Genie) goes through one lane, so lines never talk over each other, and the
// music dips while anyone speaks. A chapter restart drops whatever is still queued.
//
// The script with recording notes is narration/SCRIPT.md: keep the two in step.
//
// Lines marked `take: 2` are the world explainers added after the first recording session (the meaning of each world,
// and each curiosity, station and gallery piece voiced as the visitor meets it). They are recorded as their own take.

export const SPEAKERS = { nar: `The Storyteller`, genie: `The Genie` };

export const LINES = {
  // 01 · The Welcome
  nar_welcome_1: { who: `nar`, text: `Long ago, in a city of gold and lamplight, a treasure was lost — and the souk has been waiting ever since.` },
  nar_welcome_hall: { who: `nar`, take: 2, text: `This is the entrance hall of the old city. For centuries, every traveller who came looking for gold passed beneath these arches.` },
  nar_welcome_2: { who: `nar`, text: `Something stirs in the old lamp. Walk up to it and look closely, or reach out and touch it.` },
  gen_eager: { who: `genie`, text: `Ha — he is eager already.` },
  nar_welcome_3: { who: `nar`, text: `The arch is open. Follow the little monkey; he knows every lane of the Gold Souk.` },

  // 02 · The Gold Souk
  nar_souk_1: { who: `nar`, text: `This is the Gold Souk. Here brass is beaten by hand, pearls are strung one by one, and every lantern was once a flat sheet of metal.` },
  nar_souk_2: { who: `nar`, text: `Anything that glints can be held. Point at it and select to look closer — there are curiosities on every stall.` },
  nar_souk_world: { who: `nar`, take: 2, text: `Every stall here belongs to a family of makers — brass-beaters, potters, pearl-stringers — and each has kept its craft alive for generations.` },
  nar_souk_3: { who: `nar`, text: `Do you feel that shimmer? Something here still remembers what was lost.` },
  nar_souk_4: { who: `nar`, text: `Keep close to your guide. The lanes open onto a courtyard, and something there is ready to fly.` },
  // …the souk's curiosities and stalls, voiced when the visitor picks one up or tries it
  nar_souk_brass: { who: `nar`, take: 2, text: `A chased brass ornament. Hammered from a single sheet, then shaped with a blunt tool, one small dent at a time.` },
  nar_souk_oillamp: { who: `nar`, take: 2, text: `An oil lamp, spun on a lathe from one disc of brass. The spout is soldered on, and the seam hidden with a file.` },
  nar_souk_bowl: { who: `nar`, take: 2, text: `A glazed bowl, thrown on a kick wheel. The copper in its glaze is what the kiln turns this deep sea-green.` },
  nar_souk_pearls: { who: `nar`, take: 2, text: `A strand of seed pearls. Each one is drilled by hand and knotted on silk, so a broken thread never loses more than one.` },
  nar_souk_scoop: { who: `nar`, take: 2, text: `A spice scoop: copper beaten into a cup over a wooden form, with a handle of olive wood worn smooth by years of use.` },
  nar_souk_lantern: { who: `nar`, take: 2, text: `Each lantern is pierced by hand, hole by hole, so its light falls across the stone in patterns.` },
  nar_souk_box: { who: `nar`, take: 2, text: `Jewellers keep their finest pieces in boxes like this, lined in velvet and closed with brass.` },
  nar_souk_carpet: { who: `nar`, take: 2, text: `Every knot in this carpet was tied by hand. A single rug can take a weaver a whole season.` },

  // 03 · The Flying Carpet
  nar_carpet_1: { who: `nar`, text: `A flying carpet, woven with patterns older than the city. Step onto it to ride.` },
  nar_carpet_2: { who: `nar`, text: `Below you lies the lower town — rooftops, domes and the long road to the craftsmen's quarter.` },
  nar_carpet_3: { who: `nar`, text: `Every jewel in the souk begins down there, as molten gold in patient hands.` },
  nar_carpet_world: { who: `nar`, take: 2, text: `From up here you can see how the city grew around its craft: the souk at its heart, the workshops below, and the desert waiting beyond.` },
  nar_carpet_4: { who: `nar`, text: `Gently down, at the edge of the craftsmen's quarter.` },

  // 04 · The Workshop
  nar_workshop_1: { who: `nar`, text: `Listen… follow the sound of the hammers to the workshop door.` },
  nar_workshop_2: { who: `nar`, text: `Walk among the artisans. Each bench is one step of the craft: shaping, engraving and setting.` },
  // …voiced as the visitor walks up to each artisan
  nar_workshop_shaping: { who: `nar`, take: 2, text: `Here, the shaping. Thin gold is coaxed into petals with a small hammer.` },
  nar_workshop_engraving: { who: `nar`, take: 2, text: `The engraver cuts every leaf vein by hand, with a fine steel graver.` },
  nar_workshop_setting: { who: `nar`, take: 2, text: `And the setter pushes tiny claws over each pearl, to hold it for a lifetime.` },
  nar_workshop_3: { who: `nar`, text: `Now it is your turn. Stand at the long bench in the middle, and make the piece yourself.` },
  nar_workshop_pour: { who: `nar`, text: `First, the gold. Point at the glowing crucible and hold to pour it into the mould.` },
  nar_workshop_cooled: { who: `nar`, take: 2, text: `The gold cools into the frame of a flower.` },
  nar_workshop_strike: { who: `nar`, text: `Strike the gold three times. Each blow coaxes a petal from the metal.` },
  nar_workshop_petals: { who: `nar`, take: 2, text: `There — the petals are taking shape.` },
  nar_workshop_engrave: { who: `nar`, text: `Now hold, and trace the dotted line slowly from base to tip, to cut the vein of the leaf.` },
  nar_workshop_veined: { who: `nar`, take: 2, text: `Every leaf now carries the line of a maker's hand.` },
  nar_workshop_blossom: { who: `nar`, text: `Pick up the gold blossom from the little brass dish, then set it on the cuff.` },
  nar_workshop_set: { who: `nar`, take: 2, text: `Set by hand, the blossom holds.` },
  nar_workshop_done: { who: `nar`, text: `The cuff is whole. And look — the same flower is waking on the doorway.` },
  nar_workshop_door: { who: `nar`, text: `The door opens onto the jewellery quarter. Go through.` },

  // 05 · The Gallery
  nar_gallery_1: { who: `nar`, text: `This is the gallery of Kavya Potluri: a mask of gold lace, a crown of roses, a cage of filigree for the hair.` },
  nar_gallery_world: { who: `nar`, take: 2, text: `Every piece here began as a drawing, then passed through the same steps you have just tried: pouring, shaping, engraving and setting.` },
  nar_gallery_2: { who: `nar`, text: `Walk up to any lit niche and select a piece to hold it. Turn it in your hands — every detail was made to be seen up close.` },
  // …each piece, voiced when the visitor holds it
  nar_gallery_mask: { who: `nar`, take: 2, text: `The Filigree Mask. Gold wire flows from the bridge of the nose into a lace of buds, leaves and granulation, with crimped roses at the jaw.` },
  nar_gallery_crown: { who: `nar`, take: 2, text: `The Floral Crown: a halo of gold roses, beaded sprays and veined leaves, rising from a single slim band.` },
  nar_gallery_glasses: { who: `nar`, take: 2, text: `The Filigree Sunglasses. Round dark lenses framed in gold, wreathed in leaves and buds, with a granulated medallion at the bridge.` },
  nar_gallery_buncage: { who: `nar`, take: 2, text: `The Filigree Bun Cage: an openwork dome of gold leaves, florets and bead sprays, crowned by a winged creature.` },
  nar_gallery_armour: { who: `nar`, take: 2, text: `The Filigree Finger Armour. An openwork shield for the index finger, and fine vine rings for the others, ending in bead-tipped tendrils.` },
  nar_gallery_study: { who: `nar`, take: 2, text: `The maker's own drawing of the Floral Ear Cuff — the piece that belongs on the empty pedestal.` },
  nar_gallery_3: { who: `nar`, text: `But the pedestal in the centre… is empty.` },
  nar_gallery_4: { who: `nar`, text: `The Floral Ear Cuff is gone. Only the maker's drawing remains.` },
  nar_gallery_5: { who: `nar`, text: `A golden trail leads out, beyond the walls of the souk. Follow it.` },

  // 06 · The Golden Desert
  nar_desert_1: { who: `nar`, text: `The Golden Desert. The wind has buried many things out here. Follow the trail across the sand.` },
  nar_desert_world: { who: `nar`, take: 2, text: `Long ago, caravans carried the souk's treasures across these dunes. The sand keeps what the wind takes, and gives it back to those who look closely.` },
  nar_desert_2: { who: `nar`, text: `The trail has vanished beneath the dunes. Watch the monkey — he can sense where it leads.` },
  nar_desert_3: { who: `nar`, text: `There — a glimmer in the sand. Follow it.` },
  nar_desert_4: { who: `nar`, text: `He has found something. Help him: hold to brush the sand away.` },
  nar_desert_5: { who: `nar`, text: `A pearl. Lost, but never forgotten.` },

  // 07 · The Restoration
  nar_finale_1: { who: `nar`, text: `Watch. Gold remembers the hands that shaped it.` },
  gen_awe: { who: `genie`, text: `Ahh… there it is.` },
  nar_finale_2: { who: `nar`, text: `Hold the ear cuff and look as long as you like. The souk is yours to wander.` },
  nar_finale_cuff: { who: `nar`, take: 2, text: `The Floral Ear Cuff: gold leaves, blossoms and beaded sprays, climbing the ear from a single sculpted cuff.` },
};

// A calm reading pace for lines that have no recording yet (about 2.6 words a second).
export function readTime(text) {
  return 1.2 + text.split(/\s+/).length * 0.38;
}

export class Narrator {
  // audio: the game's audio (say, duck), ui: the HUD (subtitle), wait: (seconds) => Promise on the story clock,
  // chapter: () => the chapter now playing.
  constructor({ audio, ui, wait, chapter }) {
    this.audio = audio;
    this.ui = ui;
    this.wait = wait;
    this.chapter = chapter || (() => null);
    this.reset();
  }

  // Drop everything queued (chapter change, title screen). Lines already waiting on the old story clock never resume.
  reset() {
    this.lane = Promise.resolve();
    this.gen = (this.gen || 0) + 1;
    this.busy = false;
  }

  // Run `fn` once every earlier line has finished. Resolves when `fn` does.
  enqueue(fn) {
    const gen = this.gen;
    const run = this.lane.then(async () => {
      if (gen !== this.gen) return;
      this.busy = true;
      try {
        await fn();
      } finally {
        if (gen === this.gen) this.busy = false;
      }
    });
    this.lane = run.catch(() => {});
    return run;
  }

  // Speak one line from LINES. `before` runs as the line starts (a gesture, a glance), so actions land on the words.
  // A Storyteller line still queued when the player has moved on to another chapter is dropped, and so is one whose
  // `valid()` check fails when its turn comes (an instruction for a step the player already did).
  line(id, before, valid) {
    const L = LINES[id];
    if (!L) return Promise.resolve();
    const ch = id.startsWith(`nar_`) ? id.split(`_`)[1] : null;
    return this.enqueue(async () => {
      if (ch && this.chapter() && ch !== this.chapter()) return;
      if (valid && !valid()) return;
      before?.();
      const heard = await this.audio.say(id, L.text);
      // A recording sets the pace exactly; without one, read at a calm pace.
      const secs = heard || readTime(L.text);
      this.ui.subtitle(SPEAKERS[L.who], L.text, secs + 0.4);
      await this.wait(secs);
    });
  }
}

// Which explainer goes with which thing the visitor picks up (souk curiosities by name, gallery pieces by id).
export const CURIO_LINES = {
  'Chased brass ornament': 'nar_souk_brass',
  'Oil lamp': 'nar_souk_oillamp',
  'Glazed bowl': 'nar_souk_bowl',
  'Seed-pearl strand': 'nar_souk_pearls',
  'Spice scoop': 'nar_souk_scoop',
};
export const PIECE_LINES = {
  'filigree-mask': 'nar_gallery_mask',
  'floral-crown': 'nar_gallery_crown',
  'filigree-sunglasses': 'nar_gallery_glasses',
  'bun-cage': 'nar_gallery_buncage',
  'finger-armour': 'nar_gallery_armour',
  'ear-cuff-study': 'nar_gallery_study',
};
