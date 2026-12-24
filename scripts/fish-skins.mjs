// Paints the skins of the aquarium fish into src/aquarium/fish-skin.webp (colour) and
// src/aquarium/fish-relief.webp (surface relief), nine fish in a 3 x 3 grid.
// Not part of the build: run it by hand after changing the fish in src/aquarium/fish.js,
// then commit both pictures.
//
//   npm run fish-skins
//
// Uses the Chrome already installed on this machine (set CHROME_PATH if it isn't in the
// default macOS location).
/* global document */ // the painting itself runs inside the browser page
import { readFileSync, writeFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';

const dir = new URL('../src/aquarium/', import.meta.url);
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const source = `data:text/javascript;base64,${readFileSync(new URL('fish.js', dir)).toString('base64')}`;

const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new' });
const page = await browser.newPage();
const pictures = await page.evaluate(async (url) => {
  const { default: makeFish } = await import(url);
  const W = 640, H = W / 2, painted = [];
  // Just enough of a 3D library for the shapes to be built; only the painted pixels matter.
  class Tex { constructor(data, w) { if (w === W) painted.push(data); } }
  class Attr { constructor(array, size) { this.count = array.length / size; } setXY() {} setY() {} getY() { return 0; } }
  class Geo { attributes = {}; setAttribute(name, a) { this.attributes[name] = a; } setIndex() {} computeVertexNormals() {} }
  class Curve { constructor(points) { this.points = points; } getPoint() { return this.points[0]; } }
  makeFish({ Geo, Attr, Curve, Tex, v: (x, y, z) => ({ x, y, z }), merge: (g) => g[0], skinWidth: W }, false);
  return [0, 1].map((kind) => {
    const sheet = document.createElement('canvas');
    sheet.width = W * 3; sheet.height = H * 3;
    const g = sheet.getContext('2d');
    for (let i = 0; i < 9; i++) {
      const data = painted[i * 2 + kind], tile = g.createImageData(W, H);
      // textures start at the bottom row, pictures at the top
      for (let y = 0; y < H; y++) tile.data.set(data.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
      g.putImageData(tile, (i % 3) * W, Math.floor(i / 3) * H);
    }
    return sheet.toDataURL('image/webp', kind ? 0.7 : 0.8).split(',')[1];
  });
}, source);
await browser.close();

['fish-skin.webp', 'fish-relief.webp'].forEach((name, i) => {
  const file = Buffer.from(pictures[i], 'base64');
  writeFileSync(new URL(name, dir), file);
  console.log(`${name} ${Math.round(file.length / 1024)} KB`);
});
