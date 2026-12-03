'use strict';
const {runTrace}=require('./wasm-picture-trace');
const BASE=require('./guided-2000-3000'),bi=(vi,en)=>({vi,en}),clone=x=>JSON.parse(JSON.stringify(x));
const C={};
C[2503]=`from heapq import heappush, heappop

class Solution:
    def maxPoints(self, grid, queries):
        rows, cols = len(grid), len(grid[0])
        answer = [0] * len(queries)
        heap = [(grid[0][0], 0, 0)]
        seen = {(0, 0)}
        count = 0
        for limit, index in sorted((q, i) for i, q in enumerate(queries)):
            while heap and heap[0][0] < limit:
                value, row, col = heappop(heap)
                count += 1
                for dr, dc in ((0, 1), (1, 0), (0, -1), (-1, 0)):
                    nr, nc = row + dr, col + dc
                    if 0 <= nr < rows and 0 <= nc < cols:
                        if (nr, nc) not in seen:
                            seen.add((nr, nc))
                            heappush(heap, (grid[nr][nc], nr, nc))
            answer[index] = count
        return answer`;
C[2508]=`class Solution:
    def isPossible(self, n, edges):
        graph = [set() for _ in range(n + 1)]
        for a, b in edges:
            graph[a].add(b)
            graph[b].add(a)
        odd = [v for v in range(1, n + 1) if len(graph[v]) % 2]
        if len(odd) == 0:
            return True
        if len(odd) == 2:
            a, b = odd
            if b not in graph[a]:
                return True
            for middle in range(1, n + 1):
                if middle != a and middle != b:
                    if middle not in graph[a] and middle not in graph[b]:
                        return True
        if len(odd) == 4:
            a, b, c, d = odd
            for u, v, x, y in ((a, b, c, d), (a, c, b, d), (a, d, b, c)):
                if v not in graph[u] and y not in graph[x]:
                    return True
        return False`;
C[2556]=`class Solution:
    def isPossibleToCutPath(self, grid):
        rows, cols = len(grid), len(grid[0])
        def has_path():
            stack = [(0, 0)]
            while stack:
                row, col = stack[-1]
                if row == rows - 1 and col == cols - 1:
                    return True
                grid[row][col] = 0
                if row + 1 < rows and grid[row + 1][col] == 1:
                    stack.append((row + 1, col))
                elif col + 1 < cols and grid[row][col + 1] == 1:
                    stack.append((row, col + 1))
                else:
                    stack.pop()
            return False
        first = has_path()
        if not first:
            return True
        grid[0][0] = 1
        second = has_path()
        return not second`;
C[2596]=`class Solution:
    def checkValidGrid(self, grid):
        n = len(grid)
        positions = [None] * (n * n)
        for row in range(n):
            for col in range(n):
                positions[grid[row][col]] = (row, col)
        if positions[0] != (0, 0):
            return False
        for step in range(1, n * n):
            r1, c1 = positions[step - 1]
            r2, c2 = positions[step]
            dr, dc = abs(r2 - r1), abs(c2 - c1)
            if (dr, dc) not in ((1, 2), (2, 1)):
                return False
        return True`;
C[2608]=`from collections import deque

class Solution:
    def findShortestCycle(self, n, edges):
        graph = [[] for _ in range(n)]
        for a, b in edges:
            graph[a].append(b)
            graph[b].append(a)
        best = float("inf")
        for root in range(n):
            dist = [-1] * n
            parent = [-1] * n
            dist[root] = 0
            queue = deque([root])
            while queue:
                node = queue.popleft()
                for nei in graph[node]:
                    if dist[nei] == -1:
                        dist[nei] = dist[node] + 1
                        parent[nei] = node
                        queue.append(nei)
                    elif parent[node] != nei:
                        candidate = dist[node] + dist[nei] + 1
                        best = min(best, candidate)
        return -1 if best == float("inf") else best`;
C[2612]=`from collections import deque

class Solution:
    def minReverseOperations(self, n, p, banned, k):
        parent = list(range(n + 2))
        def find(x):
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x
        for blocked in banned + [p]:
            parent[blocked] = find(blocked + 2)
        answer = [-1] * n
        answer[p] = 0
        queue = deque([p])
        while queue:
            node = queue.popleft()
            left = max(0, node - k + 1)
            right = min(node, n - k)
            low = 2 * left + k - 1 - node
            high = 2 * right + k - 1 - node
            nxt = find(low)
            while nxt <= high:
                answer[nxt] = answer[node] + 1
                queue.append(nxt)
                parent[nxt] = find(nxt + 2)
                nxt = find(nxt)
        return answer`;
C[2662]=`from heapq import heappush, heappop

class Solution:
    def minimumCost(self, start, target, specialRoads):
        dist = [float("inf")] * len(specialRoads)
        heap = [(0, start[0], start[1])]
        best = abs(target[0] - start[0]) + abs(target[1] - start[1])
        while heap:
            spent, x, y = heappop(heap)
            finish = spent + abs(target[0] - x) + abs(target[1] - y)
            best = min(best, finish)
            for road, (a, b, c, d, toll) in enumerate(specialRoads):
                walk = abs(a - x) + abs(b - y)
                candidate = spent + walk + toll
                if candidate < dist[road]:
                    dist[road] = candidate
                    heappush(heap, (candidate, c, d))
        return best`;
C[2714]=`from heapq import heappush, heappop

class Solution:
    def shortestPathWithHops(self, n, edges, source, target, k):
        graph = [[] for _ in range(n)]
        for a, b, weight in edges:
            graph[a].append((b, weight))
            graph[b].append((a, weight))
        dist = [[float("inf")] * (k + 1) for _ in range(n)]
        dist[source][0] = 0
        heap = [(0, source, 0)]
        while heap:
            spent, node, used = heappop(heap)
            if spent != dist[node][used]:
                continue
            if node == target:
                return spent
            for nei, weight in graph[node]:
                paid = spent + weight
                if paid < dist[nei][used]:
                    dist[nei][used] = paid
                    heappush(heap, (paid, nei, used))
                if used < k and spent < dist[nei][used + 1]:
                    dist[nei][used + 1] = spent
                    heappush(heap, (spent, nei, used + 1))
        return -1`;
C[2737]=`from heapq import heappush, heappop

class Solution:
    def minimumDistance(self, n, edges, source, marked):
        graph = [[] for _ in range(n)]
        for a, b, weight in edges:
            graph[a].append((b, weight))
        goals = set(marked)
        dist = [float("inf")] * n
        dist[source] = 0
        heap = [(0, source)]
        while heap:
            spent, node = heappop(heap)
            if spent != dist[node]:
                continue
            if node in goals:
                return spent
            for nei, weight in graph[node]:
                candidate = spent + weight
                if candidate < dist[nei]:
                    dist[nei] = candidate
                    heappush(heap, (candidate, nei))
        return -1`;
C[2814]=`from collections import deque

class Solution:
    def minimumSeconds(self, land):
        rows, cols = len(land), len(land[0])
        flood = [[float("inf")] * cols for _ in range(rows)]
        water = deque()
        for row in range(rows):
            for col in range(cols):
                if land[row][col] == "*":
                    flood[row][col] = 0
                    water.append((row, col))
                if land[row][col] == "S":
                    start = (row, col)
        while water:
            row, col = water.popleft()
            for dr, dc in ((0, 1), (1, 0), (0, -1), (-1, 0)):
                nr, nc = row + dr, col + dc
                if 0 <= nr < rows and 0 <= nc < cols:
                    if land[nr][nc] not in "XD" and flood[nr][nc] == float("inf"):
                        flood[nr][nc] = flood[row][col] + 1
                        water.append((nr, nc))
        queue = deque([(start[0], start[1], 0)])
        seen = {start}
        while queue:
            row, col, time = queue.popleft()
            for dr, dc in ((0, 1), (1, 0), (0, -1), (-1, 0)):
                nr, nc = row + dr, col + dc
                if 0 <= nr < rows and 0 <= nc < cols:
                    if land[nr][nc] == "D":
                        return time + 1
                    if land[nr][nc] != "X" and (nr, nc) not in seen:
                        if flood[nr][nc] > time + 1:
                            seen.add((nr, nc))
                            queue.append((nr, nc, time + 1))
        return -1`;
C[2852]=`from collections import deque

class Solution:
    def sumRemoteness(self, grid):
        n = len(grid)
        total = sum(value for row in grid for value in row if value > 0)
        seen = set()
        answer = 0
        for row in range(n):
            for col in range(n):
                if grid[row][col] == -1 or (row, col) in seen:
                    continue
                queue = deque([(row, col)])
                seen.add((row, col))
                size, subtotal = 0, 0
                while queue:
                    r, c = queue.popleft()
                    size += 1
                    subtotal += grid[r][c]
                    for dr, dc in ((0, 1), (1, 0), (0, -1), (-1, 0)):
                        nr, nc = r + dr, c + dc
                        if 0 <= nr < n and 0 <= nc < n:
                            if grid[nr][nc] != -1 and (nr, nc) not in seen:
                                seen.add((nr, nc))
                                queue.append((nr, nc))
                contribution = size * (total - subtotal)
                answer += contribution
        return answer`;
C[2924]=`class Solution:
    def findChampion(self, n, edges):
        indegree = [0] * n
        for winner, loser in edges:
            indegree[loser] += 1
        candidates = []
        for node in range(n):
            if indegree[node] == 0:
                candidates.append(node)
        if len(candidates) == 1:
            return candidates[0]
        return -1`;
C[2959]=`class Solution:
    def numberOfSets(self, n, maxDistance, roads):
        answer = 0
        for mask in range(1 << n):
            opened = [i for i in range(n) if mask >> i & 1]
            dist = [[float("inf")] * n for _ in range(n)]
            for i in opened:
                dist[i][i] = 0
            for a, b, weight in roads:
                if a in opened and b in opened:
                    dist[a][b] = min(dist[a][b], weight)
                    dist[b][a] = min(dist[b][a], weight)
            for via in opened:
                for a in opened:
                    for b in opened:
                        candidate = dist[a][via] + dist[via][b]
                        if candidate < dist[a][b]:
                            dist[a][b] = candidate
            valid = True
            for a in opened:
                for b in opened:
                    if dist[a][b] > maxDistance:
                        valid = False
            if valid:
                answer += 1
        return answer`;
C[2976]=`class Solution:
    def minimumCost(self, source, target, original, changed, cost):
        letters = sorted(set(source + target + "".join(original + changed)))
        ids = {ch: i for i, ch in enumerate(letters)}
        n = len(letters)
        dist = [[float("inf")] * n for _ in range(n)]
        for i in range(n):
            dist[i][i] = 0
        for a, b, price in zip(original, changed, cost):
            u, v = ids[a], ids[b]
            dist[u][v] = min(dist[u][v], price)
        for via in range(n):
            for u in range(n):
                for v in range(n):
                    candidate = dist[u][via] + dist[via][v]
                    if candidate < dist[u][v]:
                        dist[u][v] = candidate
        answer = 0
        for pos, (a, b) in enumerate(zip(source, target)):
            price = dist[ids[a]][ids[b]]
            if price == float("inf"):
                return -1
            answer += price
        return answer`;
C[2977]=`class Solution:
    def minimumCost(self, source, target, original, changed, cost):
        words = sorted(set(original + changed))
        ids = {word: i for i, word in enumerate(words)}
        n = len(words)
        dist = [[float("inf")] * n for _ in range(n)]
        for i in range(n):
            dist[i][i] = 0
        for a, b, price in zip(original, changed, cost):
            u, v = ids[a], ids[b]
            dist[u][v] = min(dist[u][v], price)
        for via in range(n):
            for u in range(n):
                for v in range(n):
                    candidate = dist[u][via] + dist[via][v]
                    if candidate < dist[u][v]:
                        dist[u][v] = candidate
        lengths = sorted(set(map(len, words)))
        dp = [float("inf")] * (len(source) + 1)
        dp[0] = 0
        for pos in range(len(source)):
            if source[pos] == target[pos]:
                dp[pos + 1] = min(dp[pos + 1], dp[pos])
            for length in lengths:
                end = pos + length
                a, b = source[pos:end], target[pos:end]
                if end <= len(source) and a in ids and b in ids:
                    candidate = dp[pos] + dist[ids[a]][ids[b]]
                    if candidate < dp[end]:
                        dp[end] = candidate
        return -1 if dp[-1] == float("inf") else dp[-1]`;
C[2998]=`from collections import deque

class Solution:
    def minimumOperationsToMakeEqual(self, x, y):
        bound = 2 * max(x, y) + 11
        dist = {x: 0}
        queue = deque([x])
        while queue:
            node = queue.popleft()
            if node == y:
                return dist[node]
            choices = [node - 1, node + 1]
            if node % 5 == 0:
                choices.append(node // 5)
            if node % 11 == 0:
                choices.append(node // 11)
            for nxt in choices:
                if 0 < nxt <= bound and nxt not in dist:
                    dist[nxt] = dist[node] + 1
                    queue.append(nxt)`;
const METHODS={2503:'maxPoints',2508:'isPossible',2556:'isPossibleToCutPath',2596:'checkValidGrid',2608:'findShortestCycle',2612:'minReverseOperations',2662:'minimumCost',2714:'shortestPathWithHops',2737:'minimumDistance',2814:'minimumSeconds',2852:'sumRemoteness',2924:'findChampion',2959:'numberOfSets',2976:'minimumCost',2977:'minimumCost',2998:'minimumOperationsToMakeEqual'};
function json(input){if(typeof input!=='string')return input;try{return JSON.parse(input);}catch(_){return null;}}
const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
function parse(id,input,live=false){const a=json(input),bad=()=>{throw new RangeError(`${id}: input JSON không hợp lệ hoặc vượt giới hạn minh hoạ / invalid or oversized input.`);};if(!Array.isArray(a))bad();const edges=(n,e,base=0,weighted=false,multi=false,max=live?200000:30)=>{if(!Array.isArray(e)||e.length>max||!e.every(row=>Array.isArray(row)&&row.length===(weighted?3:2)&&integer(row[0],base,n-1+base)&&integer(row[1],base,n-1+base)&&row[0]!==row[1]&&(!weighted||integer(row[2],1,1000000))))bad();if(!multi&&new Set(e.map(row=>[Math.min(row[0],row[1]),Math.max(row[0],row[1])].join(','))).size!==e.length)bad();};
 const matrix=(g,maxSide=live?1000:5,binary=false)=>{if(!Array.isArray(g)||!g.length||g.length>maxSide||!Array.isArray(g[0])||!g[0].length||g[0].length>maxSide||g.length*g[0].length>(live?100000:25)||!g.every(row=>Array.isArray(row)&&row.length===g[0].length&&row.every(v=>binary?v===0||v===1:integer(v,1,1000000))))bad();};
 if(id===2503){if(a.length!==2)bad();matrix(a[0]);if(!Array.isArray(a[1])||!a[1].length||a[1].length>(live?10000:6)||!a[1].every(q=>integer(q,1,1000000)))bad();}
 if(id===2556){if(a.length!==1)bad();matrix(a[0],live?1000:5,true);if(a[0][0][0]!==1||a[0].at(-1).at(-1)!==1)bad();}
 if(id===2596){if(a.length!==1)bad();const g=a[0],n=g?.length;if(!integer(n,3,7)||!g.every(row=>Array.isArray(row)&&row.length===n&&row.every(v=>integer(v,0,n*n-1)))||new Set(g.flat()).size!==n*n)bad();}
 if([2508,2608,2924].includes(id)){const[n,e]=a;if(a.length!==2||!integer(n,id===2508?3:1,live?(id===2508?100000:id===2924?100:1000):10))bad();edges(n,e,id===2508?1:0);if(id===2924){const indegree=Array(n).fill(0),g=Array.from({length:n},()=>[]),q=[];for(const[u,v]of e){g[u].push(v);indegree[v]++;}for(let i=0;i<n;i++)if(!indegree[i])q.push(i);for(let j=0;j<q.length;j++)for(const v of g[q[j]])if(!--indegree[v])q.push(v);if(q.length!==n)bad();}}
 if(id===2612){const[n,p,banned,k]=a;if(a.length!==4||!integer(n,1,live?100000:12)||!integer(p,0,n-1)||!integer(k,1,n)||!Array.isArray(banned)||!banned.every(v=>integer(v,0,n-1)&&v!==p)||new Set(banned).size!==banned.length)bad();}
 if(id===2662){const[s,t,roads]=a;if(a.length!==3||![s,t].every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>integer(v,1,100000)))||s[0]>t[0]||s[1]>t[1]||!Array.isArray(roads)||roads.length>(live?200:4)||!roads.every(r=>Array.isArray(r)&&r.length===5&&integer(r[0],s[0],t[0])&&integer(r[2],s[0],t[0])&&integer(r[1],s[1],t[1])&&integer(r[3],s[1],t[1])&&integer(r[4],1,100000)))bad();}
 if(id===2714||id===2737){const[n,e,s,last,k]=a;if(a.length!==(id===2714?5:4)||!integer(n,1,live?100000:8)||!integer(s,0,n-1))bad();edges(n,e,0,true,true);if(id===2714){if(!integer(last,0,n-1)||!integer(k,0,live?1000:3))bad();}else if(!Array.isArray(last)||!last.length||!last.every(v=>integer(v,0,n-1))||new Set(last).size!==last.length)bad();}
 if(id===2814){const g=a[0],n=g?.length;if(a.length!==1||!Array.isArray(g)||!n||n>(live?100:5)||!Array.isArray(g[0])||!g[0].length||g[0].length>(live?100:5)||!g.every(row=>Array.isArray(row)&&row.length===g[0].length&&row.every(v=>typeof v==='string'&&/^[.SDX*]$/.test(v)))||g.flat().filter(c=>c==='S').length!==1||g.flat().filter(c=>c==='D').length!==1)bad();}
 if(id===2852){const g=a[0],n=g?.length;if(a.length!==1||!Array.isArray(g)||!integer(n,1,live?300:5)||!g.every(row=>Array.isArray(row)&&row.length===n&&row.every(v=>v===-1||integer(v,1,1000000))))bad();}
 if(id===2959){const[n,d,e]=a;if(a.length!==3||!integer(n,1,live?10:4)||!integer(d,1,100000))bad();edges(n,e,0,true,true,live?1000:10);}
 if(id===2976||id===2977){const[s,t,original,changed,cost]=a,cap=live?(id===2976?100000:1000):8,rules=live?(id===2976?2000:100):8;if(a.length!==5||typeof s!=='string'||typeof t!=='string'||s.length!==t.length||!s.length||s.length>cap||!/^[a-z]+$/.test(s+t)||!Array.isArray(original)||!original.length||original.length>rules||!Array.isArray(changed)||!Array.isArray(cost)||changed.length!==original.length||cost.length!==original.length||!original.every((w,j)=>typeof w==='string'&&typeof changed[j]==='string'&&/^[a-z]+$/.test(w+changed[j])&&w!==changed[j]&&w.length===changed[j].length&&(id===2976?w.length===1:w.length<=s.length)&&integer(cost[j],1,1000000)))bad();if(!live&&(id===2976?new Set(s+t+original.join('')+changed.join('')).size:new Set(original.concat(changed)).size)>7)bad();}
 if(id===2998&& (a.length!==2||!a.every(v=>integer(v,1,live?10000:60))))bad();return clone(a);}
const dict=x=>Object.fromEntries(x?.__pairs__??Object.entries(x??{}));
function execute(id,input){const args=parse(id,input),code=C[id],lines=code.split('\n'),native=runTrace({code,method:METHODS[id],args,maxEvents:30000,failOnTruncate:true});if(native.trace.truncated)throw new Error('Use a smaller example to trace every source line.');const state={opened:[],records:[],proof:[],paths:{},parents:{},components:[],visited:[],cut:null,cycle:[],bestCycle:[],pass:0,checked:[],accepted:[],route:[],selected:[],phase:'init',update:false};const steps=native.events.map((e,index)=>{const x={...e.outer,...e.locals},line=e.line,source=lines[line-1].trim(),final=e.returning&&e.scope===METHODS[id];state.update=false;observe(id,state,x,source,e,index,args);const v={id,args:clone(args),line,source,scope:e.scope,condition:e.branch,final,answer:final?native.answer:null,x:clone(x),state:clone(state)};return{title:bi(`Dòng ${line} · ${source}`,`Line ${line} · ${source}`),note:bi('',''),arr:[],highlight:[],mark:[],codeLines:[line],final,vars:Object.entries(e.locals).map(([name,value])=>({name,value})),graphBatchView:v};});return{original:clone(args[0]),answer:native.answer,steps};}
function cyclePath(u,v,parent){const a=[],b=[];for(let x=u;x!==-1&&x!==undefined;x=parent[x])a.push(x);for(let x=v;x!==-1&&x!==undefined;x=parent[x])b.push(x);const common=a.find(n=>b.includes(n));if(common===undefined)return[];return [...a.slice(0,a.indexOf(common)+1),...b.slice(0,b.indexOf(common)).reverse(),u];}
function observe(id,s,x,source,e,index,args){
 if(id===2503){if(source==='count += 1'){s.opened.push([x.row,x.col]);s.update=true;}if(source==='answer[index] = count'){s.records.push({index:x.index,limit:x.limit,count:x.count,cells:clone(s.opened),heap:clone(x.heap),step:index});s.update=true;}}
 if(id===2508){if(source==='if b not in graph[a]:')s.selected=[[x.a,x.b]];if(source==='if middle not in graph[a] and middle not in graph[b]:')s.selected=[[x.a,x.middle],[x.b,x.middle]];if(source==='if v not in graph[u] and y not in graph[x]:')s.selected=[[x.u,x.v],[x.x,x.y]];if(['if b not in graph[a]:','if middle not in graph[a] and middle not in graph[b]:','if v not in graph[u] and y not in graph[x]:'].includes(source)&&e.branch!==null&&s.selected.length){s.records.push({edges:clone(s.selected),valid:e.branch,step:index});s.update=true;}if(e.returning&&e.returned===true)s.proof=x.odd?.length?clone(s.selected):[];}
 if(id===2556){if(source==='stack = [(0, 0)]'){s.pass++;s.route=[];}if(x.stack)s.route=clone(x.stack);if(source==='grid[row][col] = 0'){s.visited.push({row:x.row,col:x.col,pass:s.pass,step:index});s.update=true;}if(source==='return True'&&e.scope==='has_path'){s.paths[s.pass]=clone(x.stack);}if(source==='first = has_path()'){s.phase='first-done';s.first=x.first;}if(source==='second = has_path()'){s.phase='second-done';s.second=x.second;}if(e.returning&&e.scope===METHODS[id]&&e.returned&&s.first){const cut=findCut(args[0]);s.cut=cut;} }
 if(id===2596){if(source==='if (dr, dc) not in ((1, 2), (2, 1)):'){s.checked.push({step:x.step,from:[x.r1,x.c1],to:[x.r2,x.c2],dr:x.dr,dc:x.dc,valid:!e.branch,trace:index});s.update=true;}}
 if(id===2608){if(source==='candidate = dist[node] + dist[nei] + 1')s.cycle=cyclePath(x.node,x.nei,x.parent);if(source==='best = min(best, candidate)'){if(s.cycle.length&&(!s.bestCycle.length||s.cycle.length<s.bestCycle.length))s.bestCycle=[...s.cycle];s.records.push({root:x.root,length:x.candidate,cycle:[...s.cycle],step:index});s.update=true;}}
 if(id===2612){if(source==='answer[nxt] = answer[node] + 1'){const left=(x.nxt+x.node-x.k+1)/2;s.parents[x.nxt]=x.node;s.records.push({from:x.node,to:x.nxt,left,right:left+x.k-1,distance:x.answer[x.nxt],step:index});s.update=true;}}
 if(id===2662){const point=`${x.spent},${x.x},${x.y}`;if(source==='best = min(best, finish)'&&x.best===x.finish){s.proof=clone(s.paths[point]??[]);s.finish={from:[x.x,x.y],cost:x.finish-x.spent,total:x.finish};}if(source==='dist[road] = candidate'){const move={from:[x.x,x.y],start:[x.a,x.b],end:[x.c,x.d],road:x.road,walk:x.walk,toll:x.toll,total:x.candidate};s.paths[`${x.candidate},${x.c},${x.d}`]=[...clone(s.paths[point]??[]),move];s.records.push({...move,step:index});s.update=true;}}
 if(id===2714){const current=`${x.node},${x.used}`;if(source==='dist[nei][used] = paid'){s.paths[`${x.nei},${x.used}`]=[...clone(s.paths[current]??[]),{from:x.node,to:x.nei,free:false,weight:x.weight,used:x.used}];s.update=true;}if(source==='dist[nei][used + 1] = spent'){s.paths[`${x.nei},${x.used+1}`]=[...clone(s.paths[current]??[]),{from:x.node,to:x.nei,free:true,weight:x.weight,used:x.used+1}];s.update=true;}if(source==='return spent')s.proof=clone(s.paths[current]??[]);}
 if(id===2737){if(source==='dist[nei] = candidate'){s.paths[x.nei]=[...clone(s.paths[x.node]??[]),{from:x.node,to:x.nei,weight:x.weight}];s.update=true;}if(source==='return spent')s.proof=clone(s.paths[x.node]??[]);}
 if(id===2814){if(source==='row, col = water.popleft()')s.phase='water';if(source==='queue = deque([(start[0], start[1], 0)])')s.phase='walk';if(source==='queue.append((nr, nc, time + 1))'){s.paths[`${x.nr},${x.nc}`]=[...clone(s.paths[`${x.row},${x.col}`]??[[...x.start]]),[x.nr,x.nc]];s.records.push({pos:[x.nr,x.nc],time:x.time+1,step:index});s.update=true;}if(source==='return time + 1')s.proof=[...clone(s.paths[`${x.row},${x.col}`]??[[...x.start]]),[x.nr,x.nc]];}
 if(id===2852){if(source==='size, subtotal = 0, 0')s.route=[];if(source==='subtotal += grid[r][c]'){s.route.push([x.r,x.c]);s.update=true;}if(source==='answer += contribution')s.components.push({cells:clone(s.route),size:x.size,sum:x.subtotal,contribution:x.contribution,step:index});}
 if(id===2924&&source==='indegree[loser] += 1'){s.accepted.push([x.winner,x.loser]);s.update=true;}
 if(id===2959){if(source==='for mask in range(1 << n):')s.distReady=false;if(source==='dist = [[float("inf")] * n for _ in range(n)]')s.distReady=true;if(source==='if valid:'){s.records.push({mask:x.mask,opened:[...x.opened],valid:x.valid,dist:clone(x.dist),step:index});s.update=true;}}
 if(id===2976||id===2977){const names=x.letters??x.words;if(source==='dist[u][v] = min(dist[u][v], price)'&&x.dist[x.u][x.v]===x.price)s.paths[`${x.u},${x.v}`]=[names[x.u],names[x.v]];if(source==='dist[u][v] = candidate'){const a=s.paths[`${x.u},${x.via}`]??[names[x.u]],b=s.paths[`${x.via},${x.v}`]??[names[x.v]];s.paths[`${x.u},${x.v}`]=[...a,...b.slice(1)];s.update=true;}if(id===2976&&source==='answer += price'){const ids=dict(x.ids),path=x.a===x.b?[x.a]:s.paths[`${ids[x.a]},${ids[x.b]}`]??[];s.records.push({pos:x.pos,from:x.a,to:x.b,cost:x.price,path:[...path],total:x.answer,step:index});s.update=true;}if(id===2977){if(source==='dp[pos + 1] = min(dp[pos + 1], dp[pos])'&&x.dp[x.pos+1]===x.dp[x.pos]&&x.dp[x.pos]!=='∞'){s.parents[x.pos+1]={from:x.pos,to:x.pos+1,cost:0,path:[args[0][x.pos]],same:true};s.update=true;}if(source==='dp[end] = candidate'){const ids=dict(x.ids);s.parents[x.end]={from:x.pos,to:x.end,cost:x.dist[ids[x.a]][ids[x.b]],path:clone(s.paths[`${ids[x.a]},${ids[x.b]}`]??[x.a]),same:false};s.records.push({...clone(s.parents[x.end]),step:index});s.update=true;}if(e.returning){let at=args[0].length;const chunks=[];while(at>0&&s.parents[at]){chunks.push(clone(s.parents[at]));at=s.parents[at].from;}s.proof=chunks.reverse();}}}
 if(id===2998){if(source==='dist[nxt] = dist[node] + 1'){s.parents[x.nxt]=x.node;s.records.push({from:x.node,to:x.nxt,distance:dict(x.dist)[x.nxt],step:index});s.update=true;}if(source==='return dist[node]'){const path=[x.node];while(path.at(-1)!==args[0])path.push(s.parents[path.at(-1)]);s.proof=path.reverse();}}
}
function findCut(grid){const rows=grid.length,cols=grid[0].length,forward=grid.map(r=>r.map(()=>false)),back=grid.map(r=>r.map(()=>false));for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)forward[r][c]=!!grid[r][c]&&((r===0&&c===0)||r>0&&forward[r-1][c]||c>0&&forward[r][c-1]);for(let r=rows-1;r>=0;r--)for(let c=cols-1;c>=0;c--)back[r][c]=!!grid[r][c]&&((r===rows-1&&c===cols-1)||r+1<rows&&back[r+1][c]||c+1<cols&&back[r][c+1]);for(let layer=1;layer<rows+cols-2;layer++){const cells=[];for(let r=0;r<rows;r++){const c=layer-r;if(c>=0&&c<cols&&forward[r][c]&&back[r][c])cells.push([r,c]);}if(cells.length===1)return cells[0];}return null;}
const INFO={2503:['O(mn log(mn) + q log q)','O(mn + q)','Mở vùng từ góc trái trên, chỉ nhận ô có giá trị nhỏ hơn query.','Expand from the top-left; only cells strictly below the query score points.'],2508:['O(n + E)','O(n + E)','Thêm tối đa hai cạnh mới để mọi đỉnh có bậc chẵn. Không khuyên, không cạnh trùng.','Add at most two new edges to make every degree even. No loops or duplicate edges.'],2556:['O(mn)','O(mn)','Chỉ đi xuống/phải. Có thể cắt mọi đường bằng tối đa một ô không phải hai đầu?','Move down/right. Can at most one internal cell disconnect every path?'],2596:['O(n²)','O(n²)','Đi từ ô 0 ở góc trái trên; mỗi bước quân mã phải tới đúng số kế tiếp.','Start at 0 in the top-left; each knight move must reach the next number.'],2608:['O(n(n + E))','O(n + E)','BFS từ từng gốc, tìm cạnh khép một chu trình ngắn nhất.','BFS from each root, looking for an edge closing the shortest cycle.'],2612:['O(n α(n))','O(n)','Đảo đoạn dài k. Dùng BFS và bỏ qua chỉ số đã xét theo từng parity.','Reverse length-k ranges. BFS skips already visited indices within each parity.'],2662:['O(R² log R)','O(R)','Đi bộ theo khoảng cách Manhattan hoặc dùng đường đặc biệt một chiều.','Walk at Manhattan cost or take directed special roads.'],2714:['O((n + E)k log(nk))','O(nk + E)','Tìm đường rẻ nhất khi có thể đi miễn phí tối đa k cạnh.','Find a cheapest path with up to k free edge traversals.'],2737:['O((n + E) log n)','O(n + E)','Tìm đỉnh được đánh dấu gần nhất theo các cạnh có hướng.','Find the nearest marked node along directed edges.'],2814:['O(mn)','O(mn)','Tính lúc nước tới từng ô, rồi tìm đường tới D trước nước.','Compute flood arrival times, then reach D before the water.'],2852:['O(n²)','O(n²)','Mỗi ô cộng tổng giá trị ở các thành phần khác mà nó không đi tới được.','Each cell contributes the sum of values in other, unreachable components.'],2924:['O(n + E)','O(n)','Trong DAG, vô địch duy nhất là đỉnh duy nhất không có cạnh đi vào.','In the DAG, a unique champion is the only node with zero indegree.'],2959:['O(2ⁿ(n³ + R))','O(n²)','Thử tập thành phố mở. Mọi đường ngắn nhất chỉ được qua thành phố còn mở.','Try open-city subsets. Shortest routes may only pass through open cities.'],2976:['O(26³ + n + R)','O(26²)','Đổi từng chữ bằng các cạnh có hướng, có thể qua chữ trung gian.','Convert each character along directed rules, possibly via intermediate letters.'],2977:['O(R³ + n²R)','O(R² + n)','Đổi các đoạn rời nhau hoặc đúng cùng một đoạn; không chồng lấn một phần.','Convert disjoint or identical intervals; partial overlaps are forbidden.'],2998:['O(max(x,y))','O(max(x,y))','Mỗi bước chọn −1, +1, chia 5 hoặc chia 11 khi chia hết.','Each step chooses −1, +1, divide by 5 or divide by 11 when divisible.']};
module.exports=Object.fromEntries(Object.keys(C).map(key=>{const id=Number(key),[time,space,vi,en]=INFO[id];return[id,{...BASE[id],code:C[id].split('\n'),codeVi:undefined,codeEn:undefined,debugMode:'line-by-line',sourceLanguage:'python',liveEditorDisabled:false,builder:input=>execute(id,input),liveArgs:input=>parse(id,input,true),statement:bi(vi,en),approach:[bi('F10: dòng tiếp · chạm vào trạng thái để xem lại.','F10: next line · select a recorded state to inspect it.')],complexity:{time,space,note:bi('Input nhỏ cho hình minh hoạ; Live code hỗ trợ input lớn.','Small inputs keep the pictures clear; Live code accepts larger inputs.')}}];}));

const VISUAL_LABELS={2503:'[grid, queries] · ≤5×5, ≤6 queries',2508:'[n, edges] · n ≤10',2556:'[grid] · ≤5×5',2596:'[grid] · 3≤n≤7',2608:'[n, edges] · n ≤10',2612:'[n, p, banned, k] · n ≤12',2662:'[start, target, specialRoads] · ≤4 roads',2714:'[n, edges, source, target, k] · n≤8, k≤3',2737:'[n, edges, source, marked] · n≤8',2814:'[land] · ≤5×5',2852:'[grid] · ≤5×5',2924:'[n, edges] · n≤10',2959:'[n, maxDistance, roads] · n≤4',2976:'[source,target,original,changed,cost] · ≤8 chars, ≤8 rules, ≤7 letters',2977:'[source,target,original,changed,cost] · ≤8 chars, ≤8 rules, ≤7 words',2998:'[x, y] · 1–60'};
for(const[id,label]of Object.entries(VISUAL_LABELS))module.exports[id].inputLabel=bi(label,label);
