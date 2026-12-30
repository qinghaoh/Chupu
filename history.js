// Chupu in the histories. The Chinese text is the README's; a test keeps them the same.
globalThis.ChupuHistory = (() => {
  'use strict';

  const NOTES = [
    {
      'zh-Hant': { source: '漢·馬融《樗蒲賦》', text: '杯為上將，木為君副，齒為號令，馬為冀距，籌為策動，矢法卒數。' },
      en: { source: 'Ma Rong (Han), “Rhapsody on Chupu”', text: 'The cup is the commanding general and the woods are his deputies. The throw gives the orders, the horses are the spurs, the tallies drive the plan, and the arrows stand for the count of troops.' },
    },
    {
      'zh-Hant': { source: '《晉書·后妃傳上·胡貴嬪》', text: '武帝喜胡貴嬪。帝嘗與之樗蒱，爭道，遂傷上指。帝怒曰：『此固將種也！』芳對曰：『北伐公孫，西距諸葛，非將種而何？』帝甚有慚色。' },
      en: { source: 'Book of Jin, “Consort Hu”', text: 'Emperor Wu was fond of Lady Hu. Once, playing chupu with her, they fought over a move and she hurt his finger. “You really are a general’s seed!” he said angrily. Fang answered: “North against the Gongsun, west to hold off Zhuge. What else but a general’s seed?” The emperor looked deeply ashamed.' },
    },
    {
      'zh-Hant': { source: '《晉書·陶侃傳》', text: '諸參佐或以談戲廢事者，乃命取其酒器，樗蒲之具，悉投之於江，吏將則加鞭撲，曰：『樗蒲者，牧豬奴戲耳。老莊浮華，非先王之法言，不可行也。君子當正其衣冠，攝其威儀，何有亂頭養望自謂宏達邪。』' },
      en: { source: 'Book of Jin, “Tao Kan”', text: 'When aides neglected their duties for talk and games, he had their wine vessels and chupu sets thrown into the river, and had the officers flogged. “Chupu,” he said, “is a game for swineherd slaves. The showy talk of Laozi and Zhuangzi is not the teaching of the ancient kings, and cannot be put into practice. A gentleman should straighten his robe and cap and keep his dignity. How can anyone go about with wild hair, courting fame, and call himself broad-minded?”' },
    },
    {
      'zh-Hant': { source: '晉鄧粲《晉紀》', text: '王敦參軍有於敦坐樗蒲，臨當成都，馬頭被殺，因謂曰：『周家奕世令望，而位不至三公。伯仁垂作而不果，有似下官此馬。』' },
      en: { source: 'Deng Can (Jin), Annals of Jin', text: 'One of Wang Dun’s staff was playing chupu in Dun’s company. Just as he was about to win, his lead horse was taken. He said: “The Zhou family has been esteemed for generations, yet none has risen to the Three Excellencies. Boren came within reach and fell short, much like this horse of mine.”' },
    },
    {
      'zh-Hant': { source: '《太平御覽》', text: '慕容寶，初在長安，與韓黃、李根等因燕樗蒱，危坐整容，誓之曰：『世云摴蒱有神，豈虛言哉？若富貴可期，頻得三盧！』於是三擲三盧。' },
      en: { source: 'Imperial Reader of the Taiping Era', text: 'Murong Bao was once in Chang’an, playing chupu at a feast with Han Huang, Li Gen and others. He sat up straight, composed his face and swore: “People say chupu has a spirit. Can that be empty talk? If wealth and rank are to be mine, let me throw three Lu in a row!” He threw three times and got three Lu.' },
    },
    {
      'zh-Hant': { source: '《魏書·劉裕傳》', text: '裕家本寒微，住在京口，恆以賣履為業。意氣楚剌，僅識文字，樗蒲傾產，為時賤薄。' },
      en: { source: 'Book of Wei, “Liu Yu”', text: 'Liu Yu’s family was poor. He lived in Jingkou and made his living selling shoes. He was rough in temper, could barely read, and ruined himself at chupu. People of the time looked down on him.' },
    },
    {
      'zh-Hant': { source: '《太平御覽》', text: '劉裕於東府聚樗蒲大擲，一判應至數百萬，餘人並黑櫝，惟裕及劉毅在後。毅次擲得雉，大喜，褰衣繞床，叫謂同座曰：『非不能盧，不事此耳。』裕因挼五木久之，曰：『老兄試為卿答。』即成盧焉。毅意殊不快，然素黑，其面如鐵色焉。' },
      en: { source: 'Imperial Reader of the Taiping Era', text: 'Liu Yu gathered players at the Eastern Office for high stakes, up to several million on one round. The others had all thrown Du, and only Yu and Liu Yi were left. Yi threw next and got Zhi. Overjoyed, he hitched up his robe and circled the couch, shouting to the company: “It’s not that I can’t throw Lu. I just don’t care to!” Yu rubbed the five woods for a long while and said: “Let your elder brother try to answer you.” It came up Lu. Yi was far from pleased. He was dark to begin with, and his face turned the color of iron.' },
    },
    {
      'zh-Hant': { source: '南梁·蕭繹《金樓子》', text: '顏師伯要幸，貴臣莫二，而多納貨賄，家累千金。宋世祖常與師伯樗蒱，籌將決，世祖先擲得雉，喜謂必勝。師伯後擲得盧，帝失色。師伯擲遽斂手佯曰：『幾作盧爾。』是日師伯一輸百金。' },
      en: { source: 'Xiao Yi (Liang), Jinlouzi', text: 'Yan Shibo was a favorite without equal among the great ministers, and took so many bribes that his house held a thousand in gold. Emperor Shizu of Song often played chupu with him. With the game about to be decided, the emperor threw first, got Zhi, and was sure he had won. Shibo threw after him and got Lu. The emperor turned pale. Shibo hastily swept up the woods and pretended: “Nearly a Lu!” That day Shibo lost a hundred in gold.' },
    },
    {
      'zh-Hant': { source: '《北史》', text: '周文帝曾在同州，與羣公宴集，出錦罽及雜綾絹數千段，令諸將摴蒲取之。物盡，周文又解所服金帶，令諸人徧擲，曰：『先得盧者即與之。』' },
      en: { source: 'History of the Northern Dynasties', text: 'Emperor Wen of Zhou once feasted with his lords at Tongzhou. He brought out brocade rugs and several thousand lengths of patterned silk, and had his generals throw chupu for them. When all of it was gone he took off his own gold belt and had everyone throw in turn, saying: “The first to throw Lu shall have it.”' },
    },
    {
      'zh-Hant': { source: '《新唐書·楊國忠傳》', text: '諸楊日為兼瓊譽，而言國忠善摴蒲，玄宗引見，擢金吾兵曹參軍、閑廄判官。' },
      en: { source: 'New Book of Tang, “Yang Guozhong”', text: 'The Yangs praised Jianqiong daily, and mentioned that Guozhong was good at chupu. Emperor Xuanzong received him and promoted him to adjutant in the Imperial Guard and administrator of the palace stables.' },
    },
  ];

  // Short lines shown one at a time. Those with a cast appear when it is thrown.
  const LINES = [
    { note: 0, cast: null, 'zh-Hant': '杯為上將，木為君副，齒為號令', en: 'The cup is the commanding general and the woods are his deputies.' },
    { note: 1, cast: null, 'zh-Hant': '帝嘗與之樗蒱，爭道，遂傷上指。', en: 'Once, playing chupu with her, they fought over a move and she hurt his finger.' },
    { note: 2, cast: null, 'zh-Hant': '樗蒲者，牧豬奴戲耳。', en: 'Chupu is a game for swineherd slaves.' },
    { note: 3, cast: null, 'zh-Hant': '伯仁垂作而不果，有似下官此馬。', en: 'Boren came within reach and fell short, much like this horse of mine.' },
    { note: 5, cast: null, 'zh-Hant': '僅識文字，樗蒲傾產，為時賤薄。', en: 'He could barely read, and ruined himself at chupu. People looked down on him.' },
    { note: 9, cast: null, 'zh-Hant': '國忠善摴蒲，玄宗引見', en: 'Guozhong was good at chupu. Emperor Xuanzong received him.' },
    { note: 4, cast: '盧', 'zh-Hant': '若富貴可期，頻得三盧！', en: 'If wealth and rank are to be mine, let me throw three Lu in a row!' },
    { note: 6, cast: '盧', 'zh-Hant': '老兄試為卿答。', en: 'Let your elder brother try to answer you.' },
    { note: 7, cast: '盧', 'zh-Hant': '師伯後擲得盧，帝失色。', en: 'Shibo threw after him and got Lu. The emperor turned pale.' },
    { note: 8, cast: '盧', 'zh-Hant': '先得盧者即與之。', en: 'The first to throw Lu shall have it.' },
    { note: 6, cast: '雉', 'zh-Hant': '非不能盧，不事此耳。', en: 'It’s not that I can’t throw Lu. I just don’t care to!' },
    { note: 7, cast: '雉', 'zh-Hant': '世祖先擲得雉，喜謂必勝。', en: 'The emperor threw first, got Zhi, and was sure he had won.' },
  ];

  return { NOTES, LINES };
})();
