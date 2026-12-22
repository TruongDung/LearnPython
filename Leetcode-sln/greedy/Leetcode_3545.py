#Bucket Sort 0(n)

from collections import Counter

class Solution:
    def minDeletion(self, s: str, k: int) -> int:
        freq = Counter(s)
        bucket = [0] * (len(s) + 1)

        for count in freq.values():
            bucket[count] += 1

        distinct = len(freq)
        ans = 0

        for i in range(1, len(bucket)):
            if distinct <= k:
                break

            remove = min(bucket[i], distinct - k)
            ans += remove * i
            distinct -= remove

        return ans

sol = Solution()
print(sol.minDeletion('abc', 2))
