'use strict';

const {runTrace} = require('./wasm-picture-trace');
const bi = (vi,en) => ({vi,en});
const code = `from functools import cache

class Solution:
    def findGoodStrings(self, n, s1, s2, evil):
        m = len(evil)
        lps = [0] * m
        for i in range(1, m):
            j = lps[i - 1]
            while j and evil[i] != evil[j]:
                j = lps[j - 1]
            if evil[i] == evil[j]:
                j += 1
            lps[i] = j

        @cache
        def advance(k, ch):
            while k and evil[k] != ch:
                k = lps[k - 1]
            if evil[k] == ch:
                k += 1
            return k

        @cache
        def dp(pos, matched, low, high):
            if pos == n:
                return 1
            lo = s1[pos] if low else 'a'
            hi = s2[pos] if high else 'z'
            total = 0
            for num in range(ord(lo), ord(hi) + 1):
                ch = chr(num)
                k = advance(matched, ch)
                if k == m:
                    continue
                keep_low = low and ch == lo
                keep_high = high and ch == hi
                ways = dp(pos + 1, k, keep_low, keep_high)
                total += ways
            return total % 1_000_000_007

        return dp(0, 0, True, True)`.split('\n');

function liveArgs(input,params={}) {
  const [lower,upper,evil] = [input,params.s2??'da',params.evil??'b'].map(s=>String(s??'').trim());
  if (![lower,upper,evil].every(s=>/^[a-z]+$/.test(s)) || lower.length>6 ||
      lower.length!==upper.length || lower>upper || evil.length>4) {
    throw new RangeError('a–z · s1 ≤ s2 · 1 ≤ len(s1) = len(s2) ≤ 6 · 1 ≤ len(evil) ≤ 4');
  }
  return [lower.length,lower,upper,evil];
}

function builder(input,params) {
  const args = liveArgs(input,params);
  const [n,lower,upper,evil] = args;
  const trace = runTrace({code:code.join('\n'),method:'findGoodStrings',args,
    maxEvents:15000,failOnTruncate:true});
  // Reconstruct the displayed prefix from the actual suspended dp calls.
  // Passing it to dp would break memoization across different prefixes.
  const levels = [], memo = new Map();
  const key = (pos,k,low,high)=>[pos,k,+low,+high].join(',');
  const steps = trace.events.map((rec,index)=>{
    const {scope,line,locals:x,branch} = rec;
    const source = code[line-1].trim(), final = index===trace.events.length-1;
    const stack = rec.frames.filter(frame=>frame.name==='dp').map(frame=>frame.locals);
    const dp = stack.at(-1);
    const pos = dp?.pos??0;
    let event = '', reuseIndex = null;
    if (scope==='dp' && source==='if pos == n:') {
      levels[pos] = {counts:[],ch:null,k:null};
      event = 'enter';
    }
    const state = levels[pos];
    if (scope==='dp') {
      if (source.startsWith('for num')) {
        state.ch = state.k = null;
      } else if (source==='ch = chr(num)') {
        state.ch=x.ch;
        event='try';
      } else if (source.startsWith('k = advance')) {
        state.k=x.k;
      } else if (source==='continue') {
        state.counts.push([x.ch,null,index]);
        event='block';
      } else if (source.startsWith('ways = dp')) {
        // On a cache hit, Python returns without entering another dp frame.
        const cached=!trace.events[index-1].returning;
        if (cached) reuseIndex=memo.get(key(pos+1,x.k,x.keep_low,x.keep_high));
        event=cached?'reuse':'child';
      } else if (source==='total += ways') {
        state.counts.push([x.ch,x.ways,index]);
        event='add';
      } else if (rec.returning) {
        memo.set(key(x.pos,x.matched,x.low,x.high),index);
        event=pos===n?'valid':'store';
      }
    } else if (scope==='advance' && source==='k = lps[k - 1]') event='fallback';
    else if (scope==='findGoodStrings' && source==='lps[i] = j') event='lps';
    if (final) event='done';
    const prefix=stack.slice(0,-1).map(frame=>frame.ch).join('');
    const ch=dp?state.ch:null;
    const k=scope==='advance'?x.k:dp?state.k:null;
    // While following LPS links, k still describes the prefix before ch.
    const consumed=scope==='advance' ? source==='k += 1'||source==='return k' : k!==null;
    const counts=dp||final?state.counts:[];
    const total=final?trace.answer:event==='valid'?1:dp?.total??0;
    const buildingLps=!dp && !final && x.i!==undefined &&
      (source.startsWith('for i ') ? branch : /^(j |while j|if evil\[i\]|lps\[i\])/.test(source));
    const view={
      lower,upper,evil,prefix,pos,ch,k,consumed,matched:dp?.matched??0,
      low:dp?.low??true,high:dp?.high??true,lo:dp?.lo??null,hi:dp?.hi??null,
      lps:rec.outer.lps??x.lps??[],i:buildingLps?x.i:null,
      event,scope,total,counts:counts.slice(),memoSize:memo.size,reuseIndex,
      fallback:event==='fallback'?trace.events[index-1].locals.k:null,
      ways:['add','reuse','child'].includes(event)?x.ways:null,final
    };
    const vars=Object.entries(x).map(([name,value])=>({name,value}));
    return {arr:[],codeLines:[line],codeBlock:1,final,vars,goodStrings1397View:view,
      title:bi('Dòng '+line+' · '+scope,'Line '+line+' · '+scope),note:bi('','')};
  });
  return {original:lower,steps,answer:trace.answer};
}

module.exports = {
  id:1397,difficulty:'hard',slug:'find-all-good-strings',
  category:{key:'dp',vi:'Quy hoạch động',en:'Dynamic Programming'},
  tags:[{key:'kmp',vi:'KMP',en:'KMP'}],
  title:bi('Find All Good Strings','Find All Good Strings'),
  titleVi:bi('Đếm chuỗi hợp lệ','Find All Good Strings'),
  statement:bi('Đếm chuỗi từ s1 đến s2, kể cả hai đầu, không chứa evil.',
    'Count strings from s1 to s2 inclusive that do not contain evil.'),
  approach:[bi('Thử từng chữ trong khoảng cho phép. Khớp hết evil → bỏ nhánh.',
    'Try each allowed letter. A full evil match blocks the branch.')],
  defaultInput:'aa',inputKind:'string',inputLabel:bi('s1 · cận dưới','s1 · lower bound'),
  extraParams:[{key:'s2',type:'string',label:bi('s2 · cận trên','s2 · upper bound'),default:'da'},
    {key:'evil',type:'string',label:bi('evil · chuỗi cấm','evil · forbidden'),default:'b'}],
  complexity:{time:'O(26 · n · m)',space:'O(n · m + 26 · m)',
    note:bi('Minh họa · n ≤ 6, m = len(evil) ≤ 4','Demo · n ≤ 6, m = len(evil) ≤ 4')},
  code,liveArgs,builder,debugMode:'line-by-line'
};
