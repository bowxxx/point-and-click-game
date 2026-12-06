// dialogue.js — every spoken line in Emberwick Light, including Bram, who
// remembers what Mara has done for him and answers differently afterwards.

export const INTRO = {
  speaker: "Mara",
  text: "The lamp is out, the storm is up, and a ship is feeling for the rocks. Tonight, Emberwick burns again — by my hand.",
};

export const FLAVOUR = {
  boat: { speaker: "Mara", text: "The rowboat knocks against the jetty, eager and useless. No one rows out in this. The light must do the rescuing." },
  bell: { speaker: "Mara", text: "The tide bell tolls once, thin against the wind. Somewhere out there, a helmsman is listening for exactly that." },
  gullFirst: { speaker: "Pip", text: "Kraa! (Pip the gull guards the jetty like a tiny, furious harbourmaster.)" },
  gullLater: { speaker: "Pip", text: "Kraa-kraa. (Approval, probably. Pip has seen you work and has decided you may stay.)" },
  fireplace: { speaker: "Mara", text: "Peat fire, low and sweet. Bram keeps it alive the way he keeps everything: stubbornly, and one small piece at a time." },
  chartTable: { speaker: "Mara", text: "The chart shows the wrecking rocks in red ink — and, in Bram's careful hand, tonight's ship pencilled straight toward them." },
  shelves: { speaker: "Mara", text: "Pickled eggs, lamp wicks, a jar labelled 'DO NOT' in Bram's capitals. Some mysteries can wait for daylight." },
  rope: { speaker: "Mara", text: "Good rope, tarred and coiled. If the lamp needed hauling I'd take it, but tonight it needs oil, fire and turning." },
  shipWindow: { speaker: "Mara", text: "There she is — a tall ship, lanterns swinging, far too close to the teeth of the reef. Hurry, Mara." },
  lensDark: { speaker: "Mara", text: "The great lens, cold and dark, a hundred prisms holding their breath. It wants oil below, flame at the wick, and a crank to turn." },
  lensLitStill: { speaker: "Mara", text: "The beam burns — but it stares at one patch of sea. Without the crank turning it, the ship may never cross its gaze." },
};

export function bramGreeting(state) {
  if (state.flags.lampLit) {
    return { speaker: "Bram", text: "I can see the beam sweeping from my chair, girl. You did what my ankle wouldn't let me. Emberwick is yours tonight." };
  }
  if (state.flags.bramHelped) {
    return { speaker: "Bram", text: "Spectacles on, shed key in your pocket — you remember an old man kindly, Mara. Now: oil, matches, crank. In that order, mind." };
  }
  if (state.inventory.includes("spectacles")) {
    return { speaker: "Bram", text: "Is that — my spectacles? On the bench, of course. Give them here, and I'll give you the run of the shed." };
  }
  return { speaker: "Bram", text: "Mara? That you, or the wind wearing your coat? My spectacles are lost somewhere on the jetty, and this ankle won't carry me to look." };
}

export const PUZZLE_LINES = {
  tookSpectacles: { speaker: "Mara", text: "Bram's spectacles, folded on the bench where he watches the tide. He'll want these before he trusts me with anything." },
  tookOilCan: { speaker: "Mara", text: "An empty oil can under the fish crates. The lamp drinks from the shed barrel — if I can get into the shed." },
  benchEmpty: { speaker: "Mara", text: "Just Bram's tide-watching dent in the bench, and a ring where his tea mug lives." },
  cratesEmpty: { speaker: "Mara", text: "Fish crates, salt, and one very offended crab. Nothing else the lamp can use." },
  gaveSpectacles: { speaker: "Bram", text: "Ah — the world has edges again! Take the brass shed key, Mara. Oil barrel's inside. And mind the matches on my mantel; they're yours now too." },
  mantelBeforeHelp: { speaker: "Bram", text: "Leave my matches be until I can see who is taking them. Spectacles first, girl." },
  tookMatches: { speaker: "Mara", text: "The match tin, warm from the mantel. Bram nodded as I took it. He remembers a kindness, that man." },
  mantelEmpty: { speaker: "Mara", text: "A clock, a shell, a photograph of a younger Bram squinting at the sea. The matches are already mine." },
  shedLocked: { speaker: "Mara", text: "Locked fast. The store shed holds the lamp oil, so of course Bram keeps its key like a dragon keeps gold." },
  shedUnlocked: { speaker: "Mara", text: "The brass key turns with a sound like a small bell. Oil, tools, and Bram's whole ordered world." },
  filledCan: { speaker: "Mara", text: "The can fills, heavy and golden. One can is one night of light, if I don't spill it on the stairs." },
  barrelNoCan: { speaker: "Mara", text: "Lamp oil, a whole barrel of it — and nothing to carry it in. There was a can by the fish crates." },
  barrelAlreadyFull: { speaker: "Mara", text: "The can is already brimming. Any more and I'll be wearing the lamp's supper." },
  tookCrank: { speaker: "Mara", text: "The crank handle, oiled and wrapped in cloth. With this, the lens turns and the beam goes hunting." },
  toolboxEmpty: { speaker: "Mara", text: "Spanners in size order, because Bram. Nothing else tonight needs." },
  reservoirFilled: { speaker: "Mara", text: "Oil glugs into the reservoir. The wick drinks, darkening. Now it wants a flame." },
  reservoirNeedsCan: { speaker: "Mara", text: "The reservoir is dry as a sermon. It wants a full oil can from the shed barrel." },
  wickNoOil: { speaker: "Mara", text: "A match to a dry wick is just a tiny, sad firework. Oil first — Bram's order, and he's right." },
  wickNoMatches: { speaker: "Mara", text: "The wick is soaked and ready, and I have nothing to light it with. Bram's mantel, then." },
  lampLit: { speaker: "Mara", text: "It catches — oh, it catches! Emberwick burns! Now turn her, Mara. Make the beam sweep." },
  crankFitted: { speaker: "Mara", text: "The crank handle seats into its socket with a satisfying clunk. One good turn, when the flame is ready." },
  crankSocketEmpty: { speaker: "Mara", text: "An empty socket where the crank handle belongs. Bram keeps the handle in his toolbox, in the shed." },
  crankBeforeFlame: { speaker: "Mara", text: "Turning a dark lens only polishes the night. Light the wick first." },
  wrongUse: { speaker: "Mara", text: "No. That belongs somewhere else — think like Bram: oil, flame, turning." },
};

export const ENDING = {
  speaker: "Bram",
  text: "She's turning! The ship is turning! Mara — keeper of Emberwick — you brought them home.",
};

export function say(state, line) {
  state.dialogue = { speaker: line.speaker, text: line.text };
  state.dialogueAt = state.time;
}
