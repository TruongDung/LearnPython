'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../public/renderer-toggle-light-bulbs-3842.js'), 'utf8');
const context = vm.createContext({});
vm.runInContext(source, context);
const tr = (vi) => vi;

test('the XOR question appears only inside the collapsed hint in both languages', () => {
  for (const [translate, title] of [[tr, 'Vì sao dùng XOR?'], [(_, en) => en, 'Why XOR?']]) {
    const html = context.bulbHintMarkup3842(translate);
    const [button, body] = html.split('<div class="lb3842-hint-body" hidden>');
    assert.ok(button.endsWith('>💡 Hint</button>'));
    assert.ok(body.startsWith('<strong>' + title + '</strong>'));
  }
});

test('hint demonstrates XOR and bulb parity on successive presses', () => {
  assert.match(context.bulbHintMarkup3842(tr), /st\[x\] \^= 1/);
  for (let presses = 0; presses < 8; presses++) {
    const html = context.bulbHintDemo3842(presses, tr);
    assert.match(html, presses % 2 ? /Lẻ → sáng/ : /Chẵn → tắt/);
    assert.equal(html.includes('lamp lit'), Boolean(presses % 2));
  }
});

test('hint opens, resets and retains its state when the visualization rerenders', () => {
  const elements = {
    '[data-b3842-hint]': { setAttribute(name, value) { this[name] = value; } },
    '.lb3842-hint-body': {},
    '[data-b3842-demo]': {},
    '[data-b3842-press]': {},
    '[data-b3842-reset]': {},
  };
  const hint = { querySelector: (selector) => elements[selector] };
  const host = { querySelector: () => hint };
  context.bindBulbHint3842(host, tr);
  const toggle = elements['[data-b3842-hint]'];
  const body = elements['.lb3842-hint-body'];
  const demo = elements['[data-b3842-demo]'];
  assert.equal(body.hidden, true);
  toggle.onclick();
  assert.equal(toggle['aria-expanded'], 'true');
  assert.equal(body.hidden, false);
  elements['[data-b3842-press]'].onclick();
  assert.match(demo.innerHTML, /0 \^ 1 = 1/);
  context.bindBulbHint3842(host, tr);
  assert.equal(body.hidden, false);
  elements['[data-b3842-press]'].onclick();
  assert.match(demo.innerHTML, /1 \^ 1 = 0/);
  elements['[data-b3842-reset]'].onclick();
  assert.match(demo.innerHTML, /st\[x\] = 0/);
  toggle.onclick();
  assert.equal(body.hidden, true);
});
