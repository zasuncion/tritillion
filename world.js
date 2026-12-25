// The scrolling campus behind the game. World.travel() walks the raccoon; World.paint() draws a frame.
const World = (() => {
const canvas = document.getElementById("scene");
let c = canvas.getContext("2d");
const POINTS_PER_STOP = 40; // 400 m between landmarks, so a typical game passes five or six
let night = false, shown = 0, move = null, W = 0, H = 0, marks = [], sparks = [];
const q = (v) => Math.round(v * 2) / 2;
const r = (color, x, y, w, h) => { c.fillStyle = color; c.fillRect(q(x), q(y), q(w), q(h)); };
const disc = (color, cx, cy, radius) => { for (let y = -radius; y <= radius; y += .5) { const half = q(Math.sqrt(radius * radius - y * y)); r(color, cx - half, cy + y, half * 2 + .5, .5); } };
const lit = () => (night ? "#FFD97A" : "#A9D8F2");

function sign(x, y, lines) { // a name plaque stands in for each artwork
  c.font = '12px "Pixel Text"'; c.textAlign = "center";
  const w = Math.max(...lines.map((l) => c.measureText(l).width)) + 14, h = lines.length * 12 + 8;
  r("#6B4325", x - w / 2 + 7, y - 20, 4, 20); r("#6B4325", x + w / 2 - 11, y - 20, 4, 20);
  r("#182B49", x - w / 2, y - 20 - h, w, h); r("#FFCD00", x - w / 2 + 2, y - 18 - h, w - 4, h - 4);
  c.fillStyle = "#182B49"; lines.forEach((l, i) => c.fillText(l, x, y - 20 - h + 14 + i * 12));
}
const sprites = new Map();
function tree(x, y, s = 1, far = false) {
  const key = `${s.toFixed(3)},${far},${night}`;
  let sprite = sprites.get(key);
  if (!sprite) {
    sprite = document.createElement("canvas"); sprite.width = 160; sprite.height = 300;
    const screen = c; c = sprite.getContext("2d"); c.scale(2, 2); paintTree(40, 144, s, far); c = screen;
    sprites.set(key, sprite);
  }
  c.drawImage(sprite, q(x) - 40, q(y) - 144, 80, 150);
}
function paintTree(x, y, s, far) {
  const bark = far ? (night ? "#4A5474" : "#C3C3AC") : (night ? "#8C8A84" : "#E4D8BC"), peel = far ? (night ? "#353E5C" : "#9E9C86") : (night ? "#5E5850" : "#A88C6C");
  const greens = far ? (night ? ["#16323A", "#1D3E44"] : ["#5E8A72", "#749D82"]) : (night ? ["#1C4438", "#2A5A48"] : ["#3F6E4E", "#6A9670"]);
  const H = Math.round(108 * s), wide = Math.max(2, Math.round(5 * s)), lean = (i) => Math.round(Math.sin(i / 27 + x * 0 + s * 5) * 3 * s);
  for (let i = 0; i < H; i += 3) { const tx = x + lean(i); r(bark, tx, y - i - 3, i > H * .7 ? wide - 1 : wide, 3); if (i % 12 === 3) r(peel, tx, y - i - 3, 2, 8); if (i % 21 === 9) r(peel, tx + wide - 2, y - i - 3, 2, 5); }
  for (const [at, dir] of [[.52, -1], [.66, 1], [.8, -1]]) for (let i = 0; i < 14 * s; i += 2) r(bark, x + lean(H * at) + dir * i + 1, y - H * at - i * 1.1, 2, 3);
  [[-13, .72, 9], [13, .8, 9], [-10, .93, 9], [6, 1.02, 10], [-1, .86, 8], [17, .66, 7], [-18, .58, 6]].forEach(([dx, at, rad], k) => {
    const cx = x + Math.round(dx * s), cy = y - Math.round(H * at), R = Math.max(2, Math.round(rad * s));
    disc(greens[0], cx, cy, R); disc(greens[1], cx - 2, cy - 2, Math.round(R * .55));
    for (let j = -R; j <= R; j += 2) r(greens[(j / 2 + k) & 1], cx + j, cy + R - 3, 1, 4 + ((j * j + k * 3) % 7)); // hanging leaves
    for (let j = 0; j < R * 2; j++) r(greens[j & 1], cx - R + ((j * 7 + k * 5) % (R * 2)), cy - R + ((j * 11 + k * 3) % (R * 2)) * .8, 1.5, 1);
  });
}
function shrub(x, y, s = 1) { const [dark, pale] = night ? ["#193B33", "#245043"] : ["#4C7A52", "#7FA566"]; disc(dark, x, y - 4 * s, Math.round(6 * s)); disc(dark, x + 8 * s, y - 3 * s, Math.round(5 * s)); disc(pale, x - 1, y - 6 * s, Math.round(3 * s)); r(pale, x + 7 * s, y - 6 * s, 3, 2); }
function lamp(x, y) { r("#56627E", x, y - 48, 3, 48); r("#56627E", x - 4, y - 50, 11, 3); r(night ? "#FFE9A0" : "#E9F2FF", x - 3, y - 47, 9, 7); if (night) { c.globalAlpha = .15; disc("#FFE9A0", x + 1, y - 43, 14); c.globalAlpha = 1; } }
function bench(x, y) { r("#8A5A32", x, y - 14, 30, 3); r("#8A5A32", x, y - 8, 30, 3); r("#33415C", x + 3, y - 8, 2, 8); r("#33415C", x + 25, y - 8, 2, 8); }
function bike(x, y) { for (const wx of [x, x + 20]) { disc("#22283A", wx, y - 6, 6); disc(night ? "#57503F" : "#F2D998", wx, y - 6, 4); } r("#C8372D", x, y - 8, 20, 2); r("#C8372D", x + 8, y - 16, 2, 9); r("#C8372D", x + 18, y - 17, 2, 10); r("#22283A", x + 5, y - 18, 7, 2); r("#22283A", x + 16, y - 19, 7, 2); }
function student(x, y, t, shirt, running) {
  const step = Math.floor(t / (running ? 120 : 260) + x / 20) % 2;
  r("#E0AC7E", x + 2, y - 30, 9, 9); r("#3A2A20", x + 2, y - 32, 9, 3); r("#3A2A20", x + 2, y - 30, 2, 5); r("#22283A", x + 8, y - 27, 1, 2);
  r(shirt, x + 1, y - 21, 11, 11); r("#E9F2FF", x + 2, y - 10, 9, 5);
  if (!running) r("#8A5A32", x - 3, y - 20, 4, 9); // backpack
  r("#E0AC7E", x - 1, y - 20 + step * 2, 2, 8); r("#E0AC7E", x + 12, y - 18 - step * 2, 2, 8);
  r("#E0AC7E", x + 3 - step * 2, y - 5, 3, 5); r("#E0AC7E", x + 7 + step * 2, y - 5, 3, 5);
  r("#22283A", x + 2 - step * 2, y - 1, 5, 2); r("#22283A", x + 7 + step * 2, y - 1, 5, 2);
}
function crow(x, y, t) {
  const up = Math.floor(t / 220 + x / 30) % 2;
  r("#0A0C14", x, y, 13, 6); r("#0A0C14", x + 11, y - 3, 7, 6); r("#D8A23A", x + 18, y - 1, 4, 2); r("#0A0C14", x - 6, y + 1, 6, 3); r("#232A3D", x + 2, up ? y - 6 : y + 4, 8, 6); r("#FFF", x + 15, y - 2, 1, 1);
}


const SKINS = ["#F6D3B3", "#E8BC93", "#C68A5C", "#A56E42", "#7A4A2B", "#5A3520"];
const HAIRS = ["#1C1512", "#3A2A20", "#6B4325", "#C79A4B", "#A8432A", "#1C1512"];
const SHIRTS = ["#FF5D8F", "#5DE0E6", "#8FD68F", "#C39BF5", "#FF9A4D", "#7FBCFF", "#E9F2FF", "#FFCD00"];
const pick = (list, n) => list[((n % list.length) + list.length) % list.length];
function tag(x, y, text) {
  c.font = '10px "Pixel Text"'; c.textAlign = "center";
  const w = Math.ceil(c.measureText(text).width) + 6;
  r("#101A36", x - w / 2, y - 9, w, 11); c.fillStyle = "#FFF"; c.fillText(text, x, y);
}
// one builder for everyone on campus: skin, hair, clothes, glasses and rides
function person(x, y, t, o = {}) {
  x = Math.round(x); y = Math.round(y);
  const n = o.n || 0, skin = o.skin || pick(SKINS, n), hair = o.hair || pick(HAIRS, n * 5 + 1);
  const style = o.style || pick(["short", "long", "bun", "curly", "short", "long"], n);
  const shirt = o.shirt || pick(SHIRTS, n * 3), pants = o.pants || pick(["#33415C", "#1F2740", "#6C7690", "#8A6B4A"], n);
  const ride = o.ride, move = o.running || (!ride && !o.still);
  const step = move ? Math.floor(t / (o.running ? 120 : 260) + n) % 2 : 0;
  if (ride) y -= ride === "ebike" ? 8 : 4;
  if (style === "long") r(hair, x + 1, y - 31, 4, 15);
  r(skin, x + 2, y - 30, 9, 9); r(skin, x + 5, y - 21, 3, 1);
  if (style !== "bald") r(hair, x + 2, y - 32, 9, 3);
  if (style === "short") r(hair, x + 2, y - 30, 2, 4);
  if (style === "long") r(hair, x + 2, y - 30, 3, 7);
  if (style === "bun") disc(hair, x + 3, y - 33, 3);
  if (style === "curly") for (const [dx, dy] of [[2, -32], [6, -34], [10, -32], [1, -28]]) disc(hair, x + dx, y + dy, 2);
  r("#FFFFFF", x + 7, y - 27.5, 2.5, 2); r("#22283A", x + 8.5, y - 27, 1, 1.5); r("#7A3B33", x + 7.5, y - 23, 2.5, .5); r("#0000002e", x + 4, y - 26, 1.5, 2); r("#00000022", x + 10.5, y - 25.5, .5, 1.5);
  if (style !== "bald") r("#ffffff30", x + 4, y - 31.5, 5, .5);
  if (o.glasses) { r("#22283A", x + 5, y - 28, 3, 1); r("#22283A", x + 9, y - 28, 3, 1); r("#22283A", x + 5, y - 25, 3, 1); r("#22283A", x + 9, y - 25, 3, 1); r("#22283A", x + 5, y - 28, 1, 4); r("#22283A", x + 11, y - 28, 1, 4); }
  if (o.beard) { r(o.beard, x + 5, y - 23, 6, 2); r(o.beard, x + 4, y - 25, 2, 3); }
  if (o.undies) {
    r(o.woman ? "#FFFFFF" : skin, x + 1, y - 21, 11, o.woman ? 6 : 11); if (o.woman) r(skin, x + 2, y - 15, 9, 5);
    r("#FFFFFF", x + 2, y - 10, 9, 5); r("#C9D0DC", x + 2, y - 10, 9, 1);
  } else {
    r(shirt, x + 1, y - 21, 11, 11); r(pants, x + 2, y - 10, 9, 5);
    if (o.jacket) { r("#E9F2FF", x + 6, y - 21, 3, 7); r(o.tie || "#FFCD00", x + 7, y - 20, 1, 6); }
  }
  if (!o.undies) { r("#00000030", x + 1, y - 21, 2.5, 11); r("#ffffff45", x + 9.5, y - 20, 1.5, 8); r("#ffffffaa", x + 5, y - 21, 3, 1); r("#14100E", x + 2, y - 10.5, 9, 1); r("#FFCD00", x + 6, y - 10.5, 1.5, 1); r("#00000040", x + 6, y - 8, .5, 3); }
  if (o.pack) { r("#8A5A32", x - 3, y - 20, 4, 9); r("#6B4325", x - 3, y - 16, 4, .5); r("#B07A4A", x - 2.5, y - 19, 1.5, 2); r("#6B4325", x + 1, y - 21, 1, 7); }
  const arm = o.undies ? skin : shirt;
  if (o.cheer) { r(skin, x - 1, y - 30 + step * 2, 2, 10); r(skin, x + 12, y - 28 - step * 2, 2, 10); }
  else { r(arm, x - 1, y - 20 + step * 2, 2, 4); r(skin, x - 1, y - 16 + step * 2, 2, 4); r(arm, x + 12, y - 18 - step * 2, 2, 4); r(skin, x + 12, y - 14 - step * 2, 2, 3); }
  const leg = o.undies ? skin : pants;
  r(leg, x + 3 - step * 2, y - 5, 3, 5); r(leg, x + 7 + step * 2, y - 5, 3, 5);
  r("#22283A", x + 2 - step * 2, y - 1, 5, 2); r("#22283A", x + 7 + step * 2, y - 1, 5, 2);
  r("#E9F2FF", x + 2 - step * 2, y + .5, 5, .5); r("#E9F2FF", x + 7 + step * 2, y + .5, 5, .5);
  if (ride === "skate") { r("#C8372D", x - 4, y + 1, 21, 2); disc("#22283A", x - 1, y + 4, 1); disc("#22283A", x + 13, y + 4, 1); }
  if (ride === "scooter") { const body = o.red ? "#E0322B" : "#56627E"; r(body, x - 3, y + 1, 19, 2); r(body, x + 15, y - 19, 2, 21); r("#ffffff66", x + 15, y - 18, .5, 18); r("#FFE9A0", x + 17, y - 16, 1.5, 2); r("#22283A", x + 12, y - 20, 7, 2); disc("#22283A", x - 3, y + 3, 2); disc("#22283A", x + 17, y + 3, 2); }
  if (ride === "ebike") { for (const wx of [x - 5, x + 18]) { disc("#22283A", wx, y + 2, 6); disc("#8DA2C8", wx, y + 2, 3); } r("#2E8B57", x - 5, y + 1, 23, 2); r("#2E8B57", x + 14, y - 14, 2, 16); r("#22283A", x + 11, y - 15, 8, 2); r("#22283A", x + 1, y - 1, 8, 2); r("#FFCD00", x + 3, y + 1, 8, 4); }
  if (o.label) tag(x + 6, y - 38, o.label);
}

// what you pass on the way from one stop to the next
function facing(left, x, y, t, o) { // mirror a person who is heading left
  if (!left) return person(x, y, t, o);
  c.save(); c.translate(Math.round(x) + 12, 0); c.scale(-1, 1); person(0, y, t, o); c.restore();
}
const RIDERS = [
  { at: 40, speed: 34, o: { n: 2, ride: "scooter", red: true, pack: true } }, { at: 330, speed: -27, o: { n: 3, ride: "ebike", style: "long" } },
  { at: 610, speed: 22, o: { n: 5, ride: "skate" } }, { at: 180, speed: 30, o: { n: 4, ride: "scooter" } }, { at: 850, speed: -38, o: { n: 0, ride: "scooter", red: true, glasses: true } },
];
function riders(t, cam, w, groundAt) {
  const lap = Math.max(1000, w + 400);
  for (const { at, speed, o } of RIDERS) {
    const x = ((((at + t / 1000 * speed - cam) % lap) + lap) % lap) - 150;
    if (x > -60 && x < w + 60) facing(speed < 0, x, groundAt(x), t, o);
  }
}
function between(n, x, y, t) {
  const sway = Math.sin(t / 900 + n) * 10;
  const kind = ((n % 8) + 8) % 8;
  tree(x - 70, y, .55);
  if (kind === 0) { person(x + 46, y, t, { n: 4, skin: SKINS[1], hair: "#B9BEC8", style: "short", glasses: true, jacket: true, shirt: "#7A5C45", pants: "#3A3F52", still: true }); }
  if (kind === 1) { // tour guide in a blue shirt with families behind
    person(x + 34 + sway, y, t, { n: 1, shirt: "#5DE0E6", label: "TOUR GUIDE" }); r("#FFCD00", x + 49 + sway, y - 40, 9, 6); r("#56627E", x + 47 + sway, y - 40, 2, 22);
    person(x + 10 + sway, y, t, { n: 5, style: "long" }); person(x - 8 + sway, y, t, { n: 0, glasses: true }); person(x - 26 + sway, y, t, { n: 3, style: "bun", shirt: "#8FD68F" });
    c.save(); c.translate(x - 42 + sway, y); c.scale(.7, .7); person(0, 0, t, { n: 2 }); c.restore();
  }
  if (kind === 2) { person(x + 6, y, t, { skin: "#B57F55", hair: "#8C8F99", style: "short", glasses: true, jacket: true, shirt: "#182B49", pants: "#182B49", still: true, label: "CHANCELLOR KHOSLA" }); person(x - 44 + sway, y, t, { n: 4, pack: true }); person(x + 46, y, t, { n: 1, glasses: true, still: true }); }
  if (kind === 3) { person(x - 24 + sway, y, t, { n: 3, style: "long" }); person(x + 40 + sway, y, t, { n: 0, glasses: true, pack: true }); }
  if (kind === 4) { person(x - 36, y, t, { n: 2, style: "bun", still: true }); person(x + 30 + sway, y, t, { n: 0, glasses: true }); }
  if (kind === 5) { const px = x + 10 + sway; person(px, y, t, { n: 3, glasses: true, style: "bun", shirt: "#4C7A5E" }); for (let i = 0; i < 4; i++) r(i % 2 ? "#FFF" : "#D5DAE6", px + 13, y - 19 - i * 2, 9, 2); person(x - 40 + sway, y, t, { n: 4, pack: true }); }
  if (kind === 6) { person(x + 22 + sway, y, t, { n: 1, glasses: true }); person(x - 34 + sway, y, t, { n: 2, style: "curly", pack: true }); }
  if (kind === 7) { person(x - 26 + sway, y, t, { n: 5, pack: true }); person(x - 6 + sway, y, t, { n: 0, style: "long" }); }
}


const poly = (color, points) => { c.fillStyle = color; c.beginPath(); points.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.closePath(); c.fill(); };
function ufoHouse(x, y, t) { // a saucer holding a teal house above the lower rooftops
  const bob = Math.round(2 * Math.sin(t / 500)), base = y - 108 + bob, ufo = base - 52;
  c.globalAlpha = .28; r("#000", x - 14 + bob, y - 93, 28 - bob * 2, 3); r("#000", x - 9 + bob, y - 94, 18 - bob * 2, 5); c.globalAlpha = 1; // shadow on the roof
  c.globalAlpha = night ? .35 : .45; poly("#C8FF9A", [[x - 7, ufo + 4], [x + 7, ufo + 4], [x + 21, base + 2], [x - 21, base + 2]]); c.globalAlpha = 1; // beam
  const wall = night ? "#127A78" : "#1BA8A0", trim = "#FFFFFF";
  r(wall, x - 15, base - 20, 30, 20); r(night ? "#2B3048" : "#4A5066", x - 17, base - 1, 34, 3);
  poly(night ? "#2B3048" : "#4A5066", [[x - 20, base - 19], [x, base - 36], [x + 20, base - 19]]);
  disc(trim, x, base - 25, 3); disc(lit(), x, base - 25, 2); r(trim, x - 15, base - 20, 30, 1);
  r(trim, x - 4, base - 13, 8, 13); r(night ? "#FFD97A" : "#7A4B30", x - 3, base - 12, 6, 12);
  for (const p of [-13, 6]) { r(trim, x + p, base - 15, 8, 8); r(lit(), x + p + 1, base - 14, 6, 6); }
  disc("#9FE8FF", x, ufo - 4, 7); r("#8DA2C8", x - 19, ufo - 3, 38, 4); r("#C9D3EA", x - 13, ufo - 5, 26, 2); r("#56627E", x - 12, ufo + 1, 24, 3);
  for (let i = 0; i < 5; i++) r((i + Math.floor(t / 250)) % 2 ? "#FFCD00" : "#FF5D8F", x - 15 + i * 7, ufo - 2, 2, 2);
}
function panda(x, y, t) { // round panda sitting on its rump, snacking on bamboo
  const white = night ? "#8C93A6" : "#BFC3CA", black = night ? "#3E4456" : "#5B606B", shade = night ? "#747B8E" : "#A2A7B0";
  r(night ? "#4A5066" : "#8E929B", x - 31, y - 2, 62, 8); r(shade, x - 33, y - 4, 66, 3);
  disc(black, x - 17, y - 8, 9); disc(black, x + 17, y - 8, 9); // legs stretched forward
  disc(shade, x - 19, y - 8, 4); disc(shade, x + 19, y - 8, 4);
  disc(shade, x, y - 21, 20); disc(white, x - 1, y - 22, 18);
  r(black, x - 18, y - 36, 36, 9); disc(black, x - 17, y - 27, 7); disc(black, x + 17, y - 27, 7); // shoulders and arms
  disc(black, x - 12, y - 61, 6); disc(black, x + 12, y - 61, 6); disc(white, x, y - 47, 16);
  disc(black, x - 7, y - 49, 5); disc(black, x + 7, y - 49, 5); r("#FFF", x - 7, y - 50, 2, 2); r("#FFF", x + 6, y - 50, 2, 2);
  r(black, x - 2, y - 43, 5, 3); r(black, x, y - 40, 1, 3); r(black, x - 2, y - 37, 5, 1);
  for (const [dx, dy] of [[-8, -20], [3, -14], [-2, -30], [10, -40], [-11, -45], [14, -12], [-16, -10]]) r(night ? "#5E6578" : "#848993", x + dx, y + dy, 2, 2); // stone speckles
  const nod = Math.floor(t / 700) % 2;
  for (let i = 0; i < 30; i++) r(i % 9 ? "#6FBF4A" : "#3F7A2E", x + 14 - Math.floor(i / 3), y - 15 - i - nod, 3, 1);
  r("#8FD66A", x + 7, y - 47 - nod, 8, 3); r("#8FD66A", x + 2, y - 45 - nod, 6, 2);
  disc(black, x - 6, y - 24, 5); disc(black, x + 9, y - 25, 5); // paws
}
function merman(x, y, t) { // a painted sea king resting on a rock, waving
  const skin = "#C68A5C", tail = "#1F9E8E", fin = "#5DE0C8", gold = "#FFCD00", hair = "#2A1B3D";
  r(night ? "#4A536E" : "#AEB4C4", x - 42, y - 7, 84, 7); r("#3D9AD6", x - 39, y - 6, 78, 4);
  poly(night ? "#4C5060" : "#8A8F9C", [[x - 24, y - 5], [x - 17, y - 24], [x + 8, y - 28], [x + 24, y - 5]]);
  poly(tail, [[x - 9, y - 38], [x + 5, y - 38], [x + 24, y - 27], [x + 34, y - 14], [x + 24, y - 12], [x + 15, y - 22], [x - 6, y - 26]]);
  poly(fin, [[x + 30, y - 17], [x + 43, y - 30], [x + 36, y - 16], [x + 45, y - 8]]);
  for (let i = 0; i < 5; i++) r(fin, x - 4 + i * 6, y - 33 + i * 3, 3, 2);
  r(skin, x - 10, y - 56, 16, 19); r(gold, x - 10, y - 40, 16, 3);
  r(skin, x - 7, y - 67, 11, 11); for (const [dx, dy] of [[-8, -66], [-4, -69], [1, -69], [5, -66], [-8, -61], [6, -61]]) disc(hair, x + dx, y + dy, 3);
  r("#14100E", x - 4, y - 63, 2, 2); r("#14100E", x + 1, y - 63, 2, 2); r("#FFFFFF", x - 3, y - 59, 5, 1);
  r(gold, x - 7, y - 75, 11, 3); for (const p of [-7, -2, 3]) r(gold, x + p, y - 78, 2, 3);
  const wave = Math.round(Math.sin(t / 250) * 3);
  r(skin, x - 16, y - 54, 7, 4); r(skin, x - 17 + wave, y - 66, 4, 14);
  r(skin, x + 6, y - 53, 8, 4);
  r(gold, x + 14, y - 72, 2, 50); r(gold, x + 9, y - 72, 12, 2); for (const p of [9, 14, 19]) r(gold, x + p, y - 80, 2, 9);
  for (const p of [-34, 36]) { const high = 9 + Math.round(2 * Math.sin(t / 120 + p)); r("#FFFFFF", x + p, y - 6 - high, 2, high); r("#CDEBFA", x + p - 2, y - 7, 6, 2); }
}

// Each scene is drawn around x, standing on the path at height y.
const SCENES = [
  (x, y, t) => { // Geisel
    for (const side of [-1, 1]) {
      [[84, .8], [112, 1.02], [140, .9], [170, 1.1], [198, .86], [222, .98]].forEach(([d, h], i) => tree(x + side * (d + 8) + (i % 2) * 4, y - 9, h * .86, true));
      [[92, .72], [124, .94], [158, .78], [190, 1.0]].forEach(([d, h]) => tree(x + side * d, y, h));
      for (let d = 76; d < 230; d += 19) shrub(x + side * d, y, .8 + (d % 3) * .15);
    }
    lamp(x - 80, y);
    const concrete = night ? "#5A647C" : "#9AA2B2", shade = night ? "#39435C" : "#6C7690";
    [[64, 13], [100, 14], [136, 16], [112, 14], [80, 13], [52, 12]].reduce((top, [w, h]) => {
      r(concrete, x - w / 2, top, w, 4); r(shade, x - w / 2, top + 3, w, 1);
      for (let i = x - w / 2 + 4; i < x + w / 2 - 6; i += 9) { r(lit(), i, top + 4, 7, h - 4); r(night ? "#FFF0BD" : "#DDF2FF", i, top + 4, 3, 3); r(shade, i + 3.5, top + 4, .5, h - 4); r(shade, i, top + h * .65, 7, .5); r(shade, i + 7, top + 4, 2, h - 4); }
      return top + h;
    }, y - 112);
    r(concrete, x - 11, y - 30, 22, 30); r(shade, x + 4, y - 30, 7, 30);
    for (let i = 0; i < 26; i++) { r(concrete, x - 48 + i, y - 52 + i * 2, 5, 4); r(concrete, x + 43 - i, y - 52 + i * 2, 5, 4); }
    for (let i = 0; i < 3; i++) r(concrete, x - 24 - i * 5, y - 6 + i * 2, 48 + i * 10, 2);
    crow(x - 60 + Math.sin(t / 900) * 9, y - 132, t); crow(x + 40, y - 144 + Math.sin(t / 600) * 4, t);
    person(x - 66 + Math.sin(t / 2000) * 14, y, t, { n: 0, pack: true }); person(x + 52, y, t, { n: 3, style: "long", glasses: true, still: true });
  },
  (x, y, t) => { // Jacobs Hall: stepped concrete, ribbon windows, the house's perch on the tower
    const wall = night ? "#4E5670" : "#C4BCAC", side = night ? "#3A425C" : "#A49C8C", cap = night ? "#69738F" : "#E2DCCF", glass = night ? "#2B3A5E" : "#2E4258";
    const block = (bx, w, h) => {
      r(wall, bx, y - h, w, h); r(side, bx + w - 6, y - h, 6, h); r(cap, bx - 2, y - h - 3, w + 4, 4);
      for (let wy = y - h + 9; wy < y - 24; wy += 19) {
        r(glass, bx + 3, wy, w - 12, 8); r(cap, bx + 2, wy + 9, w - 10, 2);
        for (let wx = bx + 5; wx < bx + w - 14; wx += 8) { r(night && (wx * 3 + wy) % 4 ? "#FFD97A" : "#6F93B8", wx, wy + 2, 5, 5); r("#ffffff55", wx + .5, wy + 2.5, 1.5, 1.5); r(glass, wx + 2.5, wy + 2, .5, 5); }
        for (let wx = bx + 4; wx < bx + w - 8; wx += 6) r(side, wx, wy + 13 + (wx % 3), 1.5, .5);
      }
    };
    r(night ? "#24406B" : "#3F77B5", x - 136, y - 140, 44, 140); for (let i = 0; i < 140; i += 10) r(night ? "#35588C" : "#7FB0DE", x - 136, y - 140 + i, 44, 1); r(cap, x - 138, y - 143, 48, 4);
    block(x - 110, 56, 100); block(x - 58, 58, 108);
    r(wall, x - 2, y - 122, 24, 122); r(side, x + 16, y - 122, 6, 122); r(cap, x - 4, y - 125, 28, 4);
    for (let i = 0; i < 16; i += 3) disc(night ? "#1C4634" : "#3F7A4E", x - 46 + i * 2.6, y - 113, 3); // roof garden
    [[24, 34, 92], [60, 34, 80], [96, 34, 68]].forEach(([dx, w, h]) => { block(x + dx, w, h); r(wall, x + dx + 8, y - h - 12, w - 6, 12); r(side, x + dx + w - 4, y - h - 12, 6, 12); });
    tree(x - 122, y, .55); tree(x - 8, y, .6); tree(x + 30, y, .55); tree(x + 136, y, .7);
    bike(x + 42, y); person(x + 6 + Math.sin(t / 1700) * 20, y, t, { n: 4, pack: true, glasses: true });
    ufoHouse(x + 77, y, t);
  },
  (x, y, t) => { // Vices and Virtues building; the artwork's title glows in neon
    const wall = night ? "#3B4158" : "#C9C9C6", frame = night ? "#5A2432" : "#9C3B36", seam = night ? "#2D3348" : "#A9A9A6";
    r(wall, x - 84, y - 120, 168, 120); for (let i = x - 52; i < x + 80; i += 27) r(seam, i, y - 92, 2, 92);
    r(night ? "#141A2E" : "#4A3B45", x - 84, y - 120, 168, 28);
    r(frame, x - 87, y - 124, 174, 5); r(frame, x - 84, y - 93, 168, 3);
    for (const p of [-84, 79]) r(frame, x + p, y - 120, 5, 120);
    r(frame, x - 62, y - 90, 5, 90);
    for (let wy = y - 86; wy < y - 8; wy += 9) r(night ? "#2B3A5E" : "#55627A", x - 78, wy, 16, 7);
    c.save(); c.font = '16px "Pixel Title", monospace'; c.font = '20px "Pixel Text"'; c.textAlign = "center";
    const flick = night && Math.floor(t / 90) % 47 === 0;
    const words = [["VICES", "#FF4D6A"], ["+", "#FFE66D"], ["VIRTUES", "#C58BFF"]], space = 10;
    let left = -(words.reduce((sum, [word]) => sum + c.measureText(word).width, 0) + space * 2) / 2;
    words.forEach(([word, col]) => {
      const half = c.measureText(word).width / 2, dx = left + half; left += half * 2 + space;
      if (night && !flick) { c.shadowColor = col; c.shadowBlur = 16; c.fillStyle = col; for (let i = 0; i < 3; i++) c.fillText(word, x + dx, y - 101); c.shadowBlur = 0; c.fillStyle = "#FFF"; c.globalAlpha = .7; c.fillText(word, x + dx, y - 101); c.globalAlpha = 1; }
      else { c.fillStyle = night ? "#8A7F99" : "#F4F7FF"; c.fillText(word, x + dx, y - 101); }
    });
    c.restore();
    if (night) { c.globalAlpha = .22; [["#FF4D6A", -56], ["#C58BFF", 22]].forEach(([col, dx]) => r(col, x + dx, y - 3, 34, 14)); c.globalAlpha = 1; }
    r(wall, x + 86, y - 58, 50, 58); r(seam, x + 86, y - 58, 50, 4); r(night ? "#141A2E" : "#4A5066", x + 92, y - 44, 44, 8);
    r("#22283A", x - 108, y - 34, 4, 34); disc("#4D8BFF", x - 106, y - 37, 3); if (night) { c.globalAlpha = .2; disc("#4D8BFF", x - 106, y - 37, 10); c.globalAlpha = 1; }
    tree(x - 130, y, .7); tree(x + 120, y, .6); lamp(x + 72, y);
    person(x - 40 + Math.sin(t / 1800) * 22, y, t, { n: 5, pack: true }); person(x + 30, y, t, { n: 1, style: "curly", still: true });
  },
  (x, y, t) => { // the Bear: plaque on the lawn between the glass buildings
    r(night ? "#2A3A5C" : "#E6ECF2", x - 134, y - 112, 92, 112);
    for (let wy = y - 104; wy < y - 12; wy += 14) for (let wx = x - 128; wx < x - 48; wx += 12) r(night && (wx + wy) % 3 === 0 ? "#FFD97A" : night ? "#31507E" : "#5F93C2", wx, wy, 10, 12);
    r(night ? "#39415A" : "#9CA2AC", x + 50, y - 78, 86, 78); r(night ? "#4A536E" : "#C3C8D0", x + 50, y - 82, 86, 5);
    r(night ? "#1F4A36" : "#5DA85C", x - 120, y - 9, 240, 9);
    for (let i = -116; i < 118; i += 7) r(night ? "#2C6348" : "#7CC46F", x + i, y - 11 + (i % 3), 2, 3);
    tree(x - 88, y - 4, 1.05); tree(x + 80, y - 4, .95); tree(x + 124, y, .7);
    panda(x - 4, y - 5, t);
    bench(x + 38, y); person(x + 40, y - 3, t, { n: 2, style: "long", still: true });
    r("#2B2F3A", x + 50, y - 22, 17, 12); r("#FF4500", x + 51, y - 19, 15, 7); c.font = '8px "Pixel Text"'; c.textAlign = "center"; c.fillStyle = "#FFF"; c.fillText("r/UCSD", x + 59, y - 13); // easter egg
    person(x - 64 + Math.sin(t / 1500) * 12, y, t, { n: 0, glasses: true });
  },
  (x, y, t) => { // trolley station with a three-car trolley
    r(night ? "#4C5878" : "#CFD8EA", x - 120, y - 98, 240, 6); for (const p of [-110, -4, 104]) r("#8DA2C8", x + p, y - 92, 5, 86);
    r("#182B49", x - 50, y - 112, 100, 13); c.font = '12px "Pixel Text"'; c.textAlign = "center"; c.fillStyle = "#FFCD00"; c.fillText("CENTRAL CAMPUS", x, y - 102);
    r("#22283A", x - 190, y - 84, 380, 1);
    const tx = x - 168 + Math.sin(t / 2600) * 8;
    for (let car = 0; car < 3; car++) {
      const cx = tx + car * 114;
      if (car) { r("#22283A", cx - 8, y - 54, 8, 40); for (let i = 0; i < 8; i += 3) r("#56627E", cx - 8 + i, y - 54, 1, 40); }
      r("#D62E27", cx, y - 60, 106, 46); r("#1A1D28", cx + 2, y - 65, 102, 6); r("#1A1D28", cx, y - 53, 106, 21); r("#A81F1A", cx, y - 20, 106, 6); r("#F06A5F", cx, y - 31, 106, 2);
      for (let i = 0; i < 5; i++) {
        const wx = cx + 5 + i * 20; r(lit(), wx, y - 50, 16, 16);
        if ((car * 5 + i) % 3 !== 2) { r(pick(SKINS, car * 5 + i), wx + 5, y - 45, 6, 6); r(pick(HAIRS, car + i), wx + 5, y - 47, 6, 3); r(pick(SHIRTS, car * 2 + i), wx + 3, y - 39, 10, 5); }
      }
      for (const dx of [42, 62]) { r("#A81F1A", cx + dx, y - 31, 2, 17); }
      for (const dx of [14, 30, 76, 92]) { disc("#10131D", cx + dx, y - 11, 6); disc("#8DA2C8", cx + dx, y - 11, 2); }
    }
    r("#D62E27", tx - 6, y - 40, 6, 26); r("#D62E27", tx - 3, y - 52, 3, 12); r("#FFE9A0", tx - 6, y - 22, 4, 4); r("#FFE9A0", tx + 336, y - 22, 3, 4);
    r("#8DA2C8", tx + 162, y - 80, 2, 15); r("#8DA2C8", tx + 150, y - 82, 26, 2);
    for (let i = x - 190; i < x + 190; i += 12) r(night ? "#35261B" : "#6B4325", i, y - 6, 7, 6);
    r("#8DA2C8", x - 190, y - 6, 380, 2); r("#8DA2C8", x - 190, y - 2, 380, 2);
    person(x - 80, y, t, { n: 3, pack: true, still: true }); person(x + 62, y, t, { n: 4, style: "bun", still: true });
  },
  (x, y, t) => { // King Triton: plaque over the fountain, seated crowd on the steps
    r(night ? "#5A5E74" : "#F1EBDD", x - 128, y - 132, 256, 70);
    for (const [dx, dy, w] of [[-104, -122, 26], [-60, -108, 14], [30, -120, 34], [78, -104, 22], [-20, -126, 12]]) r(night ? "#FFD97A" : "#3E5578", x + dx, y + dy, w, 6);
    for (let row = 0; row < 4; row++) {
      const top = y - 68 + row * 17; r(night ? "#7B6E5C" : "#E0C99C", x - 128, top, 256, 17); r(night ? "#5F5446" : "#C2A877", x - 128, top + 13, 256, 4);
      for (let i = 0; i < 17; i++) {
        const px = x - 124 + i * 15 + (row % 2) * 6, n = row * 17 + i; if (Math.abs(px - x) < 46 || n % 7 === 3) continue;
        const bob = (Math.floor(t / 500) + n) % 9 === 0 ? 1 : 0;
        r(pick(SKINS, n * 5), px + 2, top - 3 - bob, 6, 6); r(pick(HAIRS, n * 3), px + 2, top - 5 - bob, 6, 3);
        r(pick(["#182B49", "#182B49", "#2F5FB3", "#FFFFFF"], n), px, top + 3 - bob, 10, 7); r("#3A3F52", px + 1, top + 10, 8, 3);
      }
    }
    merman(x, y, t);
    for (const [dx, col] of [[-108, "#A9D8F2"], [-96, "#FFFFFF"], [100, "#FFCD00"], [113, "#A9D8F2"]]) { const by = y - 88 + Math.sin(t / 600 + dx) * 3; disc(col, x + dx, by, 6); r("#56627E", x + dx, by + 6, 1, 20); }
    tree(x - 142, y, .8); tree(x + 142, y, .9);
    person(x - 70, y, t, { n: 1, style: "long", cheer: true, shirt: "#FFFFFF", pants: "#182B49", still: true }); person(x + 58, y, t, { n: 4, style: "bun", cheer: true, shirt: "#FFFFFF", pants: "#182B49", still: true });
  },
  (x, y, t) => { // Sun God Lawn
    const grass = night ? "#1F4A36" : "#63B356", tuft = night ? "#2C6348" : "#84CB6E";
    for (const side of [-1, 1]) { tree(x + side * 138, y - 8, .95); tree(x + side * 112, y - 14, .7, true); }
    r(grass, x - 130, y - 17, 260, 17); r(tuft, x - 130, y - 17, 260, 1);
    for (let i = 0; i < 180; i++) r(tuft, x - 128 + (i * 37) % 255, y - 15 + (i * 7) % 13, .5, 2);
    const stone = night ? "#6C7690" : "#B9C0CF", cy = y - 72, gold = "#FFCD00", deep = "#E89B12";
    r(stone, x - 8, y - 50, 16, 40); r("#00000030", x + 3, y - 50, 5, 40); r(stone, x - 15, y - 12, 30, 5); r(stone, x - 12, y - 54, 24, 4);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + t / 6000, long = i % 2 ? 29 : 35; poly(i % 2 ? deep : gold, [[x + Math.cos(a - .17) * 18, cy + Math.sin(a - .17) * 18], [x + Math.cos(a) * long, cy + Math.sin(a) * long], [x + Math.cos(a + .17) * 18, cy + Math.sin(a + .17) * 18]]); }
    disc(deep, x, cy, 20); disc(gold, x, cy, 17); disc("#FFE680", x - 5, cy - 6, 5);
    for (const dx of [-7, 4]) { r("#7A4B10", x + dx, cy - 4, 3, 4); r("#FFFFFF", x + dx + 1.5, cy - 3.5, 1, 1); }
    for (let dx = -8; dx <= 8; dx += .5) r("#7A4B10", x + dx, cy + 9 - (dx / 8) ** 2 * 4, .5, 1.5);
    disc("#FF9A4D", x - 11, cy + 3, 2); disc("#FF9A4D", x + 11, cy + 3, 2);
    for (const [dx, col] of [[-82, "#FF5D8F"], [62, "#7FBCFF"]]) { r(col, x + dx - 6, y - 9, 30, 5); r("#ffffff66", x + dx - 6, y - 7, 30, .5); person(x + dx, y - 9, t, { n: dx > 0 ? 5 : 1, style: dx > 0 ? "curly" : "long", still: true }); }
    const toss = (Math.sin(t / 900) + 1) / 2; person(x - 44, y, t, { n: 2, cheer: true, still: true }); facing(true, x + 30, y, t, { n: 0, cheer: true, still: true });
    disc("#FFFFFF", x - 28 + toss * 56, y - 24 - Math.sin(toss * Math.PI) * 9, 2.5);
  },
  (x, y, t) => { // Sun God Festival
    r("#2B2350", x - 108, y - 112, 216, 92); r("#4B3B72", x - 108, y - 26, 216, 26); r("#8DA2C8", x - 116, y - 122, 232, 9);
    for (const p of [-116, 108]) for (let i = 0; i < 112; i += 8) { r("#8DA2C8", x + p, y - 113 + i, 8, 2); r("#6B7A99", x + p + (i % 16 ? 0 : 6), y - 113 + i, 2, 8); }
    const colors = ["#FF5D8F", "#FFCD00", "#5DE0E6", "#9B7BFF"];
    for (let i = 0; i < 8; i++) {
      const col = colors[(i + Math.floor(t / 300)) % 4]; r(col, x - 100 + i * 27, y - 112, 11, 6);
      c.globalAlpha = .18; c.fillStyle = col; c.beginPath(); c.moveTo(x - 94 + i * 27, y - 106); c.lineTo(x - 114 + i * 27 + Math.sin(t / 500 + i) * 9, y - 26); c.lineTo(x - 78 + i * 27, y - 26); c.fill(); c.globalAlpha = 1;
    }
    c.font = '12px "Pixel Text"'; c.textAlign = "center"; c.fillStyle = "#FFCD00"; c.fillText("SUN GOD FESTIVAL", x, y - 93);
    for (const p of [-100, 82]) { r("#10162C", x + p, y - 62, 18, 36); disc("#56627E", x + p + 9, y - 51, 5); disc("#56627E", x + p + 9, y - 35, 6); }
    person(x - 26, y - 27, t, { skin: "#A56E42", hair: "#14100E", style: "short", beard: "#14100E", shirt: "#10131D", pants: "#1F2740", still: true, label: "DRAKE" });
    r("#22283A", x - 14, y - 50, 3, 5); disc("#C9D0DC", x - 13, y - 51, 2); // mic
    person(x + 16, y - 27, t, { n: 1, style: "long", shirt: "#FFCD00", cheer: true, still: true });
    for (let i = 0; i < 26; i++) { const up = (Math.floor(t / 250 + i) % 2) * 4, px = x - 112 + i * 9; r(pick(SKINS, i * 5), px - 3, y - 17 - up, 7, 6); r(pick(HAIRS, i), px - 3, y - 19 - up, 7, 3); r(pick(SHIRTS, i * 3), px - 4, y - 11 - up, 9, 11 + up); if (i % 4 === 1) r(pick(SKINS, i * 5), px + 4, y - 22 - up, 2, 12); }
    tree(x - 140, y, .7); tree(x + 140, y, .7);
  },
  (x, y, t) => { // Undie Run
    for (const p of [-96, 90]) r("#182B49", x + p, y - 100, 8, 100);
    r("#182B49", x - 96, y - 114, 194, 22); r("#FFCD00", x - 93, y - 111, 188, 16); c.font = '14px "Pixel Text"'; c.textAlign = "center"; c.fillStyle = "#182B49"; c.fillText("UNDIE RUN", x + 1, y - 98);
    for (let i = 0; i < 40; i++) r(["#FF5D8F", "#FFCD00", "#5DE0E6", "#8FD68F"][i % 4], x - 110 + ((i * 37) % 220), y - 90 + ((t / 25 + i * 29) % 84), 3, 3);
    for (let i = 0; i < 7; i++) {
      const p = (t / 9000 + i / 7) % 1, at = x + (p < .5 ? p * 4 - 1 : 3 - p * 4) * 135;
      facing(p >= .5, at, y - (i % 2) * 3, t, { n: i, undies: true, woman: i % 2 === 0, style: i % 2 === 0 ? (i % 4 ? "bun" : "long") : (i % 3 ? "short" : "curly"), running: true, glasses: i === 3 });
    }
    tree(x - 128, y); lamp(x + 118, y); crow(x - 40, y - 124, t);
  },
];

function raccoon(x, y, t, walking) {
  const step = walking ? Math.floor(t / 130) % 2 : 0;
    const fur = "#A7ADB8", dark = "#23262E", pale = "#E6E8EC", mid = "#858C99";
    [fur, dark, fur, dark, fur].forEach((color, i) => r(color, x - 8 + i * 3, y + 4 - (i < 2 ? 2 : 0), 3, 6)); // striped tail
    r(fur, x + 7, y + 5, 20, 12); r(fur, x + 9, y + 3, 15, 2); r(mid, x + 9, y + 3, 14, 3); r(pale, x + 10, y + 15, 14, 2); // body
    r(fur, x + 23, y + 1, 14, 12); r(dark, x + 23, y - 3, 4, 4); r(dark, x + 33, y - 3, 4, 4); r("#C98F96", x + 24, y - 2, 2, 2); r("#C98F96", x + 34, y - 2, 2, 2); // head and ears
    r(pale, x + 25, y + 3, 12, 2); r(dark, x + 24, y + 5, 13, 4); r(pale, x + 28, y + 6, 2, 2); r(pale, x + 33, y + 6, 2, 2); r(dark, x + 29, y + 6, 1, 1); r(dark, x + 34, y + 6, 1, 1); // mask and eyes
    r(pale, x + 34, y + 9, 6, 4); r(dark, x + 38, y + 9, 3, 2);
    [9, 14, 21, 26].forEach((leg, i) => r(dark, x + leg + (i % 2 === step ? 2 : 0), y + 17, 3, i % 2 === step ? 4 : 5));
}


// Silly walks: the better the answer, the bigger the show.
const STYLES = {
  0:   { ms: 1400 }, 10: { ms: 1800 }, 30: { ms: 2200 }, 60: { ms: 2500 }, 85: { ms: 2700 }, 100: { ms: 3000 },
};
function travel(total, gained, instant) {
  if (instant) { shown = total; move = null; return; }
  move = { from: shown, to: total, tier: gained, start: performance.now(), ms: STYLES[gained].ms };
}
function reset() { shown = 0; move = null; marks = []; sparks = []; }

const spark = (x, y, vx, vy, color, life, size = 2) => sparks.push({ x, y, vx, vy, color, size, born: performance.now(), life });
function effects(t, cam, path, groundAt) {
  marks = marks.filter((m) => t - m.born < 3500);
  for (const m of marks) { const x = m.at - cam; c.globalAlpha = 1 - (t - m.born) / 3500; r(m.color, x, groundAt(x) + 8 + m.dy, 5, 2); c.globalAlpha = 1; }
  sparks = sparks.filter((p) => t - p.born < p.life);
  for (const p of sparks) { const age = (t - p.born) / 1000; c.globalAlpha = 1 - (t - p.born) / p.life; r(p.color, p.x + p.vx * age - cam, p.y + p.vy * age, p.size, p.size); c.globalAlpha = 1; }
}

function hero(t, cam, x, path, tier, progress, moving) {
  let lift = 0, tilt = 0;
  const feet = path + 7, ahead = x + cam, rand = (n) => (Math.random() - .5) * n;
  if (moving) {
    if (tier === 10) { tilt = Math.sin(t / 110) * .16; if (Math.random() < .25) spark(ahead - 16, feet, rand(10) - 8, -10, "#D9BC78", 500); }
    if (tier === 30) { lift = Math.abs(Math.sin(t / 140)) * 11; tilt = Math.sin(t / 140) * .1; if (lift < 3) for (let i = 0; i < 2; i++) spark(ahead - 14 + rand(14), feet, rand(36) - 18, -14 - Math.random() * 14, "#E8D9AE", 450, 3); }
    if (tier === 60) { lift = 7 + Math.sin(progress * Math.PI * 5) * 3; tilt = -.12; spark(ahead - 18 + rand(8), path - 4 + rand(18), -30, 14, ["#FFCD00", "#FFFFFF", "#7FBCFF"][Math.floor(Math.random() * 3)], 800, 2.5); }
    if (tier === 85) { lift = 14 + Math.sin(t / 130) * 4; tilt = -.18; for (let i = 0; i < 3; i++) spark(ahead - 24 + rand(16), feet - 6, -40 - Math.random() * 60, -40 - Math.random() * 50 + i * 20, i ? "#3D9AD6" : "#DDF6FF", 600, 3); }
    if (tier === 100) {
      lift = 4 + Math.abs(Math.sin(t / 60)) * 5; tilt = -.24;
      for (let i = 0; i < 6; i++) spark(ahead - 16 + rand(12), path - 2 + rand(14), -50 - Math.random() * 90, -20 - Math.random() * 40, ["#FF3B1F", "#FF8A00", "#FFCD00", "#FFF3A0"][i % 4], 550, 2 + Math.random() * 3);
      marks.push({ at: ahead - 14, dy: Math.floor(t / 90) % 2 * 3, born: t, color: "#5A2E12" });
      for (let i = 0; i < 5; i++) r("#FFFFFFAA", x - 40 - ((t / 3 + i * 31) % 55), path - 16 + i * 6, 14, 1);
    }
  }
  c.globalAlpha = .25; r("#000", x - 16, path + 7, 46, 3); c.globalAlpha = 1;
  if (moving && tier === 60) { r("#C8372D", x - 17, path + 7 - lift, 46, 3); disc("#22283A", x - 10, path + 12 - lift, 2.5); disc("#22283A", x + 22, path + 12 - lift, 2.5); }
  if (moving && tier === 85) for (let i = -22; i < 34; i += 2) { const top = path + 12 - lift + Math.sin(t / 90 + i / 6) * 3; r("#2F86C9", x + i, top, 2, path + 12 - top); r("#E9FAFF", x + i, top, 2, 2); }
  c.save();
  c.translate(x + 8, path + 1 - lift); c.rotate(tilt); c.translate(-(x + 8), -(path + 1 - lift));
  const rx = x - 8, ry = path - 14 - lift;
  raccoon(rx, ry, tier === 100 ? t * 3 : t, moving && tier !== 60 && tier !== 85);
  if (moving && tier === 100) { r("#10131D", rx + 25, ry + 5, 5, 4); r("#10131D", rx + 32, ry + 5, 5, 4); r("#10131D", rx + 29, ry + 5, 4, 1); r("#FFFFFF", rx + 26, ry + 6, 1.5, 1); }
  if (moving && tier === 85) { r("#FFCD00", rx + 25, ry - 6, 11, 3); for (const p of [25, 29.5, 34]) r("#FFCD00", rx + p, ry - 9, 2, 3); }
  c.restore();
  if (moving && tier === 0) { c.font = '14px "Pixel Text"'; c.textAlign = "center"; c.fillStyle = "#182B49"; c.fillText("?", x + 24, path - 26 - Math.sin(t / 120) * 2); }
}

function paint(t, dark, still) {
  night = dark;
  const [vw, vh] = viewport();
  const w = vw > vh ? 480 : 270, h = Math.max(150, Math.round(w * vh / vw));
  if (w !== W || h !== H) { W = w; H = h; canvas.width = w * 2; canvas.height = h * 2; }
  c.setTransform(2, 0, 0, 2, 0, 0);
  const gap = Math.max(440, w), leg = POINTS_PER_STOP, loop = 9;
  let tier = 0, progress = 1, moving = false;
  if (move) {
    progress = Math.max(0, Math.min(1, (t - move.start) / move.ms));
    const eased = progress < .5 ? 2 * progress * progress : 1 - (-2 * progress + 2) ** 2 / 2;
    shown = move.from + (move.to - move.from) * eased;
    tier = move.tier; moving = progress < 1;
    if (!moving) move = null;
  }
  const cam = (shown / leg) * gap;
  if (still) t = 2500;
  const horizon = Math.round(h * (w > h ? .65 : .59)), path = Math.round(h * (w > h ? .81 : .74));
  const sky = night ? ["#090F28", "#0D1533", "#111C3E", "#172449", "#1D2D56", "#253864", "#2E4472", "#38517F"] : ["#4E9FE0", "#5DAEE8", "#6DBCEE", "#81C9F1", "#95D3F3", "#ADDDF5", "#C5E7F4", "#DDEEE9"];
  const band = horizon / sky.length;
  sky.forEach((col, i) => { r(col, 0, i * band, w, band + 1); if (i) for (let x = 0; x < w; x += 2) { r(col, x, i * band - 1, 1, 1); r(col, x + 1, i * band - 3, 1, 1); } });
  if (night) {
    for (let i = 0; i < 110; i++) if ((i + Math.floor(t / 600)) % 11) r("#C9D4FF", (i * 79) % w, (i * 47) % Math.round(horizon * .72), 1, 1);
    disc("#3B4A78", w - 46, h * .2, 15); disc("#EEF1FF", w - 46, h * .2, 12); disc("#C9D0EC", w - 50, h * .2 + 3, 3);
  } else { disc("#FFEFA8", w - 46, h * .2, 16); disc("#FFD84D", w - 46, h * .2, 12); disc("#FFE680", w - 49, h * .2 - 3, 5); }
  for (let i = 0; i < 6; i++) { // clouds drift and slide past slowly
    const x = ((((i * 137 + t / 260 - cam * .08) % (w + 90)) + w + 90) % (w + 90)) - 45, y = h * (.13 + (i % 3) * .11), s = 1 - (i % 3) * .2;
    for (const [dy, col] of [[2, night ? "#2C3D66" : "#DCEFFA"], [0, night ? "#3A4D7A" : "#FFFFFF"]]) { disc(col, x, y + dy, Math.round(7 * s)); disc(col, x + 11 * s, y - 4 * s + dy, Math.round(10 * s)); disc(col, x + 23 * s, y + dy, Math.round(8 * s)); r(col, x, y + dy, 23 * s, 7 * s + 1); }
  }
  for (let x = 0; x < w; x += .5) { const u = x + cam * .2, top = horizon - 22 - q(7 * Math.sin(u / 37) + 4 * Math.sin(u / 11)); r(night ? "#1B2B47" : "#8FB7A4", x, top, .5, horizon - top); r(night ? "#243759" : "#A8C9B2", x, top, .5, 2); if (Math.floor(u) % 7 === 0) r(night ? "#152339" : "#7BA692", x, top + 5 + Math.floor(u) % 11, 2, 1); }
  const seaEnd = path + 2; // reaches under the curved shoreline
  (night ? ["#122A52", "#14305C", "#173766"] : ["#2673B8", "#2F86C9", "#3D9AD6"]).forEach((col, i) => r(col, 0, horizon - 8 + i * (seaEnd - horizon + 8) / 3, w, (seaEnd - horizon + 8) / 3 + 1));
  for (let row = 0; horizon - 4 + row * 5 < seaEnd - 3; row++) for (let x = -30; x < w + 30; x += 26) r(night ? "#3E659C" : "#8FD0F2", x + (((t / 130 + row * 11 - cam * .4) % 26) + 26) % 26, horizon - 4 + row * 5, 6 + (row % 3) * 2, 1);
  for (let i = 0; i < 90; i++) r(night ? "#5C7FB5" : "#D8F3FF", (((i * 53 + t / 90 - cam * .4) % w) + w) % w, horizon - 4 + ((i * 29) % Math.max(1, seaEnd - horizon - 4)), (i + Math.floor(t / 400)) % 3 ? 1.5 : .5, .5);
  if (!night) { // paragliders riding the breeze, like off Black's Beach
    [[20, .27, 9, "#E0322B", "#FFCD00"], [220, .38, 13, "#7B4FD0", "#5DE0E6"], [400, .32, 7, "#FF9A4D", "#FFFFFF"]].forEach(([at, high, speed, main, stripe], i) => {
      const lap = w + 160, x = ((((at + t / 1000 * speed - cam * .15) % lap) + lap) % lap) - 80, y = h * high + Math.sin(t / 900 + i * 2) * 3;
      for (let dx = -16; dx <= 16; dx += .5) { const dip = (dx / 16) ** 2 * 7; r(Math.floor((dx + 16) / 5) % 2 ? stripe : main, x + dx, y + dip, .5, 4 - Math.abs(dx) / 9); r("#00000030", x + dx, y + dip + 3.5 - Math.abs(dx) / 9, .5, .5); }
      for (const dx of [-14, -7, 7, 14]) for (let p = 0; p < 1; p += .04) r("#4A5066", x + dx * (1 - p), y + (dx / 16) ** 2 * 7 + 3 + p * (15 - (dx / 16) ** 2 * 7), .5, .5);
      r("#22283A", x - 2, y + 17, 4, 5); disc("#E0AC7E", x, y + 16, 2); r("#22283A", x + 1, y + 21, 4, 1.5);
    });
  }
  const boat = (((w - t / 250 - cam * .35) % (w + 60)) + w + 60) % (w + 60) - 30;
  for (let i = 0; i < 12; i++) r(night ? "#AEB8D6" : "#FFF", boat + 7 - i / 2, horizon - 12 + i, i / 2 + 1, 1);
  r("#7A4B30", boat, horizon, 19, 3);

  if (!night) {
    const x = ((t / 30) % (w + 90)) - 45, jump = Math.sin((t / 30) / 27), shore = path - 44, y = shore + 14 - Math.max(0, jump) * 26;
    if (jump > -0.15) {
      r("#557796", x + 8, y, 20, 8); r("#557796", x + 12, y - 2, 14, 2); r("#557796", x + 27, y + 2, 6, 5); r("#557796", x + 33, y + 4, 5, 2);
      r("#557796", x + 17, y - 7, 3, 5); r("#557796", x + 15, y - 5, 2, 3); r("#557796", x + 4, y + 3, 5, 4);
      r("#557796", x, y - 1, 3, 4); r("#557796", x + 2, y + 2, 3, 3); r("#557796", x + 1, y + 8, 3, 3);
      r("#7FA3C2", x + 12, y, 16, 2); r("#D6E6F2", x + 12, y + 6, 18, 2); r("#41607E", x + 18, y + 7, 3, 4); r("#10202E", x + 29, y + 3, 2, 2);
    } else for (let i = 0; i < 6; i++) r("#D6F0FF", x + 6 + i * 4, shore + 12 - (i % 3) * 2, 2, 2);
  }
  { const step = 86, shift = cam * .6, base = path - 13;
    for (let n = Math.floor(shift / step) - 1; n * step - shift < w + 60; n++) {
      const k = ((n % 11) + 11) % 11, x = Math.round(n * step - shift);
      if (k % 4 !== 3) { tree(x, base, .48 + (k % 3) * .09, true); if (k % 2) tree(x + 17, base + 1, .4, true); }
      shrub(x - 14, base + 2, .9); shrub(x + 27, base + 3, .7 + (k % 3) * .2);
    }
  }
  // ground with a very gentle curve: it falls away slightly toward the edges
  const drop = (x) => q(((x - w / 2) / (w / 2)) ** 2 * 9);
  for (let x = 0; x < w; x += .5) {
    const y = path + drop(x), u = Math.round(x + cam);
    r(night ? "#9FB4DC" : "#F4FCFF", x, y - 16 + q(2 * Math.sin((x + cam) / 9 + t / 700)), .5, 4); r(night ? "#6F8BC0" : "#BFE7F5", x, y - 17 + q(2 * Math.sin((x + cam) / 9 + t / 700)), .5, 1);
    r(night ? "#6E6552" : "#F2D998", x, y - 12, 1, h - y + 12);
    r(night ? "#6B7490" : "#D9DCE5", x, y - 3, 1, 14); r(night ? "#4A536E" : "#AEB4C4", x, y + 11, 1, 3); // campus path
    if (u % 28 < 1) r(night ? "#4A536E" : "#AEB4C4", x, y - 3, 1, 14);
    for (let k = 0; k < 4; k++) if ((u * 7 + k * 31) % 23 === 0) r(night ? "#57503F" : "#DDBD72", x, y + 18 + ((u * 13 + k * 47) % Math.max(1, h - y - 18)), 1, 1);
  }
  for (let n = Math.floor((cam - w) / 190); n * 190 - cam < w + 60; n++) { // palms and shells pass in the foreground
    const x = n * 190 + 95 - cam + w / 2, y = path + drop(x);
    const sx = x + 60; r("#E8825A", sx, y + 30, 7, 1); r("#E8825A", sx + 3, y + 27, 1, 7); r("#E8825A", sx + 2, y + 29, 3, 3);
  }
  if (night) { // bioluminescent patches, like the glowing tides off La Jolla
    const glowing = (x) => Math.max(0, Math.sin((x + cam) / 41 + t / 1900) + Math.sin((x + cam) / 17 - t / 1300) + .1);
    for (let x = 0; x < w; x += 1) {
      const power = glowing(x); if (!power) continue;
      const foam = path + drop(x) - 16 + q(2 * Math.sin((x + cam) / 9 + t / 700));
      c.globalAlpha = Math.min(.4, power * .45); r("#19D9FF", x, foam - 14, 1, 20); c.globalAlpha = Math.min(.8, power * .8); r("#22E4FF", x, foam - 5, 1, 11); c.globalAlpha = Math.min(1, power); r("#B8FFFF", x, foam, 1, 2); c.globalAlpha = 1;
    }
    for (let i = 0; i < 130; i++) {
      const x = (((i * 71 - cam * .4) % w) + w) % w, y = horizon + 2 + ((i * 37) % Math.max(1, path - horizon - 22)), pulse = Math.sin(t / 420 + i * 2.3);
      if (pulse < 0 || !glowing(x * 1.7)) continue;
      c.globalAlpha = pulse * .5; disc("#19D9FF", x, y, 4); c.globalAlpha = pulse; r("#C9FFFF", x - .5, y - .5, 1.5, 1.5); c.globalAlpha = 1;
    }
  }
  SCENES.forEach((scene, i) => {
    let x = w / 2 + i * gap - cam;
    x = ((((x + gap * 4) % (gap * 9)) + gap * 9) % (gap * 9)) - gap * 4; // the route loops
    if (x > -260 && x < w + 260) scene(Math.round(x), path + drop(x) - 2, t);
  });
  for (let n = Math.floor((cam - w) / gap) - 1; n <= (cam + w) / gap + 1; n++) { // between the stops
    const x = w / 2 + n * gap + gap / 2 - cam;
    if (x > -110 && x < w + 110) between(n, Math.round(x), path + drop(x) - 2, t);
  }
  const hx = w > h ? Math.round(w * .15) : w / 2 - 8, groundAt = (x) => path + drop(x) - 2;
  effects(t, cam, path, groundAt);
  riders(t, cam, w, groundAt);
  hero(t, cam, hx, path, tier, progress, moving);
}
return { paint, travel, reset, get moving() { return !!move; } };
})();
