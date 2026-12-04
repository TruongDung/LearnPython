'use strict';
const {define,parseArguments}=require('./catalog-lesson');
const bi=(vi,en)=>({vi,en});
const sources={
1446:`class Solution:
    def maxPower(self, s):
        run, best = 0, 0
        for i, ch in enumerate(s):
            if i > 0 and s[i-1] == ch:
                run += 1
            else:
                run = 1
            best = max(best, run)
        return best`,
1455:`class Solution:
    def isPrefixOfWord(self, sentence, searchWord):
        words = sentence.split()
        for index, word in enumerate(words, 1):
            matched = 0
            for offset in range(min(len(word), len(searchWord))):
                if word[offset] != searchWord[offset]:
                    break
                matched += 1
            if matched == len(searchWord):
                return index
        return -1`,
1507:`class Solution:
    def reformatDate(self, date):
        day, month, year = date.split()
        months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()
        number = months.index(month) + 1
        day = day[:-2]
        day = day.zfill(2)
        month = str(number).zfill(2)
        answer = year + '-' + month + '-' + day
        return answer`,
1512:`class Solution:
    def numIdenticalPairs(self, nums):
        counts, answer = {}, 0
        for i, value in enumerate(nums):
            previous = counts.get(value, 0)
            answer += previous
            counts[value] = previous + 1
        return answer`,
};
const guides={
1446:bi('Cùng chữ → nối dài run. Đổi chữ → run = 1. best giữ nhóm dài nhất.','Same letter → grow run. New letter → run = 1. best keeps the longest group.'),
1451:bi('Thẻ ngắn đi trước. Dài bằng nhau giữ thứ tự cũ. Viết hoa chữ đầu câu mới.','Shorter cards first. Equal lengths keep their original order. Capitalize the new first letter.'),
1455:bi('So từ trái sang phải, bắt đầu ở ký tự đầu mỗi từ. Trả vị trí từ đầu tiên khớp, đếm từ 1.','Compare from the first character of each word. Return the first matching word position, starting at 1.'),
1507:bi('Tách 3 phần → đổi tháng thành số → thêm 0 → ghép YYYY-MM-DD.','Split 3 parts → month number → zero padding → YYYY-MM-DD.'),
1508:bi('Mỗi đoạn con tạo một tổng → sắp tất cả tổng → lấy hạng left…right.','Each subarray contributes one sum → sort all sums → take ranks left…right.'),
1509:bi('Sắp số → thử 4 cách bỏ tổng cộng 3 số ở hai đầu → giữ khoảng nhỏ nhất.','Sort → try 4 ways to remove 3 extremes → keep the narrowest interval.'),
1511:bi('Giá × số lượng → cộng theo khách và tháng → giữ khách đạt 100 ở cả tháng 6 và 7 năm 2020.','Price × quantity → total by customer/month → keep customers reaching 100 in both June and July 2020.'),
1512:bi('Mỗi số mới ghép với các số bằng nó đã gặp. Cộng số cặp trước khi thêm vào nhóm.','Pair each new number with equal earlier numbers. Count pairs before adding it to the group.'),
};
const dictPairs=value=>value?.__pairs__??Object.entries(value??{});
function attach(lesson){
  if(lesson.id===1509){lesson.defaultInput='[[1,5,0,10,14]]';lesson.__catalog.sample=[[1,5,0,10,14]];lesson.__catalog.expected=1;}
  const id=lesson.id,entry=lesson.__catalog,source=sources[id]??lesson.code.join('\n');
  const traced=define(id,entry.title,entry.group,entry.sample,entry.expected,source,{...entry,method:undefined});
  const read=input=>{
    const args=parseArguments(input,entry),ok=(()=>{
      if(id===1446)return typeof args[0]==='string'&&/^[a-z]{1,80}$/.test(args[0]);
      if(id===1451)return typeof args[0]==='string'&&/^[A-Z][a-z]*(?: [a-z]+)*$/.test(args[0])&&args[0].length<=150&&args[0].split(' ').length<=16;
      if(id===1455)return args.every(s=>typeof s==='string')&&/^[a-z]+(?: [a-z]+)*$/.test(args[0])&&args[0].length<=150&&args[0].split(' ').length<=16&&/^[a-z]{1,30}$/.test(args[1]);
      if(id===1507){const m=/^(\d{1,2})(st|nd|rd|th) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})$/.exec(args[0]);if(!m)return false;const day=+m[1],year=+m[4],month='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').indexOf(m[3]),date=new Date(Date.UTC(year,month,day)),suffix=day%100>=11&&day%100<=13?'th':({1:'st',2:'nd',3:'rd'}[day%10]??'th');return year>=1900&&year<=2100&&day>=1&&date.getUTCMonth()===month&&suffix===m[2];}
      if([1508,1509,1512].includes(id)){
        const nums=args[0],max=id===1508?10:12;if(!Array.isArray(nums)||!nums.length||nums.length>max||nums.some(n=>!Number.isSafeInteger(n)||Math.abs(n)>1000000000||(id!==1509&&n<1)))return false;
        return id!==1508||args[1]===nums.length&&Number.isInteger(args[2])&&Number.isInteger(args[3])&&args[2]>=1&&args[2]<=args[3]&&args[3]<=nums.length*(nums.length+1)/2;
      }
      if(id===1511){const [customers,products,orders]=args;if(![customers,products,orders].every(Array.isArray)||!customers.length||!products.length||customers.length>8||products.length>8||orders.length>12)return false;const ids=customers.map(c=>c?.customer_id),pids=products.map(p=>p?.product_id);return new Set(ids).size===ids.length&&new Set(pids).size===pids.length&&customers.every(c=>Number.isSafeInteger(c?.customer_id)&&typeof c.name==='string'&&c.name.length<=24)&&products.every(p=>Number.isSafeInteger(p?.product_id)&&Number.isSafeInteger(p.price)&&p.price>=1&&p.price<=10000)&&orders.every(o=>ids.includes(o?.customer_id)&&pids.includes(o?.product_id)&&/^\d{4}-\d{2}-\d{2}$/.test(o.order_date)&&Number.isInteger(o.quantity)&&o.quantity>0&&o.quantity<=1000);}
      return false;
    })();
    if(!ok)throw new RangeError(`${id}: Đầu vào ngoài giới hạn hình / Input outside visual limits. Example: ${JSON.stringify(entry.sample)}`);
    return args;
  };
  lesson.code=source.split('\n');lesson.debugMode='line-by-line';lesson.sourceLanguage='python';lesson.liveArgs=read;lesson.approach=[guides[id]];
  const limit={1446:'s: 1–80 a–z',1451:'≤16 words, ≤150 characters',1455:'≤16 words, ≤150 characters; prefix ≤30',1507:'1900–2100',1508:'1–10 numbers, 1 ≤ left ≤ right ≤ n(n+1)/2',1509:'1–12 integers, |value| ≤ 10⁹',1511:'≤8 customers, ≤8 products, ≤12 orders',1512:'1–12 positive integers'}[id];
  lesson.statement=bi(`${guides[id].vi} Giới hạn hình: ${limit}.`,`${guides[id].en} Visual limits: ${limit}.`);
  lesson.builder=input=>{
    const args=read(input),run=traced.builder(JSON.stringify(args));
    let runEnd=-1,bestSpan=null,failedAt=null,checked=[],segments=[],sorted=false,trials=[],bestTrial=null,orderIndex=-1,processedOrders=[],customerChecks=[],pairs=[],added=[],counted=-1;
    let previousBest=0,oldGap=Infinity,activeSegment=null,prefixCursor=null;const executed=new Set();
    for(const step of run.steps){
      const c=step.catalogLessonView,x=c.locals,line=c.source.trim();let event='step';executed.add(line);
      if(id===1446){
        if(line==='for i, ch in enumerate(s):'&&c.branch)event='select';
        if(line==='if i > 0 and s[i-1] == ch:')event='compare';
        if(line==='run += 1'||line==='run = 1'){runEnd=x.i;event=line==='run += 1'?'extend':'reset';}
        if(line==='best = max(best, run)'){event=x.best>previousBest?'record':'best';if(x.best>previousBest)bestSpan=[x.i-x.run+1,x.i];previousBest=x.best;}
      }
      if(id===1451){if(line==='words = text.lower().split()')event='split';if(line==='words.sort(key=len)')event='sort';if(line==="sentence = ' '.join(words)")event='join';}
      if(id===1455){
        if(line==='for index, word in enumerate(words, 1):'&&c.branch){event='word';prefixCursor=null;}
        if(line==='matched = 0'){failedAt=null;prefixCursor=null;event='start';}
        if(line==='for offset in range(min(len(word), len(searchWord))):'&&c.branch)prefixCursor=x.offset;
        if(line==='if word[offset] != searchWord[offset]:'){event=c.branch?'mismatch':'compare';if(c.branch)failedAt=x.offset;}
        if(line==='matched += 1')event='match';
        if(line==='if matched == len(searchWord):'){event='checked';checked=[...checked,{index:x.index,ok:c.branch}];}
      }
      if(id===1507){if(line==='day, month, year = date.split()')event='split';if(line==='number = months.index(month) + 1')event='month';if(line==='day = day[:-2]')event='strip';if(line==='day = day.zfill(2)')event='pad-day';if(line==='month = str(number).zfill(2)')event='pad-month';if(line==="answer = year + '-' + month + '-' + day")event='join';}
      if(id===1508){if(line==='for i in range(n):'&&c.branch)activeSegment=null;if(line==='for j in range(i,n):'&&c.branch)activeSegment=[x.i,x.j];if(line==='total += nums[j]')event='extend';if(line==='sums.append(total)'){event='emit';segments=[...segments,{start:x.i,end:x.j,sum:x.total,id:segments.length}];}if(line==='sums.sort()'){sorted=true;event='sort';}if(line==='selected = sums[left-1:right]')event='select';}
      if(id===1509){if(line==='ordered = sorted(nums)')event='sort';if(line==='right = 3-left')event='trim';if(line.startsWith('difference = ordered[')){event='gap';trials=[...trials,{left:x.left,right:x.right,gap:x.difference}];}if(['best = min(best,difference)','answer = min(answer,difference)'].includes(line)){const minimum=x.best??x.answer;event=minimum<oldGap?'record':'best';if(minimum<oldGap)bestTrial=x.left;oldGap=minimum;}}
      if(id===1511){if(line==='for order in orders:'&&c.branch){orderIndex++;event='order';}if(line.startsWith('totals[key] =')){event='add';processedOrders=[...processedOrders,orderIndex];}if(line.startsWith('if totals.get(')){event='check';customerChecks=[...customerChecks,{id:x.customer.customer_id,ok:c.branch}];}if(line==='answer.append(customer.copy())')event='keep';}
      if(id===1512){if(line==='for i, value in enumerate(nums):'&&c.branch){event='select';added=[];}if(line==='previous = counts.get(value, 0)')event='count';if(line==='answer += previous'){event='pair';added=args[0].flatMap((n,j)=>j<x.i&&n===x.value?[[j,x.i]]:[]);pairs=[...pairs,...added];}if(line==='counts[value] = previous + 1'){event='insert';counted=x.i;}}
      if(step.final)event='done';
      step.refreshPictureView={id,args:JSON.parse(JSON.stringify(args)),line:c.line,source:c.source,locals:JSON.parse(JSON.stringify(x)),branch:c.branch,event,final:step.final,result:step.final?run.answer:null,executed:[...executed],activeSegment:activeSegment?[...activeSegment]:null,prefixCursor,
        runEnd,bestSpan:bestSpan?[...bestSpan]:null,failedAt,checked:checked.map(q=>({...q})),segments:segments.map(s=>({...s})),sorted,trials:trials.map(t=>({...t})),bestTrial,orderIndex,processedOrders:[...processedOrders],customerChecks:customerChecks.map(c=>({...c})),totals:dictPairs(x.totals).map(([key,value])=>({key,value})),pairs:pairs.map(p=>[...p]),added:added.map(p=>[...p]),counted};
      step.title=bi(`Dòng ${c.line}${step.final?' · kết quả':''}`,`Line ${c.line}${step.final?' · result':''}`);
    }
    return run;
  };
  return lesson;
}
module.exports={attach};
