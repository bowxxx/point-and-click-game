// main.js — boots Emberwick Light, runs the frame loop, and arranges the
// deterministic ?shot= scenes the maker uses for honest screenshots of the
// game's own rendering (cover, cottage, lamp room, ending).

import { SCENES } from "./scenes.js";
import { paintScene, paintEnding, drawMara, drawHotspotMarkers, drawDialogueBar, drawSceneTitle } from "./art.js";
import { drawInventoryStrip, giveItem } from "./inventory.js";
import { freshState, interactWithHotspot } from "./puzzles.js";
import { attachInput, stepWalking } from "./input.js";
import { say, ENDING } from "./dialogue.js";
import {
  ensureAudio, playClick, playPickup, playUnlock, playBell,
  playGull, playStep, playMatchStrike, playEndingChime,
} from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");

const SOUNDS = {
  click: playClick,
  pickup: playPickup,
  unlock: playUnlock,
  bell: playBell,
  gull: playGull,
  match: playMatchStrike,
  ending: playEndingChime,
  step: playStep,
};

const game = {
  state: freshState(),
  hover: null,
  hoverItem: null,
  hoverHotspot: null,
  hoverHint: null,
  pendingScene: null,
  pendingSceneAt: 0,
  audioStarted: false,
  shotMode: null,

  onFirstInteraction() {
    if (!this.audioStarted) {
      this.audioStarted = true;
      ensureAudio();
    }
  },
  playSound(name) {
    if (this.audioStarted && SOUNDS[name]) SOUNDS[name]();
  },
  restart() {
    this.state = freshState();
    this.pendingScene = null;
    this.hoverHotspot = null;
    this.playSound("click");
  },
  arriveAtHotspot(hotspotId) {
    const result = interactWithHotspot(this.state, hotspotId);
    if (result && result.sound) this.playSound(result.sound);
    if (result && result.thenGo) {
      this.pendingScene = result.thenGo;
      this.pendingSceneAt = this.state.time + 1.15;
    }
  },
};

function arrangeShotScene(name) {
  const s = game.state;
  game.shotMode = name;
  s.time = 2.35;
  if (name === "cover") {
    s.scene = "jetty";
    s.flags.tookSpectacles = true;
    s.flags.tookOilCan = true;
    giveItem(s, "spectacles");
    giveItem(s, "oilCan");
    s.player.x = 672;
    s.player.facing = -1;
    game.hoverHotspot = "crates";
    say(s, { speaker: "Mara", text: "Spectacles for Bram, a can for the oil — and a ship feeling for the rocks. Cottage first, and quickly." });
  } else if (name === "cottage") {
    s.scene = "cottage";
    s.flags.tookSpectacles = true;
    s.flags.tookOilCan = true;
    s.flags.bramHelped = true;
    s.flags.tookMatches = true;
    giveItem(s, "oilCan");
    giveItem(s, "shedKey");
    giveItem(s, "matches");
    s.player.x = 620;
    s.player.facing = -1;
    game.hoverHotspot = "shedDoor";
    say(s, { speaker: "Bram", text: "Spectacles on, shed key in your pocket — you remember an old man kindly, Mara. Oil, flame, turning. In that order." });
  } else if (name === "lamp") {
    s.scene = "lamp";
    s.flags.bramHelped = true;
    s.flags.shedUnlocked = true;
    s.flags.oilFilled = true;
    s.flags.crankFitted = true;
    s.flags.lampLit = true;
    s.flags.tookMatches = true;
    giveItem(s, "matches");
    giveItem(s, "shedKey");
    s.player.x = 520;
    s.player.facing = 1;
    game.hoverHotspot = "crankSocket";
    say(s, { speaker: "Mara", text: "It catches — Emberwick burns! Now the crank, and make the beam sweep the whole black sea." });
  } else if (name === "ending") {
    s.scene = "jetty";
    s.won = true;
    s.flags.lampLit = true;
    giveItem(s, "matches");
    giveItem(s, "shedKey");
    s.player.x = 470;
    s.player.facing = 1;
    say(s, ENDING);
  }
}

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");
if (shot) arrangeShotScene(shot);

attachInput(canvas, game);

function drawHoverHint() {
  if (!game.hoverHint || !game.hover) return;
  ctx.font = "italic 16px Georgia, serif";
  const w = ctx.measureText(game.hoverHint).width + 28;
  const x = Math.max(8, Math.min(1280 - w - 8, game.hover.x - w / 2));
  ctx.fillStyle = "rgba(13,22,38,0.94)";
  ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x, 596, w, 34, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#e8dcc0";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(game.hoverHint, x + w / 2, 614);
}

function render() {
  const s = game.state;
  ctx.clearRect(0, 0, 1280, 720);
  if (s.won) {
    paintEnding(ctx, s, s.time);
    s.player.groundY = 512;
    drawMara(ctx, s, s.time);
  } else {
    paintScene(ctx, s, s.time);
    drawMara(ctx, s, s.time);
    if (s.showLabels) {
      drawHotspotMarkers(ctx, SCENES[s.scene], s, game.hoverHotspot, s.time);
    }
    drawSceneTitle(ctx, SCENES[s.scene].title);
  }
  drawDialogueBar(ctx, s);
  drawInventoryStrip(ctx, s, game.hoverItem);
  drawHoverHint();
  const spoken = `${s.dialogue.speaker}: ${s.dialogue.text}`;
  if (statusEl.textContent !== spoken) statusEl.textContent = spoken;
}

let lastTimestamp = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  if (!game.shotMode) {
    game.state.time += dt;
    stepWalking(game.state, dt, (id) => game.arriveAtHotspot(id), () => game.playSound("step"));
    if (game.pendingScene && game.state.time >= game.pendingSceneAt) {
      const [scene, entryX] = game.pendingScene;
      game.pendingScene = null;
      game.state.scene = scene;
      game.state.player.x = entryX;
      game.state.player.targetX = entryX;
      game.state.player.walking = false;
    }
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
