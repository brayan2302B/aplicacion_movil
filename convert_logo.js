const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const sizes = {
  'mipmap-mdpi':    48,
  'mipmap-hdpi':    72,
  'mipmap-xhdpi':   96,
  'mipmap-xxhdpi':  144,
  'mipmap-xxxhdpi': 192,
};

const basePath = 'android/app/src/main/res';

async function convert() {
  for (const [folder, size] of Object.entries(sizes)) {
    const svgPath = path.join(basePath, folder, 'ic_launcher.svg');
    const pngPath = path.join(basePath, folder, 'ic_launcher.png');
    const pngRoundPath = path.join(basePath, folder, 'ic_launcher_round.png');
    const svgBuffer = fs.readFileSync(svgPath);
    await sharp(svgBuffer).resize(size, size).png().toFile(pngPath);
    await sharp(svgBuffer).resize(size, size).png().toFile(pngRoundPath);
    console.log(`Convertido: ${folder} (${size}x${size})`);
  }
  console.log('Todos los iconos generados correctamente.');
}

convert().catch(console.error);
