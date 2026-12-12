const fs = require('fs');
const sharp = require('sharp');

const OFFICIAL_LOGO = 'src/assets/images/logo_gkd_mobility_clean.png';

async function generate() {
  const makeIcon = async (size) => {
    const inner = Math.round(size * 0.88);
    const resized = await sharp(OFFICIAL_LOGO)
      .resize(inner, inner, {
        fit: 'contain',
        background: { r: 255, g: 255, b: 255, alpha: 1 },
      })
      .toBuffer();

    return sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: { r: 255, g: 255, b: 255, alpha: 1 },
      },
    })
      .composite([{ input: resized, gravity: 'center' }])
      .png()
      .toBuffer();
  };

  const buf1024 = await makeIcon(1024);
  const buf512 = await makeIcon(512);
  const buf192 = await makeIcon(192);
  const buf180 = await makeIcon(180);

  fs.writeFileSync('assets/icon.png', buf1024);
  fs.writeFileSync('public/pwa-512x512.png', buf512);
  fs.writeFileSync('public/pwa-192x192.png', buf192);
  fs.writeFileSync('public/apple-touch-icon.png', buf180);

  console.log('Successfully generated official icons (1024, 512, 192, 180)!');
}

generate();
