// =========================================================================
// 4. 4 PURE-NATURE LIVING QR ALTARS (NO BUILDINGS ON QR!)
// =========================================================================
export const ZONES = [
  { id: 'sakura', name: 'Sakura Tree',  jp: '桜の木',   icon: '🌸', color: '#e25587', darkHex: 0x351426, lightHex: 0xfef5f8, accentHex: 0xe25587, pngBg: '#fff5f8', pngDark: '#351426', pngAccent: '#e25587', x: 0,   z: -25, entryX: 0,    entryZ: -14.8, entryYaw: 0 },
  { id: 'momiji', name: 'Momiji Maple', jp: '紅葉の木', icon: '🍁', color: '#d94826', darkHex: 0x2b120c, lightHex: 0xfff7f2, accentHex: 0xd94826, pngBg: '#fff7f2', pngDark: '#2b120c', pngAccent: '#d94826', x: 25,  z: 0,   entryX: 14.8, entryZ: 0,     entryYaw: -Math.PI / 2 },
  { id: 'koi',    name: 'Koi & Lotus',  jp: '錦鯉の池', icon: '🐟', color: '#0d9488', darkHex: 0x0d2b33, lightHex: 0xf0fdfc, accentHex: 0x0d9488, pngBg: '#f0fdfc', pngDark: '#0d2b33', pngAccent: '#0d9488', x: 0,   z: 25,  entryX: 0,    entryZ: 14.8,  entryYaw: Math.PI },
  { id: 'bamboo', name: 'Bamboo Zen',   jp: '竹林の庭', icon: '🎋', color: '#2f9e44', darkHex: 0x132b18, lightHex: 0xf4fbf5, accentHex: 0x2f9e44, pngBg: '#f4fbf5', pngDark: '#132b18', pngAccent: '#2f9e44', x: -25, z: 0,   entryX: -14.8,entryZ: 0,     entryYaw: Math.PI / 2 }
];

export const SEASONS = [
  { label: 'Spring', petalHex: 0xffbfd9 },
  { label: 'Summer', petalHex: 0x8ce99a },
  { label: 'Autumn', petalHex: 0xff922b }
];

export const TIMES = [
  { label: 'Siang', nightUI: false, topHex: 0x1552b8, midHex: 0x53a7f5, botHex: 0xffdfba, fog: 0xd9e8fa, fogD: 0.0026, hemiSky: 0x7cb8ff, hemiGnd: 0x3b2434, hemiI: 0.52, sunC: 0xffe4b5, sunI: 1.88, sunP: [34, 42, 24], glow: 0.45, shoji: 0.22 },
  { label: 'Senja', nightUI: false, topHex: 0x1b144a, midHex: 0xd9415d, botHex: 0xffb357, fog: 0xd46a64, fogD: 0.0042, hemiSky: 0xffa07a, hemiGnd: 0x2b1530, hemiI: 0.48, sunC: 0xff823a, sunI: 2.05, sunP: [-44, 15, -26], glow: 1.45, shoji: 1.05 },
  { label: 'Malam', nightUI: true,  topHex: 0x070d26, midHex: 0x19204a, botHex: 0x3b2a5c, fog: 0x181c3a, fogD: 0.0046, hemiSky: 0x6b7fd1, hemiGnd: 0x1f1930, hemiI: 0.52, sunC: 0xb5ccff, sunI: 0.96, sunP: [24, 38, -30], glow: 1.95, shoji: 1.42 }
];

export const MODULE_STYLES = [
  { key: 'stone', label: 'Bentuk: Batu' },
  { key: 'dot',   label: 'Bentuk: Bulat' },
  { key: 'petal', label: 'Bentuk: Kelopak' }
];

