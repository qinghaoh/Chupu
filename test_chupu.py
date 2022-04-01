import unittest
from game import Chupu


class TestChupu(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.g = Chupu()

    def test_roll(self):
        # verifies no exception/error happens in 32 ** 3 rolls
        for i in range(0, 32768):
            self.g.roll()


if __name__ == '__main__':
    unittest.main()
