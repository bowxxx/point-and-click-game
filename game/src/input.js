// input.js — mouse and keyboard for Emberwick Light. Clicking the ground
// walks Mara there; clicking a glowing hotspot walks her to it and then acts,
// so using something always answers at once and never leaves her standing idle.

import { hotspotAt, SCENES } from "./scenes.js";
import { inventoryItemAt, ITEMS } from "./inventory.js";
import { say } from "./dialogue.js";

export function stagePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

export function attachInput(canvas, game) {
  canvas.addEventListener("pointermove", (event) => {
    const p = stagePoint(canvas, event);
    game.hover = p;
    const item = inventoryItemAt(game.state, p.x, p.y);
    const spot = p.y < 548 ? hotspotAt(game.state.scene, p.x, p.y) : null;
    game.hoverItem = item;
    game.hoverHotspot = spot ? spot.id : null;
    canvas.style.cursor = item || spot ? "pointer" : "crosshair";
    if (item && game.state.selectedItem !== item) {
      game.hoverHint = `${ITEMS[item].name} — ${ITEMS[item].hint}`;
    } else {
      game.hoverHint = null;
    }
  });

  canvas.addEventListener("pointerdown", (event) => {
    const p = stagePoint(canvas, event);
    game.onFirstInteraction();
    const state = game.state;
    if (state.won) {
      game.restart();
      return;
    }
    const item = inventoryItemAt(state, p.x, p.y);
    if (item) {
      state.selectedItem = state.selectedItem === item ? null : item;
      if (state.selectedItem) {
        say(state, { speaker: "Mara", text: `${ITEMS[item].name}. ${ITEMS[item].hint} Now — where does it belong?` });
      }
      game.playSound("click");
      return;
    }
    if (p.y >= 548) return; // dialogue and inventory strips are not walkable
    const spot = hotspotAt(state.scene, p.x, p.y);
    if (spot) {
      walkTo(state, spot.walkX, spot.id);
    } else {
      walkTo(state, clamp(p.x, 60, 1220), null);
    }
  });

  window.addEventListener("keydown", (event) => {
    const state = game.state;
    if (event.key === "h" || event.key === "H") {
      state.showLabels = !state.showLabels;
    } else if (event.key === "r" || event.key === "R") {
      game.restart();
    } else if (event.key === "Escape") {
      state.selectedItem = null;
    } else if (event.key === "ArrowLeft" || event.key === "a") {
      walkTo(state, clamp(state.player.x - 180, 60, 1220), null);
    } else if (event.key === "ArrowRight" || event.key === "d") {
      walkTo(state, clamp(state.player.x + 180, 60, 1220), null);
    } else if (/^[1-9]$/.test(event.key)) {
      // Number keys pick inventory objects without reaching for the mouse.
      const item = state.inventory[Number(event.key) - 1];
      if (item) state.selectedItem = state.selectedItem === item ? null : item;
    }
  });
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function walkTo(state, targetX, pendingHotspot) {
  state.player.targetX = clamp(targetX, 50, 1230);
  state.player.pendingHotspot = pendingHotspot;
  state.player.facing = state.player.targetX >= state.player.x ? 1 : -1;
  state.player.walking = Math.abs(state.player.targetX - state.player.x) > 6;
  if (!state.player.walking && pendingHotspot) {
    state.player.arrivedHotspot = pendingHotspot;
    state.player.pendingHotspot = null;
  }
}

export function stepWalking(state, dt, onArrive, onStep) {
  const player = state.player;
  player.groundY = SCENES[state.scene].groundY;
  if (player.arrivedHotspot) {
    const id = player.arrivedHotspot;
    player.arrivedHotspot = null;
    onArrive(id);
    return;
  }
  if (!player.walking) return;
  const speed = 340; // brisk: pacing never leaves the player waiting
  const dx = player.targetX - player.x;
  const move = Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
  player.x += move;
  player.facing = dx >= 0 ? 1 : -1;
  player.stepTimer = (player.stepTimer || 0) + dt;
  if (player.stepTimer > 0.28) {
    player.stepTimer = 0;
    if (onStep) onStep();
  }
  if (Math.abs(player.targetX - player.x) <= 4) {
    player.x = player.targetX;
    player.walking = false;
    if (player.pendingHotspot) {
      const id = player.pendingHotspot;
      player.pendingHotspot = null;
      onArrive(id);
    }
  }
}
