import { afterEach, expect, it, vi } from 'vitest';

async function rig() {
  vi.resetModules();
  vi.stubGlobal('localStorage', { getItem: () => 'en' });
  vi.stubGlobal('document', { baseURI: 'https://x.test/', documentElement: {}, createElement: () => ({ click() {} }) });
  const store = await import('../src/store');
  store.ampId.value = 'jcm800';
  store.cabId.value = 'none';
  store.settings.value = { gain: 3, eq: [-2.5, 0, 1.5, -1, 4], reverb: 0.126, volume: 0, delay: 0.356, time: 0.4126 };
  return store;
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const expected = [
  'Calco',
  'Marshall JCM800 (NAM A2)',
  'Cab: No cab',
  'Drive: +3.0 dB',
  'Bass: -2.5 dB (120 Hz)',
  'Low mids: 0.0 dB (350 Hz)',
  'Mids: +1.5 dB (900 Hz)',
  'Treble: -1.0 dB (2.4 kHz)',
  'Presence: +4.0 dB (4.5 kHz)',
  'Reverb: 13%',
  'Delay: 36%, 413 ms',
].join('\n');

it('formats signed dB values, EQ frequencies and effects with no cab', async () => {
  const { settingsText } = await rig();
  expect(settingsText()).toBe(expected);
});

it.each([0, -0.1])('omits the delay line when delay is %s', async (delay) => {
  const { cabId, settings, settingsText } = await rig();
  cabId.value = 'mesa';
  settings.value = { ...settings.value, gain: -3.5, delay };
  const text = settingsText();
  expect(text).toContain('Cab: Mesa 4x12');
  expect(text).toContain('Drive: -3.5 dB');
  expect(text).not.toContain('Delay:');
});

it('puts the same settings before the instructions in read-me.txt', async () => {
  const { exportRig } = await rig();
  vi.stubGlobal('fetch', async () => new Response('{}'));
  const zip = vi.spyOn(await import('../src/dsp/zip'), 'zip');
  await exportRig();
  expect(zip).toHaveBeenCalledOnce();
  const [files] = zip.mock.calls[0];
  const file = files.find((f) => f.name === 'read-me.txt');
  expect(file).toBeDefined();
  const [settings, steps] = new TextDecoder().decode(file?.data).split('\n\n');
  expect(settings).toBe(expected);
  expect(steps).toMatch(/^1\. Load amp\.nam /);
});
