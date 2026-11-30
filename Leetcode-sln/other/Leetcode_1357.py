from typing import List


class Cashier:

    def __init__(self, n: int, discount: int, products: List[int], prices: List[int]):
        self.catalog = {}
        self.n = n
        self.discount = discount
        self.count = 0

        for i in range(len(products)):
            self.catalog[products[i]] = prices[i]

    def getBill(self, product: List[int], amount: List[int]) -> float:
        self.count += 1 
        total = 0

        for i in range(len(product)):
            total += self.catalog[product[i]] * amount[i]

        if self.count % self.n == 0:
            total *= (100 - self.discount) / 100

        return total

cashier = Cashier(
    n=3,
    discount=20,
    products=[1, 2, 3],
    prices=[100, 200, 300]
)

print(cashier.getBill([1, 2], [1, 2]))
print(cashier.getBill([3], [2]))
print(cashier.getBill([1, 3], [2, 1]))
print(cashier.getBill([2], [3]))
print(cashier.getBill([1], [5]))
print(cashier.getBill([3], [3]))