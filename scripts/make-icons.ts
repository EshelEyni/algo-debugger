/**
 * npm run icons
 * Renders the icon sources in build/ into every file the app needs.
 *
 * Sources (edit these):
 *   build/icon.svg        full icon, used above 48 px
 *   build/icon-small.svg  simplified icon for 16-48 px
 *
 * Output:
 *   build/icon.png        1024 px master
 *   build/icon.ico        Windows app icon (16-256 px), used by electron:package
 *   build/icon.icns       macOS app icon (128-1024 px)
 *   public/favicon.svg    browser tab icon
 *   public/favicon.ico    favicon fallback (16, 32, 48 px)
 *   public/app-icon.png   512 px window icon for Electron
 */
import { Resvg } from '@resvg/resvg-js';
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';

const full = readFileSync('build/icon.svg', 'utf8');
const small = readFileSync('build/icon-small.svg', 'utf8');

/** Small sizes use the simplified drawing, so they stay sharp. */
function png(size: number): Buffer {
  const svg = size <= 48 ? small : full;
  return new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();
}

/** ICO with embedded PNG images (supported by Windows Vista and later). */
function ico(sizes: number[]): Buffer {
  const images = sizes.map(png);
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(sizes.length, 4);
  let offset = header.length;
  sizes.forEach((size, i) => {
    const e = 6 + i * 16;
    header.writeUInt8(size >= 256 ? 0 : size, e); // width (0 means 256)
    header.writeUInt8(size >= 256 ? 0 : size, e + 1); // height
    header.writeUInt8(0, e + 2); // palette colors
    header.writeUInt8(0, e + 3); // reserved
    header.writeUInt16LE(1, e + 4); // color planes
    header.writeUInt16LE(32, e + 6); // bits per pixel
    header.writeUInt32LE(images[i].length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += images[i].length;
  });
  return Buffer.concat([header, ...images]);
}

/** ICNS with PNG entries: ic07 = 128, ic08 = 256, ic09 = 512, ic10 = 1024. */
function icns(): Buffer {
  const entries = (
    [
      ['ic07', 128],
      ['ic08', 256],
      ['ic09', 512],
      ['ic10', 1024],
    ] as const
  ).map(([type, size]) => {
    const data = png(size);
    const head = Buffer.alloc(8);
    head.write(type, 0, 'ascii');
    head.writeUInt32BE(data.length + 8, 4);
    return Buffer.concat([head, data]);
  });
  const body = Buffer.concat(entries);
  const head = Buffer.alloc(8);
  head.write('icns', 0, 'ascii');
  head.writeUInt32BE(body.length + 8, 4);
  return Buffer.concat([head, body]);
}

const outputs: [string, Buffer][] = [
  ['build/icon.png', png(1024)],
  ['build/icon.ico', ico([16, 24, 32, 48, 64, 128, 256])],
  ['build/icon.icns', icns()],
  ['public/favicon.ico', ico([16, 32, 48])],
  ['public/app-icon.png', png(512)],
];

for (const [file, data] of outputs) {
  writeFileSync(file, data);
  console.log(`  ${file.padEnd(22)} ${(data.length / 1024).toFixed(1)} KB`);
}
copyFileSync('build/icon-small.svg', 'public/favicon.svg');
console.log('  public/favicon.svg     (copy of build/icon-small.svg)');
