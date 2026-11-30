from typing import List

class Cashier:

    def __init__(self, n: int, discount: int, products: List[int], prices: List[int]):
        self.catalog = dict(zip(products, prices))
        self.n = n
        self.discount = discount
        self.count = 0

    def getBill(self, product: List[int], amount: List[int]) -> float:
        self.count += 1

        total = sum(self.catalog[p] * a for p, a in zip(product, amount))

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