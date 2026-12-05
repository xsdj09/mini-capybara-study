// The Your Goose backdrop choice, remembered on this device apart from the game save.
export const SKY_KEY = 'mini-capybara-study/goose-sky';

const device = () => globalThis.localStorage;

export function loadSky(storage) {
  try {
    return (storage ?? device()).getItem(SKY_KEY);
  } catch {
    return null; // Storage blocked: nothing remembered.
  }
}

export function saveSky(id, storage) {
  try {
    (storage ?? device()).setItem(SKY_KEY, id);
  } catch {
    // Storage blocked: the choice lasts until the screen closes.
  }
}

/** The backdrop to show: the wanted one if offered, else night, else the first offered. */
export function pickSky(wanted, offered) {
  if (offered.includes(wanted)) return wanted;
  return offered.includes('night') ? 'night' : offered[0] ?? '';
}
