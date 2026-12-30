'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const {SUPPORTED}=require('../problems');
const publicDir=path.join(__dirname,'../public');
const source=fs.readFileSync(path.join(publicDir,'app-core.js'),'utf8');
const functions=source.slice(source.indexOf('function problemAlgorithmTags('),source.indexOf('function renderCatalogJumpNav('));
const problems=Object.values(SUPPORTED).filter(p=>Number.isInteger(p.id));
function harness(){
  const nav={children:[],hidden:true,attrs:{},replaceChildren(){this.children=[];},setAttribute(k,v){this.attrs[k]=v;},appendChild(child){this.children.push(child);}};
  const jumps=[];
  const context=vm.createContext({lang:'vi',problemData:null,currentProblemId:0,Set,
    $:()=>nav,pick:tag=>typeof tag==='object'?(tag?.[context.lang]??tag?.en??tag?.vi):tag,
    t:()=>({jumpToTag:(label,id)=>`${label} #${id}`}),jumpToCatalogGroup:key=>jumps.push(key),
    document:{createElement:()=>({dataset:{},addEventListener(event,callback){this[event]=callback;}})},
  });
  vm.runInContext(functions,context);
  return {context,nav,jumps};
}

test('every supported lesson shows its algorithm tags, including the primary category, in VI and EN',()=>{
  const {context,nav}=harness();
  assert.ok(problems.length>4000);
  for(const language of ['vi','en']){
    context.lang=language;
    for(const p of problems){
      context.problemData=p;context.currentProblemId=p.id;
      context.renderVisualizationTags();
      const expected=new Map();
      for(const tag of [...(p.tags||[]),p.category].filter(Boolean))if(!expected.has(tag.key))expected.set(tag.key,tag);
      assert.ok(expected.size>0,`#${p.id} needs a category or tag`);
      assert.equal(nav.hidden,false,`#${p.id}`);
      assert.equal(nav.children.length,expected.size,`#${p.id}`);
      assert.equal(new Set(nav.children.map(button=>button.dataset.groupKey)).size,expected.size);
      for(const button of nav.children){
        assert.equal(button.textContent,expected.get(button.dataset.groupKey)[language],`#${p.id}`);
        assert.equal(button.type,'button');
      }
    }
  }
});

test('1352 exposes all four tags and each chip jumps to its own catalog group',()=>{
  const {context,nav,jumps}=harness();context.problemData=SUPPORTED[1352];context.currentProblemId=1352;
  context.renderVisualizationTags();
  assert.deepEqual(nav.children.map(button=>button.dataset.groupKey),['prefix-product','prefix-sum','array','design']);
  nav.children.forEach(button=>button.click());
  assert.deepEqual(jumps,['prefix-product','prefix-sum','array','design']);
  context.problemData=SUPPORTED[1];context.currentProblemId=1;context.renderVisualizationTags();
  assert.equal(nav.children.length,1);
  assert.equal(nav.children[0].dataset.groupKey,SUPPORTED[1].category.key);
});

test('tag chips deduplicate the category and clear stale tags when no problem is loaded',()=>{
  const {context,nav}=harness();const tag={key:'array',vi:'Mảng',en:'Array'};
  context.problemData={tags:[tag,null,tag],category:tag};context.renderVisualizationTags();
  assert.equal(nav.children.length,1);
  context.problemData=null;context.renderVisualizationTags();
  assert.equal(nav.hidden,true);assert.equal(nav.children.length,0);
});

test('no lesson stylesheet hides catalog tags during ordinary visualization playback',()=>{
  for(const file of fs.readdirSync(publicDir).filter(file=>file.endsWith('.css'))){
    const css=fs.readFileSync(path.join(publicDir,file),'utf8');
    for(const [,selector,declarations] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)){
      if(!/catalogTagMarkers|catalogJumpNav|catalog-tag-markers|catalog-jump-nav/.test(selector))continue;
      // Base hidden/scroll states and the focused live editor retain their existing behavior.
      if(!/body:has/.test(selector)||/live-editing/.test(selector))continue;
      assert.doesNotMatch(declarations,/display\s*:\s*none|visibility\s*:\s*hidden/,file+': '+selector);
    }
  }
});

test('shared visualization shell renders chips and refreshes tag navigation after solving',()=>{
  const html=fs.readFileSync(path.join(publicDir,'index.html'),'utf8');
  assert.match(html,/<dialog id="studyDrawer"[^]*?<nav id="visualizationTags"[^]*?<\/dialog>/);
  assert.match(source,/show\("vizPanel"\);\s*renderCatalogJumpNav\(\);/);
  assert.match(source,/function renderCatalogJumpNav\(\) \{\s*renderVisualizationTags\(\);/);
});
