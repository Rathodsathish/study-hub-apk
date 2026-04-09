/**
 * generate-assets.js
 * Run this once: node generate-assets.js
 * Creates placeholder PNG assets required by app.json (icon, splash, adaptive-icon, favicon).
 * Uses only Node.js built-ins — no extra dependencies required.
 */

const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, 'assets');
if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir, { recursive: true });
    console.log('Created assets/ folder');
}

/**
 * Minimal PNG encoder — writes a solid-color PNG without any external libraries.
 * @param {number} width
 * @param {number} height
 * @param {number[]} rgba  [r, g, b, a] each 0-255
 * @returns {Buffer}
 */
function buildPng(width, height, rgba) {
    const zlib = require('zlib');

    // RGBA raw pixels with filter byte (0x00) prepended to each row
    const rowSize = width * 4;
    const rawData = Buffer.alloc((rowSize + 1) * height);
    for (let y = 0; y < height; y++) {
        rawData[y * (rowSize + 1)] = 0; // filter type: None
        for (let x = 0; x < width; x++) {
            const offset = y * (rowSize + 1) + 1 + x * 4;
            rawData[offset] = rgba[0]; // R
            rawData[offset + 1] = rgba[1]; // G
            rawData[offset + 2] = rgba[2]; // B
            rawData[offset + 3] = rgba[3]; // A
        }
    }

    const compressed = zlib.deflateSync(rawData);

    function crc32(buf) {
        let crc = 0xffffffff;
        const table = (() => {
            const t = new Uint32Array(256);
            for (let i = 0; i < 256; i++) {
                let c = i;
                for (let j = 0; j < 8; j++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
                t[i] = c;
            }
            return t;
        })();
        for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
        return (crc ^ 0xffffffff) >>> 0;
    }

    function chunk(type, data) {
        const typeBytes = Buffer.from(type, 'ascii');
        const lenBuf = Buffer.alloc(4);
        lenBuf.writeUInt32BE(data.length, 0);
        const crcInput = Buffer.concat([typeBytes, data]);
        const crcBuf = Buffer.alloc(4);
        crcBuf.writeUInt32BE(crc32(crcInput), 0);
        return Buffer.concat([lenBuf, typeBytes, data, crcBuf]);
    }

    const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

    const ihdrData = Buffer.alloc(13);
    ihdrData.writeUInt32BE(width, 0);
    ihdrData.writeUInt32BE(height, 4);
    ihdrData[8] = 8;  // bit depth
    ihdrData[9] = 6;  // color type: RGBA
    ihdrData[10] = 0; // compression
    ihdrData[11] = 0; // filter
    ihdrData[12] = 0; // interlace

    return Buffer.concat([
        signature,
        chunk('IHDR', ihdrData),
        chunk('IDAT', compressed),
        chunk('IEND', Buffer.alloc(0)),
    ]);
}

// StudyHub brand blue: #1a73e8 → [26, 115, 232, 255]
const BRAND = [26, 115, 232, 255];
const WHITE = [255, 255, 255, 255];

const files = {
    'icon.png': { w: 1024, h: 1024, color: BRAND },
    'splash.png': { w: 1284, h: 2778, color: BRAND },
    'adaptive-icon.png': { w: 1024, h: 1024, color: WHITE },
    'favicon.png': { w: 48, h: 48, color: BRAND },
};

for (const [name, { w, h, color }] of Object.entries(files)) {
    const filePath = path.join(assetsDir, name);
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, buildPng(w, h, color));
        console.log(`✅  Created ${name}  (${w}x${h})`);
    } else {
        console.log(`⏭️  Skipped ${name} (already exists)`);
    }
}

console.log('\nAll assets ready!');
