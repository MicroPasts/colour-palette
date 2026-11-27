async function copyText(text) {
  try {
    await navigator.clipboard?.writeText(text);
  } catch {
    // Ignore if clipboard permission is blocked
  }
}

function makeSwatchButton(swatch, format, onCopy) {
  const value = swatch.values[format];
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.style.backgroundColor = swatch.rgb;
  btn.className = `group relative flex flex-col justify-between min-h-16 p-2.5 rounded-lg border border-black/10 text-left transition-transform active:scale-95 ${swatch.textClass}`;
  btn.title = `Click to copy ${value}`;

  btn.innerHTML = `
    <span class="font-mono text-xs font-semibold truncate">${value}</span>
    <span class="font-mono text-[10px] opacity-75 truncate">${format === 'hex' ? swatch.rgb : swatch.hex}</span>
    <span class="mp-badge hidden group-hover:inline-block absolute top-1.5 right-1.5 text-[10px] px-1.5 py-0.5 rounded bg-black/30 text-white">Copy</span>
  `;

  btn.addEventListener('click', async () => {
    await copyText(value);
    const badge = btn.querySelector('.mp-badge');
    if (badge) {
      badge.textContent = 'Copied';
      badge.classList.remove('hidden');
      window.setTimeout(() => {
        badge.textContent = 'Copy';
        badge.classList.add('hidden');
      }, 1100);
    }
    onCopy?.(value, swatch);
  });

  return btn;
}

export function createSwatchList({ onCopy }) {
  const el = document.createElement('div');
  el.className = 'space-y-3';
  el.innerHTML = `
    <div>
      <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Dominant</div>
      <div class="mp-dominant"></div>
    </div>
    <div>
      <div class="flex items-center justify-between mb-1">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Palette</span>
        <button type="button" class="mp-copy-all text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
          Copy all strings
        </button>
      </div>
      <div class="mp-grid grid grid-cols-2 sm:grid-cols-4 gap-2"></div>
    </div>
  `;

  const dominantWrap = el.querySelector('.mp-dominant');
  const gridWrap = el.querySelector('.mp-grid');
  const copyAllBtn = el.querySelector('.mp-copy-all');

  let currentData = null;
  let currentFormat = 'hex';

  const onCopyAllClick = async () => {
    if (!currentData) return;
    const strings = currentData.palette.map((s) => s.values[currentFormat]).join(', ');
    await copyText(strings);
    copyAllBtn.textContent = 'Copied!';
    window.setTimeout(() => {
      copyAllBtn.textContent = 'Copy all strings';
    }, 1200);
    onCopy?.(strings, currentData.palette);
  };

  copyAllBtn.addEventListener('click', onCopyAllClick);

  function render(data, format = 'hex') {
    currentData = data;
    currentFormat = format;

    dominantWrap.innerHTML = '';
    dominantWrap.appendChild(makeSwatchButton(data.dominant, format, onCopy));

    gridWrap.innerHTML = '';
    data.palette.forEach((swatch) => {
      gridWrap.appendChild(makeSwatchButton(swatch, format, onCopy));
    });
  }

  return {
    el,
    render,
    destroy: () => {
      copyAllBtn.removeEventListener('click', onCopyAllClick);
    },
  };
}