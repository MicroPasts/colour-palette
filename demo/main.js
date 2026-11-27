import { ColourPalette } from '../src/index.js';
import portraitUrl from './portrait.jpg';

const sourceImg = document.getElementById('demo-source-img');
sourceImg.src = portraitUrl;

// Example 1: Full controls + runtime setImageElement()
const snippet1 = `import { ColourPalette } from '@micropasts/colour-palette';
import '@micropasts/colour-palette/style.css';

const palette = new ColourPalette('#example-1', {
  theme: 'dark',
  colourCount: 8,
  colourFormat: 'hex',
  showImageSelect: true,
  showColourCount: true,
  showThemeSwitcher: true,
});

const img = document.querySelector('#demo-source-img');
img.addEventListener('load', () => palette.setImageElement(img), { once: true });
if (img.complete && img.naturalWidth) palette.setImageElement(img);`;

document.getElementById('code-example-1').textContent = snippet1;

const ex1 = new ColourPalette('#example-1', {
  theme: 'dark',
  colourCount: 8,
  colourFormat: 'hex',
  showImageSelect: true,
  showColourCount: true,
  showThemeSwitcher: true,
});

const mountEx1Image = () => ex1.setImageElement(sourceImg);
if (sourceImg.complete && sourceImg.naturalWidth) {
  mountEx1Image();
} else {
  sourceImg.addEventListener('load', mountEx1Image, { once: true });
}

// Example 2: Disable image select, colour count selector, and theme switcher
const snippet2 = `import { ColourPalette } from '@micropasts/colour-palette';
import '@micropasts/colour-palette/style.css';

new ColourPalette('#example-2', {
  imageUrl: '/path/to/portrait.jpg',
  theme: 'dark',
  colourCount: 6,
  colourFormat: 'hex',
  showImageSelect: false,
  showColourCount: false,
  showThemeSwitcher: false,
});`;

document.getElementById('code-example-2').textContent = snippet2;

new ColourPalette('#example-2', {
  imageUrl: portraitUrl,
  theme: 'dark',
  colourCount: 6,
  colourFormat: 'hex',
  showImageSelect: false,
  showColourCount: false,
  showThemeSwitcher: false,
});

// Example 3: Light theme + runtime method calls
const snippet3 = `import { ColourPalette } from '@micropasts/colour-palette';
import '@micropasts/colour-palette/style.css';

const ex3 = new ColourPalette('#example-3', {
  theme: 'light',
  colourCount: 8,
  colourFormat: 'hex',
});

ex3.loadImage('/path/to/portrait.jpg');
ex3.setColourCount(6);
ex3.setFormat('hsl');
const values = ex3.getColours();`;

document.getElementById('code-example-3').textContent = snippet3;

const ex3 = new ColourPalette('#example-3', {
  theme: 'light',
  colourCount: 8,
  colourFormat: 'hex',
});
ex3.loadImage(portraitUrl);

const ex3Output = document.getElementById('example-3-output');
document.getElementById('btn-count-6').addEventListener('click', () => {
  ex3.setColourCount(6);
  ex3Output.textContent = `setColourCount(6) -> ${JSON.stringify(ex3.getColours())}`;
});
document.getElementById('btn-format-hsl').addEventListener('click', () => {
  ex3.setFormat('hsl');
  ex3Output.textContent = `setFormat('hsl') -> ${JSON.stringify(ex3.getColours('hsl'))}`;
});
document.getElementById('btn-get-colours').addEventListener('click', () => {
  ex3Output.textContent = `getColours() -> ${JSON.stringify(ex3.getColours())}`;
});