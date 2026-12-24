import skinUrl from './fish-skin.webp';
import reliefUrl from './fish-relief.webp';

const GRID = 3; // both pictures hold the nine fish in a 3 x 3 grid

const picture = (url) => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = reject;
  img.src = url;
});

// Resolves to a function that cuts out one fish as [colour texture, relief texture],
// or to undefined when the pictures did not load; the fish are then painted on the spot.
export default async function loadSkins() {
  try {
    const sheets = await Promise.all([picture(skinUrl), picture(reliefUrl)]);
    return (T) => (index, width) => sheets.map((img, i) => {
      const canvas = document.createElement('canvas'), w = img.naturalWidth / GRID, h = img.naturalHeight / GRID;
      canvas.width = width; canvas.height = width / 2;
      canvas.getContext('2d').drawImage(img, (index % GRID) * w, Math.floor(index / GRID) * h, w, h, 0, 0, width, width / 2);
      const texture = new T.CanvasTex(canvas);
      if (i === 0) texture.colorSpace = T.SRGB;
      texture.anisotropy = 8;
      return texture;
    });
  } catch {
    return undefined;
  }
}
