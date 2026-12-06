// puzzles.js — the story's chain of cause and effect. Bram's lost spectacles
// earn his trust and the shed key; the shed holds oil and the crank handle;
// the lamp wants oil, then flame, then turning. Nothing combines at random:
// every step is Bram's order — oil, flame, turning.

import { INTRO, FLAVOUR, PUZZLE_LINES, ENDING, bramGreeting, say } from "./dialogue.js";
import { giveItem, takeItem, hasItem } from "./inventory.js";

export function freshState() {
  return {
    scene: "jetty",
    time: 0,
    dialogue: { ...INTRO },
    dialogueAt: 0,
    inventory: [],
    selectedItem: null,
    showLabels: true,
    won: false,
    player: { x: 640, groundY: 512, targetX: 640, facing: 1, walking: false, pendingHotspot: null },
    flags: {
      tookSpectacles: false,
      tookOilCan: false,
      bramHelped: false,
      tookMatches: false,
      shedUnlocked: false,
      tookCrank: false,
      oilFilled: false,
      crankFitted: false,
      lampLit: false,
      gullMet: false,
    },
  };
}

function goTo(state, scene, entryX) {
  state.scene = scene;
  state.player.x = entryX;
  state.player.targetX = entryX;
  state.player.walking = false;
  state.player.pendingHotspot = null;
  return { sound: "click", moved: true };
}

// Using a carried object on a hotspot. Returns a result, or null when the
// pairing means nothing and the plain hotspot action should run instead.
function useItemOn(state, itemId, hotspotId) {
  const f = state.flags;
  if (itemId === "spectacles" && hotspotId === "bram") return talkToBram(state);
  if (itemId === "shedKey" && hotspotId === "shedDoor") return openShedDoor(state);
  if ((itemId === "oilCan" || itemId === "oilCanFull") && hotspotId === "barrel") return fillOilCan(state);
  if (itemId === "oilCanFull" && hotspotId === "reservoir") return fillReservoir(state);
  if (itemId === "oilCan" && hotspotId === "reservoir") {
    say(state, PUZZLE_LINES.reservoirNeedsCan);
    return { sound: "click" };
  }
  if (itemId === "matches" && hotspotId === "wick") return lightWick(state);
  if (itemId === "crankHandle" && hotspotId === "crankSocket") return fitCrank(state);
  if (itemId === "crankHandle" && hotspotId === "lens") return fitCrank(state);
  return null;
}

function talkToBram(state) {
  const f = state.flags;
  if (!f.bramHelped && hasItem(state, "spectacles")) {
    takeItem(state, "spectacles");
    f.bramHelped = true;
    giveItem(state, "shedKey");
    say(state, PUZZLE_LINES.gaveSpectacles);
    return { sound: "pickup" };
  }
  say(state, bramGreeting(state));
  return { sound: "click" };
}

function openShedDoor(state) {
  const f = state.flags;
  if (f.shedUnlocked) return goTo(state, "shed", 180);
  if (hasItem(state, "shedKey")) {
    f.shedUnlocked = true;
    say(state, PUZZLE_LINES.shedUnlocked);
    return { sound: "unlock", moved: false, thenGo: ["shed", 180] };
  }
  say(state, PUZZLE_LINES.shedLocked);
  return { sound: "click" };
}

function fillOilCan(state) {
  if (hasItem(state, "oilCanFull")) {
    say(state, PUZZLE_LINES.barrelAlreadyFull);
    return { sound: "click" };
  }
  if (!hasItem(state, "oilCan")) {
    say(state, PUZZLE_LINES.barrelNoCan);
    return { sound: "click" };
  }
  takeItem(state, "oilCan");
  giveItem(state, "oilCanFull");
  say(state, PUZZLE_LINES.filledCan);
  return { sound: "pickup" };
}

function fillReservoir(state) {
  const f = state.flags;
  if (f.oilFilled) {
    say(state, { speaker: "Mara", text: "The sight-glass glows amber and full. The lamp will not thirst tonight." });
    return { sound: "click" };
  }
  if (!hasItem(state, "oilCanFull")) {
    say(state, PUZZLE_LINES.reservoirNeedsCan);
    return { sound: "click" };
  }
  takeItem(state, "oilCanFull");
  f.oilFilled = true;
  say(state, PUZZLE_LINES.reservoirFilled);
  return { sound: "pickup" };
}

function lightWick(state) {
  const f = state.flags;
  if (f.lampLit) {
    say(state, FLAVOUR.lensLitStill);
    return { sound: "click" };
  }
  if (!f.oilFilled) {
    say(state, PUZZLE_LINES.wickNoOil);
    return { sound: "click" };
  }
  if (!hasItem(state, "matches")) {
    say(state, PUZZLE_LINES.wickNoMatches);
    return { sound: "click" };
  }
  f.lampLit = true;
  say(state, PUZZLE_LINES.lampLit);
  return { sound: "match" };
}

function fitCrank(state) {
  const f = state.flags;
  if (f.crankFitted) return turnCrank(state);
  if (!hasItem(state, "crankHandle")) {
    say(state, PUZZLE_LINES.crankSocketEmpty);
    return { sound: "click" };
  }
  takeItem(state, "crankHandle");
  f.crankFitted = true;
  say(state, PUZZLE_LINES.crankFitted);
  return { sound: "unlock" };
}

function turnCrank(state) {
  const f = state.flags;
  if (!f.lampLit) {
    say(state, PUZZLE_LINES.crankBeforeFlame);
    return { sound: "click" };
  }
  state.won = true;
  say(state, ENDING);
  return { sound: "ending", won: true };
}

export function interactWithHotspot(state, hotspotId) {
  const f = state.flags;
  if (state.selectedItem) {
    const used = useItemOn(state, state.selectedItem, hotspotId);
    if (used) {
      if (!hasItem(state, state.selectedItem)) state.selectedItem = null;
      return used;
    }
    say(state, PUZZLE_LINES.wrongUse);
    state.selectedItem = null;
    return { sound: "click" };
  }
  switch (hotspotId) {
    case "bench":
      if (!f.tookSpectacles) {
        f.tookSpectacles = true;
        giveItem(state, "spectacles");
        say(state, PUZZLE_LINES.tookSpectacles);
        return { sound: "pickup" };
      }
      say(state, PUZZLE_LINES.benchEmpty);
      return { sound: "click" };
    case "crates":
      if (!f.tookOilCan) {
        f.tookOilCan = true;
        giveItem(state, "oilCan");
        say(state, PUZZLE_LINES.tookOilCan);
        return { sound: "pickup" };
      }
      say(state, PUZZLE_LINES.cratesEmpty);
      return { sound: "click" };
    case "cottageDoor":
      return goTo(state, "cottage", 240);
    case "cottageExit":
      return goTo(state, "jetty", 618);
    case "gull":
      say(state, f.gullMet ? FLAVOUR.gullLater : FLAVOUR.gullFirst);
      f.gullMet = true;
      return { sound: "gull" };
    case "boat":
      say(state, FLAVOUR.boat);
      return { sound: "click" };
    case "bell":
      say(state, FLAVOUR.bell);
      return { sound: "bell" };
    case "fireplace":
      say(state, FLAVOUR.fireplace);
      return { sound: "click" };
    case "mantel":
      if (f.tookMatches) {
        say(state, PUZZLE_LINES.mantelEmpty);
        return { sound: "click" };
      }
      if (!f.bramHelped) {
        say(state, PUZZLE_LINES.mantelBeforeHelp);
        return { sound: "click" };
      }
      f.tookMatches = true;
      giveItem(state, "matches");
      say(state, PUZZLE_LINES.tookMatches);
      return { sound: "pickup" };
    case "bram":
      return talkToBram(state);
    case "chartTable":
      say(state, FLAVOUR.chartTable);
      return { sound: "click" };
    case "shedDoor":
      return openShedDoor(state);
    case "stairsUp":
      return goTo(state, "lamp", 220);
    case "shelves":
      say(state, FLAVOUR.shelves);
      return { sound: "click" };
    case "barrel":
      return fillOilCan(state);
    case "toolbox":
      if (!f.tookCrank) {
        f.tookCrank = true;
        giveItem(state, "crankHandle");
        say(state, PUZZLE_LINES.tookCrank);
        return { sound: "pickup" };
      }
      say(state, PUZZLE_LINES.toolboxEmpty);
      return { sound: "click" };
    case "rope":
      say(state, FLAVOUR.rope);
      return { sound: "click" };
    case "shedBack":
      return goTo(state, "cottage", 990);
    case "stairsDown":
      return goTo(state, "cottage", 1130);
    case "reservoir":
      return fillReservoir(state);
    case "lens":
      if (f.lampLit && f.crankFitted) return turnCrank(state);
      say(state, f.lampLit ? FLAVOUR.lensLitStill : FLAVOUR.lensDark);
      return { sound: "click" };
    case "wick":
      return lightWick(state);
    case "crankSocket":
      return f.crankFitted ? turnCrank(state) : fitCrank(state);
    case "shipWindow":
      say(state, FLAVOUR.shipWindow);
      return { sound: "click" };
    default:
      return { sound: "click" };
  }
}

// The full solution, in order, for the headless logic test and the README.
export const SOLUTION_PATH = [
  ["jetty", "bench"], ["jetty", "crates"], ["jetty", "cottageDoor"],
  ["cottage", "bram"], ["cottage", "mantel"], ["cottage", "shedDoor"],
  ["shed", "barrel"], ["shed", "toolbox"], ["shed", "shedBack"],
  ["cottage", "stairsUp"], ["lamp", "reservoir"], ["lamp", "wick"],
  ["lamp", "crankSocket"], ["lamp", "crankSocket"],
];
