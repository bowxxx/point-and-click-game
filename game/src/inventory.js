// inventory.js — the objects Mara can carry, their painted icons, and the strip
// along the bottom of the screen where they live until used on a hotspot.

export const ITEMS = {
  spectacles: { name: "Bram's spectacles", hint: "Bram cannot read the chart without these." },
  oilCan: { name: "Oil can (empty)", hint: "Smells of lamp oil. It wants filling." },
  oilCanFull: { name: "Oil can (full)", hint: "Heavy with good lamp oil." },
  shedKey: { name: "Brass shed key", hint: "Bram trusts you with the store shed." },
  matches: { name: "Tin of matches", hint: "Dry, thank the stove. One good strike left in most." },
  crankHandle: { name: "Crank handle", hint: "Turns the lens so the beam sweeps the sea." },
};

export const STRIP = { y: 640, height: 80, slot: 76, gap: 12, x: 24 };

export function slotRect(index) {
  return { x: STRIP.x + index * (STRIP.slot + STRIP.gap), y: STRIP.y + 2, w: STRIP.slot, h: STRIP.slot - 4 };
}

export function inventoryItemAt(state, px, py) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return state.inventory[i];
  }
  return null;
}

export function giveItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function takeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

// --- Painted icons: each object drawn with plain canvas shapes, no image files. ---

function drawSpectaclesIcon(ctx, cx, cy) {
  ctx.strokeStyle = "#d9b45c"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx - 17, cy, 14, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx + 17, cy, 14, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 3, cy - 4); ctx.quadraticCurveTo(cx, cy - 12, cx + 3, cy - 4); ctx.stroke();
  ctx.fillStyle = "rgba(190,225,255,0.35)";
  ctx.beginPath(); ctx.arc(cx - 17, cy, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 17, cy, 11, 0, Math.PI * 2); ctx.fill();
}

function drawOilCanIcon(ctx, cx, cy, full) {
  ctx.fillStyle = full ? "#b8642e" : "#8a5a34";
  ctx.beginPath();
  ctx.moveTo(cx - 20, cy + 24); ctx.lineTo(cx - 14, cy - 8); ctx.lineTo(cx + 10, cy - 8);
  ctx.lineTo(cx + 20, cy + 24); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#5e3c1e"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx + 8, cy - 8); ctx.lineTo(cx + 28, cy - 26); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx - 16, cy + 4, 10, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = full ? "#ffd76a" : "#3a2a18";
  ctx.beginPath(); ctx.ellipse(cx - 2, cy - 10, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
  if (full) {
    ctx.fillStyle = "#ffe9a3";
    ctx.beginPath(); ctx.arc(cx + 26, cy - 18, 4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawKeyIcon(ctx, cx, cy) {
  ctx.strokeStyle = "#e3b94e"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(cx - 16, cy - 8, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 6, cy + 2); ctx.lineTo(cx + 24, cy + 24); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx + 14, cy + 15); ctx.lineTo(cx + 24, cy + 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 22, cy + 22); ctx.lineTo(cx + 32, cy + 15); ctx.stroke();
}

function drawMatchesIcon(ctx, cx, cy) {
  ctx.fillStyle = "#31517a";
  ctx.beginPath(); ctx.roundRect(cx - 24, cy - 14, 48, 34, 6); ctx.fill();
  ctx.fillStyle = "#e8dcc0"; ctx.fillRect(cx - 24, cy + 8, 48, 6);
  ctx.strokeStyle = "#e8c98a"; ctx.lineWidth = 4; ctx.lineCap = "round";
  for (const dx of [-12, 0, 12]) {
    ctx.beginPath(); ctx.moveTo(cx + dx, cy - 12); ctx.lineTo(cx + dx + 3, cy - 24); ctx.stroke();
    ctx.fillStyle = "#e2543e";
    ctx.beginPath(); ctx.arc(cx + dx + 3, cy - 25, 4.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawCrankIcon(ctx, cx, cy) {
  ctx.strokeStyle = "#9fb4c8"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(cx - 24, cy + 20); ctx.lineTo(cx + 2, cy - 6); ctx.lineTo(cx + 2, cy - 24); ctx.stroke();
  ctx.fillStyle = "#7a4a26";
  ctx.beginPath(); ctx.roundRect(cx - 6, cy - 34, 17, 14, 5); ctx.fill();
  ctx.fillStyle = "#d7e5f2";
  ctx.beginPath(); ctx.arc(cx - 24, cy + 20, 7, 0, Math.PI * 2); ctx.fill();
}

export function drawItemIcon(ctx, itemId, cx, cy) {
  if (itemId === "spectacles") drawSpectaclesIcon(ctx, cx, cy);
  else if (itemId === "oilCan") drawOilCanIcon(ctx, cx, cy, false);
  else if (itemId === "oilCanFull") drawOilCanIcon(ctx, cx, cy, true);
  else if (itemId === "shedKey") drawKeyIcon(ctx, cx, cy);
  else if (itemId === "matches") drawMatchesIcon(ctx, cx, cy);
  else if (itemId === "crankHandle") drawCrankIcon(ctx, cx, cy);
}

export function drawInventoryStrip(ctx, state, hoverItem) {
  ctx.fillStyle = "#101a2c";
  ctx.fillRect(0, STRIP.y, 1280, STRIP.height);
  ctx.fillStyle = "#c9a24d";
  ctx.fillRect(0, STRIP.y, 1280, 3);
  ctx.fillStyle = "#8fa6c4";
  ctx.font = "600 15px Georgia, serif";
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  const labelX = STRIP.x + Math.max(state.inventory.length, 1) * (STRIP.slot + STRIP.gap) + 18;
  if (state.inventory.length === 0) {
    ctx.fillText("Inventory — empty. Search the bench and the crates.", STRIP.x + 6, STRIP.y + 40);
  }
  state.inventory.forEach((itemId, i) => {
    const r = slotRect(i);
    const selected = state.selectedItem === itemId;
    const hovered = hoverItem === itemId;
    ctx.fillStyle = selected ? "#3d2f12" : hovered ? "#1d2c47" : "#16233c";
    ctx.strokeStyle = selected ? "#ffd76a" : "#46608a";
    ctx.lineWidth = selected ? 3 : 2;
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 10); ctx.fill(); ctx.stroke();
    drawItemIcon(ctx, itemId, r.x + r.w / 2, r.y + r.h / 2 - 9);
    ctx.fillStyle = selected ? "#ffe9a3" : "#c7d5ea";
    ctx.font = "600 11px Georgia, serif";
    ctx.textAlign = "center";
    const shortName = {
      spectacles: "Spectacles", oilCan: "Oil can", oilCanFull: "Oil can",
      shedKey: "Shed key", matches: "Matches", crankHandle: "Crank",
    }[itemId];
    ctx.fillText(shortName, r.x + r.w / 2, r.y + r.h - 13);
    ctx.textAlign = "left";
  });
  if (state.inventory.length > 0) {
    ctx.fillStyle = "#8fa6c4";
    ctx.font = "italic 16px Georgia, serif";
    const text = state.selectedItem
      ? `Using: ${ITEMS[state.selectedItem].name} — now click where it belongs.`
      : "Click an object, then click a hotspot to use it there.";
    ctx.fillText(text, Math.min(labelX, 700), STRIP.y + 40);
  }
}
