# Chupu

[Chupu (樗蒲)](https://zh.wikipedia.org/wiki/%E6%A8%97%E8%92%B2)

**Play it in the browser: <https://qinghaoh.github.io/Chupu/>**

## Running locally

Open `index.html` in a browser. It is plain HTML, CSS and JavaScript, with no build step, server or dependencies.

* `chupu.js`: the rules of the throw (擲采)
* `board.js`: the rules of the board (行棋) and the computer player
* `strings.js`: the page text in English and Traditional Chinese
* `history.js`: the historical notes below, with English translations
* `woods.js`: the throwing animation and input
* `board-view.js`: the board and its turns
* `app.js`: the page around them

Run the tests with Node 22 or later:

```
node --test test_chupu.mjs
```

## Deploying to GitHub Pages

In the repository on GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions**. This is needed once; after that every push to `main` runs the tests and, if they pass, updates the site. The workflow is in `.github/workflows/pages.yml`.

## Historical notes

* 漢·馬融《樗蒲賦》：「杯為上將，木為君副，齒為號令，馬為冀距，籌為策動，矢法卒數。」
* 《晉書·后妃傳上·胡貴嬪》：「武帝喜胡貴嬪。帝嘗與之樗蒱，爭道，遂傷上指。帝怒曰：『此固將種也！』芳對曰：『北伐公孫，西距諸葛，非將種而何？』帝甚有慚色。」
* 《晉書·陶侃傳》：「諸參佐或以談戲廢事者，乃命取其酒器，樗蒲之具，悉投之於江，吏將則加鞭撲，曰：『樗蒲者，牧豬奴戲耳。老莊浮華，非先王之法言，不可行也。君子當正其衣冠，攝其威儀，何有亂頭養望自謂宏達邪。』」
* 晉鄧粲《晉紀》：「王敦參軍有於敦坐樗蒲，臨當成都，馬頭被殺，因謂曰：『周家奕世令望，而位不至三公。伯仁垂作而不果，有似下官此馬。』」
* 《太平御覽》：「慕容寶，初在長安，與韓黃、李根等因燕樗蒱，危坐整容，誓之曰：『世云摴蒱有神，豈虛言哉？若富貴可期，頻得三盧！』於是三擲三盧。」
* 《魏書·劉裕傳》：「裕家本寒微，住在京口，恆以賣履為業。意氣楚剌，僅識文字，樗蒲傾產，為時賤薄。」
* 《太平御覽》：「劉裕於東府聚樗蒲大擲，一判應至數百萬，餘人並黑櫝，惟裕及劉毅在後。毅次擲得雉，大喜，褰衣繞床，叫謂同座曰：『非不能盧，不事此耳。』裕因挼五木久之，曰：『老兄試為卿答。』即成盧焉。毅意殊不快，然素黑，其面如鐵色焉。」
* 南梁·蕭繹《金樓子》：「顏師伯要幸，貴臣莫二，而多納貨賄，家累千金。宋世祖常與師伯樗蒱，籌將決，世祖先擲得雉，喜謂必勝。師伯後擲得盧，帝失色。師伯擲遽斂手佯曰：『幾作盧爾。』是日師伯一輸百金。」
* 《北史》：「周文帝曾在同州，與羣公宴集，出錦罽及雜綾絹數千段，令諸將摴蒲取之。物盡，周文又解所服金帶，令諸人徧擲，曰：『先得盧者即與之。』」
* 《新唐書·楊國忠傳》：「諸楊日為兼瓊譽，而言國忠善摴蒲，玄宗引見，擢金吾兵曹參軍、閑廄判官。」