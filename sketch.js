let s = 8;                 
let margin = 8;             
let ink, bgc;

let targets = [];          
let drawOrder = [];        
let drawnCount = 0;        
let paused = false;

let stitchesPerSecond = 250;   
let carry = 0;                 

function setup() {
  createCanvas(900, 600);
  noSmooth();
  pixelDensity(1);

  ink = color(196, 64, 92);      
  bgc = color(248, 248, 248);   

  buildPattern();
}

function draw() {
  background(bgc);
  drawClothGrid();

  noStroke();
  fill(ink);
  for (let i = 0; i < drawnCount; i++) {
    const p = drawOrder[i];
    rect(p.x, p.y, s, s);
  }

  if (!paused) {
    const dt = deltaTime / 1000.0; 
    carry += stitchesPerSecond * dt;

    const addNow = floor(carry);
    if (addNow > 0) {
      carry -= addNow;
      drawnCount = min(drawOrder.length, drawnCount + addNow);
    }
  }

  noStroke();
  fill(0, 0, 0, 90);
  textAlign(LEFT, BOTTOM);
  textSize(12);

}

function buildPattern() {
  targets = [];
  drawnCount = 0;
  carry = 0;

  const x0 = margin * s;
  const y0 = margin * s;
  const x1 = width - margin * s;
  const y1 = height - margin * s;

  addDottedRect(x0, y0, x1 - x0, y1 - y0);

  addOrnamentFrame(x0, y0, x1, y1);

  const innerPad = 12 * s;
  const px0 = x0 + innerPad;
  const py0 = y0 + innerPad;
  const pw = (x1 - x0) - innerPad * 2;
  const ph = (y1 - y0) - innerPad * 2;

  addPanel(px0, py0, pw, ph);
  addStitchText("Love Me", px0, py0, pw, ph);

  const map = new Map();
  for (const p of targets) map.set(p.x + "," + p.y, p);
  const unique = Array.from(map.values());

  const edge = [];
  const ornaments = [];
  const text = [];

  for (const p of unique) {
    const inInner =
      p.x > width * 0.22 && p.x < width * 0.78 &&
      p.y > height * 0.22 && p.y < height * 0.78;

    if (!inInner) {
      const nearOuter =
        p.x < (margin + 4) * s || p.x > width - (margin + 5) * s ||
        p.y < (margin + 4) * s || p.y > height - (margin + 5) * s;

      (nearOuter ? edge : ornaments).push(p);
    } else {
      text.push(p);
    }
  }

  shuffle(edge, true);
  shuffle(ornaments, true);
  shuffle(text, true);

  drawOrder = edge.concat(ornaments).concat(text);
}


function drawClothGrid() {
  stroke(0, 0, 0, 18);
  strokeWeight(1);
  for (let x = 0; x < width; x += s) line(x, 0, x, height);
  for (let y = 0; y < height; y += s) line(0, y, width, y);
  noStroke();
}


function addStitch(px, py) {
  px = floor(px / s) * s;
  py = floor(py / s) * s;
  targets.push({ x: px, y: py });
}

function addDottedLine(x, y, len, horizontal = true, step = 2) {
  const n = floor(len / s);
  for (let i = 0; i <= n; i += step) {
    if (horizontal) addStitch(x + i * s, y);
    else addStitch(x, y + i * s);
  }
}

function addDottedRect(x, y, w, h) {
  const xs = floor(x / s) * s;
  const ys = floor(y / s) * s;
  const xe = floor((x + w) / s) * s;
  const ye = floor((y + h) / s) * s;

  addDottedLine(xs, ys, xe - xs, true, 2);
  addDottedLine(xs, ye, xe - xs, true, 2);
  addDottedLine(xs, ys, ye - ys, false, 2);
  addDottedLine(xe, ys, ye - ys, false, 2);
}

function addDiamond(cx, cy, r) {
  for (let dy = -r; dy <= r; dy++) {
    const span = r - abs(dy);
    for (let dx = -span; dx <= span; dx++) addStitch((cx + dx) * s, (cy + dy) * s);
  }
}

function addMiniX(cx, cy) {
  addStitch(cx * s, cy * s);
  addStitch((cx - 1) * s, (cy - 1) * s);
  addStitch((cx + 1) * s, (cy - 1) * s);
  addStitch((cx - 1) * s, (cy + 1) * s);
  addStitch((cx + 1) * s, (cy + 1) * s);
}

function addHeartMotif(cx, cy) {
  const pattern = [
    "01100110",
    "11111111",
    "11111111",
    "11111111",
    "01111110",
    "00111100",
    "00011000",
  ];
  const w = pattern[0].length;
  const h = pattern.length;
  const ox = cx - floor(w / 2);
  const oy = cy - floor(h / 2);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (pattern[y][x] === "1") addStitch((ox + x) * s, (oy + y) * s);
    }
  }

  addSpiral(cx - 2, cy, 4, true);
  addSpiral(cx + 2, cy, 4, false);
}

function addSpiral(cx, cy, radius, left = true) {
  const dir = left ? -1 : 1;

  for (let i = 0; i < radius; i++) addStitch((cx + i * dir) * s, cy * s);
  for (let i = 0; i < radius - 1; i++) addStitch((cx + (radius - 1) * dir) * s, (cy + i) * s);
  for (let i = 0; i < radius; i++) addStitch((cx + (radius - 1 - i) * dir) * s, (cy + (radius - 2)) * s);
  for (let i = 0; i < radius - 3; i++) addStitch(cx * s, (cy + (radius - 2 - i)) * s);
}

function addCornerKnot(cx, cy, size) {
  for (let i = 0; i < size; i++) {
    addStitch((cx + i) * s, cy * s);
    addStitch(cx * s, (cy + i) * s);
  }
  for (let i = 0; i < size; i++) {
    addStitch((cx + size - 1) * s, (cy + i) * s);
    addStitch((cx + i) * s, (cy + size - 1) * s);
  }
  for (let i = 2; i < size - 2; i++) addStitch((cx + i) * s, (cy + 2) * s);
  for (let i = 2; i < size - 2; i++) addStitch((cx + 2) * s, (cy + i) * s);
  for (let i = 2; i < size - 2; i++) addStitch((cx + i) * s, (cy + size - 3) * s);
  for (let i = 2; i < size - 2; i++) addStitch((cx + size - 3) * s, (cy + i) * s);
}

function addSwirlMedallion(cx, cy) {
  const r = 9;
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      const d = sqrt(x * x + y * y);
      if (d <= r && d >= r - 2) addStitch((cx + x) * s, (cy + y) * s);
    }
  }
  addSpiral(cx, cy, 6, true);
}

function addOrnamentFrame(x0, y0, x1, y1) {
  const sx0 = floor(x0 / s);
  const sy0 = floor(y0 / s);
  const sx1 = floor(x1 / s);
  const sy1 = floor(y1 / s);

  const topY = sy0 + 6;
  const botY = sy1 - 6;

  const knotSize = 10;
  addCornerKnot(sx0 + 2, sy0 + 2, knotSize);
  addCornerKnot(sx1 - knotSize - 2, sy0 + 2, knotSize);
  addCornerKnot(sx0 + 2, sy1 - knotSize - 2, knotSize);
  addCornerKnot(sx1 - knotSize - 2, sy1 - knotSize - 2, knotSize);

  for (let y = sy0 + 18; y <= sy1 - 18; y += 18) {
    addSwirlMedallion(sx0 + 10, y);
    addSwirlMedallion(sx1 - 10, y);
    addDiamond(sx0 + 18, y, 3);
    addDiamond(sx1 - 18, y, 3);
  }

  const unit = 26;
  for (let x = sx0 + 22; x <= sx1 - 22; x += unit) {
    addHeartMotif(x, topY);
    addHeartMotif(x, botY);

    addDiamond(x + floor(unit / 2), topY, 2);
    addDiamond(x + floor(unit / 2), botY, 2);
    addMiniX(x + floor(unit / 2), topY + 6);
    addMiniX(x + floor(unit / 2), botY - 6);
  }

  const inset = 14;
  addDottedRect((sx0 + inset) * s, (sy0 + inset) * s, (sx1 - sx0 - 2 * inset) * s, (sy1 - sy0 - 2 * inset) * s);
}

function addPanel(x, y, w, h) {
  const sx0 = floor(x / s);
  const sy0 = floor(y / s);
  const sx1 = floor((x + w) / s);
  const sy1 = floor((y + h) / s);

  addDiamond(sx0 + 3, sy0 + 3, 2);
  addDiamond(sx1 - 3, sy0 + 3, 2);
  addDiamond(sx0 + 3, sy1 - 3, 2);
  addDiamond(sx1 - 3, sy1 - 3, 2);

  addDottedRect(sx0 * s, sy0 * s, (sx1 - sx0) * s, (sy1 - sy0) * s);
}

function addStitchText(txt, x, y, w, h) {
  const pg = createGraphics(width, height);
  pg.pixelDensity(1);
  pg.clear();
  pg.background(0, 0, 0, 0);

  pg.textAlign(CENTER, CENTER);
  pg.textStyle(BOLD);
  pg.textSize(120);
  pg.fill(255);
  pg.noStroke();

  pg.text(txt, x + w / 2, y + h / 2);
  pg.loadPixels();

  const sx0 = floor(x / s);
  const sy0 = floor(y / s);
  const sx1 = floor((x + w) / s);
  const sy1 = floor((y + h) / s);

  for (let gy = sy0; gy <= sy1; gy++) {
    for (let gx = sx0; gx <= sx1; gx++) {
      const px = gx * s + floor(s / 2);
      const py = gy * s + floor(s / 2);
      const idx = 4 * (py * width + px);
      const a = pg.pixels[idx + 3] ?? 0;
      if (a > 40) addStitch(gx * s, gy * s);
    }
  }
}


function keyPressed() {
  if (key === " ") paused = !paused;
  if (key === "r" || key === "R") buildPattern();

  if (keyCode === UP_ARROW) stitchesPerSecond = min(2000, stitchesPerSecond + 50);
  if (keyCode === DOWN_ARROW) stitchesPerSecond = max(10, stitchesPerSecond - 50);
}
