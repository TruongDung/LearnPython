'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const catalog = require('../problems').SUPPORTED;
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(require.resolve('../public/problem-hints.js'), 'utf8'), ctx);

test('every catalog entry has a localized idea and hint for each selectable approach', () => {
  for (const problem of Object.values(catalog).filter(p => Number.isInteger(p.id))) {
    const options = problem.extraParams?.find(p => p.key === 'approach')?.options || [{value:1}];
    for (const {value} of options) for (const lang of ['vi','en']) {
      const guide = ctx.problemGuide(problem, Number(value), lang);
      const key = [problem.id, value, lang].join('/');
      assert.ok(typeof guide.idea === 'string' && guide.idea.trim(), key);
      const steps = ctx.problemHintSteps(guide.source, lang);
      assert.ok(steps.length || guide.details.length, key);
      for (const step of steps) {
        assert.ok(step.prompt && step.code, key);
        assert.equal(step.code, guide.source[step.line - 1].trim(), key);
      }
    }
  }
});

test('the guide follows the selected code without treating a list of steps as methods', () => {
  assert.match(ctx.problemGuide(catalog[5], 3, 'en').idea, /mirror/);
  assert.match(ctx.problemGuide(catalog[3], 2, 'en').idea, /char_set/);
  assert.doesNotMatch(ctx.problemGuide(catalog[3], 2, 'en').idea, /last_seen/);
  assert.equal(ctx.problemGuide(catalog[2], 1, 'vi').details[0], catalog[2].approach[1].vi);
  assert.equal(ctx.problemGuide(catalog[72], 2, 'vi').source, catalog[72].code2);
  assert.equal(ctx.problemGuide(catalog[695], 7, 'vi').source, catalog[695].code7);
  assert.equal(ctx.problemGuide(catalog[1463], 1, 'en').idea, catalog[1463].approach[0].en);
  assert.match(ctx.problemHintSteps(catalog[1].code, 'en').find(x => x.line === 6).prompt, /complement in seen/);
});

test('the compact form precedes the idea and hints and loads before deferred renderers', () => {
  const html = fs.readFileSync(require.resolve('../public/index.html'),'utf8').replace(/<template[\s\S]*?<\/template>/g, '');
  assert.match(html, /problem-layout\.css\?/);
  assert.match(html, /id="arrInput"[\s\S]*id="extraParams"[\s\S]*id="runBtn"[\s\S]*id="approachBox"[\s\S]*id="problemHint"/);
  assert.match(html, /src="problem-hints\.js\?[\s\S]*src="app-core\.js\?/);
});

test('menu navigation leaves playback alone while F10 still advances the trace', () => {
  const source = fs.readFileSync(require.resolve('../public/app-core.js'),'utf8');
  const keys = source.slice(source.indexOf('// ---- Keyboard navigation'), source.indexOf('function togglePlay()'));
  const panel = {classList:{contains:()=>false}, dataset:{studyMode:'debug'}};
  const clicks = [];
  let handle;
  vm.runInNewContext(keys, {
    document:{addEventListener:(_,fn)=>{handle=fn;}},
    steps:[{},{}],
    $:id=>id==='vizPanel'?panel:{click:()=>clicks.push(id)},
  });
  const press = (tagName,key)=>handle({target:{tagName},key,preventDefault(){clicks.push(key);}});
  for (const mode of ['learn','debug']) {
    panel.dataset.studyMode=mode;
    for (const tag of ['SELECT','OPTION']) {
      for (const key of ['ArrowLeft','ArrowRight','Home','End',' ']) press(tag,key);
    }
  }
  assert.deepEqual(clicks,[]);
  press('SELECT','F10');
  press('DIV','ArrowRight');
  assert.deepEqual(clicks,['F10','nextBtn','ArrowRight','nextBtn']);
});
