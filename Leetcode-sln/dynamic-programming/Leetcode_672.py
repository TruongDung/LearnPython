class Solution:
    def flipLights(self, n, presses):
        states = set()
        for mask in range(16):
            used = mask.bit_count()
            if used > presses or (presses-used) % 2:
                continue
            bulbs = []
            for i in range(1,min(n,6)+1):
                toggles = [True, i%2 == 0, i%2 == 1, i%3 == 1]
                bulbs.append(1 ^ (sum(toggles[b] for b in range(4) if mask >> b & 1) % 2))
            states.add(tuple(bulbs))
        return len(states)
