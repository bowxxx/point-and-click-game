// scenes.js — the four connected rooms of Emberwick Light and every hotspot in them.
// Coordinates live in the fixed 1280x720 stage; the painted scene occupies y 0..548,
// the dialogue bar sits below it and the inventory strip along the bottom.

export const STAGE = { width: 1280, height: 720, sceneBottom: 548 };

function hotspot(id, label, x, y, w, h, walkX, verb) {
  return { id, label, x, y, w, h, walkX, verb: verb || "Look at" };
}

export const SCENES = {
  jetty: {
    title: "The Jetty — storm coming in",
    groundY: 512,
    entryX: 640,
    hotspots: [
      hotspot("bench", "Bench", 96, 402, 190, 96, 210, "Search"),
      hotspot("crates", "Fish crates", 318, 368, 196, 132, 420, "Search"),
      hotspot("cottageDoor", "Cottage door", 566, 300, 104, 204, 618, "Open"),
      hotspot("gull", "Pip the gull", 724, 318, 96, 110, 760, "Talk to"),
      hotspot("boat", "Rowboat", 846, 392, 330, 118, 980, "Look at"),
      hotspot("bell", "Tide bell", 1176, 268, 76, 150, 1150, "Ring"),
    ],
  },
  cottage: {
    title: "Keeper's Cottage",
    groundY: 512,
    entryX: 240,
    hotspots: [
      hotspot("cottageExit", "Door to jetty", 0, 322, 62, 182, 120, "Open"),
      hotspot("fireplace", "Fireplace", 70, 336, 220, 168, 230, "Look at"),
      hotspot("mantel", "Mantelpiece", 86, 232, 190, 56, 230, "Search"),
      hotspot("bram", "Bram, the keeper", 392, 384, 190, 120, 520, "Talk to"),
      hotspot("chartTable", "Chart table", 640, 378, 240, 126, 740, "Read"),
      hotspot("shedDoor", "Store-shed door", 934, 282, 116, 222, 990, "Open"),
      hotspot("stairsUp", "Stairs to the lamp", 1096, 240, 156, 264, 1130, "Climb"),
    ],
  },
  shed: {
    title: "The Store Shed",
    groundY: 512,
    entryX: 180,
    hotspots: [
      hotspot("shelves", "Shelves of jars", 84, 220, 300, 210, 250, "Search"),
      hotspot("barrel", "Lamp-oil barrel", 470, 322, 170, 186, 560, "Use"),
      hotspot("toolbox", "Toolbox", 716, 404, 210, 104, 800, "Open"),
      hotspot("rope", "Coiled rope", 986, 398, 170, 110, 1050, "Look at"),
      hotspot("shedBack", "Back to cottage", 1150, 300, 104, 204, 1160, "Open"),
    ],
  },
  lamp: {
    title: "The Lamp Room",
    groundY: 512,
    entryX: 220,
    hotspots: [
      hotspot("stairsDown", "Stairs down", 66, 300, 120, 204, 180, "Climb"),
      hotspot("reservoir", "Oil reservoir", 330, 372, 170, 136, 430, "Use"),
      hotspot("lens", "The great lens", 540, 128, 280, 330, 620, "Look at"),
      hotspot("wick", "Lamp wick", 612, 392, 136, 104, 700, "Use"),
      hotspot("crankSocket", "Crank socket", 900, 368, 150, 140, 940, "Use"),
      hotspot("shipWindow", "Window — the ship", 1086, 170, 150, 230, 1120, "Look at"),
    ],
  },
};

export function hotspotsOf(sceneId) {
  return SCENES[sceneId].hotspots;
}

export function hotspotAt(sceneId, px, py) {
  // Later hotspots win overlaps, so small foreground things beat big background ones.
  const list = hotspotsOf(sceneId);
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) return h;
  }
  return null;
}
