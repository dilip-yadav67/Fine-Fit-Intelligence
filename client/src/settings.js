// Look & feel settings (theme, colors, table density)
const KEY = 'fine-fit-ui'

// accent = main color (buttons, headings, charts). Light theme needs a darker shade to stay readable.
export const ACCENTS = {
  green: { label: 'Green', dark: '#00ff00', light: '#0a9a0a' },
  cyan: { label: 'Cyan', dark: '#00e5ff', light: '#007a99' },
  orange: { label: 'Orange', dark: '#ff9f1a', light: '#c26a00' },
  pink: { label: 'Pink', dark: '#ff4d9d', light: '#d6247a' },
}

// brand = header bar color
export const BRANDS = {
  red: { label: 'Red', color: '#ff0000' },
  blue: { label: 'Blue', color: '#1f5bff' },
  purple: { label: 'Purple', color: '#7a3cff' },
  teal: { label: 'Teal', color: '#00897b' },
}

export const DEFAULT_UI = { theme: 'dark', accent: 'green', brand: 'red', density: 'comfortable' }

export function loadUi() {
  try {
    const ui = { ...DEFAULT_UI, ...JSON.parse(localStorage.getItem(KEY)) }
    // ignore broken saved values
    if (!ACCENTS[ui.accent] || !BRANDS[ui.brand]) return DEFAULT_UI
    return ui
  } catch {
    return DEFAULT_UI
  }
}

// Puts the settings on the page and saves them
export function applyUi(ui) {
  const root = document.documentElement
  root.dataset.theme = ui.theme
  root.dataset.density = ui.density
  root.style.setProperty('--accent', ACCENTS[ui.accent][ui.theme])
  root.style.setProperty('--brand', BRANDS[ui.brand].color)
  try {
    localStorage.setItem(KEY, JSON.stringify(ui))
  } catch {
    /* storage blocked or full: ignore */
  }
}
