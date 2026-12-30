// Aggregator for all problem categories.
// Each category file exports problem entries as an object.
// Optional `__meta` key in the export carries category-wide metadata
// (recommended learning order, learning guide, etc.).
//
// Output:
//   SUPPORTED       — { [problemId]: problem }
//   CATEGORY_ORDER  — { [categoryKey]: meta }
//
// Note: use literal require() calls (not dynamic) so bundlers like Vercel
// can statically detect and include all category files.

const categories = {
  dp: Object.assign(require("./dp"), require("./regular-expression-10"), require("./word-break-ii-140"), require("./non-consecutive-ones-600"), require("./ones-and-zeroes-474"), require("./target-sum-494"), require("./picture-lis-ii-2407"), require("./minimum-swaps-801"), require("./longest-increasing-subsequence-300"), require("./good-subsequences"), require("./weighted-intervals"), require("./palindrome-dp"), require("./counting-dp"), require("./shelf-dp"), require("./longest-line-matrix"), require("./freedom-trail-514"), require("./race-car-818"), require("./k-inverse-pairs-629"), require("./strange-printer-664"), require("./count-different-palindromic-subsequences-730"), require("./cherry-pickup-741"), require("./maximum-value-k-coins-2218"), require("./longest-subsequence-target-2915"), require("./valid-parentheses-path-2267"), require("./hard-dp-visualizations"), require("./hard-dp-3117"), require("./increasing-paths-2328"), require("./increasing-cells-2713"), require("./great-partitions-2518"), require("./number-of-ways-earn-points-2585"), require("./ways-to-express-powers-2787"), require("./original-typed-string-ii-3333"), require("./closest-dessert-cost-1774"), require("./minimize-difference-1981"), require("./split-array-same-average-805"), require("./closest-subsequence-sum-1755"), require("./partition-array-minimize-difference-2035"), require("./tallest-billboard-956"), require("./painting-walls-2742"), require("./sum-power-subsequences-3082"), require("./maximum-total-reward-3180"), require("./maximum-total-reward-3181"), require("./trading-stocks-2291"), require("./guess-number-ii-375"), require("./can-i-win-464")),
  sliding: Object.assign(require("./sliding"), require("./sliding-advanced"), {2444: require("./picture-arrays")[2444]}, require("./sliding-missing"), require("./visible-points-1610"), require("./hard-range-visualizations"), require("./vowel-substrings-3306"), require("./distinct-triplets-1876"), require("./count-nondecreasing-3420")),
  graph: Object.assign(require("./graph"), require("./dijkstra-file-visualization"), require("./possible-recipes-2115"), require("./tree-diameter-1245"), require("./flood-fill-pictures"), require("./closed-islands-1254"), require("./max-area-island-695"), require("./number-enclaves-1020"), require("./count-sub-islands-1905"), require("./island-perimeter-463"), require("./find-path-1971"), require("./distance-cycle-2204"), require("./collect-coins-2603"), require("./minimum-runes-3383"), require("./supersequences-3435"), require("./topology-lessons"), require("./cat-mouse-1728"), require("./restricted-paths-1786"), require("./longest-cycle-2360"), require("./divisible-islands-3619"), require("./minimum-height-trees-310"), require("./sequence-reconstruction-444"), require("./word-ladder-127"), require("./picture-keys-864"), require("./cracking-safe-753"), require("./number-bfs"), require("./node-sequence-score"), require("./picture-node-score-2242"), require("./largest-color-value-1857"), require("./hard-graph-visualizations"), require("./minimum-cost-time-1928"), require("./hard-graph-2699"), require("./springboard-matrix-9020"), require("./all-paths-destination-1059"), require("./sort-items-groups-1203"), require("./strange-printer-ii-1591"), require("./rank-transform-matrix-1632"), require("./safest-path-grid-2812")),
  math: Object.assign(require("./math"), require("./gcd-pairs-3867"), require("./minimum-cost-cooking-time-2162"), require("./maximum-even-split-2178"), require("./stone-removal-game-3360")),
  "two-pointer": Object.assign(require("./two-pointer"), require("./sorted-squares-977"), require("./valid-palindrome-ii-680"), require("./heaters-475"), require("./maximum-distance-1855"), require("./reverse-vowels-345"), require("./reverse-only-letters-917"), require("./backspace-compare-844"), require("./longest-dictionary-word-524"), require("./minimum-length-1750")),
  array: Object.assign(require("./array"), require("./ordered-triplet-2873"), require("./restore-order-3668"), require("./sort-absolute-3667"), require("./create-grid-one-path-3963"), require("./rotate-image-48"), require("./spiral-matrix-54"), require("./search-matrix-74"), require("./search-matrix-ii-240"), require("./set-matrix-zeroes-73"), require("./daily-temperatures-739"), require("./calendar"), require("./calendar-two"), require("./adjacent-increasing"), require("./monotonic-subarray-3105"), require("./digit-sum-index"), require("./maximum-sum-permutation"), require("./disappeared-numbers-448"), require("./remove-ones-2128"), require("./range-sum-query-2d-mutable-308"), require("./continuous-increasing-674"), require("./3171"), require("./max-population-1854"), require("./minimum-average-difference-2256"), require("./car-pooling-1094")),
  trie: Object.assign(require("./trie"), require("./word-dictionary-211"), require("./map-sum-677"), require("./prefix-scores-2416"), require("./hard-trie-3045"), require("./design-file-system-1166")),
  hashmap: Object.assign(require("./hashmap"), require("./subarray-sum-560")),
  greedy: Object.assign(require("./greedy"), require("./task-scheduler-621"), require("./hard-greedy-2589"), require("./hard-geometry-3027"), require("./valid-parenthesis-string-678"), require("./furthest-houses-2078"), require("./unique-categories-2782"), require("./queue-reconstruction-406"), require("./largest-digit-sum-4000")),
  string: Object.assign(require("./string"), require("./minimum-add-parentheses-921"), {3170: require("./picture-arrays")[3170]}, require("./atoi-8"), require("./string-chunking"), require("./brace-expansion-ii"), require("./basic-calculator-iv-770"), require("./special-binary-string-761"), require("./text-justification-68"), require("./hard-string-1923"), require("./special-characters-3121"), require("./match-substring-replacement-2301"), require("./find-replace-string-833"), require("./crossword-placement-2018"), require("./remove-outermost-parentheses-1021"), require("./score-parentheses-856"), require("./minimum-insertions-parentheses-1541"), require("./locked-parentheses-2116"), require("./minimize-expression-2232"), require("./different-parentheses-241"), require("./apply-substitutions-3481"), require("./to-lower-case-709"), require("./defanging-ip-1108"), require("./unique-email-addresses-929"), require("./equivalent-string-arrays-1662"), require("./goal-parser-1678"), require("./reverse-string-ii-541"), require("./reverse-words-iii-557"), require("./reverse-words-151"), require("./valid-anagram-242"), require("./find-the-difference-389"), require("./longest-palindrome-409"), require("./word-pattern-290"), require("./frequency-sort-451"), require("./close-strings-1657"), require("./count-words-2135"), require("./longest-string-chain-1048")),
  backtracking: Object.assign(require("./backtracking"), require("./tiling-1240"), require("./unique-paths-980"), require("./letter-case-784"), require("./combinations-77"), require("./word-search-79"), require("./remove-invalid-parentheses-301"), require("./n-queens-ii-52"), require("./n-queens-51"), require("./permutations-46"), require("./combination-sum-ii-40"), require("./combination-sum-39"), require("./sudoku-solver-37"), require("./phone-combinations-17"), require("./palindrome-partitioning-131"), require("./expression-operators-282"), require("./non-decreasing-subsequences-491"), require("./subsets-78"), require("./generate-parentheses-22"), require("./matchsticks-to-square-473")),
  bst: Object.assign(require("./bst"), require("./picture-bst-173")),
  "binary-tree": Object.assign(require("./tree"), require("./descendants-1973"), require("./flatten-tree-114"), require("./hard-tree-visualizations"), require("./genetic-mex-2003"), require("./hard-tree-2872"), require("./equal-value-components-2440")),
  heap: Object.assign(require("./heap"), require("./kth-smallest-matrix-378"), require("./skyline-218"), require("./median-finder-295"), require("./top-k-frequent-347"), require("./design-twitter-355"), require("./merge-k-lists-23"), require("./kth-largest-215"), require("./server-heap"), require("./meeting-rooms-iii"), require("./minimum-interval-1851"), require("./k-closest-points-973"), require("./min-groups-2406")),
  "union-find": Object.assign(require("./union-find"), require("./connectivity-threshold-1627"), require("./distance-limited-paths-1697"), require("./minimum-cost-walk-3108"), require("./hard-union-find-visualizations"), require("./number-of-good-paths-2421"), require("./similar-string-groups-839")),
  "linked-list": Object.assign(require("./linked-list"), require("./swap-nodes-24")),
  "binary-lifting": Object.assign(require("./binary-lifting"), require("./minimum-edge-weight-equilibrium-queries-2846")),
  "binary-search": Object.assign(require("./binary-search"), require("./sqrt-69"), require("./range-module"), require("./find-right-interval-436"), require("./full-bloom-flowers-2251"), require("./most-beautiful-item-2070"), require("./arranging-coins-441"), require("./guess-number-374"), require("./repair-cars-2594"), require("./divide-chocolate-1231"), require("./kth-missing-positive-1539"), require("./smallest-divisor-1283"), require("./min-days-bouquets-1482"), require("./magnetic-force-1552")),
  "monotonic-stack": Object.assign(require("./monotonic-stack"), require("./good-subarray-1793"), require("./ocean-view-1762")),
  bitmask: Object.assign(require("./bitmask"), require("./reduce-zero-1342"), require("./hard-bitmask-visualizations"), require("./hard-bitmask-1723"), require("./wonderful-substrings-1915"), require("./maximize-squares-2897"), require("./maximum-k-sort-3644")),
  design: Object.assign(require("./task-manager-3408"), require("./food-ratings-2353"), require("./music-player"), require("./sparse-vector"), require("./server-allocator-9018"), require("./lib-register-9019"), require("./smallest-infinite-set-2336"), require("./seat-manager-1845"), require("./phone-directory-379"), require("./number-containers-2349"), require("./stock-price-2034"), require("./snapshot-array-1146"), require("./detect-squares-2013"), require("./log-system-635"), require("./design-excel-sum-formula-631"), require("./prefix-suffix-search-745")),
  interview: Object.assign(require("./interview"), require("./requested-visualizations"), require("./square-arrangement-9013"), require("./k-sum-2386"), require("./next-word-predictor-9005"), require("./k-smallest-matrix-9008"), require("./safe-level-path-9021"), require("./underpaid-managers-9022"), require("./directory-size-9023"), require("./youtube-trending-9025")),
};


Object.assign(categories.dp, require('./semi-palindromes-2911'));
Object.assign(categories.dp, require('./palindrome-partitioning-1278'));
Object.assign(categories.dp, require('./delete-and-earn-740'));
Object.assign(categories.dp, require('./least-operators-964'));
Object.assign(categories.dp, require('./circular-subarray-918'));
Object.assign(categories.bitmask, require('./beautiful-arrangement-526'));
Object.assign(categories.dp, require('./shortest-superstring-943'));
Object.assign(categories.greedy, require('./minimum-score-2567'));
Object.assign(categories.dp, require('./minimum-sideway-jumps-1824'));
Object.assign(categories.graph, require('./jump-game-iv-1345'));
Object.assign(categories.dp, require('./consecutive-elements-3041'));
Object.assign(categories.array, require('./flipping-image-832'));
Object.assign(categories.array, require('./shift-grid-1260'));
Object.assign(categories.array, require('./reshape-matrix-566'));
Object.assign(categories.string, require('./beautiful-binary-2914'));
Object.assign(categories.string, require('./a-before-b-2124'));
Object.assign(categories.dp, require('./balanced-string-1653'));
Object.assign(categories.dp, require('./number-of-ways-2400'));
Object.assign(categories.dp, require('./minimum-time-monsters-2403'));
Object.assign(categories.dp, require('./parallel-courses-1494'));
Object.assign(categories.dp, require('./allocate-mailboxes-1478'));
Object.assign(categories.dp, require('./stone-game-iv-1510'));
Object.assign(categories.dp, require('./good-indices-2420'));
Object.assign(categories.dp, require('./good-days-bank-2100'));
Object.assign(categories.dp, require('./descent-balance-corridor-pictures'));
Object.assign(categories.dp, require('./dp-picture-refresh'));
Object.assign(categories.trie, require('./prefix-suffix-pairs-3045'));
Object.assign(categories.trie, require('./trie-pictures-208'));
Object.assign(categories.trie, require('./memory-file-system-588'));
Object.assign(categories.bitmask, require('./excellent-pairs-2354'));
Object.assign(categories.hashmap, require('./maximum-equal-frequency-1224'));
Object.assign(categories.design, require('./product-last-k-1352'));
const newPictureLessons = require('./requested-picture-lessons');
categories.hashmap[1] = newPictureLessons[1];
Object.assign(categories.hashmap, require('./hash-picture-lessons'));
Object.assign(categories.math, require('./equal-products-3411'));
categories.backtracking[3799] = newPictureLessons[3799];
categories.bitmask[1947] = newPictureLessons[1947];
categories.dp[4060] = newPictureLessons[4060];
categories['two-pointer'][917] = newPictureLessons[917];
categories['two-pointer'][26] = newPictureLessons[26];
categories['two-pointer'][18] = newPictureLessons[18];
for(const id of [11,15,16,80])categories['two-pointer'][id] = newPictureLessons[id];
Object.assign(categories.trie, require('./picture-trie-1268-1804'));
Object.assign(categories.design, require('./system-picture-lessons'));

// Missing lessons from the requested sweep-line study lists, in study order.
Object.assign(categories.array,
  require('./sweep-interval-lessons'),
  require('./sweep-difference-lessons'),
  require('./sweep-scheduling-lessons'),
  require('./sweep-calendar-lessons'),
  require('./sweep-geometry-lessons'));

// Replace existing lessons in their original category; add new grid lessons to Graph.
const pictureBatch2026 = require("./flood-batch-2026");
for (const [id, problem] of Object.entries(pictureBatch2026)) {
  let replaced = false;
  for (const category of Object.values(categories)) if (Object.hasOwn(category, id)) { category[id] = problem; replaced = true; }
  if (!replaced) categories.graph[id] = problem;
}

Object.assign(categories['monotonic-stack'], require('./preorder-list-pictures'), require('./stack-study-pictures'));
Object.assign(categories['monotonic-stack'], require('./stack-sequences-pictures'));
Object.assign(categories['monotonic-stack'], require('./stack-boundaries-paths'));
Object.assign(categories['monotonic-stack'], require('./stack-jump-grid-pictures'));
Object.assign(categories['monotonic-stack'], require('./all-ones-submatrices-1504'));
Object.assign(categories['monotonic-stack'], require('./increment-layers-1526'));
Object.assign(categories['monotonic-stack'], require('./maximum-ranges-2832'));
Object.assign(categories.array, require('./equal-xy-submatrices-3212'));
Object.assign(categories['monotonic-stack'], require('./maximum-binary-tree-654'));
Object.assign(categories['monotonic-stack'], require('./visible-people-grid-2282'));
Object.assign(categories['monotonic-stack'], require('./shortest-unsorted-581'));
Object.assign(categories['monotonic-stack'], require('./chunk-partitions-768-769'));
Object.assign(categories['monotonic-stack'], require('./advanced-stack-pictures'));
Object.assign(categories.graph, require('./subtree-sizes-3331'));
Object.assign(categories.graph, require('./longest-path-2246'), require('./edge-toggles-3812'));
Object.assign(categories.graph, require('./magnificent-groups-2493'));
const sequencePictures = require('./sequence-choice-pictures');
for (const id of [673, 691, 712, 718, 727, 730, 750, 764]) categories.dp[id] = sequencePictures[id];
categories.greedy[714] = sequencePictures[714];
categories.graph[2493] = sequencePictures[2493];
categories.graph[2497] = sequencePictures[2497];
Object.assign(categories.graph, require('./graph-picture-batch'));
Object.assign(categories['union-find'], require('./connected-components-323'));
const unionPictureRefresh = require('./union-picture-refresh');
for (const [id, problem] of Object.entries(unionPictureRefresh)) {
  let replaced = false;
  for (const category of Object.values(categories)) if (Object.hasOwn(category, id)) { category[id] = problem; replaced = true; }
  if (!replaced) categories['union-find'][id] = problem;
}
const routesBitsPictures = require('./routes-bits-pictures');
for (const id of [3015, 3017, 3112, 3123, 3235, 3243, 3244]) categories.graph[id] = routesBitsPictures[id];
categories.dp[3018] = routesBitsPictures[3018];
categories.bitmask[3141] = routesBitsPictures[3141];
Object.assign(categories.graph, require('./graph-coloring-886-1042'));
Object.assign(categories.array, require('./valid-sudoku-36'));
Object.assign(categories.dp, require('./grid-coloring-1411-1931'));
Object.assign(categories.array, require('./longest-consecutive-128'));
Object.assign(categories.string, require('./remove-k-digits-402'));
Object.assign(categories.hashmap, require('./circular-next-greater-503'));
Object.assign(categories.heap, require('./busiest-servers-1606'));
Object.assign(categories['linked-list'], require('./linked-design-pictures'));
Object.assign(categories['linked-list'], require('./dll-roadmap-additions'));
Object.assign(categories.array, require('./fenwick-roadmap-lessons'));
const fenwickPictures = require('./fenwick-count-pictures');
for (const [id, problem] of Object.entries(fenwickPictures)) {
  let replaced = false;
  for (const category of Object.values(categories)) if (Object.hasOwn(category, id)) {
    category[id] = problem;
    replaced = true;
  }
  if (!replaced) categories.array[id] = problem;
}
Object.assign(categories.bst, require('./two-sum-bsts-1214'));
Object.assign(categories.bst, require('./split-bst-776'));
Object.assign(categories.greedy, require('./burst-balloons-452'));
Object.assign(categories.greedy, require('./task-scheduler-ii-2365'));
Object.assign(categories['two-pointer'], require('./reverse-k-group-25'));
Object.assign(categories['two-pointer'], require('./add-two-numbers-2'));
Object.assign(categories.dp, require('./longest-palindromic-substring-5'));
Object.assign(categories.string, require('./first-matching-3884'));
Object.assign(categories.string, require('./adjacent-removals-3561'));
Object.assign(categories.graph, require('./valid-arrangement-2097'));
Object.assign(categories.dp, require('./hamster-buckets-2086'));
Object.assign(categories.dp, require('./refueling-4009'));
Object.assign(categories.dp, require('./disjoint-squares-4016'));
const peopleLightsPictures = require('./people-and-lights-pictures');
for (const problem of Object.values(peopleLightsPictures)) {
  let replaced = false;
  for (const category of Object.values(categories)) if (Object.hasOwn(category, problem.id)) {
    category[problem.id] = problem;
    replaced = true;
  }
  if (!replaced) {
    categories[problem.category.key] ||= {};
    categories[problem.category.key][problem.id] = problem;
  }
}
Object.assign(categories.math, require('./candy-4130'));
Object.assign(categories.string, require('./message-4131'));
for (const p of Object.values(require('./lessons-4132-4139'))) categories[p.category.key][p.id] = p;
Object.assign(categories.hashmap, require('./digit-pairs-4140'));
Object.assign(categories.dp, require('./prime-differences-4141'));
Object.assign(categories['binary-search'], require('./balanced-splits-4142'));
Object.assign(categories.math, require('./pawn-moves-4143'));
Object.assign(categories.array, require('./extremum-ratios-4144'));
Object.assign(categories.hashmap, require('./equal-endpoints-4145'));
Object.assign(categories.dp, require('./switching-decay-4146'));
Object.assign(categories.array, require('./extremum-ratios-4147'));
Object.assign(categories.string, require('./character-score-4148'));
Object.assign(categories.array, require('./extremum-ratios-4149'));
Object.assign(categories.dp, require('./good-arrays-4150'));
Object.assign(categories.array, require('./extremum-ratios-4151'));
Object.assign(categories.dp, require('./switching-decay-4152'));
Object.assign(categories.math, require('./maximum-level-4153'));
Object.assign(categories.string, require('./permutation-difference-4154'));
Object.assign(categories.array, require('./and-gcd-4155'));
Object.assign(categories.array, require('./and-gcd-4156'));
const recent412x = require('./recent-4125-4129');
for (const problem of Object.values(recent412x)) categories[problem.category.key][problem.id] = problem;
Object.assign(categories.string, require('./valid-number-65'));
Object.assign(categories.sliding, require('./minimum-window-substring-76'));
Object.assign(categories.dp, require('./scramble-string-87'));
Object.assign(categories.greedy, require('./stock-iii-123'));
Object.assign(categories['binary-tree'], require('./maximum-path-sum-124'));
Object.assign(categories['binary-tree'], require('./preorder-traversal-144'));
Object.assign(categories['binary-tree'], require('./inorder-traversal-94'));
Object.assign(categories['binary-tree'], require('./postorder-traversal-145'));
Object.assign(categories['binary-tree'], require('./maximum-depth-104'));
Object.assign(categories['binary-tree'], require('./level-order-traversal-102'));
Object.assign(categories['binary-tree'], require('./level-order-bottom-107'));
Object.assign(categories['binary-tree'], require('./zigzag-level-order-103'));
Object.assign(categories['binary-tree'], require('./tree-replay-pictures'));
Object.assign(categories['binary-tree'], require('./root-path-pictures'));
Object.assign(categories.array, require('./count-servers-1267'));
const journeyPictures = require('./journey-pictures');
Object.assign(categories.graph, Object.fromEntries([499,2492,851,1197].map(id=>[id,journeyPictures[id]])));
Object.assign(categories['binary-tree'], {637:journeyPictures[637]});
const studyNativePictures = require('./study-native-pictures');
for (const [id, problem] of Object.entries(studyNativePictures)) {
  let replaced = false;
  for (const category of Object.values(categories)) if (Object.hasOwn(category, id)) {
    category[id] = problem;
    replaced = true;
  }
  if (!replaced) categories.graph[id] = problem;
}
Object.assign(categories['union-find'], require('./provinces-547'));
Object.assign(categories.array, {396: require('./numerical-lessons')[396]});
Object.assign(categories.bitmask, {1521: require('./numerical-lessons')[1521]});
Object.assign(categories.design, require('./sparse-vector-pictures-1570'));
Object.assign(categories.interview, require('./nearby-merchants-9009'));
Object.assign(categories.interview, require('./common-free-days-9031'));
Object.assign(categories.sliding, require('./minimum-positive-sum-3364'));
Object.assign(categories['binary-tree'], require('./tree-dfs-pictures'));

// Dedicated 1284 lesson supersedes the shared grid preview.
Object.assign(categories.graph, require('./minimum-flips-1284'));
Object.assign(categories.graph, require('./minimum-cost-grid-1368'));
Object.assign(categories.graph, require('./minimum-obstacle-removal-2290'));
Object.assign(categories.graph, require('./safe-walk-3286'));
Object.assign(categories.graph, require('./network-delay-time-743'));
Object.assign(categories.graph, require('./maximum-probability-1514'));
Object.assign(categories.graph, require('./minimum-weighted-subgraph-2203'));
Object.assign(categories.dp, require('./equal-subarrays-3505'));
Object.assign(categories.dp, require('./minimum-path-cost-2304'));
const healthGamePictures = require('./health-game-pictures');
Object.assign(categories.dp, {174: healthGamePictures[174]});
Object.assign(categories.dp, require('./grid-path-pictures'));
Object.assign(categories.dp, require('./odd-subarray-pictures-1524'));
Object.assign(categories.dp, require('./knight-probability-pictures-688'));
const requestedNodes = require('./requested-node-pictures');
Object.assign(categories.bst, {98: requestedNodes[98], 230: requestedNodes[230]});
Object.assign(categories['binary-tree'], {1448: requestedNodes[1448]});
Object.assign(categories.greedy, {2098: requestedNodes[2098]});
Object.assign(categories['union-find'], {952: requestedNodes[952]});
Object.assign(categories.hashmap, {359: requestedNodes[359]});
Object.assign(categories.string, {1055: requestedNodes[1055]});
const pathTripsPictures = require('./path-trips-pictures');
Object.assign(categories.graph, {2065: pathTripsPictures[2065]});
Object.assign(categories.greedy, {2087: pathTripsPictures[2087]});
Object.assign(categories.dp, {2510: pathTripsPictures[2510]});
Object.assign(categories.dp, require('./grid-choice-pictures'));
Object.assign(categories.dp, require('./dp-table-lessons'));
Object.assign(categories.dp, require('./reward-five-3181'));
Object.assign(categories.array, require('./rectangle-bound-363'));
for (const id of [523,525,974]) for (const category of Object.values(categories)) if (category[id]) category[id]=require('./prefix-collision-pictures').attach(category[id],id);
Object.assign(categories['monotonic-stack'], require('./prime-operations-pictures-2818'));
Object.assign(categories.math, require('./random-and-square-pictures'));
Object.assign(categories.math, require('./triangular-sum-2221'));
Object.assign(categories.string, require('./digit-sum-string-2243'));
Object.assign(categories.greedy, require('./candy-135'));
Object.assign(categories.greedy, {2214: healthGamePictures[2214]});
Object.assign(categories.math, require('./minimum-cost-required-items-3789'));
Object.assign(categories.graph, require('./time-room-pictures'), require('./shortest-graph-pictures'));
Object.assign(categories.graph, require('./frog-position-1377'));
Object.assign(categories.graph, require('./same-label-subtrees-1519'));

const windowDecisionPictures = require('./window-decision-pictures');
for (const id of windowDecisionPictures.ids) {
  const base = categories.sliding[id], picture = windowDecisionPictures.attach(id, base);
  for (let method = 2; method <= 7; method++) if (typeof base['builder' + method] === 'function') {
    const variant = windowDecisionPictures.attach(id, { ...base, builder: base['builder' + method] }).builder;
    picture['builder' + method] = (input, params = {}) => variant(input, { ...params, approach: String(method) });
  }
  categories.sliding[id] = picture;
}
categories['two-pointer'][283] = windowDecisionPictures.attach(283, categories['two-pointer'][283]);
categories['binary-search'][528] = require('./random-pick-three-528')(categories['binary-search'][528]);

// Complete the first hundred lessons using their existing algorithm categories.
for (const [id, problem] of Object.entries(require('./first-hundred-missing'))) {
  categories[problem.category.key][id] = problem;
}
// The remaining lessons in 100–2000 are executed through the shared source
// tracer, with domain-specific pictures selected by the catalog renderer.
const dpTreePictureBatch = {...require('./dp-tree-picture-batch'), ...require('./sum-queries-2569')};
for (const problem of Object.values(dpTreePictureBatch)) {
  const previous = Object.values(categories).map(category => category[problem.id]).find(Boolean);
  if (previous?.tags) problem.tags = previous.tags.map(tag => ({...tag}));
  let replaced = false;
  for (const category of Object.values(categories)) if (Object.hasOwn(category, problem.id)) {
    category[problem.id] = problem;
    replaced = true;
  }
  if (!replaced) {
    categories[problem.category.key] ||= {};
    categories[problem.category.key][problem.id] = problem;
  }
}
const catalogLessons = Object.assign({},
  require('./catalog-100-199'), require('./catalog-200-299'),
  require('./catalog-300-399'), require('./catalog-400-500'),
  require('./easy-500-599'), require('./easy-600-699'), require('./easy-700-799'),
  require('./easy-800-899'), require('./easy-900-1000'), require('./easy-1000-1099'),
  require('./easy-1100-1199'), require('./easy-1200-1299'), require('./easy-1300-1399'),
  require('./easy-1400-1500'), require('./easy-1501-1599'), require('./easy-1600-1699'),
  require('./easy-1700-1799'), require('./easy-1800-1899'), require('./easy-1900-2000'),
  require('./guided-2000-3000'), require('./guided-3000-4000'), require('./guided-4000-5000'), require('./mountain-array-4124'));
for (const [id, problem] of Object.entries(catalogLessons)) {
  const key = problem.category.key;
  if (!categories[key]) categories[key] = {};
  if (!Object.values(categories).some(category => Object.hasOwn(category, id))) categories[key][id] = problem;
}
categories.array[683] = require('./k-empty-slots-683')[683];
for (const [id, problem] of Object.entries(require('./structure-replay-pictures'))) {
  for (const category of Object.values(categories)) if (Object.hasOwn(category, id)) category[id] = problem;
}
for (const [id, problem] of Object.entries(require('./range-replay-lessons'))) {
  let replaced = false;
  for (const category of Object.values(categories)) if (Object.hasOwn(category, id)) {category[id] = problem; replaced = true;}
  if (!replaced) categories[problem.category.key][id] = problem;
}
const mathReplayUpgrade = require('./math-replay-lessons');
for (const id of [13,29,50,60,166,168,171,172,204]) {
  for (const category of Object.values(categories)) if (Object.hasOwn(category,id)) category[id]=mathReplayUpgrade(category[id]);
}
const SUPPORTED = {};
const CATEGORY_ORDER = {};
const { PREFIX_MAX_TAG, PREFIX_MAX_ROSTER, PREFIX_MAX_ORDER, PREFIX_MAX_ORDER_LABEL, PREFIX_MAX_GUIDE, prefixMaxSubTabs } = require('./prefix-max-catalog');
const DP_TAG = { key: "dp", vi: "Quy hoạch động", en: "Dynamic Programming" };
const { FENWICK_TREE_TAG, FENWICK_ROSTER, FENWICK_ORDER, FENWICK_ORDER_LABEL, FENWICK_GUIDE, fenwickSubTabs } = require('./fenwick-catalog');
const FREQUENCY_COUNT_TAG = { key: "frequency-count", vi: "Đếm tần suất", en: "Frequency Count" };
const TWO_POINTER_TAG = { key: "two-pointer", vi: "Hai con trỏ", en: "Two Pointers" };
const SEGMENT_TREE_TAG = { key: "segment-tree", vi: "Segment Tree", en: "Segment Tree" };
const FLOOD_FILL_TAG = { key: "flood-fill", vi: "Flood Fill", en: "Flood Fill" };
const FLOOD_FILL_ROSTER_RAW = [
  [733, "Flood Fill", "easy"],
  [200, "Number of Islands", "medium"],
  [695, "Max Area of Island", "medium"],
  [1254, "Number of Closed Islands", "medium"],
  [1020, "Number of Enclaves", "medium"],
  [130, "Surrounded Regions", "medium"],
  [417, "Pacific Atlantic Water Flow", "medium"],
  [994, "Rotting Oranges", "medium"],
  [1905, "Count Sub Islands", "medium"],
  [827, "Making A Large Island", "hard"],
  [934, "Shortest Bridge", "medium"],
  [1568, "Minimum Number of Days to Disconnect Island", "hard"],
  [463, "Island Perimeter", "easy"],
  [529, "Minesweeper", "medium"],
  [1034, "Coloring A Border", "medium"],
  [1162, "As Far from Land as Possible", "medium"],
  [1971, "Find if Path Exists in Graph", "easy"],
  [1992, "Find All Groups of Farmland", "medium"],
  [2658, "Maximum Number of Fish in a Grid", "medium"],
  [2812, "Find the Safest Path in a Grid", "medium"],
  [286, "Walls and Gates", "medium"],
  [305, "Number of Islands II", "hard"],
  [694, "Number of Distinct Islands", "medium"],
  [711, "Number of Distinct Islands II", "hard"],
  [489, "Robot Room Cleaner", "hard"],
  [3619, "Count Islands With Total Value Divisible by K", "medium"],
  [1559, "Detect Cycles in 2D Grid", "medium"],
  [542, "01 Matrix", "medium"],
  [1765, "Map of Highest Peak", "medium"],
  [329, "Longest Increasing Path in a Matrix", "hard"],
  [778, "Swim in Rising Water", "hard"],
  [407, "Trapping Rain Water II", "hard"],
  [864, "Shortest Path to Get All Keys", "hard"],
];
// Full Segment Tree study roster. Built problems receive the tag; unbuilt ones
// stay in the roster so the catalog can render them as dimmed placeholders.
// Format: [id, title, difficulty]
const SEGMENT_TREE_ROSTER_RAW = [
  [218, "The Skyline Problem", "hard"],
  [307, "Range Sum Query - Mutable", "medium"],
  [308, "Range Sum Query 2D - Mutable", "medium"],
  [315, "Count of Smaller Numbers After Self", "hard"],
  [327, "Count of Range Sum", "hard"],
  [406, "Queue Reconstruction by Height", "medium"],
  [493, "Reverse Pairs", "hard"],
  [673, "Number of Longest Increasing Subsequence", "medium"],
  [683, "K Empty Slots", "hard"],
  [699, "Falling Squares", "hard"],
  [715, "Range Module", "hard"],
  [729, "My Calendar I", "medium"],
  [731, "My Calendar II", "medium"],
  [732, "My Calendar III", "hard"],
  [850, "Rectangle Area II", "hard"],
  [1157, "Online Majority Element In Subarray", "hard"],
  [1395, "Count Number of Teams", "medium"],
  [1505, "Minimum Possible Integer After at Most K Adjacent Swaps On Digits", "hard"],
  [1521, "Find a Value of a Mysterious Function Closest to Target", "hard"],
  [1622, "Fancy Sequence", "hard"],
  [1649, "Create Sorted Array through Instructions", "hard"],
  [1687, "Delivering Boxes from Storage to Ports", "hard"],
  [2031, "Count Subarrays With More Ones Than Zeros", "medium"],
  [2080, "Range Frequency Queries", "medium"],
  [2158, "Amount of New Area Painted Each Day", "hard"],
  [2179, "Count Good Triplets in an Array", "hard"],
  [2213, "Longest Substring of One Repeating Character", "hard"],
  [2276, "Count Integers in Intervals", "hard"],
  [2286, "Booking Concert Tickets in Groups", "hard"],
  [2407, "Longest Increasing Subsequence II", "hard"],
  [2424, "Longest Uploaded Prefix", "medium"],
  [2426, "Number of Pairs Satisfying Inequality", "hard"],
  [2519, "Count the Number of K-Big Indices", "hard"],
  [2569, "Handling Sum Queries After Update", "hard"],
  [2659, "Make Array Empty", "hard"],
  [2736, "Maximum Sum Queries", "hard"],
  [2907, "Maximum Profitable Triplets With Increasing Prices I", "medium"],
  [2913, "Subarrays Distinct Element Sum of Squares I", "easy"],
  [2916, "Subarrays Distinct Element Sum of Squares II", "hard"],
  [2921, "Maximum Profitable Triplets With Increasing Prices II", "hard"],
  [2926, "Maximum Balanced Subsequence Sum", "hard"],
  [2940, "Find Building Where Alice and Bob Can Meet", "hard"],
  [3072, "Distribute Elements Into Two Arrays II", "hard"],
  [3109, "Find the Index of Permutation", "medium"],
  [3117, "Minimum Sum of Values by Dividing Array", "hard"],
  [3161, "Block Placement Queries", "hard"],
  [3165, "Maximum Sum of Subsequence With Non-adjacent Elements", "hard"],
  [3171, "Find Subarray With Bitwise OR Closest to K", "hard"],
  [3187, "Peaks in Array", "hard"],
  [3209, "Number of Subarrays With AND Value of K", "hard"],
  [3291, "Minimum Number of Valid Strings to Form Target I", "medium"],
  [3292, "Minimum Number of Valid Strings to Form Target II", "hard"],
  [3380, "Maximum Area Rectangle With Point Constraints I", "medium"],
  [3382, "Maximum Area Rectangle With Point Constraints II", "hard"],
  [3410, "Maximize Subarray Sum After Removing All Occurrences of One Element", "hard"],
  [3420, "Count Non-Decreasing Subarrays After K Operations", "hard"],
  [3454, "Separate Squares II", "hard"],
  [3477, "Fruits Into Baskets II", "easy"],
  [3479, "Fruits Into Baskets III", "medium"],
  [3480, "Maximize Subarrays After Removing One Conflicting Pair", "hard"],
  [3501, "Maximize Active Section with Trade II", "hard"],
  [3515, "Shortest Path in a Weighted Tree", "hard"],
  [3520, "Minimum Threshold for Inversion Pairs Count", "medium"],
  [3525, "Find X Value of Array II", "hard"],
  [3569, "Maximize Count of Distinct Primes After Split", "hard"],
  [3605, "Minimum Stability Factor of Array", "hard"],
  [3624, "Number of Integers With Popcount-Depth Equal to K II", "hard"],
  [3691, "Maximum Total Subarray Value II", "hard"],
  [3719, "Longest Balanced Subarray I", "medium"],
  [3721, "Longest Balanced Subarray II", "hard"],
  [3737, "Count Subarrays With Majority Element I", "medium"],
  [3739, "Count Subarrays With Majority Element II", "hard"],
  [3762, "Minimum Operations to Equalize Subarrays", "hard"],
  [3768, "Minimum Inversion Count in Subarrays of Fixed Length", "hard"],
  [3777, "Minimum Deletions to Make Alternating Substring", "hard"],
  [3841, "Palindromic Path Queries in a Tree", "hard"],
  [3901, "Good Subsequence Queries", "hard"],
  [3915, "Maximum Sum of Alternating Subsequence With Distance at Least K", "hard"],
  [3930, "Power Update After K-th Largest Insertion II", "hard"],
  [3935, "Power Update After K-th Largest Insertion I", "medium"],
  [4011, "Count Subarrays With Even Odd Ratio I", "medium"],
  [4013, "Count Subarrays With Even Odd Ratio II", "hard"],
  [4017, "Peaks in Array II", "hard"],
  [4033, "Valid K-Unique Subarrays I", "hard"],
  [4042, "Valid K-Unique Subarrays II", "hard"],
  [4051, "Count Subarrays with Distant Sums", "hard"],
  [4055, "Count Shadow Pairs II", "hard"],
];
const SEGMENT_TREE_IDS = new Set(SEGMENT_TREE_ROSTER_RAW.map(([id]) => id));
const TOPOLOGICAL_SORT_TAG = { key: "topological-sort", vi: "Topological Sort", en: "Topological Sort" };
// Full requested study roster. Built problems receive the tag; unbuilt ones
// remain in the roster so the catalog can render them as dimmed placeholders.
const TOPOLOGICAL_SORT_ROSTER_RAW = [
  [207, "Course Schedule", "medium"],
  [210, "Course Schedule II", "medium"],
  [269, "Alien Dictionary", "hard"],
  [310, "Minimum Height Trees", "medium"],
  [329, "Longest Increasing Path in a Matrix", "hard"],
  [444, "Sequence Reconstruction", "medium"],
  [631, "Design Excel Sum Formula", "hard"],
  [802, "Find Eventual Safe States", "medium"],
  [851, "Loud and Rich", "medium"],
  [913, "Cat and Mouse", "hard"],
  [1059, "All Paths from Source Lead to Destination", "medium"],
  [1136, "Parallel Courses", "medium"],
  [1203, "Sort Items by Groups Respecting Dependencies", "hard"],
  [1245, "Tree Diameter", "medium"],
  [1462, "Course Schedule IV", "medium"],
  [1591, "Strange Printer II", "hard"],
  [1632, "Rank Transform of a Matrix", "hard"],
  [1728, "Cat and Mouse II", "hard"],
  [1786, "Number of Restricted Paths From First to Last Node", "medium"],
  [1857, "Largest Color Value in a Directed Graph", "hard"],
  [1916, "Count Ways to Build Rooms in an Ant Colony", "hard"],
  [1976, "Number of Ways to Arrive at Destination", "medium"],
  [2050, "Parallel Courses III", "hard"],
  [2115, "Find All Possible Recipes from Given Supplies", "medium"],
  [2127, "Maximum Employees to Be Invited to a Meeting", "hard"],
  [2192, "All Ancestors of a Node in a Directed Acyclic Graph", "medium"],
  [2204, "Distance to a Cycle in Undirected Graph", "hard"],
  [2246, "Longest Path With Different Adjacent Characters", "hard"],
  [2328, "Number of Increasing Paths in a Grid", "hard"],
  [2360, "Longest Cycle in a Graph", "hard"],
  [2371, "Minimize Maximum Value in a Grid", "hard"],
  [2392, "Build a Matrix With Conditions", "hard"],
  [2603, "Collect Coins in a Tree", "hard"],
  [2876, "Count Visited Nodes in a Directed Graph", "hard"],
  [3383, "Minimum Runes to Add to Cast Spell", "hard"],
  [3435, "Frequencies of Shortest Supersequences", "hard"],
  [3481, "Apply Substitutions", "medium"],
  [3530, "Maximum Profit from Valid Topological Order in DAG", "hard"],
  [3620, "Network Recovery Pathways", "hard"],
  [3812, "Minimum Edge Toggles on a Tree", "hard"],
];
const TOPOLOGICAL_SORT_IDS = new Set(TOPOLOGICAL_SORT_ROSTER_RAW.map(([id]) => id));
const MONOTONIC_STACK_TAG = { key: "monotonic-stack", vi: "Monotonic Stack", en: "Monotonic Stack" };
const MONOTONIC_STACK_IDS = new Set([
  496, 1475, 316, 402, 456, 503, 581, 654, 739, 769, 853, 901, 907, 962,
  1008, 1019, 1081, 1124, 1130, 1504, 1574, 1673, 1856, 1996, 2104, 2289,
  2487, 2865, 2866, 255, 1762, 1950, 2282, 2297, 2345, 2832, 2863, 42,
  84, 85, 321, 768, 975, 1526, 1776, 1793, 1944, 2281, 2334, 2454, 2617,
  2736, 2818, 2940, 2945, 1063, 2030, 2355,
  3113, 3205, 3221, 3359, 3430,
]);
const BITMASK_TAG = { key: "bitmask", vi: "Bitmask", en: "Bitmask" };
const BITMASK_IDS = new Set([
  78, 136, 191, 231, 268, 318, 338, 461, 476, 526, 693, 698, 868,
  1125, 1342, 1799, 1879, 2220,
]);
const KNAPSACK_TAG = { key: "0-1-knapsack", vi: "Balo 0/1", en: "0/1 Knapsack" };
// Problems with a built visualization that belong to the 0/1 Knapsack pattern.
// Add more IDs here as new visualizations are built.
const KNAPSACK_IDS = new Set([
  // Nhóm A — kinh điển
  416,  // Partition Equal Subset Sum
  494,  // Target Sum
  474,  // Ones and Zeroes
  1049, // Last Stone Weight II
  2915, // Length of the Longest Subsequence That Sums to Target
  2291, // Maximum Profit From Trading Stocks
  // Nhóm B — Subset / Counting / Partition
  698,  // Partition to K Equal Sum Subsets
  2518, // Number of Great Partitions
  879,  // Profitable Schemes
  2585, // Number of Ways to Earn Points
  // Nhóm C — biến thể nâng cao
  2218, // Maximum Value of K Coins From Piles
  473,  // Matchsticks to Square
]);

// ─── Company tag ────────────────────────────────────────────────────────────
// One top-level "Company" group that the catalog renders with a sub-tab per
// company. Ids that are not implemented yet are simply skipped, so a list can
// be filled in ahead of the visualizations being built.
const COMPANY_TAG = { key: "company", vi: "Công ty", en: "Company" };
// Each roster entry is [id, title, difficulty]. Entries whose problem is not
// implemented yet are still listed — the catalog shows them greyed out so the
// full company list stays visible while visualizations are added over time.
const COMPANY_LISTS = {
  google: {
    key: "google",
    vi: "Google",
    en: "Google",
    roster: [
      [1293, "Shortest Path in a Grid with Obstacles Elimination", "hard"],
      [528, "Random Pick with Weight", "medium"],
      [1937, "Maximum Number of Points with Cost", "medium"],
      [777, "Swap Adjacent in LR String", "medium"],
      [778, "Swim in Rising Water", "hard"],
      [2812, "Find the Safest Path in a Grid", "medium"],
      [1283, "Find the Smallest Divisor Given a Threshold", "medium"],
      [1482, "Minimum Number of Days to Make m Bouquets", "medium"],
      [1552, "Magnetic Force Between Two Balls", "medium"],
      [539, "Minimum Time Difference", "medium"],
      [1055, "Shortest Way to Form String", "medium"],
      [2101, "Detonate the Maximum Bombs", "medium"],
      [1554, "Strings Differ by One Character", "medium"],
      [418, "Sentence Screen Fitting", "medium"],
      [419, "Battleships in a Board", "medium"],
      [552, "Student Attendance Record II", "hard"],
      [792, "Number of Matching Subsequences", "medium"],
      [900, "RLE Iterator", "medium"],
      [2096, "Step-By-Step Directions From a Binary Tree Node to Another", "medium"],
      [1105, "Filling Bookcase Shelves", "medium"],
      [2115, "Find All Possible Recipes from Given Supplies", "medium"],
      [1606, "Find Servers That Handled Most Number of Requests", "hard"],
      [2402, "Meeting Rooms III", "hard"],
      [2242, "Maximum Score of a Node Sequence", "hard"],
      [562, "Longest Line of Consecutive One in Matrix", "medium"],
      [1101, "The Earliest Moment When Everyone Become Friends", "medium"],
      [2416, "Sum of Prefix Scores of Strings", "hard"],
      [68, "Text Justification", "hard"],
      [818, "Race Car", "hard"],
      [1610, "Maximum Number of Visible Points", "hard"],
      [329, "Longest Increasing Path in a Matrix", "hard"],
      [2421, "Number of Good Paths", "hard"],
      [715, "Range Module", "hard"],
      [1996, "The Number of Weak Characters in the Game", "medium"],
      [1387, "Sort Integers by The Power Value", "medium"],
      [2135, "Count Words Obtained After Adding a Letter", "medium"],
      [729, "My Calendar I", "medium"],
      [2162, "Minimum Cost to Set Cooking Time", "medium"],
      [2013, "Detect Squares", "medium"],
      [2128, "Remove All Ones With Row and Column Flips", "medium"],
      [833, "Find And Replace in String", "medium"],
      [489, "Robot Room Cleaner", "hard"],
      [1146, "Snapshot Array", "medium"],
      [2018, "Check if Word Can Be Placed In Crossword", "medium"],
      [839, "Similar String Groups", "hard"],
      [359, "Logger Rate Limiter", "easy"],
      [2178, "Maximum Split of Positive Even Integers", "medium"],
      [843, "Guess the Word", "hard"],
      [1048, "Longest String Chain", "medium"],
      [366, "Find Leaves of Binary Tree", "medium"],
      [2034, "Stock Price Fluctuation", "medium"],
      [2172, "Maximum AND Sum of Array", "hard"],
      [2158, "Amount of New Area Painted Each Day", "hard"],
      [253, "Meeting Rooms II", "medium"],
      [834, "Sum of Distances in Tree", "hard"],
      [2846, "Minimum Edge Weight Equilibrium Queries in a Tree", "hard"],
      [1915, "Number of Wonderful Substrings", "medium"],
      [2386, "Find the K-Sum of an Array", "hard"],
      [9005, "Next Word Predictor", "medium"],
      [9006, "Graph BFS Shortest Path", "medium"],
      [921, "Minimum Add to Make Parentheses Valid", "medium"],
    ],
  },
  microsoft: {
    key: "microsoft",
    vi: "Microsoft",
    en: "Microsoft",
    roster: [
      [1570, "Dot Product of Two Sparse Vectors", "medium"],
      [9006, "Graph BFS Shortest Path", "medium"],
      [1, "Two Sum", "easy"],
      [167, "Two Sum II - Input Array Is Sorted", "medium"],
    ],
  },
  apple: {
    key: "apple",
    vi: "Apple",
    en: "Apple",
    roster: [
      [208, "Implement Trie (Prefix Tree)", "medium"],
      [9011, "On-Disk Key-Value Store", "medium"],
      [9012, "Vending Machine Change", "medium"],
      [9013, "Perfect-Square Arrangement", "hard"],
    ],
  },
  netflix: {
    key: "netflix",
    vi: "Netflix",
    en: "Netflix",
    roster: [
      [9014, "Loyal Customers from Daily Logs", "medium"],
      [9015, "Interval Overlap Counter", "medium"],
      [9016, "Movie-History Friends", "hard"],
      [9017, "Ad Promotion Metrics System", "hard"],
    ],
  },
};

for (const [catKey, mod] of Object.entries(categories)) {
  const { __meta, ...problems } = mod;
  Object.assign(SUPPORTED, problems);
  if (__meta) {
    CATEGORY_ORDER[catKey] = __meta;
    if (__meta.extraCategories) {
      Object.assign(CATEGORY_ORDER, __meta.extraCategories);
    }
  }
}

require('./sweep-study-path').registerSweepStudyPath(SUPPORTED, CATEGORY_ORDER);

// Include only techniques shown in the lesson, not every possible alternative solution.
const differenceArray = { key: "difference-array", vi: "Mảng hiệu", en: "Difference Array" };
const differenceArrayIds = [
  // Mark both ends of each range, then accumulate.
  370, 1094, 1109, 1589, 1674, 1854, 1893, 2237, 2381, 2848, 3009, 3355, 3356, 3529, 3964, 4008,
  // Sparse coordinates with signed changes.
  1943, 2015, 2021, 3346, 3347, 3453,
  // Start immediately, cancel at the far end (including XOR).
  995, 2772, 3362,
  // Count the starts of range operations from adjacent differences.
  1526, 3229,
  // Four corners, Fenwick trees over differences, and multiplicative differences.
  2536, 3888, 2916, 3515, 3655,
];
for (const id of differenceArrayIds) {
  const problem = SUPPORTED[id];
  const tags = problem.tags || [];
  if (!tags.some(tag => tag.key === differenceArray.key)) problem.tags = [...tags, differenceArray];
}

for (const { id } of PREFIX_MAX_ROSTER) {
  const problem = SUPPORTED[id];
  if (!problem) continue;
  const tags = Array.isArray(problem.tags) ? problem.tags : [];
  if (!tags.some(tag => tag && tag.key === PREFIX_MAX_TAG.key)) problem.tags = [...tags, PREFIX_MAX_TAG];
}
CATEGORY_ORDER[PREFIX_MAX_TAG.key] = { order: PREFIX_MAX_ORDER, label: PREFIX_MAX_ORDER_LABEL, guide: PREFIX_MAX_GUIDE };
const PREFIX_MAX_SUBTABS = prefixMaxSubTabs(SUPPORTED);

for (const { id } of FENWICK_ROSTER) {
  const problem = SUPPORTED[id];
  if (!problem) continue;
  const tags = Array.isArray(problem.tags) ? problem.tags : [];
  if (!tags.some(tag => tag && tag.key === FENWICK_TREE_TAG.key)) problem.tags = [...tags, FENWICK_TREE_TAG];
}
CATEGORY_ORDER[FENWICK_TREE_TAG.key] = { order:FENWICK_ORDER, label:FENWICK_ORDER_LABEL, guide:FENWICK_GUIDE };

for (const id of MONOTONIC_STACK_IDS) {
  const problem = SUPPORTED[id];
  if (!problem) continue;
  const tags = Array.isArray(problem.tags) ? problem.tags : [];
  if (!tags.some((tag) => tag && tag.key === MONOTONIC_STACK_TAG.key)) {
    problem.tags = [...tags, MONOTONIC_STACK_TAG];
  }
}

for (const id of BITMASK_IDS) {
  const problem = SUPPORTED[id];
  if (!problem) continue;
  const tags = Array.isArray(problem.tags) ? problem.tags : [];
  if (!tags.some((tag) => tag && tag.key === BITMASK_TAG.key)) {
    problem.tags = [...tags, BITMASK_TAG];
  }
}

for (const id of KNAPSACK_IDS) {
  const problem = SUPPORTED[id];
  if (!problem) continue;
  const tags = Array.isArray(problem.tags) ? problem.tags : [];
  if (!tags.some((tag) => tag && tag.key === KNAPSACK_TAG.key)) {
    problem.tags = [...tags, KNAPSACK_TAG];
  }
}

for (const id of SEGMENT_TREE_IDS) {
  const problem = SUPPORTED[id];
  if (!problem) continue;
  if (problem.category && problem.category.key === SEGMENT_TREE_TAG.key) continue;
  const tags = Array.isArray(problem.tags) ? problem.tags : [];
  if (!tags.some((tag) => tag && tag.key === SEGMENT_TREE_TAG.key)) {
    problem.tags = [...tags, SEGMENT_TREE_TAG];
  }
}

for (const id of TOPOLOGICAL_SORT_IDS) {
  const problem = SUPPORTED[id];
  if (!problem) continue;
  const tags = Array.isArray(problem.tags) ? problem.tags : [];
  if (!tags.some((tag) => tag && tag.key === TOPOLOGICAL_SORT_TAG.key)) {
    problem.tags = [...tags, TOPOLOGICAL_SORT_TAG];
  }
}

// Keep aliases from splitting one visible catalog label into multiple groups.
// These canonical topic objects keep aliases and translated labels from splitting groups.
for (const problem of Object.values(SUPPORTED)) {
  if (!problem || typeof problem !== "object") continue;
  if (problem.category && ["dp", "dynamic-programming"].includes(problem.category.key)) {
    problem.category = DP_TAG;
  }
  if (problem.category && ["fenwick", "fenwick-tree", "binary-indexed-tree"].includes(problem.category.key)) {
    problem.category = FENWICK_TREE_TAG;
  }
  if (problem.category && ["knapsack", "0-1-knapsack"].includes(problem.category.key)) {
    problem.category = KNAPSACK_TAG;
  }
  if (problem.category && ["frequency", "frequency-count"].includes(problem.category.key)) {
    problem.category = FREQUENCY_COUNT_TAG;
  }
  if (problem.category && ["two-pointer", "two-pointers"].includes(problem.category.key)) {
    problem.category = TWO_POINTER_TAG;
  }
  if (problem.category && problem.category.key === "segment-tree") {
    problem.category = SEGMENT_TREE_TAG;
  }
  if (!Array.isArray(problem.tags)) continue;
  const seenTagKeys = new Set();
  problem.tags = problem.tags
    .map((tag) => {
      if (tag && ["dp", "dynamic-programming"].includes(tag.key)) return DP_TAG;
      if (tag && ["fenwick", "fenwick-tree", "binary-indexed-tree"].includes(tag.key)) return FENWICK_TREE_TAG;
      if (tag && ["knapsack", "0-1-knapsack"].includes(tag.key)) return KNAPSACK_TAG;
      if (tag && ["frequency", "frequency-count"].includes(tag.key)) return FREQUENCY_COUNT_TAG;
      if (tag && ["two-pointer", "two-pointers"].includes(tag.key)) return TWO_POINTER_TAG;
      if (tag && tag.key === "segment-tree") return SEGMENT_TREE_TAG;
      if (tag && tag.key === "topological-sort") return TOPOLOGICAL_SORT_TAG;
      return tag;
    })
    .filter((tag) => {
      if (!tag || !tag.key || seenTagKeys.has(tag.key)) return false;
      seenTagKeys.add(tag.key);
      return true;
    });
}

for (const [id] of FLOOD_FILL_ROSTER_RAW) {
  const problem = SUPPORTED[id];
  if (!problem) continue;
  const tags = Array.isArray(problem.tags) ? problem.tags : [];
  if (!tags.some((tag) => tag && tag.key === FLOOD_FILL_TAG.key)) {
    problem.tags = [...tags, FLOOD_FILL_TAG];
  }
}

CATEGORY_ORDER[FLOOD_FILL_TAG.key] = {
  ...CATEGORY_ORDER[FLOOD_FILL_TAG.key],
  order: FLOOD_FILL_ROSTER_RAW.map(([id]) => id),
  label: { vi: "Lộ trình Flood Fill", en: "Flood Fill learning path" },
};

const FLOOD_FILL_SUBTABS = [
  {
    key: "all",
    vi: "Tất cả",
    en: "All",
    roster: FLOOD_FILL_ROSTER_RAW.map(([id, title, difficulty]) => ({
      id,
      title,
      difficulty,
      available: Boolean(SUPPORTED[id]),
    })),
  },
];

// COMPANY_SUBTABS carries the full roster (including not-yet-built problems) so
// the catalog can render the complete company list.
const COMPANY_SUBTABS = Object.values(COMPANY_LISTS).map((list) => ({
  key: list.key,
  vi: list.vi,
  en: list.en,
  roster: list.roster.map(([id, title, difficulty]) => ({
    id,
    title,
    difficulty,
    available: Boolean(SUPPORTED[id]),
  })),
}));

// Only a `companies` list is attached to each problem. The company axis is
// deliberately kept OUT of `problem.tags`: tags describe the algorithm, and
// mixing "Google" in there both pollutes the tag chips shown on a problem and
// makes every "these are this problem's tags" assertion depend on which company
// rosters happen to mention it. server.js builds the Company group from
// COMPANY_SUBTABS instead.
for (const list of Object.values(COMPANY_LISTS)) {
  for (const [id] of list.roster) {
    const problem = SUPPORTED[id];
    if (!problem) continue;
    const companies = Array.isArray(problem.companies) ? problem.companies : [];
    if (!companies.includes(list.key)) problem.companies = [...companies, list.key];
  }
}

// ─── 0/1 Knapsack learning path ──────────────────────────────────────────────
// 24 problems ordered from the core take/skip recurrence through counting,
// grouped choices, richer partition states, and advanced optimizations.
// Entries whose id is not in SUPPORTED still appear as dimmed catalog chips.
// Format: [id, title, difficulty]
const KNAPSACK_ROSTER_RAW = [
  // Stage 1 — Core one-dimensional take/skip
  [416,  "Partition Equal Subset Sum",                                      "medium"],
  [1049, "Last Stone Weight II",                                             "medium"],
  [494,  "Target Sum",                                                       "medium"],
  [2915, "Length of the Longest Subsequence That Sums to Target",           "medium"],
  // Stage 2 — Counting and extra dimensions
  [474,  "Ones and Zeroes",                                                  "medium"],
  [2787, "Ways to Express an Integer as Sum of Powers",                     "medium"],
  [879,  "Profitable Schemes",                                              "hard"],
  [2518, "Number of Great Partitions",                                      "hard"],
  [2585, "Number of Ways to Earn Points",                                   "hard"],
  // Stage 3 — Bounded and grouped choices
  [1774, "Closest Dessert Cost",                                            "medium"],
  [2291, "Maximum Profit From Trading Stocks",                              "medium"],
  [2218, "Maximum Value of K Coins From Piles",                            "hard"],
  [1981, "Minimize the Difference Between Target and Chosen Elements",      "medium"],
  [3333, "Find the Original Typed String II",                               "hard"],
  // Stage 4 — Richer partition state
  [473,  "Matchsticks to Square",                                           "medium"],
  [698,  "Partition to K Equal Sum Subsets",                                "medium"],
  [805,  "Split Array With Same Average",                                   "hard"],
  [956,  "Tallest Billboard",                                               "hard"],
  // Stage 5 — Advanced optimization
  [2742, "Painting the Walls",                                              "hard"],
  [3082, "Find the Sum of the Power of All Subsequences",                   "hard"],
  [3180, "Maximum Total Reward Using Operations I",                         "medium"],
  [3181, "Maximum Total Reward Using Operations II",                        "hard"],
  [1755, "Closest Subsequence Sum",                                         "hard"],
  [2035, "Partition Array Into Two Arrays to Minimize Sum Difference",      "hard"],
];

const KNAPSACK_ORDER_LABEL = {
  vi: "Lộ trình 0/1 Knapsack: nền tảng → đếm & nhiều chiều → lựa chọn theo nhóm → partition → tối ưu nâng cao",
  en: "0/1 Knapsack path: foundations → counting & dimensions → grouped choices → partition → advanced optimization",
};

const KNAPSACK_GUIDE = {
  vi: {
    intro:
      "Học theo 24 bài dưới đây. Trước tiên hãy thuộc invariant cốt lõi: mỗi món chỉ được dùng tối đa một lần, nên khi tối ưu DP theo capacity phải duyệt capacity từ lớn xuống nhỏ. Sau đó mới mở rộng state, số cách chọn và kỹ thuật tối ưu.",
    patterns: [
      { id: 416, name: "Partition Equal Subset Sum", pattern: "Boolean subset sum · nền tảng" },
      { id: 1049, name: "Last Stone Weight II", pattern: "Subset gần total / 2 nhất" },
      { id: 494, name: "Target Sum", pattern: "Biến đổi dấu ± thành đếm subset" },
      { id: 2915, name: "Longest Subsequence That Sums to Target", pattern: "Exact sum · tối đa số món" },
      { id: 474, name: "Ones and Zeroes", pattern: "0/1 Knapsack hai capacity" },
      { id: 2787, name: "Ways to Express an Integer as Sum of Powers", pattern: "Đếm subset với item sinh trước" },
      { id: 879, name: "Profitable Schemes", pattern: "Hai chiều · profit được cap" },
      { id: 2518, name: "Number of Great Partitions", pattern: "Đếm phần bù của partition xấu" },
      { id: 2585, name: "Number of Ways to Earn Points", pattern: "Bounded knapsack · đếm cách" },
      { id: 1774, name: "Closest Dessert Cost", pattern: "Mỗi item dùng 0/1/2 lần" },
      { id: 2291, name: "Maximum Profit From Trading Stocks", pattern: "Budget → tối đa profit" },
      { id: 2218, name: "Maximum Value of K Coins From Piles", pattern: "Group knapsack · chọn prefix" },
      { id: 1981, name: "Minimize the Difference", pattern: "Chọn đúng một item mỗi hàng" },
      { id: 3333, name: "Find the Original Typed String II", pattern: "Bounded choices + prefix sum" },
      { id: 473, name: "Matchsticks to Square", pattern: "Partition thành 4 bucket" },
      { id: 698, name: "Partition to K Equal Sum Subsets", pattern: "Partition k bucket · memo/bitmask" },
      { id: 805, name: "Split Array With Same Average", pattern: "Subset theo cả count và sum" },
      { id: 956, name: "Tallest Billboard", pattern: "DP theo hiệu hai phía" },
      { id: 2742, name: "Painting the Walls", pattern: "Đổi bài toán thành capacity được bù" },
      { id: 3082, name: "Sum of the Power of All Subsequences", pattern: "Contribution DP + combinatorics" },
      { id: 3180, name: "Maximum Total Reward I", pattern: "Reachability có điều kiện" },
      { id: 3181, name: "Maximum Total Reward II", pattern: "Bitset-optimized reachability" },
      { id: 1755, name: "Closest Subsequence Sum", pattern: "Meet-in-the-middle subset sums" },
      { id: 2035, name: "Partition Array Into Two Arrays", pattern: "Meet-in-the-middle theo cardinality" },
    ],
    stages: [
      {
        title: "Giai đoạn 1 — Thuộc công thức Take / Skip",
        description: "Tự viết được dp[s] dạng boolean, max và count; giải thích vì sao vòng capacity phải chạy giảm dần để không dùng lại cùng một item.",
        problems: [416, 1049, 494, 2915],
      },
      {
        title: "Giai đoạn 2 — Đếm cách và mở rộng chiều",
        description: "Thêm capacity thứ hai, state profit bị cap và số lượng mỗi loại; phân biệt boolean DP, optimization DP và counting DP.",
        problems: [474, 2787, 879, 2518, 2585],
      },
      {
        title: "Giai đoạn 3 — Bounded và Group Knapsack",
        description: "Mỗi nhóm có nhiều lựa chọn nhưng chỉ được chốt một phương án: 0/1/2 món, một giao dịch, một prefix hoặc đúng một phần tử mỗi hàng.",
        problems: [1774, 2291, 2218, 1981, 3333],
      },
      {
        title: "Giai đoạn 4 — Partition với state giàu hơn",
        description: "State không còn chỉ là một tổng: theo dõi bucket, số phần tử đã chọn hoặc chênh lệch giữa hai phía.",
        problems: [473, 698, 805, 956],
      },
      {
        title: "Giai đoạn 5 — Tối ưu hóa nâng cao",
        description: "Học biến đổi capacity, contribution DP, bitset và meet-in-the-middle khi tổng hoặc n vượt giới hạn của DP cổ điển.",
        problems: [2742, 3082, 3180, 3181, 1755, 2035],
      },
    ],
    conclusion:
      "Sau lộ trình này, bạn nên nhận ra bốn câu hỏi trước khi code: item dùng được mấy lần, state cần lưu gì, thứ tự duyệt capacity ra sao, và constraint có buộc dùng bitset hoặc meet-in-the-middle hay không.",
  },
  en: {
    intro:
      "Work through these 24 problems in order. First internalize the core invariant: each item may be used at most once, so a space-optimized capacity loop must run from high to low. Then extend the state, count choices, and learn the major optimizations.",
    patterns: [
      { id: 416, name: "Partition Equal Subset Sum", pattern: "Boolean subset sum · foundation" },
      { id: 1049, name: "Last Stone Weight II", pattern: "Subset closest to total / 2" },
      { id: 494, name: "Target Sum", pattern: "Transform ± signs into subset counting" },
      { id: 2915, name: "Longest Subsequence That Sums to Target", pattern: "Exact sum · maximize item count" },
      { id: 474, name: "Ones and Zeroes", pattern: "Two-capacity 0/1 Knapsack" },
      { id: 2787, name: "Ways to Express an Integer as Sum of Powers", pattern: "Count subsets of generated items" },
      { id: 879, name: "Profitable Schemes", pattern: "Two dimensions · capped profit" },
      { id: 2518, name: "Number of Great Partitions", pattern: "Count the complement of bad partitions" },
      { id: 2585, name: "Number of Ways to Earn Points", pattern: "Bounded knapsack · count ways" },
      { id: 1774, name: "Closest Dessert Cost", pattern: "Use each item zero, one, or two times" },
      { id: 2291, name: "Maximum Profit From Trading Stocks", pattern: "Budget → maximize profit" },
      { id: 2218, name: "Maximum Value of K Coins From Piles", pattern: "Group knapsack · choose a prefix" },
      { id: 1981, name: "Minimize the Difference", pattern: "Choose exactly one item per row" },
      { id: 3333, name: "Find the Original Typed String II", pattern: "Bounded choices + prefix sums" },
      { id: 473, name: "Matchsticks to Square", pattern: "Partition into four buckets" },
      { id: 698, name: "Partition to K Equal Sum Subsets", pattern: "K buckets · memo/bitmask" },
      { id: 805, name: "Split Array With Same Average", pattern: "Subset by both count and sum" },
      { id: 956, name: "Tallest Billboard", pattern: "DP on the difference between sides" },
      { id: 2742, name: "Painting the Walls", pattern: "Transform into compensated capacity" },
      { id: 3082, name: "Sum of the Power of All Subsequences", pattern: "Contribution DP + combinatorics" },
      { id: 3180, name: "Maximum Total Reward I", pattern: "Conditional reachability" },
      { id: 3181, name: "Maximum Total Reward II", pattern: "Bitset-optimized reachability" },
      { id: 1755, name: "Closest Subsequence Sum", pattern: "Meet-in-the-middle subset sums" },
      { id: 2035, name: "Partition Array Into Two Arrays", pattern: "Meet-in-the-middle by cardinality" },
    ],
    stages: [
      {
        title: "Stage 1 — Master the Take / Skip recurrence",
        description: "Write boolean, maximum, and counting forms of dp[s], and explain why capacity runs backward to avoid reusing the current item.",
        problems: [416, 1049, 494, 2915],
      },
      {
        title: "Stage 2 — Count ways and add dimensions",
        description: "Add a second capacity, capped profit, and bounded quantities; distinguish feasibility, optimization, and counting DP.",
        problems: [474, 2787, 879, 2518, 2585],
      },
      {
        title: "Stage 3 — Bounded and Group Knapsack",
        description: "A group offers several choices but only one decision is committed: zero/one/two items, one trade, one prefix, or one value per row.",
        problems: [1774, 2291, 2218, 1981, 3333],
      },
      {
        title: "Stage 4 — Partition with richer state",
        description: "The state is no longer only a sum: track buckets, selected cardinality, or the difference between two sides.",
        problems: [473, 698, 805, 956],
      },
      {
        title: "Stage 5 — Advanced optimization",
        description: "Learn capacity transformations, contribution DP, bitsets, and meet-in-the-middle when classic pseudo-polynomial DP no longer fits.",
        problems: [2742, 3082, 3180, 3181, 1755, 2035],
      },
    ],
    conclusion:
      "After this path, ask four questions before coding: how often may each item be used, what must the state remember, which direction should capacity iterate, and do the constraints require a bitset or meet-in-the-middle approach?",
  },
};

// Single "All" tab — same shape as COMPANY_SUBTABS so server.js / app-core.js
// can reuse the same subTabs rendering path.
const KNAPSACK_SUBTABS = [
  {
    key: "all",
    vi: "Tất cả",
    en: "All",
    roster: KNAPSACK_ROSTER_RAW.map(([id, title, difficulty]) => ({
      id,
      title,
      difficulty,
      available: Boolean(SUPPORTED[id]),
    })),
  },
];

const TOPOLOGICAL_SORT_SUBTABS = [
  {
    key: "all",
    vi: "Tất cả",
    en: "All",
    roster: TOPOLOGICAL_SORT_ROSTER_RAW.map(([id, title, difficulty]) => ({
      id,
      title,
      difficulty,
      available: Boolean(SUPPORTED[id]),
    })),
  },
];

const SEGMENT_TREE_SUBTABS = [
  {
    key: "all",
    vi: "Tất cả",
    en: "All",
    roster: SEGMENT_TREE_ROSTER_RAW.map(([id, title, difficulty]) => ({
      id,
      title,
      difficulty,
      available: Boolean(SUPPORTED[id]),
    })),
  },
];

const FENWICK_TREE_SUBTABS = fenwickSubTabs(SUPPORTED);

module.exports = {
  SUPPORTED,
  CATEGORY_ORDER,
  FLOOD_FILL_SUBTABS,
  FLOOD_FILL_TAG,
  PREFIX_MAX_TAG,
  PREFIX_MAX_SUBTABS,
  FENWICK_TREE_TAG,
  FENWICK_TREE_SUBTABS,
  COMPANY_SUBTABS,
  COMPANY_TAG,
  KNAPSACK_SUBTABS,
  KNAPSACK_TAG,
  KNAPSACK_ORDER_LABEL,
  KNAPSACK_GUIDE,
  SEGMENT_TREE_SUBTABS,
  SEGMENT_TREE_TAG,
  TOPOLOGICAL_SORT_SUBTABS,
  TOPOLOGICAL_SORT_TAG,
};
