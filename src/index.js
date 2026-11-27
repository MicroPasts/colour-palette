import './styles.css';
import { extractColours } from './core/extractor.js';
import {
  sanitizeImageUrl,
  validateImageFile,
  clampColourCount,
} from './core/sanitize.js';
import { createToolbar } from './components/toolbar.js';
import { createSwatchList } from './components/swatch-list.js';

const ALLOWED_FORMATS = new Set(['hex', 'rgb', 'hsl']);
const DEFAULT_MAX_FILE_SIZE = 15 * 1024 * 1024; // 15 MB

const DEFAULTS = {
  imageUrl: '',
  image: null,
  colourCount: 8,
  colourCounts: [5, 8, 12],
  colourFormat: 'hex',
  theme: 'dark',
  showInput: null,
  showImageSelect: true,
  showColourCount: true,
  showThemeSwitcher: true,
  maxFileSize: DEFAULT_MAX_FILE_SIZE,
  proxyRoutes: null,
  proxyUrl: '',
  onExtract: null,
  onCopy: null,
  onError: null,
};

function sanitizeCounts(counts, fallbackCount) {
  const list = Array.isArray(counts) ? counts : [5, 8, 12];
  const valid = list
    .map((n) => Number.parseInt(n, 10))
    .filter((n) => !Number.isNaN(n) && n >= 2 && n <= 20);
  if (!valid.includes(fallbackCount)) {
    valid.push(fallbackCount);
  }
  return [...new Set(valid)].sort((a, b) => a - b);
}

export class ColourPalette {
  constructor(target, options = {}) {
    this.container = typeof target === 'string' ? document.querySelector(target) : target;
    if (!this.container) {
      throw new Error('ColourPalette target element not found.');
    }

    const merged = { ...DEFAULTS, ...options };
    if (typeof merged.showInput === 'boolean' && !('showImageSelect' in options)) {
      merged.showImageSelect = merged.showInput;
    }

    merged.colourCount = clampColourCount(merged.colourCount, 8);
    merged.colourCounts = sanitizeCounts(merged.colourCounts, merged.colourCount);
    merged.colourFormat = ALLOWED_FORMATS.has(merged.colourFormat) ? merged.colourFormat : 'hex';
    merged.maxFileSize =
      typeof merged.maxFileSize === 'number' && merged.maxFileSize > 0
        ? merged.maxFileSize
        : DEFAULT_MAX_FILE_SIZE;

    this.options = merged;
    this.result = null;
    this._objectUrl = null;

    this._build();
    this.setTheme(this.options.theme);

    if (this.options.image) {
      this.setImageElement(this.options.image);
    } else if (this.options.imageUrl) {
      this.loadImage(this.options.imageUrl);
    }
  }

  resolveUrl(url) {
    const { proxyRoutes, proxyUrl } = this.options;
    if (typeof proxyRoutes === 'function') {
      const resolved = proxyRoutes(url);
      if (resolved) return resolved;
    } else if (proxyRoutes && typeof proxyRoutes === 'object') {
      for (const [prefix, replacement] of Object.entries(proxyRoutes)) {
        if (typeof url === 'string' && url.startsWith(prefix)) {
          return String(replacement) + url.slice(prefix.length);
        }
      }
    }
    return proxyUrl ? `${proxyUrl}${encodeURIComponent(url)}` : url;
  }

  loadImage(url) {
    try {
      const resolved = this.resolveUrl(url);
      const safeUrl = sanitizeImageUrl(resolved, { allowDataImage: true });
      this._revokeObjectUrl();
      this.imgEl.crossOrigin = 'anonymous';
      this.imgEl.src = safeUrl;
    } catch (err) {
      this._fail(err);
    }
  }

  setImageElement(el) {
    try {
      if (el instanceof HTMLCanvasElement) {
        this._revokeObjectUrl();
        this.imgEl.removeAttribute('crossorigin');
        this.imgEl.src = el.toDataURL('image/png');
        return;
      }
      if (el instanceof HTMLImageElement) {
        const src = el.currentSrc || el.src;
        const safeUrl = sanitizeImageUrl(src, { allowDataImage: true });
        this._revokeObjectUrl();
        this.imgEl.crossOrigin = 'anonymous';
        this.imgEl.src = safeUrl;
        return;
      }
      throw new Error('Expected an HTMLImageElement or HTMLCanvasElement.');
    } catch (err) {
      this._fail(err);
    }
  }

  setColourCount(count) {
    this.options.colourCount = clampColourCount(count, this.options.colourCount);
    this.toolbar.setCount(this.options.colourCount);
    this._runExtraction();
  }

  setFormat(format) {
    if (!ALLOWED_FORMATS.has(format)) return;
    this.options.colourFormat = format;
    this.toolbar.setFormat(format);
    if (this.result) {
      this.swatches.render(this.result, format);
    }
  }

  setTheme(theme) {
    this.options.theme = theme === 'light' ? 'light' : 'dark';
    this.root.classList.toggle('dark', this.options.theme === 'dark');
  }

  toggleTheme() {
    this.setTheme(this.options.theme === 'dark' ? 'light' : 'dark');
  }

  getColours(format = this.options.colourFormat) {
    const activeFormat = ALLOWED_FORMATS.has(format) ? format : this.options.colourFormat;
    if (!this.result) return [];
    return this.result.palette.map((swatch) => swatch.values[activeFormat]);
  }

  _build() {
    this.root = document.createElement('div');
    this.root.className =
      'mp-colour-palette rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 p-4 space-y-4 font-sans';

    this.toolbar = createToolbar({
      showImageSelect: this.options.showImageSelect,
      showColourCount: this.options.showColourCount,
      showThemeSwitcher: this.options.showThemeSwitcher,
      colourCounts: this.options.colourCounts,
      colourCount: this.options.colourCount,
      colourFormat: this.options.colourFormat,
      onFile: (file) => this._loadFile(file),
      onCount: (n) => this.setColourCount(n),
      onFormat: (f) => this.setFormat(f),
      onTheme: () => this.toggleTheme(),
    });

    this.errorEl = document.createElement('div');
    this.errorEl.className =
      'hidden rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300';

    this.bodyEl = document.createElement('div');
    this.bodyEl.className = 'hidden grid grid-cols-1 md:grid-cols-12 gap-4 items-start';
    this.bodyEl.innerHTML = `
      <div class="md:col-span-4 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 flex items-center justify-center">
        <img alt="Source artwork" class="mp-img max-h-56 w-auto object-contain" />
      </div>
      <div class="md:col-span-8 mp-swatches"></div>
    `;

    this.imgEl = this.bodyEl.querySelector('.mp-img');
    this.swatches = createSwatchList({
      onCopy: (value, swatch) => this.options.onCopy?.(value, swatch),
    });
    this.bodyEl.querySelector('.mp-swatches').appendChild(this.swatches.el);

    this.onImgLoad = () => this._runExtraction();
    this.onImgError = () =>
      this._fail(new Error('Failed to load image (check URL, file, or CORS headers).'));
    this.imgEl.addEventListener('load', this.onImgLoad);
    this.imgEl.addEventListener('error', this.onImgError);

    this.root.append(this.toolbar.el, this.errorEl, this.bodyEl);
    this.container.innerHTML = '';
    this.container.appendChild(this.root);
  }

  async _loadFile(file) {
    try {
      await validateImageFile(file, { maxBytes: this.options.maxFileSize });
      this._revokeObjectUrl();
      this._objectUrl = URL.createObjectURL(file);
      this.imgEl.removeAttribute('crossorigin');
      this.imgEl.src = this._objectUrl;
    } catch (err) {
      this._fail(err);
    }
  }

  _revokeObjectUrl() {
    if (this._objectUrl) {
      URL.revokeObjectURL(this._objectUrl);
      this._objectUrl = null;
    }
  }

  _runExtraction() {
    if (!this.imgEl.complete || !this.imgEl.naturalWidth) return;
    try {
      this.errorEl.classList.add('hidden');
      this.result = extractColours(this.imgEl, { colourCount: this.options.colourCount });
      this.bodyEl.classList.remove('hidden');
      this.swatches.render(this.result, this.options.colourFormat);
      this.options.onExtract?.(this.result);
    } catch (err) {
      this._fail(err);
    }
  }

  _fail(err) {
    this.errorEl.textContent = err?.message || 'An unexpected error occurred.';
    this.errorEl.classList.remove('hidden');
    this.options.onError?.(err);
  }

  destroy() {
    this._revokeObjectUrl();
    this.imgEl.removeEventListener('load', this.onImgLoad);
    this.imgEl.removeEventListener('error', this.onImgError);
    this.toolbar?.destroy();
    this.swatches?.destroy();
    this.container.innerHTML = '';
    this.result = null;
  }
}

export { extractColours };