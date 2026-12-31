const luminance = (hex: string) => {
  const value = hex.replace('#', '');
  const rgb = [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16) / 255);
  const linear = rgb.map((channel) => channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
};

const contrast = (foreground: string, background: string) => {
  const lighter = Math.max(luminance(foreground), luminance(background));
  const darker = Math.min(luminance(foreground), luminance(background));
  return (lighter + 0.05) / (darker + 0.05);
};

describe('web theme palette contrast', () => {
  it.each([
    ['light primary text', '#0f172a', '#ffffff'],
    ['light secondary text', '#64748b', '#ffffff'],
    ['dark primary text', '#f8fafc', '#0f172a'],
    ['dark secondary text', '#cbd5e1', '#1e293b'],
  ])('%s meets AA contrast', (_name, foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });
});
