'use strict';
const {runTrace}=require('./wasm-picture-trace'),BASE=require('./guided-3000-4000');
const bi=(vi,en)=>({vi,en}),clone=value=>JSON.parse(JSON.stringify(value)),CODE={};
CODE[3015]=`class Solution:
    def countOfPairs(self, n, x, y):
        answer = [0] * n
        for first in range(1, n + 1):
            for second in range(first + 1, n + 1):
                direct = second - first
                forward = abs(first - x) + 1 + abs(second - y)
                backward = abs(first - y) + 1 + abs(second - x)
                distance = min(direct, forward, backward)
                answer[distance - 1] += 2
        return answer`;
CODE[3017]=`class Solution:
    def countOfPairs(self, n, x, y):
        x, y = min(x, y), max(x, y)
        ring, left, right = y - x + 1, x - 1, n - y
        def ring_pairs(length):
            result = [0] * n
            for distance in range(1, (length - 1) // 2 + 1):
                result[distance - 1] += length
            if length % 2 == 0:
                result[length // 2 - 1] += length // 2
            return result
        def line_pairs(length):
            result = [0] * n
            for distance in range(1, length + 1):
                result[distance - 1] = length - distance
            return result
        def line_ring(line, ring):
            result = [0] * n
            for distance in range(1, line + ring):
                low = max(0, distance - line)
                high = min(distance - 1, ring // 2)
                if low <= high:
                    result[distance - 1] = 2 * (high - low + 1)
                    if low == 0:
                        result[distance - 1] -= 1
                    if high * 2 == ring:
                        result[distance - 1] -= 1
            return result
        def opposite_lines(left, right):
            result = [0] * n
            bridge = int(x < y)
            for distance in range(1, n + 1):
                low = max(1, distance - right - bridge)
                high = min(left, distance - 1 - bridge)
                if low <= high:
                    result[distance - 1] = high - low + 1
            return result
        parts = [ring_pairs(ring), line_pairs(left), line_pairs(right),
                 line_ring(left, ring), line_ring(right, ring),
                 opposite_lines(left, right)]
        answer = [0] * n
        for group, part in enumerate(parts):
            for distance in range(n):
                answer[distance] += 2 * part[distance]
        return answer`;
CODE[3018]=`class Solution:
    def maximumProcessableQueries(self, nums, queries):
        n, total = len(nums), len(queries)
        dp = [[0] * n for _ in range(n)]
        for length in range(n, 0, -1):
            for left in range(n - length + 1):
                right = left + length - 1
                options = []
                if left > 0:
                    options.append((left - 1, right, left - 1))
                if right + 1 < n:
                    options.append((left, right + 1, right + 1))
                for prev_left, prev_right, index in options:
                    done = dp[prev_left][prev_right]
                    matched = nums[index] >= queries[done]
                    candidate = done + int(matched)
                    if candidate >= dp[left][right]:
                        dp[left][right] = candidate
                if dp[left][right] == total:
                    return total
        best = 0
        for index in range(n):
            done = dp[index][index]
            candidate = done + int(nums[index] >= queries[done])
            best = max(best, candidate)
        return best`;
CODE[3112]=`from heapq import heappush, heappop

class Solution:
    def minimumTime(self, n, edges, disappear):
        graph = [[] for _ in range(n)]
        for a, b, weight in edges:
            graph[a].append((b, weight))
            graph[b].append((a, weight))
        dist = [float("inf")] * n
        dist[0] = 0
        heap = [(0, 0)]
        while heap:
            time, node = heappop(heap)
            if time != dist[node]:
                continue
            for nei, weight in graph[node]:
                arrival = time + weight
                if arrival < disappear[nei]:
                    if arrival < dist[nei]:
                        dist[nei] = arrival
                        heappush(heap, (arrival, nei))
        return [value if value != float("inf") else -1 for value in dist]`;
CODE[3123]=`from heapq import heappush, heappop

class Solution:
    def findAnswer(self, n, edges):
        graph = [[] for _ in range(n)]
        for a, b, weight in edges:
            graph[a].append((b, weight))
            graph[b].append((a, weight))
        def dijkstra(start):
            dist = [float("inf")] * n
            dist[start] = 0
            heap = [(0, start)]
            while heap:
                time, node = heappop(heap)
                if time != dist[node]:
                    continue
                for nei, weight in graph[node]:
                    candidate = time + weight
                    if candidate < dist[nei]:
                        dist[nei] = candidate
                        heappush(heap, (candidate, nei))
            return dist
        from_start = dijkstra(0)
        from_end = dijkstra(n - 1)
        best = from_start[n - 1]
        answer = []
        for index, (a, b, weight) in enumerate(edges):
            forward = from_start[a] + weight + from_end[b]
            backward = from_start[b] + weight + from_end[a]
            valid = best != float("inf") and min(forward, backward) == best
            answer.append(valid)
        return answer`;
CODE[3141]=`class Solution:
    def maxHammingDistances(self, nums, m):
        size = 1 << m
        dp = [float("-inf")] * size
        for num in nums:
            dp[num] = 0
        for bit in range(m):
            following = [0] * size
            for mask in range(size):
                flipped = mask ^ (1 << bit)
                candidate = dp[flipped] + 1
                following[mask] = max(dp[mask], candidate)
            dp = following
        return [dp[num] for num in nums]`;
CODE[3235]=`class Solution:
    def canReachCorner(self, width, height, circles):
        def touches_a(cx, cy, radius):
            return (cx <= radius and cy <= height) or (abs(cy - height) <= radius and cx <= width)
        def touches_b(cx, cy, radius):
            return (abs(cx - width) <= radius and cy <= height) or (cy <= radius and cx <= width)
        for index, (cx, cy, radius) in enumerate(circles):
            blocked_start = cx * cx + cy * cy <= radius * radius
            blocked_end = (cx - width) ** 2 + (cy - height) ** 2 <= radius * radius
            if blocked_start or blocked_end:
                return False
        seen = set()
        for root, (cx, cy, radius) in enumerate(circles):
            if root in seen or not touches_a(cx, cy, radius):
                continue
            stack = [root]
            seen.add(root)
            while stack:
                node = stack.pop()
                ax, ay, ar = circles[node]
                if touches_b(ax, ay, ar):
                    return False
                for nei, (bx, by, br) in enumerate(circles):
                    if nei in seen:
                        continue
                    overlap = (ax - bx) ** 2 + (ay - by) ** 2 <= (ar + br) ** 2
                    inside = ax * br + bx * ar < (ar + br) * width and ay * br + by * ar < (ar + br) * height
                    if overlap and inside:
                        seen.add(nei)
                        stack.append(nei)
        return True`;
CODE[3243]=`from collections import deque

class Solution:
    def shortestDistanceAfterQueries(self, n, queries):
        graph = [[i + 1] if i + 1 < n else [] for i in range(n)]
        dist = list(range(n))
        answer = []
        for index, (source, target) in enumerate(queries):
            graph[source].append(target)
            if dist[source] + 1 < dist[target]:
                dist[target] = dist[source] + 1
                queue = deque([target])
                while queue:
                    node = queue.popleft()
                    for nei in graph[node]:
                        if dist[node] + 1 < dist[nei]:
                            dist[nei] = dist[node] + 1
                            queue.append(nei)
            answer.append(dist[n - 1])
        return answer`;
CODE[3244]=`class Solution:
    def shortestDistanceAfterQueries(self, n, queries):
        following = list(range(1, n + 1))
        remaining = n - 1
        answer = []
        for index, (source, target) in enumerate(queries):
            if following[source] != 0 and following[source] < target:
                node = following[source]
                while node < target:
                    nxt = following[node]
                    following[node] = 0
                    remaining -= 1
                    node = nxt
                following[source] = target
            answer.append(remaining)
        return answer`;
const METHODS={3015:'countOfPairs',3017:'countOfPairs',3018:'maximumProcessableQueries',3112:'minimumTime',3123:'findAnswer',3141:'maxHammingDistances',3235:'canReachCorner',3243:'shortestDistanceAfterQueries',3244:'shortestDistanceAfterQueries'};
const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
function parse(id,input,live=false){let a=input;if(typeof input==='string')try{a=JSON.parse(input);}catch(_){a=null;}const bad=()=>{throw new RangeError(`${id}: input JSON không hợp lệ hoặc quá lớn để minh hoạ / invalid or oversized input.`);};if(!Array.isArray(a))bad();
 if(id===3015||id===3017){const[n,x,y]=a;if(a.length!==3||!int(n,2,live?(id===3015?100:100000):12)||!int(x,1,n)||!int(y,1,n))bad();}
 if(id===3018){if(a.length!==2||!a.every(row=>Array.isArray(row)&&row.length>=1&&row.length<=(live?1000:8)&&row.every(v=>int(v,1,1000000000))))bad();}
 if(id===3112||id===3123){const[n,edges,disappear]=a;if(a.length!==(id===3112?3:2)||!int(n,id===3112?1:2,live?50000:8)||!Array.isArray(edges)||edges.length>(live?(id===3112?100000:50000):18)||!edges.every(e=>Array.isArray(e)&&e.length===3&&int(e[0],0,n-1)&&int(e[1],0,n-1)&&int(e[2],1,100000)))bad();if(id===3123&&(edges.some(e=>e[0]===e[1])||new Set(edges.map(e=>[Math.min(e[0],e[1]),Math.max(e[0],e[1])].join(','))).size!==edges.length))bad();if(id===3112&&(!Array.isArray(disappear)||disappear.length!==n||!disappear.every(v=>int(v,1,100000))))bad();}
 if(id===3141){const[nums,m]=a;if(a.length!==2||!int(m,1,live?17:4)||!Array.isArray(nums)||nums.length<2||nums.length>(live?2**m:Math.min(8,2**m))||!nums.every(v=>int(v,0,2**m-1)))bad();}
 if(id===3235){const[w,h,circles]=a;if(a.length!==3||!int(w,3,1000000000)||!int(h,3,1000000000)||!Array.isArray(circles)||!circles.length||circles.length>(live?1000:6)||!circles.every(c=>Array.isArray(c)&&c.length===3&&c.every(v=>int(v,1,1000000000))))bad();}
 if(id===3243||id===3244){const[n,queries]=a;if(a.length!==2||!int(n,3,live?(id===3243?500:100000):12)||!Array.isArray(queries)||!queries.length||queries.length>(live?(id===3243?500:100000):8)||!queries.every(q=>Array.isArray(q)&&q.length===2&&int(q[0],0,n-1)&&int(q[1],0,n-1)&&q[1]-q[0]>1)||new Set(queries.map(q=>q.join(','))).size!==queries.length)bad();if(id===3244){const ranges=queries.map(q=>[...q]).sort((a,b)=>a[0]-b[0]||b[1]-a[1]),stack=[];for(const[left,right]of ranges){while(stack.length&&stack.at(-1)<=left)stack.pop();if(stack.length&&right>stack.at(-1))bad();stack.push(right);}}}
 return clone(a);}
function walk(a,b){return Array.from({length:Math.abs(a-b)+1},(_,i)=>a+(a<=b?i:-i));}
function housePair(n,x,y,a,b){const choices=[Math.abs(a-b),Math.abs(a-x)+1+Math.abs(b-y),Math.abs(a-y)+1+Math.abs(b-x)],kind=choices.indexOf(Math.min(...choices)),path=kind===0?walk(a,b):kind===1?[...walk(a,x),y,...walk(y,b).slice(1)]:[...walk(a,y),x,...walk(x,b).slice(1)];return{first:a,second:b,distance:choices[kind],choices,kind,path};}
function build(id,input){const args=parse(id,input),code=CODE[id],source=code.split('\n'),native=runTrace({code,method:METHODS[id],args,maxEvents:30000,failOnTruncate:true});if(native.trace.truncated)throw new Error('Input quá lớn để debug đầy đủ.');const state={update:false,records:[],pairs:[],parts:[],paths:{},proof:[],written:[],parents:{},checked:[],blocked:null,barrier:[],seen:[],who:[],nextWho:[],witness:[],phase:'init'};const steps=native.events.map((event,index)=>{const x={...event.outer,...event.locals},line=event.line,statement=source[line-1].trim(),final=event.returning&&event.scope===METHODS[id];state.update=false;observe(id,state,x,statement,event,index,args);if(final&&(id===3015||id===3017)){if(id===3017)for(let a=1;a<=args[0];a++)for(let b=a+1;b<=args[0];b++)state.pairs.push({...housePair(...args,a,b),step:index});}
 const view={id,args:clone(args),line,source:statement,scope:event.scope,condition:event.branch,final,answer:final?native.answer:null,x:clone(x),state:clone(state)};return{title:bi(`Dòng ${line} · ${statement}`,`Line ${line} · ${statement}`),note:bi('',''),arr:[],highlight:[],mark:[],codeLines:[line],final,vars:Object.entries(event.locals).map(([name,value])=>({name,value})),routesBitsView:view};});return{original:clone(args[0]),answer:native.answer,steps};}
const numeric=v=>(v==='−∞'||v==='-∞')?-Infinity:v==='∞'?Infinity:v;
function observe(id,s,x,source,e,step,args){
 if(id===3015&&source==='answer[distance - 1] += 2'){s.pairs.push({...housePair(...args,x.first,x.second),step});s.update=true;}
 if(id===3017){if(e.returning&&['ring_pairs','line_pairs','line_ring','opposite_lines'].includes(e.scope))s.parts.push({kind:s.parts.length,counts:[...e.returned],step});if(source==='answer[distance] += 2 * part[distance]'){s.records.push({group:x.group,distance:x.distance+1,amount:2*x.part[x.distance],total:x.answer[x.distance],step});s.update=true;}}
 if(id===3018){const n=args[0].length;if((source.startsWith('for left in ')||source.startsWith('for prev_left,')||source==='for index in range(n):')&&e.branch)s.current=null;if(source==='matched = nums[index] >= queries[done]')s.current={index:x.index,query:x.done,matched:x.matched};if(source==='candidate = done + int(nums[index] >= queries[done])')s.current={index:x.index,query:x.done,matched:x.candidate>x.done};if(source==='dp = [[0] * n for _ in range(n)]'){s.paths[`0,${n-1}`]=[];s.written=Array.from({length:n},()=>Array(n).fill(null));s.written[0][n-1]=step;}if(source==='dp[left][right] = candidate'){s.paths[`${x.left},${x.right}`]=[...clone(s.paths[`${x.prev_left},${x.prev_right}`]??[]),{index:x.index,query:x.done,matched:x.matched,side:x.index===x.prev_left?'L':'R'}];s.written[x.left][x.right]=step;s.records.push({left:x.left,right:x.right,value:x.candidate,step});s.update=true;}if(source==='best = max(best, candidate)'&&x.best===x.candidate){s.proof=[...clone(s.paths[`${x.index},${x.index}`]??[]),{index:x.index,query:x.done,matched:x.candidate>x.done,side:'L'}];s.bestIndex=x.index;}if(e.returning&&source==='return total')s.proof=clone(s.paths[`${x.left},${x.right}`]??[]);}
 if(id===3112){if(source==='if arrival < disappear[nei]:'){s.checked.push({from:x.node,to:x.nei,time:x.time,arrival:x.arrival,deadline:args[2][x.nei],valid:e.branch,step});s.update=true;}if(source==='dist[nei] = arrival'){s.paths[x.nei]=[...clone(s.paths[x.node]??[0]),x.nei];s.records.push({node:x.nei,time:x.arrival,path:[...s.paths[x.nei]],step});}}
 if(id===3123){if(source==='dist[nei] = candidate'){s.paths[`${x.start},${x.nei}`]=[...clone(s.paths[`${x.start},${x.node}`]??[x.start]),x.nei];s.update=true;}if(source==='from_start = dijkstra(0)')s.phase='to-end';if(source==='answer.append(valid)'){s.records.push({index:x.index,a:x.a,b:x.b,weight:x.weight,forward:x.forward,backward:x.backward,valid:x.valid,step});s.update=true;}}
 if(id===3141){if(source==='dp = [float("-inf")] * size')s.who=Array(x.size).fill(null);if(source==='dp[num] = 0')s.who[x.num]=x.num;if(source==='following = [0] * size')s.nextWho=[...s.who];if(source==='following[mask] = max(dp[mask], candidate)'){s.nextWho[x.mask]=numeric(x.candidate)>numeric(x.dp[x.mask])?s.who[x.flipped]:s.who[x.mask];s.update=true;}if(source==='dp = following'){s.who=[...s.nextWho];s.records.push({bit:x.bit,dp:[...x.dp],step});}if(e.returning)s.witness=args[0].map(num=>({num,other:s.who[num],distance:x.dp[num]}));}
 if(id===3235){if(source==='if blocked_start or blocked_end:'&&e.branch)s.blocked={index:x.index,start:x.blocked_start,end:x.blocked_end};if(source==='stack = [root]')s.parents[x.root]=null;if(source==='stack.append(nei)'){s.parents[x.nei]=x.node;s.records.push({from:x.node,to:x.nei,step});s.update=true;}if(source==='if touches_b(ax, ay, ar):'&&e.branch){let at=x.node;const chain=[];while(at!==null&&at!==undefined){chain.push(at);at=s.parents[at];}s.barrier=chain.reverse();}if(source==='if overlap and inside:'){s.checked.push({from:x.node,to:x.nei,overlap:x.overlap,inside:x.inside,connected:e.branch,step});s.update=true;}if(x.seen)s.seen=[...x.seen];}
 if(id===3243){if(source==='dist = list(range(n))')for(let i=0;i<args[0];i++)s.paths[i]=walk(0,i);if(source==='dist[target] = dist[source] + 1'){s.paths[x.target]=[...s.paths[x.source],x.target];s.update=true;}if(source==='dist[nei] = dist[node] + 1'){s.paths[x.nei]=[...s.paths[x.node],x.nei];s.update=true;}if(source==='answer.append(dist[n - 1])'){s.records.push({index:x.index,source:x.source,target:x.target,dist:[...x.dist],path:[...s.paths[args[0]-1]],value:x.dist.at(-1),step});s.update=true;}}
 if(id===3244){if(source==='following[node] = 0'){s.checked.push({node:x.node,source:x.source,target:x.target,step});s.update=true;}if(source==='answer.append(remaining)'){const route=[0];while(route.at(-1)!==args[0]-1)route.push(x.following[route.at(-1)]);s.records.push({index:x.index,source:x.source,target:x.target,following:[...x.following],path:route,value:x.remaining,step});s.update=true;}}
}
const META={3015:['O(n²)','O(n)','[n,x,y] · n≤12','Đếm hai chiều cho mỗi cặp nhà. So sánh đường thẳng với hai hướng đi qua đường tắt.','Count both directions of each house pair. Compare the line with both shortcut orientations.'],3017:['O(n)','O(n)','[n,x,y] · n≤12','Chia cặp nhà theo vòng và hai nhánh. Đếm theo nhóm, rồi nhân 2 cho hai chiều.','Partition pairs into the ring and two tails. Count groups, then double for both directions.'],3018:['O(n²)','O(n²)','[nums,queries] · mỗi mảng≤8','Có thể chọn một dãy con ban đầu. Sau đó lấy đầu hoặc cuối đủ lớn để trả lời từng query.','Choose an initial subsequence, then remove a large enough first or last item for each query.'],3112:['O((n+E) log n)','O(n+E)','[n,edges,disappear] · n≤8','Chỉ được tới đỉnh trước thời điểm nó biến mất. Tới đúng thời điểm cũng không hợp lệ.','Arrive strictly before a node disappears. Arrival at the deadline is invalid.'],3123:['O((n+E) log n)','O(n+E)','[n,edges] · n≤8','Tô mọi cạnh thuộc ít nhất một đường ngắn nhất từ 0 tới n−1.','Mark every edge belonging to at least one shortest path from 0 to n−1.'],3141:['O(m · 2ᵐ)','O(2ᵐ)','[nums,m] · m≤4, ≤8 số','Khoảng cách Hamming là số bit khác nhau. Tìm khoảng cách lớn nhất với một số trong mảng.','Hamming distance counts differing bits. Find the farthest array value for each number.'],3235:['O(C²)','O(C)','[width,height,circles] · ≤6 circles','Không được chạm hình tròn. Một nhóm tròn nối biên trái/trên với phải/dưới sẽ chặn đường.','Avoid touching circles. A connected barrier from left/top to right/bottom blocks the route.'],3243:['O(q(n+q))','O(n+q)','[n,queries] · n≤12, q≤8','Thêm cạnh một chiều, rồi lan truyền các khoảng cách được cải thiện.','Add a directed edge, then propagate improved distances.'],3244:['O(n+q)','O(n)','[n,queries] · n≤12, q≤8','Các đường tắt không cắt chéo. Mỗi thành phố bị bỏ qua được xoá khỏi tuyến tối ưu một lần.','Shortcuts do not cross. Each bypassed city leaves the optimal route once.']};
module.exports=Object.fromEntries(Object.entries(META).map(([key,[time,space,label,vi,en]])=>{const id=Number(key);return[id,{...BASE[id],code:CODE[id].split('\n'),codeVi:undefined,codeEn:undefined,liveEditorDisabled:false,sourceLanguage:'python',debugMode:'line-by-line',builder:input=>build(id,input),liveArgs:input=>parse(id,input,true),inputLabel:bi(label,label),statement:bi(vi,en),approach:[bi('F10: chạy dòng tiếp; chạm kết quả để xem lại trên hình.','F10: next source line; select results to inspect their pictures.')],complexity:{time,space}}];}));
