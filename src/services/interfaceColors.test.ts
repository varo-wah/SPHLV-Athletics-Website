import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const stylesheet = readFileSync(new URL('../index.css', import.meta.url), 'utf8');

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map(start => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

for (const [name, selector] of [['light', ':root'], ['dark', '.dark']]) {
  test(`${name} controls retain readable labels and keyboard focus`, () => {
    const declarations = stylesheet.split(`${selector} {`)[1].split('}')[0];
    const colors = new Map(Array.from(
      declarations.matchAll(/--([\w-]+):\s*(#[a-f\d]{6});/gi),
      ([, token, hex]) => [token, luminance(hex)] as const,
    ));
    function check(foreground: string, background: string, min = 4.5) {
      const a = colors.get(foreground);
      const b = colors.get(background);
      assert.ok(a !== undefined && b !== undefined, `Missing color in ${foreground} / ${background}`);
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      assert.ok(ratio >= min, `${foreground} / ${background} contrast is ${ratio.toFixed(2)}`);
    }
    for (const background of ['canvas', 'header', 'subcard', 'ui-control', 'ui-hover']) {
      check('ui-ink', background);
      check('ui-muted', background);
      check('ui-focus', background, 3);
    }
    check('ui-on-accent', 'ui-accent');
    check('ui-tint-ink', 'ui-tint');
  });
}
