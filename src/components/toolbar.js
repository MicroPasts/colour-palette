export function createToolbar({
  showImageSelect = true,
  showColourCount = true,
  showThemeSwitcher = true,
  colourCounts,
  colourCount,
  colourFormat,
  onFile,
  onCount,
  onFormat,
  onTheme,
}) {
  const el = document.createElement('div');
  const hasLeftControls = showImageSelect || showColourCount;

  const optionsHtml = colourCounts
    .map(
      (n) =>
        `<option value="${n}" ${n === colourCount ? 'selected' : ''}>${n} colours</option>`
    )
    .join('');

  el.className =
    'flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800';

  el.innerHTML = `
    <div class="flex items-center gap-2 ${hasLeftControls ? '' : 'hidden'}">
      <label class="${showImageSelect ? 'inline-flex' : 'hidden'} cursor-pointer items-center px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-500">
        <span>Select image</span>
        <input type="file" accept="image/*" class="mp-file hidden" />
      </label>
      <select aria-label="Colour count" class="${showColourCount ? '' : 'hidden'} mp-count rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-2 py-1.5 text-xs">
        ${optionsHtml}
      </select>
    </div>
    <div class="flex items-center gap-2 ml-auto">
      <select aria-label="Colour format" class="mp-format rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-2 py-1.5 text-xs">
        <option value="hex" ${colourFormat === 'hex' ? 'selected' : ''}>HEX</option>
        <option value="rgb" ${colourFormat === 'rgb' ? 'selected' : ''}>RGB</option>
        <option value="hsl" ${colourFormat === 'hsl' ? 'selected' : ''}>HSL</option>
      </select>
      <button type="button" class="${showThemeSwitcher ? '' : 'hidden'} mp-theme rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-slate-800">
        Theme
      </button>
    </div>
  `;

  const fileInput = el.querySelector('.mp-file');
  const countSelect = el.querySelector('.mp-count');
  const formatSelect = el.querySelector('.mp-format');
  const themeBtn = el.querySelector('.mp-theme');

  const onFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) onFile(file);
  };
  const onCountChange = (e) => onCount(Number(e.target.value));
  const onFormatChange = (e) => onFormat(e.target.value);
  const onThemeClick = () => onTheme();

  fileInput?.addEventListener('change', onFileChange);
  countSelect?.addEventListener('change', onCountChange);
  formatSelect?.addEventListener('change', onFormatChange);
  themeBtn?.addEventListener('click', onThemeClick);

  return {
    el,
    setCount: (n) => {
      if (countSelect) countSelect.value = String(n);
    },
    setFormat: (f) => {
      if (formatSelect) formatSelect.value = f;
    },
    destroy: () => {
      fileInput?.removeEventListener('change', onFileChange);
      countSelect?.removeEventListener('change', onCountChange);
      formatSelect?.removeEventListener('change', onFormatChange);
      themeBtn?.removeEventListener('click', onThemeClick);
    },
  };
}