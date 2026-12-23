class Solution:
    def appealSum(self, s):
        ans = 0
        dp = 0
        lastSeen = {}
        for i, c in enumerate(s):
            dp += i - lastSeen.get(c, -1)
            ans += dp
            lastSeen[c] = i
        return ans
    