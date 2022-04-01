import random


class Mu:
    """
    樗蒲五木，玄白判，厥二作雉，背雉作牛。
    """
    colors = {'玄': '牛', '白': '雉'}

    def __init__(self, has_word=False):
        self.has_word = has_word


class Game:
    # 采
    # 王采四：盧、白、雉、牛（犢），甿采六：開、塞、塔、秃、橛、搗。
    cais = {'牛牛玄玄玄': ('盧', '王', 16),
            '牛玄玄玄雉': ('塞', '甿', 11),
            '牛牛玄玄白': ('秃', '甿', 4),
            '玄玄玄雉雉': ('雉', '王', 14),
            '牛玄玄白雉': ('梟', '甿', 2),
            '牛牛玄白白': ('梟', '甿', 2),
            '玄玄白雉雉': ('撅', '甿', 3),
            '牛玄白白雉': ('撅', '甿', 3),
            '牛牛白白白': ('犢', '王', 10),
            '玄白白雉雉': ('塔', '甿', 5),
            '牛白白白雉': ('開', '甿', 12),
            '白白白雉雉': ('白', '王', 8)}

    def __init__(self):
        self.mus = [Mu(w) for w in [True] * 2 + [False] * 3]

    def roll(self):
        random.shuffle(self.mus)
        pairs = [(random.choice(list(mu.colors.keys())), mu.has_word) for mu in self.mus]
        res = [Mu.colors[t[0]] if t[1] else t[0] for t in pairs]
        print(''.join(res), Game.cais[''.join(sorted(res))])


g = Game()
g.roll()
