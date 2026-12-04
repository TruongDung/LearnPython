'use strict';
const base=require('./guided-3000-4000')[3884],{runTrace}=require('./wasm-picture-trace');
const bi=(vi,en)=>({vi,en});
const code=`class Solution:
    def firstMatchingIndex(self, s):
        n = len(s)
        for left in range((n + 1) // 2):
            right = n - left - 1
            if s[left] == s[right]:
                return left
        return -1`.split('\n');
function parse(input,live=false){let s=input;try{if(typeof s==='string'&&s.trim().startsWith('['))s=JSON.parse(s);if(Array.isArray(s)&&s.length===1)s=s[0];}catch(_){s=null;}if(typeof s!=='string'||!s.length||s.length>(live?100:16)||!/^[a-z]+$/.test(s))throw new RangeError('#3884: nhập s hoặc [s], 1–'+(live?100:16)+' chữ thường / enter s or [s], lowercase letters only.');return s;}
function builder(input){const s=parse(input),native=runTrace({code:code.join('\n'),method:'firstMatchingIndex',args:[s],maxEvents:1000,failOnTruncate:true}),history=[];let current=null;const steps=native.events.map((event,index)=>{const x=event.locals,line=event.line,source=code[line-1].trim(),final=event.returning;if(source.startsWith('for left in ')&&event.branch)current=null;if(source==='right = n - left - 1')current={left:x.left,right:x.right,match:null};if(source==='if s[left] == s[right]:'){current={left:x.left,right:x.right,match:event.branch,step:index};history.push({...current});}const view={s,line,source,condition:event.branch,scope:event.scope,current:current&&{...current},history:history.map(pair=>({...pair})),x,final,answer:final?native.answer:null,update:source==='if s[left] == s[right]:'};return{arr:[],highlight:[],mark:[],codeLines:[line],final,title:bi('Dòng '+line+' · '+source,'Line '+line+' · '+source),note:bi('',''),vars:Object.entries(x).map(([name,value])=>({name,value})),firstMatching3884View:view};});return{original:s,answer:native.answer,steps};}
module.exports={3884:{...base,code,codeVi:undefined,codeEn:undefined,builder,liveArgs:input=>[parse(input,true)],debugMode:'line-by-line',sourceLanguage:'python',liveEditorDisabled:false,inputKind:'string',defaultInput:'["abcacbd"]',inputLabel:bi('s hoặc [s] · 1–16 chữ thường','s or [s] · 1–16 lowercase letters'),statement:bi('Tìm chỉ số i nhỏ nhất có s[i] = s[n−1−i]. Không có cặp khớp → −1.','Find the smallest i with s[i] = s[n−1−i]. No matching pair → −1.'),approach:[bi('So hai đầu rồi tiến vào giữa. Khớp lần đầu → trả về chỉ số bên trái.','Compare both ends and move inward. The first match returns its left index.')],complexity:{time:'O(n)',space:'O(1)'}}};
