const fs = require('fs');
const path = require('path');

const svgTemplate = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
  <circle cx="50" cy="50" r="50" fill="#0d1b4b"/>
  <ellipse cx="50" cy="46" rx="11" ry="21" fill="white"/>
  <polygon points="50,18 39,42 61,42" fill="white"/>
  <circle cx="50" cy="44" r="5" fill="#0d1b4b"/>
  <polygon points="39,58 30,74 42,69" fill="#4fc878"/>
  <polygon points="61,58 70,74 58,69" fill="#4fc878"/>
  <ellipse cx="50" cy="76" rx="7" ry="10" fill="#f9a825"/>
  <ellipse cx="50" cy="79" rx="4" ry="6" fill="#fff176"/>
  <circle cx="22" cy="28" r="1.5" fill="white" opacity="0.8"/>
  <circle cx="75" cy="22" r="1.2" fill="white" opacity="0.7"/>
  <circle cx="78" cy="55" r="1.5" fill="white" opacity="0.8"/>
  <circle cx="20" cy="60" r="1.2" fill="white" opacity="0.6"/>
</svg>`;

const sizes = {
  'mipmap-mdpi':    48,
  'mipmap-hdpi':    72,
  'mipmap-xhdpi':   96,
  'mipmap-xxhdpi':  144,
  'mipmap-xxxhdpi': 192,
};

const basePath = 'android/app/src/main/res';

Object.entries(sizes).forEach(([folder, size]) => {
  const dir = path.join(basePath, folder);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'ic_launcher.svg'), svgTemplate(size));
  console.log(`Generado: ${folder}/ic_launcher.svg (${size}x${size})`);
});

console.log('Listo. Ahora convierte los SVG a PNG con Android Studio o un convertidor.');
