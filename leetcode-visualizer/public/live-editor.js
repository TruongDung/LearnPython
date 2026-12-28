"use strict";

// Python harness shared by Practice and the sample audit.
const TRACER_PY = `
import sys, json, math, heapq, io, contextlib, collections, bisect, functools, itertools
from collections import Counter, defaultdict, deque
from typing import List, Optional, Dict, Set, Tuple
from functools import cache, lru_cache
from bisect import bisect_left, bisect_right
from itertools import accumulate
from math import gcd

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

    def __repr__(self):
        return f"TreeNode(val={self.val})"

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

    def __repr__(self):
        return f"ListNode(val={self.val})"

class Node:
    def __init__(self, val=0, next=None, random=None, child=None, neighbors=None, left=None, right=None, parent=None):
        self.val = val
        self.next = next
        self.random = random
        self.child = child
        self.neighbors = neighbors if neighbors is not None else []
        self.left = left
        self.right = right
        self.parent = parent

    def __repr__(self):
        return f"Node(val={self.val})"

class CategoryHandler:
    def __init__(self, categories):
        if not isinstance(categories, list) or not 1 <= len(categories) <= 100 or any(type(value) is not int for value in categories):
            raise ValueError("CategoryHandler requires 1..100 integer labels.")
        self._categories = tuple(categories)

    def haveSameCategory(self, left, right):
        if any(type(index) is not int or not 0 <= index < len(self._categories) for index in (left, right)):
            raise ValueError("CategoryHandler indices must be in [0, n).")
        return self._categories[left] == self._categories[right]

    def __repr__(self):
        return f"CategoryHandler({len(self._categories)} hidden items)"

class HtmlParser:
    def __init__(self, edges):
        self.graph = defaultdict(list)
        for source, target in edges:
            self.graph[source].append(target)

    def getUrls(self, url):
        return self.graph.get(url, [])

class Employee:
    def __init__(self, id, importance, subordinates):
        self.id = id
        self.importance = importance
        self.subordinates = subordinates

    def __repr__(self):
        return f"Employee(id={self.id}, importance={self.importance})"

def __viz_build_list(values):
    dummy = ListNode()
    tail = dummy
    for item in values:
        tail.next = ListNode(item)
        tail = tail.next
    return dummy.next

def __viz_build_tree(values):
    if not values or values[0] is None:
        return None, []
    root = TreeNode(values[0])
    nodes = [root]
    queue = deque([root])
    index = 1
    while queue and index < len(values):
        parent = queue.popleft()
        if index < len(values) and values[index] is not None:
            parent.left = TreeNode(values[index])
            nodes.append(parent.left)
            queue.append(parent.left)
        index += 1
        if index < len(values) and values[index] is not None:
            parent.right = TreeNode(values[index])
            nodes.append(parent.right)
            queue.append(parent.right)
        index += 1
    return root, nodes

def __viz_build_node_tree(values, with_parent=False):
    if not values or values[0] is None:
        return None, []
    root = Node(values[0])
    nodes = [root]
    queue = deque([root])
    index = 1
    while queue and index < len(values):
        parent = queue.popleft()
        if index < len(values) and values[index] is not None:
            parent.left = Node(values[index], parent=parent if with_parent else None)
            nodes.append(parent.left)
            queue.append(parent.left)
        index += 1
        if index < len(values) and values[index] is not None:
            parent.right = Node(values[index], parent=parent if with_parent else None)
            nodes.append(parent.right)
            queue.append(parent.right)
        index += 1
    return root, nodes

def __viz_materialize(value, context=None, namespace=None):
    """Convert JSON-safe live arguments into LeetCode helper objects."""
    if context is None:
        context = {}
    if namespace is None:
        namespace = globals()
    if isinstance(value, dict) and value.get("__viz_type") == "master":
        class Master:
            found = None
            def guess(self, word):
                if word not in value["words"]:
                    return -1
                if word == value["secret"]:
                    self.found = word
                return sum(a == b for a, b in zip(word, value["secret"]))
        return Master()
    if isinstance(value, dict) and value.get("__viz_type") == "binary_tree":
        values = value.get("values", [])
        root, nodes = __viz_build_tree(values)
        context["tree:" + value.get("tree_id", "root")] = (root, nodes)
        return root
    if isinstance(value, dict) and value.get("__viz_type") == "binary_tree_next":
        root, nodes = __viz_build_node_tree(value.get("values", []))
        context["tree:" + value.get("tree_id", "root")] = (root, nodes)
        return root
    if isinstance(value, dict) and value.get("__viz_type") in ("binary_tree_ref", "binary_tree_refs"):
        _root, nodes = context.get("tree:" + value.get("tree_id", "root"), (None, []))
        wanted = value.get("values", []) if value.get("__viz_type") == "binary_tree_refs" else [value.get("value")]
        matches = []
        for target in wanted:
            matches.append(next((node for node in nodes if node.val == target), None))
        return matches if value.get("__viz_type") == "binary_tree_refs" else matches[0]
    if isinstance(value, dict) and value.get("__viz_type") == "linked_list":
        head = __viz_build_list(value.get("values", []))
        if "pos" in value:
            nodes = [head] if head else []
            while nodes and nodes[-1].next:
                nodes.append(nodes[-1].next)
            if nodes and value["pos"] >= 0:
                nodes[-1].next = nodes[value["pos"]]
            context["cycle_nodes"] = nodes
        return head
    if isinstance(value, dict) and value.get("__viz_type") == "employee_list":
        employees = []
        for entry in value.get("values", []):
            if isinstance(entry, dict):
                employees.append(Employee(entry.get("id"), entry.get("importance"), list(entry.get("subordinates", []))))
            else:
                employees.append(Employee(entry[0], entry[1], list(entry[2])))
        return employees
    if isinstance(value, dict) and value.get("__viz_type") == "graph_node":
        nodes = {index: Node(index) for index in range(1, value.get("n", 0) + 1)}
        for left, right in value.get("edges", []):
            nodes[left].neighbors.append(nodes[right])
            nodes[right].neighbors.append(nodes[left])
        return nodes.get(value.get("start"))
    if isinstance(value, dict) and value.get("__viz_type") == "random_list":
        entries = value.get("entries", [])
        nodes = [Node(entry[0]) for entry in entries]
        for index, node in enumerate(nodes):
            node.next = nodes[index + 1] if index + 1 < len(nodes) else None
            random_index = entries[index][1]
            node.random = nodes[random_index] if 0 <= random_index < len(nodes) else None
        return nodes[0] if nodes else None
    if isinstance(value, dict) and value.get("__viz_type") == "multilevel_list":
        def make_chain(values):
            nodes = [Node(item) for item in values]
            for index, node in enumerate(nodes):
                node.prev = nodes[index - 1] if index else None
                node.next = nodes[index + 1] if index + 1 < len(nodes) else None
            return nodes
        top = make_chain(value.get("values", []))
        by_value = {node.val: node for node in top}
        for group in str(value.get("children", "")).split(";"):
            if not group or ":" not in group:
                continue
            parent_value, children_text = group.split(":", 1)
            children = make_chain([int(item) for item in children_text.split(",") if item])
            if children and int(parent_value) in by_value:
                by_value[int(parent_value)].child = children[0]
                by_value.update({node.val: node for node in children})
        return top[0] if top else None
    if isinstance(value, dict) and value.get("__viz_type") == "html_parser":
        return HtmlParser(value.get("edges", []))
    if isinstance(value, dict) and value.get("__viz_type") == "category_handler":
        return CategoryHandler(value.get("categories", []))
    if isinstance(value, dict) and value.get("__viz_type") == "parent_tree_ref":
        root, nodes = __viz_build_node_tree(value.get("values", []), True)
        context["tree:" + value.get("tree_id", "parent_tree")] = (root, nodes)
        return next((node for node in nodes if node.val == value.get("value")), None)
    if isinstance(value, dict) and value.get("__viz_type") == "parent_tree_existing_ref":
        _root, nodes = context.get("tree:" + value.get("tree_id", "parent_tree"), (None, []))
        return next((node for node in nodes if node.val == value.get("value")), None)
    if isinstance(value, dict) and value.get("__viz_type") == "previous_result":
        return context.get("previous_result")
    if isinstance(value, dict) and value.get("__viz_type") == "intersecting_lists":
        values_a = value.get("head_a", [])
        values_b = value.get("head_b", [])
        intersection = value.get("intersection")
        index_a = next((i for i, item in enumerate(values_a) if item == intersection), len(values_a))
        index_b = next((i for i, item in enumerate(values_b) if item == intersection), len(values_b))
        shared = __viz_build_list(values_a[index_a:])
        def with_shared(prefix):
            head = __viz_build_list(prefix)
            if head is None:
                return shared
            tail = head
            while tail.next:
                tail = tail.next
            tail.next = shared
            return head
        heads = (with_shared(values_a[:index_a]), with_shared(values_b[:index_b]))
        context["intersecting_lists"] = heads
        return heads[0]
    if isinstance(value, dict) and value.get("__viz_type") == "intersecting_lists_ref":
        heads = context.get("intersecting_lists", (None, None))
        return heads[1] if value.get("head") == "b" else heads[0]
    if isinstance(value, dict) and value.get("__viz_type") == "design_instance":
        class_name = value.get("className", value.get("class_name"))
        if not isinstance(class_name, str) or not class_name:
            raise RuntimeError("A design_instance marker requires a className.")
        instance_class = namespace.get(class_name)
        if instance_class is None:
            raise RuntimeError(f"Class '{class_name}' was not found for a design_instance marker.")
        constructor_values = value.get("constructorArgs", value.get("args", []))
        if constructor_values is None:
            constructor_values = []
        elif not isinstance(constructor_values, (list, tuple)):
            constructor_values = [constructor_values]
        constructor_args = [__viz_materialize(item, context, namespace) for item in constructor_values]
        return instance_class(*constructor_args)
    if isinstance(value, list):
        return [__viz_materialize(item, context, namespace) for item in value]
    if isinstance(value, tuple):
        return tuple(__viz_materialize(item, context, namespace) for item in value)
    if isinstance(value, dict):
        return {key: __viz_materialize(item, context, namespace) for key, item in value.items()}
    return value

def __viz_run_trace(user_code, method_name, call_args, design_config=None, oracle_config=None, practice_id=None, prelude=None):
    trace = []
    stdout_buffer = io.StringIO()

    def list_node_snapshot(node, seen=None, remaining=200):
        if node is None:
            return None
        if not isinstance(node, ListNode):
            return safe_repr(node)
        seen = set() if seen is None else seen
        if id(node) in seen:
            return "<cycle>"
        if remaining == 0:
            return "<truncated>"
        seen.add(id(node))
        return {"val": safe_repr(node.val), "next": list_node_snapshot(node.next, seen, remaining - 1)}

    def list_result(node):
        values, seen = [], set()
        while node is not None:
            if not isinstance(node, ListNode):
                return {"values": values, "next": safe_repr(node)}
            if id(node) in seen:
                return {"values": values, "cycle": True}
            if len(values) == 200:
                return values + ["<truncated>"]
            seen.add(id(node))
            values.append(safe_repr(node.val))
            node = node.next
        return values

    def safe_repr(value, depth=0):
        try:
            if isinstance(value, ListNode):
                return list_node_snapshot(value)
            if depth > 3:
                return "..."
            if isinstance(value, (int, float, str, bool)) or value is None:
                if isinstance(value, float) and (math.isinf(value) or math.isnan(value)):
                    return repr(value)
                return value
            if isinstance(value, (list, tuple)):
                return [safe_repr(v, depth + 1) for v in value[:200]]
            if isinstance(value, dict):
                return {str(k): safe_repr(v, depth + 1) for k, v in list(value.items())[:200]}
            if isinstance(value, set):
                return [safe_repr(v, depth + 1) for v in list(value)[:200]]
            return repr(value)
        except Exception:
            return "<unrepr>"

    # A returned reversed(list) / iter(list) is shown as a list. Only the final result goes through this, after
    # sys.settrace(None), so no iterator the user code still needs is consumed; line snapshots keep using safe_repr.
    list_iterator_types = (type(iter([])), type(reversed([])))

    def result_repr(value):
        if isinstance(value, list_iterator_types):
            value = list(value)
        elif isinstance(value, list):
            value = [list(v) if isinstance(v, list_iterator_types) else v for v in value]
        return safe_repr(value)

    def tracer(frame, event, arg):
        try:
            code = frame.f_code
            if code.co_filename != "<usercode>":
                return None
            if event == "line":
                snapshot = {}
                for k, v in frame.f_locals.items():
                    if k == "self":
                        continue
                    snapshot[k] = safe_repr(v)
                trace.append({"line": frame.f_lineno, "vars": snapshot, "stdout": stdout_buffer.getvalue()})
            elif event == "return" and code.co_name == method_name:
                # A line event fires before that line executes. Capture the
                # public method's return as well so the final step shows
                # mutations made by its last line (for example, a tree swap).
                snapshot = {}
                for k, v in frame.f_locals.items():
                    if k == "self":
                        continue
                    snapshot[k] = safe_repr(v)
                trace.append({"line": frame.f_lineno, "vars": snapshot, "stdout": stdout_buffer.getvalue()})
            elif event == "call":
                return tracer
        except Exception:
            pass
        return tracer

    user_code = user_code.encode("utf-8", "replace").decode("utf-8")
    compiled = compile(user_code, "<usercode>", "exec")
    # Seed common LeetCode helper names so snippets that omit their own
    # imports (as shown in the problem's code panel) still run.
    ns2 = {
        "heapq": heapq,
        "heapify": heapq.heapify,
        "heappop": heapq.heappop,
        "heappush": heapq.heappush,
        "OrderedDict": collections.OrderedDict,
        "lcm": math.lcm,
        "inf": math.inf,
        "Counter": Counter,
        "defaultdict": defaultdict,
        "deque": deque,
        "List": List,
        "Optional": Optional,
        "Dict": Dict,
        "Set": Set,
        "Tuple": Tuple,
        "math": math,
        "collections": collections,
        "bisect": bisect,
        "functools": functools,
        "itertools": itertools,
        "cache": cache,
        "lru_cache": lru_cache,
        "bisect_left": bisect_left,
        "bisect_right": bisect_right,
        "accumulate": accumulate,
        "gcd": gcd,
        "TreeNode": TreeNode,
        "ListNode": ListNode,
        "Node": Node,
        "HtmlParser": HtmlParser,
        "CategoryHandler": CategoryHandler,
        "Employee": Employee,
    }
    if oracle_config is not None:
        oracle_type = oracle_config.get("type")
        if oracle_type == "guess-number":
            oracle_n, oracle_pick = oracle_config.get("n"), oracle_config.get("pick")
            if type(oracle_n) is not int or type(oracle_pick) is not int or not 1 <= oracle_pick <= oracle_n <= 2147483647:
                raise ValueError("Invalid guess-number API configuration.")
            def guess(number):
                if type(number) is not int or not 1 <= number <= oracle_n:
                    raise ValueError("guess(number) requires an integer in [1, n].")
                return -1 if number > oracle_pick else 1 if number < oracle_pick else 0
            ns2["guess"] = guess
        elif oracle_type == "first-bad-version":
            oracle_n, first_bad = oracle_config.get("n"), oracle_config.get("firstBad")
            if type(oracle_n) is not int or type(first_bad) is not int or not 1 <= first_bad <= oracle_n <= 2147483647:
                raise ValueError("Invalid first-bad-version API configuration.")
            def is_bad_version(version):
                if type(version) is not int or not 1 <= version <= oracle_n:
                    raise ValueError("isBadVersion(version) requires an integer in [1, n].")
                return version >= first_bad
            ns2["isBadVersion"] = is_bad_version
        else:
            raise ValueError("Unknown live oracle type.")
    if practice_id is not None:
        ns2.update(json=json)
        def tree_values(root):
            queue, values = deque([root]), []
            while queue:
                node = queue.popleft()
                values.append(node.val if node else None)
                if node:
                    queue.extend([node.left, node.right])
            while values and values[-1] is None:
                values.pop()
            return values
        ns2.update(_tree=lambda values: __viz_build_tree(values)[0], _tree_values=tree_values)
        if practice_id == 489:
            room = call_args[0]
            directions = [(-1,0), (0,1), (1,0), (0,-1)]
            class Robot:
                def __init__(self):
                    self.pos = next((r,c) for r,row in enumerate(room) for c,v in enumerate(row) if v)
                    self.direction = 0
                    self.cleaned = set()
                def turnLeft(self):
                    self.direction = (self.direction - 1) % 4
                def turnRight(self):
                    self.direction = (self.direction + 1) % 4
                def move(self):
                    dr,dc = directions[self.direction]
                    r,c = self.pos[0]+dr, self.pos[1]+dc
                    if 0 <= r < len(room) and 0 <= c < len(room[r]) and room[r][c]:
                        self.pos = (r,c)
                        return True
                    return False
                def clean(self):
                    self.cleaned.add(self.pos)
            ns2.update(dir=directions, Robot=Robot)
            call_args = [Robot()]
        if practice_id in (429, 1490):
            class NaryNode:
                def __init__(self, val, children=None):
                    self.val, self.children = val, children or []
            ns2["Node"] = NaryNode
            if practice_id == 429 and call_args[0]["values"]:
                values = call_args[0]["values"]
                nodes = [NaryNode(values[0])]
                index = 2
                for parent in nodes:
                    while index < len(values) and values[index] is not None:
                        child = NaryNode(values[index])
                        nodes.append(child)
                        parent.children.append(child)
                        index += 1
                    index += 1
                call_args = [nodes[0]]
        if practice_id == 1095:
            class MountainArray:
                def __init__(self, values):
                    self.values = values
                def length(self):
                    return len(self.values)
                def get(self, i):
                    return self.values[i]
            ns2["MountainArray"] = MountainArray
            call_args[1] = MountainArray(call_args[1])
        if prelude:
            exec(prelude, ns2)
    exec(compiled, ns2)
    if practice_id is None:
        sys.settrace(tracer)
    try:
        materialize_context = {}
        with contextlib.redirect_stdout(stdout_buffer):
            if design_config:
                if design_config.get("functionName"):
                    function2 = ns2.get(design_config["functionName"])
                    if function2 is None:
                        raise RuntimeError(f"Function '{design_config['functionName']}' was not found.")
                    materialized_args = [__viz_materialize(value, materialize_context, ns2) for value in design_config.get("args", [])]
                    if practice_id == 3764:
                        materialized_args[0] = ns2["_table_frame"](materialized_args[0], "course_completions")
                    result = function2(*materialized_args)
                else:
                    class2 = ns2.get(design_config.get("className"))
                    if class2 is None:
                        raise RuntimeError(f"Class '{design_config.get('className')}' was not found.")
                    constructor_args = [__viz_materialize(value, materialize_context, ns2) for value in design_config.get("constructorArgs", [])]
                    instance2 = class2(*constructor_args)
                    result = []
                    for operation in design_config.get("operations", []):
                        operation_args = [__viz_materialize(value, materialize_context, ns2) for value in operation.get("args", [])]
                        operation_result = getattr(instance2, operation["name"])(*operation_args)
                        materialize_context["previous_result"] = operation_result
                        result.append(operation_result)
                    # Setup calls that only seed state (e.g. 9025 warm-up records()) run but are not shown.
                    result = result[int(design_config.get("resultSkip") or 0):]
                    if design_config.get("resultMode") == "last":
                        result = result[-1] if result else None
            else:
                Solution2 = ns2.get("Solution")
                if Solution2 is None:
                    raise RuntimeError("No 'class Solution' found in the code.")
                instance2 = Solution2()
                method2 = getattr(instance2, method_name, None)
                if method2 is None:
                    raise RuntimeError(f"Solution has no method '{method_name}'.")
                materialized_args = [__viz_materialize(value, materialize_context, ns2) for value in call_args]
                result = method2(*materialized_args)
    finally:
        sys.settrace(None)

    if practice_id is not None:
        if practice_id == 142:
            # Compare the returned reference, even when multiple nodes have equal values.
            nodes = materialize_context["cycle_nodes"]
            if result is not None and not any(result is node for node in nodes):
                raise ValueError("Return the original ListNode or None")
            result = next((i for i, node in enumerate(nodes) if node is result), -1)
        if practice_id == 843:
            result = materialized_args[1].found
        if practice_id == 3764:
            result = result.to_dict(orient="records")
        if practice_id == 9020 and method_name == "longestPhysicsPaths":
            result, paths = result
            if result != max(map(len, paths), default=0):
                raise ValueError("The longest length does not match the paths.")
        if practice_id == 489:
            result = len(call_args[0].cleaned)
        if practice_id == 9031:
            result = [[a, "∞" if b == math.inf else b] for a,b in result]
        if not design_config and result is None and practice_id in (31, 37, 48, 73, 75, 88, 99, 114, 130, 143, 189, 283, 286, 289, 344, 1089):
            result = materialized_args[0]
        def encode(value):
            if isinstance(value, ListNode):
                return value.val if practice_id in (160, 876) else list_result(value)
            if practice_id in (510, 1650):
                return value.val
            if practice_id in (116, 117):
                levels, level = [], value
                while level:
                    row, node, level = [], level, None
                    while node:
                        row.append(str(node.val))
                        level = level or node.left or node.right
                        node = node.next
                    levels.append(" → ".join(row + ["null" if practice_id == 116 else "#"]))
                return " | ".join(levels) if practice_id == 116 else levels
            if practice_id == 133:
                graph, queue = {}, deque([value])
                while queue:
                    node = queue.popleft()
                    if node.val not in graph:
                        graph[node.val] = sorted(x.val for x in node.neighbors)
                        queue.extend(node.neighbors)
                return [graph[k] for k in sorted(graph)]
            if practice_id in (138, 430):
                nodes = []
                while value:
                    nodes.append(value)
                    value = value.next
                if practice_id == 430:
                    return [node.val for node in nodes]
                return [[node.val, nodes.index(node.random) if node.random else -1] for node in nodes]
            if practice_id == 426:
                values, node = [], value
                while node:
                    values.append(str(node.val))
                    node = node.right
                    if node is value:
                        break
                return "DLL: " + " ↔ ".join(values) + " (circular)"
            if isinstance(value, (TreeNode, ns2.get("TreeNode", TreeNode))):
                if practice_id in (108, 109, 235, 236, 285, 700, 1123, 1382, 1644, 1676):
                    return value.val
                if practice_id == 450:
                    def inorder(node):
                        return inorder(node.left) + [node.val] + inorder(node.right) if node else []
                    return inorder(value)
                values = tree_values(value)
                return [v for v in values if v is not None] if practice_id == 114 else values
            return list(value)
        return json.dumps(result, default=encode, allow_nan=False)
    return {"trace": trace, "result": list_result(result) if isinstance(result, ListNode) else result_repr(result), "stdout": stdout_buffer.getvalue()}
`;
