/* =========================================================
 * 小公主的魔法安静书 · 三年级上册真实教材数据底座
 * 数据来源：2024审核新版小学三年级上册语数英教材（人教/北师大）
 * ========================================================= */

window.APP_DATA = {
  // 1. 预设 3 张限时兑换券（家长可在看板自由编辑、新增、删除）
  defaultVouchers: [
    {
      id: "v-milktea",
      title: "一杯香甜小奶茶",
      subtitle: "选一款你最爱的少糖奶茶或果茶",
      icon: "🧋",
      cost: 15,
      expireHours: 24,
      tag: "每日满星即可换",
      color: "#F06D7E"
    },
    {
      id: "v-chicken",
      title: "香脆炸鸡 / 鸡米花",
      subtitle: "和爸爸一起享受热乎乎的炸鸡小食",
      icon: "🍗",
      cost: 30,
      expireHours: 48,
      tag: "连打两天解锁",
      color: "#E89428"
    },
    {
      id: "v-quietbook",
      title: "新款实体安静书 / 贴纸盲盒",
      subtitle: "周末自己挑一套喜欢的安静书或咕卡贴纸",
      icon: "🎀",
      cost: 60,
      expireHours: 72,
      tag: "一周冲刺大奖",
      color: "#647CE6"
    }
  ],

  // 2. 30 天提分路径（按 4 周自动引导）
  planWeeks: [
    {
      week: 1,
      days: [1, 7],
      title: "第1周 · 止血筑底",
      focus: "九九乘法热力图扫盲 + 100以内进退位 + 英语Unit 1-2听音认图 + 语文1-2单元字词古诗",
      mathMode: "week1",
      engUnits: [1, 2],
      cnUnits: [1, 2]
    },
    {
      week: 2,
      days: [8, 14],
      title: "第2周 · 竖式与核心词",
      focus: "三位数加减竖式亮灯 + 混合运算顺序 + 英语Unit 3-4动物植物 + 语文3-4单元古诗成语",
      mathMode: "week2",
      engUnits: [3, 4],
      cnUnits: [3, 4]
    },
    {
      week: 3,
      days: [15, 21],
      title: "第3周 · 乘除小数突破",
      focus: "多位数乘除竖式 + 小数加减测量 + 英语Unit 5-6颜色数字全拼 + 语文5-6单元词语古诗",
      mathMode: "week3",
      engUnits: [5, 6],
      cnUnits: [5, 6]
    },
    {
      week: 4,
      days: [22, 30],
      title: "第4周 · 期末85+冲刺",
      focus: "全书红灯错口诀/生词/易错字清零 + 综合模拟闯关",
      mathMode: "week4",
      engUnits: [1, 2, 3, 4, 5, 6],
      cnUnits: [1, 2, 3, 4, 5, 6, 7, 8]
    }
  ],

  // 3. 2024 新版人教 PEP 三年级上册全 6 单元核心词汇（严格对照 Appendix 3）
  englishWords: [
    // Unit 1 Making friends
    { id: "e1", unit: 1, unitName: "Unit 1 交朋友", word: "name", phonetic: "/neɪm/", meaning: "名字", emoji: "🏷️", example: "Hi! My name is Wu Binbin.", exampleCn: "嗨！我叫吴斌斌。" },
    { id: "e2", unit: 1, unitName: "Unit 1 交朋友", word: "nice", phonetic: "/naɪs/", meaning: "友好的；令人愉快的", emoji: "😊", example: "Nice to meet you.", exampleCn: "见到你很高兴。" },
    { id: "e3", unit: 1, unitName: "Unit 1 交朋友", word: "ear", phonetic: "/ɪə(r)/", meaning: "耳朵", emoji: "👂", example: "Point to your ear. Listen!", exampleCn: "指指你的耳朵。听！" },
    { id: "e4", unit: 1, unitName: "Unit 1 交朋友", word: "hand", phonetic: "/hænd/", meaning: "手", emoji: "🖐️", example: "Wave your hand. Hello!", exampleCn: "挥挥你的手。你好！" },
    { id: "e5", unit: 1, unitName: "Unit 1 交朋友", word: "eye", phonetic: "/aɪ/", meaning: "眼睛", emoji: "👀", example: "Look into my eyes. Hi!", exampleCn: "看着我的眼睛。嗨！" },
    { id: "e6", unit: 1, unitName: "Unit 1 交朋友", word: "mouth", phonetic: "/maʊθ/", meaning: "嘴", emoji: "👄", example: "Point to your mouth. Smile!", exampleCn: "指指你的嘴。微笑！" },
    { id: "e7", unit: 1, unitName: "Unit 1 交朋友", word: "arm", phonetic: "/ɑːm/", meaning: "胳膊", emoji: "💪", example: "Wave your arm. Bye!", exampleCn: "挥挥你的胳膊。再见！" },
    { id: "e8", unit: 1, unitName: "Unit 1 交朋友", word: "share", phonetic: "/ʃeə(r)/", meaning: "分享", emoji: "🤝", example: "Hey, Sarah! We can share.", exampleCn: "嘿，萨拉！我们可以分享。" },
    { id: "e9", unit: 1, unitName: "Unit 1 交朋友", word: "smile", phonetic: "/smaɪl/", meaning: "微笑；笑", emoji: "😄", example: "Smile and say Hi!", exampleCn: "微笑着说嗨！" },
    { id: "e10", unit: 1, unitName: "Unit 1 交朋友", word: "listen", phonetic: "/ˈlɪsn/", meaning: "听；倾听", emoji: "🎧", example: "I listen with care.", exampleCn: "我用心倾听。" },
    { id: "e11", unit: 1, unitName: "Unit 1 交朋友", word: "help", phonetic: "/help/", meaning: "帮助", emoji: "🫶", example: "I help my friends.", exampleCn: "我帮助我的朋友们。" },
    { id: "e12", unit: 1, unitName: "Unit 1 交朋友", word: "friend", phonetic: "/frend/", meaning: "朋友", emoji: "👯", example: "I am nice to my friends.", exampleCn: "我对我的朋友们很好。" },
    { id: "e13", unit: 1, unitName: "Unit 1 交朋友", word: "good", phonetic: "/ɡʊd/", meaning: "好的", emoji: "👍", example: "Am I a good friend?", exampleCn: "我是一个好朋友吗？" },

    // Unit 2 Different families
    { id: "e14", unit: 2, unitName: "Unit 2 不同的家庭", word: "mum", phonetic: "/mʌm/", meaning: "妈妈（口语）", emoji: "👩", example: "This is my mum.", exampleCn: "这是我的妈妈。" },
    { id: "e15", unit: 2, unitName: "Unit 2 不同的家庭", word: "dad", phonetic: "/dæd/", meaning: "爸爸（口语）", emoji: "👨", example: "This is my dad.", exampleCn: "这是我的爸爸。" },
    { id: "e16", unit: 2, unitName: "Unit 2 不同的家庭", word: "grandma", phonetic: "/ˈɡrænmɑː/", meaning: "奶奶；姥姥", emoji: "👵", example: "This is my grandma.", exampleCn: "这是我的奶奶。" },
    { id: "e17", unit: 2, unitName: "Unit 2 不同的家庭", word: "grandpa", phonetic: "/ˈɡrænpɑː/", meaning: "爷爷；姥爷", emoji: "👴", example: "This is my grandpa.", exampleCn: "这是我的爷爷。" },
    { id: "e18", unit: 2, unitName: "Unit 2 不同的家庭", word: "mother", phonetic: "/ˈmʌðə(r)/", meaning: "母亲；妈妈", emoji: "👩‍🦱", example: "This is my mother.", exampleCn: "这是我的母亲。" },
    { id: "e19", unit: 2, unitName: "Unit 2 不同的家庭", word: "father", phonetic: "/ˈfɑːðə(r)/", meaning: "父亲；爸爸", emoji: "👨‍🦱", example: "This is my father.", exampleCn: "这是我的父亲。" },
    { id: "e20", unit: 2, unitName: "Unit 2 不同的家庭", word: "sister", phonetic: "/ˈsɪstə(r)/", meaning: "姐；妹", emoji: "👧", example: "I have a sister.", exampleCn: "我有一个姐姐/妹妹。" },
    { id: "e21", unit: 2, unitName: "Unit 2 不同的家庭", word: "brother", phonetic: "/ˈbrʌðə(r)/", meaning: "哥；弟", emoji: "👦", example: "Is that your brother?", exampleCn: "那是你的哥哥/弟弟吗？" },
    { id: "e22", unit: 2, unitName: "Unit 2 不同的家庭", word: "family", phonetic: "/ˈfæməli/", meaning: "家；家庭", emoji: "👨‍👩‍👧‍👦", example: "Look! This is my family.", exampleCn: "看！这是我的家庭。" },
    { id: "e23", unit: 2, unitName: "Unit 2 不同的家庭", word: "baby", phonetic: "/ˈbeɪbi/", meaning: "婴儿；小宝宝", emoji: "👶", example: "I have a baby sister.", exampleCn: "我有一个小妹妹。" },
    { id: "e24", unit: 2, unitName: "Unit 2 不同的家庭", word: "uncle", phonetic: "/ˈʌŋkl/", meaning: "叔叔；伯伯；舅舅", emoji: "🧔", example: "This is my uncle.", exampleCn: "这是我的叔叔。" },
    { id: "e25", unit: 2, unitName: "Unit 2 不同的家庭", word: "aunt", phonetic: "/ɑːnt/", meaning: "阿姨；姑姑；婶婶", emoji: "👩‍🦰", example: "This is my aunt.", exampleCn: "这是我的阿姨。" },
    { id: "e26", unit: 2, unitName: "Unit 2 不同的家庭", word: "cousin", phonetic: "/ˈkʌzn/", meaning: "堂/表兄弟姐妹", emoji: "🧒", example: "Is this your cousin?", exampleCn: "这是你的表兄妹吗？" },
    { id: "e27", unit: 2, unitName: "Unit 2 不同的家庭", word: "big", phonetic: "/bɪɡ/", meaning: "大的", emoji: "🏠", example: "You have a big family.", exampleCn: "你有一个大家庭。" },
    { id: "e28", unit: 2, unitName: "Unit 2 不同的家庭", word: "small", phonetic: "/smɔːl/", meaning: "小的", emoji: "🏡", example: "Some families are small.", exampleCn: "有些家庭很小。" },

    // Unit 3 Our animal friends
    { id: "e29", unit: 3, unitName: "Unit 3 动物朋友", word: "pet", phonetic: "/pet/", meaning: "宠物", emoji: "🐾", example: "Do you have a pet?", exampleCn: "你有宠物吗？" },
    { id: "e30", unit: 3, unitName: "Unit 3 动物朋友", word: "dog", phonetic: "/dɒɡ/", meaning: "狗", emoji: "🐶", example: "I like your dog.", exampleCn: "我喜欢你的小狗。" },
    { id: "e31", unit: 3, unitName: "Unit 3 动物朋友", word: "cat", phonetic: "/kæt/", meaning: "猫", emoji: "🐱", example: "Yes, I do. I have a cat.", exampleCn: "是的，我有一只猫。" },
    { id: "e32", unit: 3, unitName: "Unit 3 动物朋友", word: "fish", phonetic: "/fɪʃ/", meaning: "鱼", emoji: "🐟", example: "Swim like a fish.", exampleCn: "像小鱼一样游泳。" },
    { id: "e33", unit: 3, unitName: "Unit 3 动物朋友", word: "bird", phonetic: "/bɜːd/", meaning: "鸟", emoji: "🐦", example: "Sing like a bird.", exampleCn: "像小鸟一样唱歌。" },
    { id: "e34", unit: 3, unitName: "Unit 3 动物朋友", word: "rabbit", phonetic: "/ˈræbɪt/", meaning: "兔子", emoji: "🐰", example: "Hop like a rabbit.", exampleCn: "像兔子一样蹦跳。" },
    { id: "e35", unit: 3, unitName: "Unit 3 动物朋友", word: "zoo", phonetic: "/zuː/", meaning: "动物园", emoji: "🏞️", example: "Let's go to the zoo!", exampleCn: "我们一起去动物园吧！" },
    { id: "e36", unit: 3, unitName: "Unit 3 动物朋友", word: "fox", phonetic: "/fɒks/", meaning: "狐狸", emoji: "🦊", example: "What's this? It's a fox.", exampleCn: "这是什么？是只狐狸。" },
    { id: "e37", unit: 3, unitName: "Unit 3 动物朋友", word: "panda", phonetic: "/ˈpændə/", meaning: "大熊猫", emoji: "🐼", example: "It's a panda. It's cute!", exampleCn: "是只大熊猫，真可爱！" },
    { id: "e38", unit: 3, unitName: "Unit 3 动物朋友", word: "cute", phonetic: "/kjuːt/", meaning: "可爱的", emoji: "🥰", example: "The red panda is cute!", exampleCn: "小熊猫很可爱！" },
    { id: "e39", unit: 3, unitName: "Unit 3 动物朋友", word: "monkey", phonetic: "/ˈmʌŋki/", meaning: "猴子", emoji: "🐵", example: "It's a monkey.", exampleCn: "它是一只猴子。" },
    { id: "e40", unit: 3, unitName: "Unit 3 动物朋友", word: "tiger", phonetic: "/ˈtaɪɡə(r)/", meaning: "老虎", emoji: "🐯", example: "Run like a tiger.", exampleCn: "像老虎一样奔跑。" },
    { id: "e41", unit: 3, unitName: "Unit 3 动物朋友", word: "elephant", phonetic: "/ˈelɪfənt/", meaning: "大象", emoji: "🐘", example: "The elephant is big!", exampleCn: "大象真大！" },
    { id: "e42", unit: 3, unitName: "Unit 3 动物朋友", word: "lion", phonetic: "/ˈlaɪən/", meaning: "狮子", emoji: "🦁", example: "The lion is fast!", exampleCn: "狮子跑得很快！" },
    { id: "e43", unit: 3, unitName: "Unit 3 动物朋友", word: "giraffe", phonetic: "/dʒəˈrɑːf/", meaning: "长颈鹿", emoji: "🦒", example: "The giraffe is tall!", exampleCn: "长颈鹿真高！" },
    { id: "e44", unit: 3, unitName: "Unit 3 动物朋友", word: "tall", phonetic: "/tɔːl/", meaning: "高的", emoji: "📏", example: "The giraffe is tall.", exampleCn: "长颈鹿很高。" },
    { id: "e45", unit: 3, unitName: "Unit 3 动物朋友", word: "fast", phonetic: "/fɑːst/", meaning: "快的", emoji: "⚡", example: "The lion is fast.", exampleCn: "狮子很快。" },

    // Unit 4 Plants around us
    { id: "e46", unit: 4, unitName: "Unit 4 身边的植物", word: "apple", phonetic: "/ˈæpl/", meaning: "苹果", emoji: "🍎", example: "Mike, do you like apples?", exampleCn: "迈克，你喜欢苹果吗？" },
    { id: "e47", unit: 4, unitName: "Unit 4 身边的植物", word: "banana", phonetic: "/bəˈnɑːnə/", meaning: "香蕉", emoji: "🍌", example: "I like bananas.", exampleCn: "我喜欢香蕉。" },
    { id: "e48", unit: 4, unitName: "Unit 4 身边的植物", word: "orange", phonetic: "/ˈɒrɪndʒ/", meaning: "橙子；橙色", emoji: "🍊", example: "Do you like oranges?", exampleCn: "你喜欢橙子吗？" },
    { id: "e49", unit: 4, unitName: "Unit 4 身边的植物", word: "grape", phonetic: "/ɡreɪp/", meaning: "葡萄", emoji: "🍇", example: "Grapes are small.", exampleCn: "葡萄小小的。" },
    { id: "e50", unit: 4, unitName: "Unit 4 身边的植物", word: "farm", phonetic: "/fɑːm/", meaning: "农场", emoji: "🚜", example: "Do you like the farm?", exampleCn: "你们喜欢农场吗？" },
    { id: "e51", unit: 4, unitName: "Unit 4 身边的植物", word: "air", phonetic: "/eə(r)/", meaning: "空气", emoji: "🌬️", example: "I like the fresh air.", exampleCn: "我喜欢新鲜空气。" },
    { id: "e52", unit: 4, unitName: "Unit 4 身边的植物", word: "school", phonetic: "/skuːl/", meaning: "学校", emoji: "🏫", example: "The school gardens need help.", exampleCn: "学校花园需要帮忙。" },
    { id: "e53", unit: 4, unitName: "Unit 4 身边的植物", word: "garden", phonetic: "/ˈɡɑːdn/", meaning: "花园", emoji: "🌷", example: "We can water the garden.", exampleCn: "我们可以给花园浇水。" },
    { id: "e54", unit: 4, unitName: "Unit 4 身边的植物", word: "water", phonetic: "/ˈwɔːtə(r)/", meaning: "水；浇水", emoji: "💧", example: "Plants need air, water and sun.", exampleCn: "植物需要空气、水和阳光。" },
    { id: "e55", unit: 4, unitName: "Unit 4 身边的植物", word: "flower", phonetic: "/ˈflaʊə(r)/", meaning: "花；花朵", emoji: "🌸", example: "We can water the flowers.", exampleCn: "我们可以给花浇水。" },
    { id: "e56", unit: 4, unitName: "Unit 4 身边的植物", word: "grass", phonetic: "/ɡrɑːs/", meaning: "草；草地", emoji: "🌿", example: "We can water the grass.", exampleCn: "我们可以给草坪浇水。" },
    { id: "e57", unit: 4, unitName: "Unit 4 身边的植物", word: "tree", phonetic: "/triː/", meaning: "树", emoji: "🌳", example: "We can plant new trees.", exampleCn: "我们可以种新树。" },
    { id: "e58", unit: 4, unitName: "Unit 4 身边的植物", word: "sun", phonetic: "/sʌn/", meaning: "太阳；阳光", emoji: "☀️", example: "I can give them sun.", exampleCn: "我可以给它们阳光。" },
    { id: "e59", unit: 4, unitName: "Unit 4 身边的植物", word: "plant", phonetic: "/plɑːnt/", meaning: "植物；种植", emoji: "🪴", example: "Plants can give us many things.", exampleCn: "植物能给我们很多东西。" },

    // Unit 5 The colourful world
    { id: "e60", unit: 5, unitName: "Unit 5 彩色世界", word: "colour", phonetic: "/ˈkʌlə(r)/", meaning: "颜色", emoji: "🎨", example: "What colour is it?", exampleCn: "它是什么颜色？" },
    { id: "e61", unit: 5, unitName: "Unit 5 彩色世界", word: "red", phonetic: "/red/", meaning: "红色（的）", emoji: "🔴", example: "Red and blue make purple.", exampleCn: "红加蓝变成紫色。" },
    { id: "e62", unit: 5, unitName: "Unit 5 彩色世界", word: "blue", phonetic: "/bluː/", meaning: "蓝色（的）", emoji: "🔵", example: "Blue can say Use again!", exampleCn: "蓝色代表再次利用！" },
    { id: "e63", unit: 5, unitName: "Unit 5 彩色世界", word: "green", phonetic: "/ɡriːn/", meaning: "绿色（的）", emoji: "🟢", example: "Green can say Go!", exampleCn: "绿色代表通行！" },
    { id: "e64", unit: 5, unitName: "Unit 5 彩色世界", word: "yellow", phonetic: "/ˈjeləʊ/", meaning: "黄色（的）", emoji: "🟡", example: "Yellow can say Be careful!", exampleCn: "黄色代表小心！" },
    { id: "e65", unit: 5, unitName: "Unit 5 彩色世界", word: "purple", phonetic: "/ˈpɜːpl/", meaning: "紫色（的）", emoji: "🟣", example: "It's a purple flower.", exampleCn: "它是一朵紫色的花。" },
    { id: "e66", unit: 5, unitName: "Unit 5 彩色世界", word: "brown", phonetic: "/braʊn/", meaning: "棕色（的）", emoji: "🟤", example: "A brown bear!", exampleCn: "一只棕色的熊！" },
    { id: "e67", unit: 5, unitName: "Unit 5 彩色世界", word: "pink", phonetic: "/pɪŋk/", meaning: "粉色（的）", emoji: "🩷", example: "I like red and pink.", exampleCn: "我喜欢红色和粉色。" },
    { id: "e68", unit: 5, unitName: "Unit 5 彩色世界", word: "white", phonetic: "/waɪt/", meaning: "白色（的）", emoji: "⚪", example: "Black and white panda!", exampleCn: "黑白大熊猫！" },
    { id: "e69", unit: 5, unitName: "Unit 5 彩色世界", word: "black", phonetic: "/blæk/", meaning: "黑色（的）", emoji: "⚫", example: "Touch the ground, black!", exampleCn: "摸摸地面，黑色！" },
    { id: "e70", unit: 5, unitName: "Unit 5 彩色世界", word: "bear", phonetic: "/beə(r)/", meaning: "熊", emoji: "🐻", example: "It's a brown bear.", exampleCn: "这是一只棕熊。" },
    { id: "e71", unit: 5, unitName: "Unit 5 彩色世界", word: "duck", phonetic: "/dʌk/", meaning: "鸭子", emoji: "🦆", example: "It's a yellow duck.", exampleCn: "这是一只黄鸭子。" },
    { id: "e72", unit: 5, unitName: "Unit 5 彩色世界", word: "sea", phonetic: "/siː/", meaning: "大海；海洋", emoji: "🌊", example: "Blue sea!", exampleCn: "蓝色的大海！" },
    { id: "e73", unit: 5, unitName: "Unit 5 彩色世界", word: "draw", phonetic: "/drɔː/", meaning: "画画", emoji: "✏️", example: "Let's draw some birds.", exampleCn: "我们一起画些鸟吧。" },

    // Unit 6 Useful numbers
    { id: "e74", unit: 6, unitName: "Unit 6 有用的数字", word: "one", phonetic: "/wʌn/", meaning: "一 (1)", emoji: "1️⃣", example: "One, two, three!", exampleCn: "一、二、三！" },
    { id: "e75", unit: 6, unitName: "Unit 6 有用的数字", word: "two", phonetic: "/tuː/", meaning: "二 (2)", emoji: "2️⃣", example: "How many apples? Two.", exampleCn: "几个苹果？两个。" },
    { id: "e76", unit: 6, unitName: "Unit 6 有用的数字", word: "three", phonetic: "/θriː/", meaning: "三 (3)", emoji: "3️⃣", example: "Three bananas, please.", exampleCn: "请给我三根香蕉。" },
    { id: "e77", unit: 6, unitName: "Unit 6 有用的数字", word: "four", phonetic: "/fɔː(r)/", meaning: "四 (4)", emoji: "4️⃣", example: "I have four books.", exampleCn: "我有四本书。" },
    { id: "e78", unit: 6, unitName: "Unit 6 有用的数字", word: "five", phonetic: "/faɪv/", meaning: "五 (5)", emoji: "5️⃣", example: "I'm five years old.", exampleCn: "我五岁了。" },
    { id: "e79", unit: 6, unitName: "Unit 6 有用的数字", word: "six", phonetic: "/sɪks/", meaning: "六 (6)", emoji: "6️⃣", example: "Number six is on the box.", exampleCn: "数字六在盒子上。" },
    { id: "e80", unit: 6, unitName: "Unit 6 有用的数字", word: "seven", phonetic: "/ˈsevn/", meaning: "七 (7)", emoji: "7️⃣", example: "It's seven o'clock.", exampleCn: "七点钟了。" },
    { id: "e81", unit: 6, unitName: "Unit 6 有用的数字", word: "eight", phonetic: "/eɪt/", meaning: "八 (8)", emoji: "8️⃣", example: "Eight cute cats.", exampleCn: "八只可爱的猫。" },
    { id: "e82", unit: 6, unitName: "Unit 6 有用的数字", word: "nine", phonetic: "/naɪn/", meaning: "九 (9)", emoji: "9️⃣", example: "I am nine years old.", exampleCn: "我九岁了。" },
    { id: "e83", unit: 6, unitName: "Unit 6 有用的数字", word: "ten", phonetic: "/ten/", meaning: "十 (10)", emoji: "🔟", example: "That's ten yuan, please.", exampleCn: "一共十元，谢谢。" },
    { id: "e84", unit: 6, unitName: "Unit 6 有用的数字", word: "cake", phonetic: "/keɪk/", meaning: "蛋糕", emoji: "🎂", example: "Happy birthday! Eat the cake!", exampleCn: "生日快乐！吃蛋糕吧！" },
    { id: "e85", unit: 6, unitName: "Unit 6 有用的数字", word: "eat", phonetic: "/iːt/", meaning: "吃", emoji: "🍽️", example: "Let's eat the birthday cake.", exampleCn: "我们吃生日蛋糕吧。" },
    { id: "e86", unit: 6, unitName: "Unit 6 有用的数字", word: "cut", phonetic: "/kʌt/", meaning: "切块", emoji: "🍰", example: "One more cut for the dog.", exampleCn: "再切一块给小狗。" },
    { id: "e87", unit: 6, unitName: "Unit 6 有用的数字", word: "old", phonetic: "/əʊld/", meaning: "（多少）岁；旧的", emoji: "🎈", example: "How old are you?", exampleCn: "你几岁了？" },
    { id: "e88", unit: 6, unitName: "Unit 6 有用的数字", word: "year", phonetic: "/jɪə(r)/", meaning: "年；年纪", emoji: "📅", example: "I'm five years old.", exampleCn: "我五岁了。" }
  ],

  // 4. 英语课本原情景问答（来自 Appendix 5 Useful expressions）
  englishDialogues: [
    { id: "d1", unit: 1, prompt: "Nice to meet you!", promptCn: "见到你很高兴！", answer: "Nice to meet you too.", options: ["Nice to meet you too.", "I'm five years old.", "It's a fox.", "It's orange."] },
    { id: "d2", unit: 1, prompt: "Hey, Sarah! We can share.", promptCn: "嘿，萨拉！我们可以分享。", answer: "Thank you, Chen Jie!", options: ["Thank you, Chen Jie!", "No, it isn't.", "It's seven o'clock.", "Let's go to the zoo!"] },
    { id: "d3", unit: 1, prompt: "Hello! I'm Mike Black.", promptCn: "你好！我是迈克·布莱克。", answer: "Hi! My name is Wu Binbin.", options: ["Hi! My name is Wu Binbin.", "Here you are.", "Yes, I do.", "Happy birthday!"] },
    { id: "d4", unit: 2, prompt: "Is that your brother?", promptCn: "那是你的哥哥/弟弟吗？", answer: "Yes, it is.", options: ["Yes, it is.", "I like red and pink.", "That's ten yuan.", "Me too."] },
    { id: "d5", unit: 2, prompt: "Look! This is my family.", promptCn: "看！这是我的家庭。", answer: "You have a big family!", options: ["You have a big family!", "I'm nine years old.", "It's a red panda.", "Two apples."] },
    { id: "d6", unit: 3, prompt: "Do you have a pet?", promptCn: "你有宠物吗？", answer: "Yes, I do. I have a cat.", options: ["Yes, I do. I have a cat.", "It's blue and white.", "Nice to meet you too.", "Good morning!"] },
    { id: "d7", unit: 3, prompt: "What's this?", promptCn: "这是什么？", answer: "It's a fox.", options: ["It's a fox.", "Yes, I do.", "I'm five years old.", "Thank you!"] },
    { id: "d8", unit: 3, prompt: "Let's go to the zoo!", promptCn: "我们一起去动物园吧！", answer: "Great!", options: ["Great!", "No, it isn't.", "Here you are.", "It's orange."] },
    { id: "d9", unit: 3, prompt: "Miss White, what's that?", promptCn: "怀特老师，那是什么？", answer: "It's a red panda.", options: ["It's a red panda.", "I like apples.", "Happy birthday!", "Me too."] },
    { id: "d10", unit: 4, prompt: "Mike, do you like apples?", promptCn: "迈克，你喜欢苹果吗？", answer: "Yes, I do. And you?", options: ["Yes, I do. And you?", "It's seven o'clock.", "This is my grandma.", "It's a tiger."] },
    { id: "d11", unit: 4, prompt: "How can we help the school gardens?", promptCn: "我们怎么帮助学校花园？", answer: "We can plant new trees.", options: ["We can plant new trees.", "That's ten yuan.", "I'm five years old.", "It's purple."] },
    { id: "d12", unit: 5, prompt: "What colour is it?", promptCn: "它是什么颜色？", answer: "It's orange.", options: ["It's orange.", "It's a rabbit.", "Two.", "Yes, I do."] },
    { id: "d13", unit: 5, prompt: "What colours do you like?", promptCn: "你喜欢什么颜色？", answer: "I like red and pink.", options: ["I like red and pink.", "I like bananas.", "I have a dog.", "Here you are."] },
    { id: "d14", unit: 5, prompt: "Red and blue make...?", promptCn: "红色加蓝色会变成什么颜色？", answer: "Purple!", options: ["Purple!", "Green!", "Yellow!", "Orange!"] },
    { id: "d15", unit: 6, prompt: "How old are you?", promptCn: "你几岁了？", answer: "I'm five years old.", options: ["I'm five years old.", "It's seven o'clock.", "It's a panda.", "Yes, it is."] },
    { id: "d16", unit: 6, prompt: "How many apples?", promptCn: "几个苹果？", answer: "Two.", options: ["Two.", "Blue.", "Cute.", "Tall."] },
    { id: "d17", unit: 6, prompt: "That's ten yuan, please.", promptCn: "一共十元，谢谢。", answer: "Here you are.", options: ["Here you are.", "Happy birthday!", "Good morning!", "Nice to meet you."] },
    { id: "d18", unit: 6, prompt: "Happy birthday!", promptCn: "生日快乐！", answer: "Thank you!", options: ["Thank you!", "Be careful!", "Oh no!", "It's a lion."] }
  ],

  // 5. 2024 统编三年级语文上册题库（全标准汉语拼音，严格取自 1-8 单元与词语表）
  chineseVocab: [
    // 看拼音选字词 & 易错字辨析（来自写字表/词语表，全部标准拼音）
    { id: "cv1", unit: 1, pinyin: "piāo yáng", word: "飘扬", maskIndex: 0, target: "飘", options: ["飘", "漂", "票", "瓢"], hint: "红旗在风里飘，右边是“风”" },
    { id: "cv2", unit: 1, pinyin: "zhāo yǐn", word: "招引", maskIndex: 0, target: "招", options: ["招", "照", "超", "召"], hint: "招手需要用到手，提手旁" },
    { id: "cv3", unit: 1, pinyin: "rè nao", word: "热闹", maskIndex: 1, target: "闹", options: ["闹", "市", "闷", "闻"], hint: "门里有个市，集市很热闹" },
    { id: "cv4", unit: 1, pinyin: "shī rùn", word: "湿润", maskIndex: 0, target: "湿", options: ["湿", "温", "显", "渴"], hint: "潮湿与水有关，三点水加显" },
    { id: "cv5", unit: 1, pinyin: "kuáng huān", word: "狂欢", maskIndex: 0, target: "狂", options: ["狂", "旺", "汪", "往"], hint: "反犬旁加王，读 kuáng" },
    { id: "cv6", unit: 1, pinyin: "jí jí máng máng", word: "急急忙忙", maskIndex: 2, target: "忙", options: ["忙", "忘", "芒", "盲"], hint: "心里很忙，竖心旁加亡" },
    { id: "cv7", unit: 2, pinyin: "míng lǎng", word: "明朗", maskIndex: 1, target: "朗", options: ["朗", "郎", "浪", "狼"], hint: "晴朗的天空看得见月亮，右边是月" },
    { id: "cv8", unit: 2, pinyin: "guī zé", word: "规则", maskIndex: 0, target: "规", options: ["规", "观", "现", "视"], hint: "左边是“夫”，不是“又”" },
    { id: "cv9", unit: 2, pinyin: "líng luàn", word: "凌乱", maskIndex: 0, target: "凌", options: ["凌", "陵", "棱", "冷"], hint: "两点水，不要写成三点水或双耳旁" },
    { id: "cv10", unit: 2, pinyin: "yóu piào", word: "邮票", maskIndex: 1, target: "票", options: ["票", "飘", "漂", "栗"], hint: "上面是“西”变形，下面是“示”" },
    { id: "cv11", unit: 2, pinyin: "liáng shuǎng", word: "凉爽", maskIndex: 0, target: "凉", options: ["凉", "惊", "京", "谅"], hint: "清凉是两点水，不是三点水" },
    { id: "cv12", unit: 2, pinyin: "fēng shōu", word: "丰收", maskIndex: 0, target: "丰", options: ["丰", "风", "枫", "封"], hint: "秋天庄稼大丰收" },
    { id: "cv13", unit: 3, pinyin: "zhǔn bèi", word: "准备", maskIndex: 0, target: "准", options: ["准", "淮", "推", "谁"], hint: "两点水加隹，不要多一点" },
    { id: "cv14", unit: 3, pinyin: "bào fēng yǔ", word: "暴风雨", maskIndex: 0, target: "暴", options: ["暴", "爆", "瀑", "抱"], hint: "日字头，暴风雨没有火字旁" },
    { id: "cv15", unit: 3, pinyin: "piào liang", word: "漂亮", maskIndex: 0, target: "漂", options: ["漂", "飘", "票", "瓢"], hint: "漂亮是三点水，飘扬是风字旁" },
    { id: "cv16", unit: 3, pinyin: "zhù yì", word: "注意", maskIndex: 0, target: "注", options: ["注", "住", "柱", "驻"], hint: "三点水“注意”，单人旁是“居住”" },
    { id: "cv17", unit: 4, pinyin: "kě lián", word: "可怜", maskIndex: 1, target: "怜", options: ["怜", "冷", "铃", "邻"], hint: "心里同情叫可怜，竖心旁加令" },
    { id: "cv18", unit: 4, pinyin: "lǚ xíng", word: "旅行", maskIndex: 0, target: "旅", options: ["旅", "族", "旋", "放"], hint: "方字旁，不要和“民族”的族混了" },
    { id: "cv19", unit: 4, pinyin: "lái de jí", word: "来得及", maskIndex: 2, target: "及", options: ["及", "级", "极", "急"], hint: "赶得上叫“来得及”" },
    { id: "cv20", unit: 4, pinyin: "jiù mìng", word: "救命", maskIndex: 0, target: "救", options: ["救", "求", "球", "就"], hint: "左边是“求”，右边加反文旁" },
    { id: "cv21", unit: 4, pinyin: "xiāo huà", word: "消化", maskIndex: 0, target: "消", options: ["消", "悄", "梢", "削"], hint: "三点水加肖，消化食物" },
    { id: "cv22", unit: 5, pinyin: "cuì lǜ", word: "翠绿", maskIndex: 0, target: "翠", options: ["翠", "萃", "脆", "碎"], hint: "翠鸟的羽毛很美，上面是“羽”" },
    { id: "cv23", unit: 5, pinyin: "jìng qiāo qiāo", word: "静悄悄", maskIndex: 1, target: "悄", options: ["悄", "消", "梢", "稍"], hint: "竖心旁加肖，安静不出声" },
    { id: "cv24", unit: 5, pinyin: "guān chá", word: "观察", maskIndex: 1, target: "察", options: ["察", "查", "擦", "茶"], hint: "宝盖头“观察”，不是检查的“查”" },
    { id: "cv25", unit: 5, pinyin: "wán shuǎ", word: "玩耍", maskIndex: 1, target: "耍", options: ["耍", "要", "票", "栗"], hint: "上面是“而”，下面是“女”" },
    { id: "cv26", unit: 5, pinyin: "pú gōng yīng", word: "蒲公英", maskIndex: 0, target: "蒲", options: ["蒲", "葡", "铺", "捕"], hint: "草字头下面三点水加甫" },
    { id: "cv27", unit: 6, pinyin: "mào mì", word: "茂密", maskIndex: 1, target: "密", options: ["密", "蜜", "秘", "觅"], hint: "树林茂密下面是个“山”，蜂蜜下面才是“虫”" },
    { id: "cv28", unit: 6, pinyin: "chéng qún jié duì", word: "成群结队", maskIndex: 2, target: "结", options: ["结", "洁", "节", "接"], hint: "绞丝旁“结成队伍”" },
    { id: "cv29", unit: 6, pinyin: "hǎi bīn", word: "海滨", maskIndex: 1, target: "滨", options: ["滨", "宾", "缤", "演"], hint: "海边有水，三点水加宾" },
    { id: "cv30", unit: 6, pinyin: "yán yán shí shí", word: "严严实实", maskIndex: 0, target: "严", options: ["严", "炎", "研", "言"], hint: "森林枝叶挡得严严实实" },
    { id: "cv31", unit: 6, pinyin: "bǎo kù", word: "宝库", maskIndex: 1, target: "库", options: ["库", "裤", "座", "床"], hint: "广字头里一辆“车”" },
    { id: "cv32", unit: 7, pinyin: "měi miào", word: "美妙", maskIndex: 1, target: "妙", options: ["妙", "抄", "吵", "炒"], hint: "女字旁加少，美妙的声音" },
    { id: "cv33", unit: 7, pinyin: "yǎn zòu", word: "演奏", maskIndex: 1, target: "奏", options: ["奏", "凑", "泰", "春"], hint: "奏乐下面是“天”" },
    { id: "cv34", unit: 7, pinyin: "gǎn shòu", word: "感受", maskIndex: 1, target: "受", options: ["受", "爱", "授", "收"], hint: "感受中间是秃宝盖，不是“友”" },
    { id: "cv35", unit: 7, pinyin: "jǐng rán yǒu xù", word: "井然有序", maskIndex: 3, target: "序", options: ["序", "叙", "绪", "须"], hint: "广字头加予，有顺序" },
    { id: "cv36", unit: 7, pinyin: "ào mì", word: "奥秘", maskIndex: 1, target: "秘", options: ["秘", "密", "蜜", "必"], hint: "禾木旁加必，大自然的奥秘" },
    { id: "cv37", unit: 8, pinyin: "xùn sù", word: "迅速", maskIndex: 0, target: "迅", options: ["迅", "讯", "汛", "迎"], hint: "走之底，动作很快" },
    { id: "cv38", unit: 8, pinyin: "zhēng fēn duó miǎo", word: "争分夺秒", maskIndex: 2, target: "夺", options: ["夺", "多", "朵", "躲"], hint: "大字下面一个“寸”，抢夺时间" },
    { id: "cv39", unit: 8, pinyin: "lù xù", word: "陆续", maskIndex: 1, target: "续", options: ["续", "读", "卖", "实"], hint: "绞丝旁加卖，一个接一个" },
    { id: "cv40", unit: 8, pinyin: "mù dèng kǒu dāi", word: "目瞪口呆", maskIndex: 1, target: "瞪", options: ["瞪", "登", "灯", "橙"], hint: "用眼睛看，目字旁加登" }
  ],

  // 语文多音字辨析（全部源自三上识字表蓝色多音字）
  chinesePolyphones: [
    { id: "cp1", unit: 1, sentence: "我们在学校里度过了一个快乐的【假】期。", char: "假", answer: "jià", options: ["jià", "jiǎ"], hint: "放假、假期读四声 jià；真假读三声 jiǎ" },
    { id: "cp2", unit: 1, sentence: "老师教我们【背】诵古诗。", char: "背", answer: "bèi", options: ["bèi", "bēi"], hint: "背诵、后背读 bèi；背书包读 bēi" },
    { id: "cp3", unit: 2, sentence: "知有儿童【挑】促织，夜深篱落一灯明。", char: "挑", answer: "tiǎo", options: ["tiǎo", "tiāo"], hint: "用细棍拨动蟋蟀读三声 tiǎo；挑水读 tiāo" },
    { id: "cp4", unit: 3, sentence: "青头大吃一惊，连忙【答】应了红头。", char: "答", answer: "dā", options: ["dā", "dá"], hint: "答应读一声 dā；回答读二声 dá" },
    { id: "cp5", unit: 4, sentence: "红头不小心被大黄牛卷进嘴里，【几】乎要哭了。", char: "几", answer: "jī", options: ["jī", "jǐ"], hint: "几乎、茶几读 jī；几个读 jǐ" },
    { id: "cp6", unit: 6, sentence: "大家听到去海边玩的消息非常【兴】奋。", char: "兴", answer: "xīng", options: ["xīng", "xìng"], hint: "兴奋读一声 xīng；高兴读四声 xìng" },
    { id: "cp7", unit: 7, sentence: "欲把西湖比西子，淡妆浓【抹】总相宜。", char: "抹", answer: "mǒ", options: ["mǒ", "mā"], hint: "涂抹、浓抹读 mǒ；抹布读 mā" },
    { id: "cp8", unit: 7, sentence: "王维写的古诗《鹿【柴】》非常幽静。", char: "柴", answer: "zhài", options: ["zhài", "chái"], hint: "课本注释：鹿柴的“柴”同“寨”，读 zhài！" },
    { id: "cp9", unit: 8, sentence: "白求恩【大】夫在手术台旁坚持战斗。", char: "大", answer: "dài", options: ["dài", "dà"], hint: "大夫（医生）读 dài；大小读 dà" },
    { id: "cp10", unit: 8, sentence: "司马光持石击瓮破之，水迸，儿得活，一儿足跌【没】水中。", char: "没", answer: "mò", options: ["mò", "méi"], hint: "淹没在水中读 mò；没有读 méi" }
  ],

  // 语文古诗与日积月累（全 8 单元真题）
  chinesePoems: [
    { id: "pm1", unit: 1, source: "《所见》· 清·袁枚", prompt: "牧童骑黄牛，歌声振林樾。意欲捕鸣蝉，__________。", answer: "忽然闭口立", options: ["忽然闭口立", "散作满河星", "夜深篱落一灯明", "复照青苔上"], hint: "小牧童想捉树上叫着的蝉，立刻安静地闭嘴站住了" },
    { id: "pm2", unit: 2, source: "《望洞庭》· 唐·刘禹锡", prompt: "遥望洞庭山水翠，__________。", answer: "白银盘里一青螺", options: ["白银盘里一青螺", "霜叶红于二月花", "淡妆浓抹总相宜", "轻舟已过万重山"], hint: "把洞庭湖比作白银盘，君山比作小青螺" },
    { id: "pm3", unit: 2, source: "《山行》· 唐·杜牧", prompt: "停车坐爱枫林晚，__________。", answer: "霜叶红于二月花", options: ["霜叶红于二月花", "白云生处有人家", "白银盘里一青螺", "孤帆一片日边来"], hint: "经过霜打的枫叶比二月的春花还要红艳" },
    { id: "pm4", unit: 2, source: "《夜书所见》· 宋·叶绍翁", prompt: "知有儿童挑促织，__________。", answer: "夜深篱落一灯明", options: ["夜深篱落一灯明", "江上秋风动客情", "忽然闭口立", "闻歌始觉有人来"], hint: "深夜篱笆旁边亮着一盏灯火" },
    { id: "pm5", unit: 2, source: "《舟夜书所见》· 清·查慎行", prompt: "微微风簇浪，__________。", answer: "散作满河星", options: ["散作满河星", "孤光一点萤", "碧水东流至此回", "轻舟已过万重山"], hint: "微风吹起波浪，灯光散开像满河星星" },
    { id: "pm6", unit: 3, source: "第三单元·日积月累《孟子》", prompt: "仁者爱人，__________。", answer: "有礼者敬人", options: ["有礼者敬人", "不贰过", "其利断金", "任重而道远"], hint: "有礼貌的人会尊敬别人" },
    { id: "pm7", unit: 4, source: "第四单元·日积月累", prompt: "人心齐，__________。", answer: "泰山移", options: ["泰山移", "其利断金", "顶个诸葛亮", "金石可镂"], hint: "只要大家齐心协力，连泰山都能移动" },
    { id: "pm8", unit: 4, source: "第四单元·日积月累", prompt: "二人同心，__________。", answer: "其利断金", options: ["其利断金", "泰山移", "顶个诸葛亮", "有礼者敬人"], hint: "两个人一条心，锋利得能斩断金属" },
    { id: "pm9", unit: 4, source: "第四单元·数字成语", prompt: "下面哪个成语和“百发百中、四面八方”一样含有两个数字？", answer: "七上八下", options: ["七上八下", "成群结队", "争分夺秒", "井然有序"], hint: "找里面藏着两个数字的成语：七、八" },
    { id: "pm10", unit: 6, source: "《早发白帝城》· 唐·李白", prompt: "两岸猿声啼不住，__________。", answer: "轻舟已过万重山", options: ["轻舟已过万重山", "千里江陵一日还", "孤帆一片日边来", "白银盘里一青螺"], hint: "轻快的小船已经驶过了重重叠叠的大山" },
    { id: "pm11", unit: 7, source: "《鹿柴》· 唐·王维", prompt: "返景入深林，__________。", answer: "复照青苔上", options: ["复照青苔上", "但闻人语响", "散作满河星", "忽然闭口立"], hint: "傍晚的阳光照进深林，又映照在青苔上" },
    { id: "pm12", unit: 7, source: "《望天门山》· 唐·李白", prompt: "两岸青山相对出，__________。", answer: "孤帆一片日边来", options: ["孤帆一片日边来", "碧水东流至此回", "轻舟已过万重山", "淡妆浓抹总相宜"], hint: "一只小船从太阳升起的水天边驶来" },
    { id: "pm13", unit: 7, source: "《饮湖上初晴后雨》· 宋·苏轼", prompt: "欲把西湖比西子，__________。", answer: "淡妆浓抹总相宜", options: ["淡妆浓抹总相宜", "山色空蒙雨亦奇", "白银盘里一青螺", "霜叶红于二月花"], hint: "把西湖比作西施，淡妆浓抹都很合适" },
    { id: "pm14", unit: 7, source: "《采莲曲》· 唐·王昌龄", prompt: "乱入池中看不见，__________。", answer: "闻歌始觉有人来", options: ["闻歌始觉有人来", "芙蓉向脸两边开", "夜深篱落一灯明", "但闻人语响"], hint: "听到歌声才知道池塘里有人来了" },
    { id: "pm15", unit: 8, source: "《司马光》· 文言文", prompt: "众皆弃去，光持石击瓮破之，水迸，__________。", answer: "儿得活", options: ["儿得活", "足跌没水中", "群儿戏于庭", "金石可镂"], hint: "缸破水流出来，掉进缸里的小孩得救了" },
    { id: "pm16", unit: 8, source: "第八单元·日积月累《荀子》", prompt: "锲而舍之，朽木不折；锲而不舍，__________。", answer: "金石可镂", options: ["金石可镂", "任重而道远", "其利断金", "泰山移"], hint: "只要坚持不放弃，连金属和石头都能雕刻成功" }
  ],

  // 6. 数学三上同步专项题库（混合运算分步、测量、小数、年月日）
  mathMixedOrder: [
    { expr: "24 + 6 × 3", stepChoices: ["24 + 6", "6 × 3"], firstStep: "6 × 3", firstVal: 18, finalVal: 42, tip: "有加有乘，先算乘法再算加法：6×3=18，再算 24+18=42" },
    { expr: "50 - 7 × 5", stepChoices: ["50 - 7", "7 × 5"], firstStep: "7 × 5", firstVal: 35, finalVal: 15, tip: "有减有乘，先算乘法：7×5=35，再算 50-35=15" },
    { expr: "(18 + 12) ÷ 5", stepChoices: ["18 + 12", "12 ÷ 5"], firstStep: "18 + 12", firstVal: 30, finalVal: 6, tip: "有小括号时，小括号老大最先算！18+12=30，30÷5=6" },
    { expr: "8 × 6 - 19", stepChoices: ["8 × 6", "6 - 19"], firstStep: "8 × 6", firstVal: 48, finalVal: 29, tip: "先算乘法 8×6=48，再算 48-19=29" },
    { expr: "36 + 24 ÷ 6", stepChoices: ["36 + 24", "24 ÷ 6"], firstStep: "24 ÷ 6", firstVal: 4, finalVal: 40, tip: "有加有除，先算除法：24÷6=4，再算 36+4=40" },
    { expr: "9 × (15 - 8)", stepChoices: ["9 × 15", "15 - 8"], firstStep: "15 - 8", firstVal: 7, finalVal: 63, tip: "先算小括号里：15-8=7，再算 9×7=63" },
    { expr: "72 ÷ 8 + 25", stepChoices: ["72 ÷ 8", "8 + 25"], firstStep: "72 ÷ 8", firstVal: 9, finalVal: 34, tip: "先算除法 72÷8=9，再算 9+25=34" },
    { expr: "(45 - 9) ÷ 4", stepChoices: ["45 - 9", "9 ÷ 4"], firstStep: "45 - 9", firstVal: 36, finalVal: 9, tip: "先算小括号里 45-9=36，再算 36÷4=9" },
    { expr: "64 - 48 ÷ 6", stepChoices: ["64 - 48", "48 ÷ 6"], firstStep: "48 ÷ 6", firstVal: 8, finalVal: 56, tip: "有减有除，先算除法 48÷6=8，再算 64-8=56" },
    { expr: "7 × (3 + 6)", stepChoices: ["7 × 3", "3 + 6"], firstStep: "3 + 6", firstVal: 9, finalVal: 63, tip: "小括号最优先：3+6=9，再算 7×9=63" },
    { expr: "42 ÷ (13 - 6)", stepChoices: ["42 ÷ 13", "13 - 6"], firstStep: "13 - 6", firstVal: 7, finalVal: 6, tip: "先算小括号里 13-6=7，再算 42÷7=6" },
    { expr: "15 + 9 × 4", stepChoices: ["15 + 9", "9 × 4"], firstStep: "9 × 4", firstVal: 36, finalVal: 51, tip: "先算乘法 9×4=36，再算 15+36=51" }
  ],

  mathSyncQuestions: [
    // 测量（二）
    { unit: "测量", q: "3 千米 =（   ）米", answer: "3000", options: ["30", "300", "3000", "30000"], hint: "1 千米 = 1000 米，所以 3 千米 = 3000 米" },
    { unit: "测量", q: "5 分米 =（   ）厘米", answer: "50", options: ["5", "50", "500", "15"], hint: "1 分米 = 10 厘米，5 分米就是 50 厘米" },
    { unit: "测量", q: "40 毫米 =（   ）厘米", answer: "4", options: ["4", "40", "400", "0.4"], hint: "1 厘米 = 10 毫米，去掉一个 0 就是 4 厘米" },
    { unit: "测量", q: "一支新铅笔大约长 18（   ）", answer: "厘米", options: ["毫米", "厘米", "分米", "千米"], hint: "铅笔长度用厘米最合适，大约 18 厘米" },
    // 认识小数
    { unit: "小数", q: "一杯小奶茶 8 元 5 角，写成小数是（   ）元", answer: "8.5", options: ["8.5", "8.05", "0.85", "85"], hint: "元在小数点左边，角在小数点后第一位：8.5 元" },
    { unit: "小数", q: "3 元 8 分写成小数是（   ）元", answer: "3.08", options: ["3.8", "3.08", "3.80", "0.38"], hint: "角的位置没有数要补 0，所以是 3.08 元！" },
    { unit: "小数", q: "买一根 2.4 元的雪糕和一包 3.5 元的饼干，一共多少元？", answer: "5.9", options: ["5.9", "5.8", "6.9", "5.1"], hint: "小数点对齐相加：2+3=5，0.4+0.5=0.9，共 5.9 元" },
    { unit: "小数", q: "买一份 12.8 元的鸡米花，付了 15 元，应找回（   ）元", answer: "2.2", options: ["2.2", "3.2", "2.8", "3.8"], hint: "15.0 - 12.8：十分位 0 借 1 变 10 减 8 得 2，14-12=2，找回 2.2 元" },
    { unit: "小数", q: "比大小：4.6 元 ○ 4.09 元", answer: ">", options: [">", "<", "="], hint: "先比整数都是 4，再比十分位：6 > 0，所以 4.6 > 4.09！" },
    { unit: "小数", q: "4.7 + 2.6 =（   ）", answer: "7.3", options: ["6.3", "7.3", "6.13", "7.2"], hint: "7+6=13 写 3 进 1，4+2+1=7，结果是 7.3" },
    // 乘除法口算应用
    { unit: "乘除", q: "每盒蛋挞 20 元，买 4 盒一共需要（   ）元", answer: "80", options: ["60", "80", "24", "800"], hint: "先算 2×4=8，再添回 1 个 0 就是 80 元" },
    { unit: "乘除", q: "把 60 颗星星平均分给 3 个小朋友，每人分到（   ）颗", answer: "20", options: ["2", "20", "30", "18"], hint: "先算 6÷3=2，再添 1 个 0 得 20 颗" },
    { unit: "乘除", q: "48 ÷ 4 =（   ）", answer: "12", options: ["12", "14", "16", "22"], hint: "拆成 40÷4=10 和 8÷4=2，合起来 10+2=12" },
    { unit: "乘除", q: "23 × 3 =（   ）", answer: "69", options: ["66", "69", "59", "79"], hint: "20×3=60，3×3=9，60+9=69" },
    // 年月日
    { unit: "年月日", q: "一年有 12 个月，下面哪个月份是 31 天的大月？", answer: "8月", options: ["4月", "6月", "8月", "9月"], hint: "口诀：一三五七八十腊，三十一天永不差！" },
    { unit: "年月日", q: "下午 3 时用 24 时计时法表示是（   ）", answer: "15时", options: ["3时", "13时", "15时", "17时"], hint: "下午时间加上 12：3 + 12 = 15 时" }
  ],

  // 7. 魔法安静书 4 大主题场景
  scenes: [
    { id: "room", name: "萌宠小屋", icon: "🏠", bgClass: "scene-room", desc: "布置小公主的温暖小房间" },
    { id: "cafe", name: "奶茶炸鸡铺", icon: "🧋", bgClass: "scene-cafe", desc: "最爱的甜品奶茶与炸鸡小店" },
    { id: "garden", name: "彩虹花园", icon: "🌸", bgClass: "scene-garden", desc: "种满鲜花和动物朋友的花园" },
    { id: "study", name: "星光书房", icon: "✨", bgClass: "scene-study", desc: "贴满星星与奖杯的魔法书桌" }
  ],

  // 8. 28 张精致矢量手绘 SVG 贴纸（固定归属 4 个场景各 7 个精美陈列位，闯关自动贴入，零拖拽分心）
  stickers: [
    { id: "st-milktea", scene: "cafe", slotX: 24, slotY: 62, slotRot: -5, name: "波霸奶茶", tag: "甜品", unlockDefault: true, svg: `<svg viewBox="0 0 80 80"><rect x="36" y="6" width="8" height="22" rx="4" fill="#F06D7E" stroke="#362B25" stroke-width="2.5"/><path d="M22 26 H58 L53 68 Q52 72 48 72 H32 Q28 72 27 68 Z" fill="#F9DFC2" stroke="#362B25" stroke-width="2.5"/><path d="M20 26 Q40 16 60 26 Z" fill="#FFF7EE" stroke="#362B25" stroke-width="2.5"/><circle cx="32" cy="62" r="4" fill="#4A3528"/><circle cx="42" cy="64" r="4" fill="#4A3528"/><circle cx="49" cy="60" r="3.5" fill="#4A3528"/><circle cx="37" cy="55" r="3.5" fill="#4A3528"/><circle cx="34" cy="41" r="2.5" fill="#362B25"/><circle cx="46" cy="41" r="2.5" fill="#362B25"/><path d="M37 45 Q40 48 43 45" fill="none" stroke="#362B25" stroke-width="2" stroke-linecap="round"/><circle cx="30" cy="44" r="3" fill="#FF9EB5" opacity="0.7"/><circle cx="50" cy="44" r="3" fill="#FF9EB5" opacity="0.7"/></svg>` },
    { id: "st-chicken", scene: "cafe", slotX: 76, slotY: 64, slotRot: 7, name: "脆皮鸡腿", tag: "美食", unlockDefault: true, svg: `<svg viewBox="0 0 80 80"><path d="M50 48 L64 62" stroke="#FFF4E4" stroke-width="9" stroke-linecap="round"/><path d="M50 48 L64 62" stroke="#362B25" stroke-width="2.5" stroke-linecap="round"/><circle cx="67" cy="60" r="5" fill="#FFF4E4" stroke="#362B25" stroke-width="2.2"/><circle cx="62" cy="66" r="5" fill="#FFF4E4" stroke="#362B25" stroke-width="2.2"/><path d="M18 32 C14 18 30 12 44 18 C58 24 62 42 52 50 C42 58 22 50 18 32 Z" fill="#F29E38" stroke="#362B25" stroke-width="2.6"/><circle cx="32" cy="30" r="2.4" fill="#362B25"/><circle cx="42" cy="34" r="2.4" fill="#362B25"/><path d="M34 37 Q37 40 40 38" fill="none" stroke="#362B25" stroke-width="2" stroke-linecap="round"/><circle cx="28" cy="34" r="3" fill="#FF8C8C" opacity="0.7"/><path d="M26 22 Q32 18 38 20" fill="none" stroke="#FFE1A8" stroke-width="3" stroke-linecap="round"/></svg>` },
    { id: "st-cat", scene: "room", slotX: 50, slotY: 66, slotRot: -3, name: "布丁小猫", tag: "萌宠", unlockDefault: true, svg: `<svg viewBox="0 0 80 80"><path d="M20 34 L16 14 L32 24 Z" fill="#FFE0B2" stroke="#362B25" stroke-width="2.5" stroke-linejoin="round"/><path d="M60 34 L64 14 L48 24 Z" fill="#FFE0B2" stroke="#362B25" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="40" cy="46" rx="25" ry="22" fill="#FFF3DC" stroke="#362B25" stroke-width="2.5"/><path d="M22 20 L20 17 L27 22" fill="#FF9EB5"/><path d="M58 20 L60 17 L53 22" fill="#FF9EB5"/><circle cx="31" cy="44" r="3" fill="#362B25"/><circle cx="49" cy="44" r="3" fill="#362B25"/><ellipse cx="40" cy="48" rx="3" ry="2" fill="#F06D7E"/><path d="M36 52 Q40 55 44 52" fill="none" stroke="#362B25" stroke-width="2" stroke-linecap="round"/><circle cx="25" cy="49" r="3.5" fill="#FF9EB5" opacity="0.65"/><circle cx="55" cy="49" r="3.5" fill="#FF9EB5" opacity="0.65"/><path d="M36 25 V31 M40 24 V31 M44 25 V31" stroke="#E89428" stroke-width="2.5" stroke-linecap="round"/></svg>` },
    { id: "st-crown", scene: "room", slotX: 50, slotY: 31, slotRot: 4, name: "小公主皇冠", tag: "配饰", unlockDefault: true, svg: `<svg viewBox="0 0 80 80"><path d="M14 58 L10 26 L28 40 L40 18 L52 40 L70 26 L66 58 Z" fill="#FFD166" stroke="#362B25" stroke-width="2.6" stroke-linejoin="round"/><rect x="14" y="54" width="52" height="10" rx="4" fill="#F4A236" stroke="#362B25" stroke-width="2.5"/><circle cx="40" cy="16" r="4" fill="#F06D7E" stroke="#362B25" stroke-width="2"/><circle cx="10" cy="24" r="3.5" fill="#647CE6" stroke="#362B25" stroke-width="2"/><circle cx="70" cy="24" r="3.5" fill="#2FA68F" stroke="#362B25" stroke-width="2"/><circle cx="40" cy="46" r="4" fill="#FF7A8A" stroke="#362B25" stroke-width="2"/></svg>` },
    { id: "st-bunny", scene: "room", slotX: 22, slotY: 64, slotRot: -6, name: "垂耳小兔", tag: "萌宠", svg: `<svg viewBox="0 0 80 80"><ellipse cx="26" cy="24" rx="7" ry="18" transform="rotate(-12 26 24)" fill="#FFF5F7" stroke="#362B25" stroke-width="2.5"/><ellipse cx="54" cy="24" rx="7" ry="18" transform="rotate(12 54 24)" fill="#FFF5F7" stroke="#362B25" stroke-width="2.5"/><ellipse cx="26" cy="24" rx="3.5" ry="12" transform="rotate(-12 26 24)" fill="#FFC2D1"/><ellipse cx="54" cy="24" rx="3.5" ry="12" transform="rotate(12 54 24)" fill="#FFC2D1"/><circle cx="40" cy="48" r="22" fill="#FFFFFF" stroke="#362B25" stroke-width="2.5"/><circle cx="32" cy="46" r="2.8" fill="#362B25"/><circle cx="48" cy="46" r="2.8" fill="#362B25"/><path d="M38 51 L40 53 L42 51" fill="none" stroke="#F06D7E" stroke-width="2.2" stroke-linecap="round"/><circle cx="26" cy="51" r="3.8" fill="#FF9EB5" opacity="0.7"/><circle cx="54" cy="51" r="3.8" fill="#FF9EB5" opacity="0.7"/></svg>` },
    { id: "st-cake", scene: "cafe", slotX: 50, slotY: 66, slotRot: 0, name: "草莓蛋糕", tag: "甜品", svg: `<svg viewBox="0 0 80 80"><rect x="16" y="38" width="48" height="28" rx="6" fill="#FFE6EB" stroke="#362B25" stroke-width="2.5"/><path d="M16 42 Q24 50 32 42 Q40 50 48 42 Q56 50 64 42 V36 Q64 32 60 32 H20 Q16 32 16 36 Z" fill="#FFFFFF" stroke="#362B25" stroke-width="2.5"/><path d="M40 14 C33 14 31 24 40 31 C49 24 47 14 40 14 Z" fill="#F06D7E" stroke="#362B25" stroke-width="2.2"/><path d="M36 14 Q40 10 44 14" fill="none" stroke="#2FA68F" stroke-width="3" stroke-linecap="round"/><line x1="18" y1="54" x2="62" y2="54" stroke="#F06D7E" stroke-width="3" stroke-dasharray="6 4"/></svg>` },
    { id: "st-panda", scene: "cafe", slotX: 50, slotY: 32, slotRot: -4, name: "滚滚熊猫", tag: "萌宠", svg: `<svg viewBox="0 0 80 80"><circle cx="22" cy="24" r="9" fill="#362B25"/><circle cx="58" cy="24" r="9" fill="#362B25"/><circle cx="40" cy="44" r="23" fill="#FFFFFF" stroke="#362B25" stroke-width="2.6"/><ellipse cx="30" cy="43" rx="6" ry="7.5" transform="rotate(-15 30 43)" fill="#362B25"/><ellipse cx="50" cy="43" rx="6" ry="7.5" transform="rotate(15 50 43)" fill="#362B25"/><circle cx="31" cy="42" r="2.2" fill="#FFFFFF"/><circle cx="49" cy="42" r="2.2" fill="#FFFFFF"/><ellipse cx="40" cy="50" rx="3.5" ry="2.2" fill="#362B25"/><circle cx="24" cy="52" r="3.5" fill="#FF9EB5" opacity="0.7"/><circle cx="56" cy="52" r="3.5" fill="#FF9EB5" opacity="0.7"/></svg>` },
    { id: "st-dog", scene: "room", slotX: 78, slotY: 64, slotRot: 6, name: "柴犬小旺", tag: "萌宠", svg: `<svg viewBox="0 0 80 80"><path d="M18 34 L16 14 L32 24 Z" fill="#F4A236" stroke="#362B25" stroke-width="2.5"/><path d="M62 34 L64 14 L48 24 Z" fill="#F4A236" stroke="#362B25" stroke-width="2.5"/><ellipse cx="40" cy="46" rx="25" ry="21" fill="#F7B955" stroke="#362B25" stroke-width="2.5"/><ellipse cx="40" cy="53" rx="18" ry="13" fill="#FFF8EE"/><circle cx="31" cy="42" r="3" fill="#362B25"/><circle cx="49" cy="42" r="3" fill="#362B25"/><ellipse cx="40" cy="48" rx="4" ry="2.8" fill="#362B25"/><path d="M36 53 Q40 57 44 53" fill="none" stroke="#362B25" stroke-width="2" stroke-linecap="round"/><circle cx="26" cy="49" r="3.5" fill="#FF9EB5" opacity="0.65"/><circle cx="54" cy="49" r="3.5" fill="#FF9EB5" opacity="0.65"/></svg>` },
    { id: "st-bow", scene: "room", slotX: 24, slotY: 32, slotRot: -10, name: "蝴蝶结", tag: "配饰", svg: `<svg viewBox="0 0 80 80"><path d="M40 40 L14 22 Q8 40 14 58 Z" fill="#FF8FA3" stroke="#362B25" stroke-width="2.5" stroke-linejoin="round"/><path d="M40 40 L66 22 Q72 40 66 58 Z" fill="#FF8FA3" stroke="#362B25" stroke-width="2.5" stroke-linejoin="round"/><circle cx="40" cy="40" r="8" fill="#F06D7E" stroke="#362B25" stroke-width="2.5"/><circle cx="22" cy="40" r="2.5" fill="#FFF"/><circle cx="58" cy="40" r="2.5" fill="#FFF"/></svg>` },
    { id: "st-rainbow", scene: "garden", slotX: 50, slotY: 28, slotRot: 0, name: "软糖彩虹", tag: "自然", svg: `<svg viewBox="0 0 80 80"><path d="M14 54 A26 26 0 0 1 66 54" fill="none" stroke="#FF7A8A" stroke-width="7" stroke-linecap="round"/><path d="M21 54 A19 19 0 0 1 59 54" fill="none" stroke="#FFD166" stroke-width="7" stroke-linecap="round"/><path d="M28 54 A12 12 0 0 1 52 54" fill="none" stroke="#5DD3B6" stroke-width="7" stroke-linecap="round"/><circle cx="18" cy="56" r="9" fill="#FFF" stroke="#362B25" stroke-width="2.2"/><circle cx="62" cy="56" r="9" fill="#FFF" stroke="#362B25" stroke-width="2.2"/></svg>` },
    { id: "st-sunflower", scene: "garden", slotX: 22, slotY: 64, slotRot: -4, name: "向日葵", tag: "植物", svg: `<svg viewBox="0 0 80 80"><line x1="40" y1="45" x2="40" y2="72" stroke="#2FA68F" stroke-width="4.5" stroke-linecap="round"/><ellipse cx="50" cy="60" rx="8" ry="4" transform="rotate(-25 50 60)" fill="#4CC9A6" stroke="#362B25" stroke-width="2"/><g fill="#FFD166" stroke="#362B25" stroke-width="2"><circle cx="40" cy="18" r="7"/><circle cx="54" cy="24" r="7"/><circle cx="58" cy="36" r="7"/><circle cx="52" cy="48" r="7"/><circle cx="40" cy="52" r="7"/><circle cx="28" cy="48" r="7"/><circle cx="22" cy="36" r="7"/><circle cx="26" cy="24" r="7"/></g><circle cx="40" cy="35" r="13" fill="#8B5A3C" stroke="#362B25" stroke-width="2.4"/><circle cx="36" cy="34" r="2" fill="#FFF"/><circle cx="44" cy="34" r="2" fill="#FFF"/><path d="M36 39 Q40 42 44 39" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round"/></svg>` },
    { id: "st-starlamp", scene: "study", slotX: 24, slotY: 32, slotRot: -8, name: "星星夜灯", tag: "装饰", svg: `<svg viewBox="0 0 80 80"><path d="M40 10 L48 30 L70 32 L53 46 L58 68 L40 56 L22 68 L27 46 L10 32 L32 30 Z" fill="#FFE066" stroke="#362B25" stroke-width="2.6" stroke-linejoin="round"/><circle cx="34" cy="40" r="2.5" fill="#362B25"/><circle cx="46" cy="40" r="2.5" fill="#362B25"/><path d="M37 45 Q40 48 43 45" fill="none" stroke="#362B25" stroke-width="2" stroke-linecap="round"/><circle cx="30" cy="44" r="3" fill="#FF9EB5" opacity="0.7"/><circle cx="50" cy="44" r="3" fill="#FF9EB5" opacity="0.7"/></svg>` },
    { id: "st-donut", scene: "cafe", slotX: 24, slotY: 32, slotRot: -12, name: "草莓甜甜圈", tag: "甜品", svg: `<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="26" fill="#F4C089" stroke="#362B25" stroke-width="2.6"/><path d="M16 38 C16 20 64 20 64 38 C60 44 54 38 48 44 C42 48 36 42 30 46 C24 48 18 42 16 38 Z" fill="#FF9EB5" stroke="#362B25" stroke-width="2.2"/><circle cx="40" cy="40" r="9" fill="#FAF6F0" stroke="#362B25" stroke-width="2.5"/><rect x="27" y="25" width="6" height="2.6" rx="1.3" transform="rotate(20 27 25)" fill="#FFF"/><rect x="46" y="23" width="6" height="2.6" rx="1.3" transform="rotate(-25 46 23)" fill="#FFD166"/><rect x="52" y="34" width="6" height="2.6" rx="1.3" transform="rotate(40 52 34)" fill="#5DD3B6"/></svg>` },
    { id: "st-fox", scene: "garden", slotX: 50, slotY: 66, slotRot: 3, name: "小狐狸", tag: "萌宠", svg: `<svg viewBox="0 0 80 80"><path d="M18 32 L14 12 L34 24 Z" fill="#F28444" stroke="#362B25" stroke-width="2.5"/><path d="M62 32 L66 12 L46 24 Z" fill="#F28444" stroke="#362B25" stroke-width="2.5"/><path d="M16 42 Q40 18 64 42 L40 66 Z" fill="#F28444" stroke="#362B25" stroke-width="2.5" stroke-linejoin="round"/><path d="M22 46 Q40 56 58 46 L40 66 Z" fill="#FFF8F0"/><circle cx="31" cy="43" r="2.8" fill="#362B25"/><circle cx="49" cy="43" r="2.8" fill="#362B25"/><circle cx="40" cy="56" r="3.5" fill="#362B25"/></svg>` },
    { id: "st-bear", scene: "room", slotX: 36, slotY: 82, slotRot: 5, name: "泰迪小熊", tag: "萌宠", svg: `<svg viewBox="0 0 80 80"><circle cx="22" cy="24" r="9" fill="#C68B59" stroke="#362B25" stroke-width="2.5"/><circle cx="58" cy="24" r="9" fill="#C68B59" stroke="#362B25" stroke-width="2.5"/><circle cx="40" cy="45" r="23" fill="#D9A06E" stroke="#362B25" stroke-width="2.5"/><ellipse cx="40" cy="51" rx="10" ry="8" fill="#F9E5C9"/><circle cx="31" cy="42" r="2.8" fill="#362B25"/><circle cx="49" cy="42" r="2.8" fill="#362B25"/><ellipse cx="40" cy="48" rx="3.5" ry="2.5" fill="#362B25"/><path d="M36 53 Q40 56 44 53" fill="none" stroke="#362B25" stroke-width="2" stroke-linecap="round"/></svg>` },
    { id: "st-wand", scene: "study", slotX: 76, slotY: 34, slotRot: 10, name: "仙女魔法棒", tag: "配饰", svg: `<svg viewBox="0 0 80 80"><line x1="20" y1="64" x2="48" y2="36" stroke="#FF9EB5" stroke-width="7" stroke-linecap="round"/><line x1="20" y1="64" x2="48" y2="36" stroke="#362B25" stroke-width="2.2" stroke-linecap="round"/><path d="M52 12 L57 25 L70 27 L60 36 L63 49 L52 42 L41 49 L44 36 L34 27 L47 25 Z" fill="#FFD166" stroke="#362B25" stroke-width="2.4" stroke-linejoin="round"/><circle cx="26" cy="24" r="3" fill="#647CE6"/><circle cx="64" cy="58" r="2.5" fill="#F06D7E"/></svg>` },
    { id: "st-flower", scene: "garden", slotX: 78, slotY: 64, slotRot: 6, name: "樱花粉花", tag: "植物", svg: `<svg viewBox="0 0 80 80"><g fill="#FFB8C9" stroke="#362B25" stroke-width="2.4"><circle cx="40" cy="22" r="12"/><circle cx="57" cy="34" r="12"/><circle cx="50" cy="54" r="12"/><circle cx="30" cy="54" r="12"/><circle cx="23" cy="34" r="12"/></g><circle cx="40" cy="40" r="10" fill="#FFD166" stroke="#362B25" stroke-width="2.4"/></svg>` },
    { id: "st-cloud", scene: "garden", slotX: 22, slotY: 32, slotRot: -6, name: "棉花糖云", tag: "自然", svg: `<svg viewBox="0 0 80 80"><path d="M22 56 H58 A12 12 0 0 0 58 32 A16 16 0 0 0 28 28 A13 13 0 0 0 22 56 Z" fill="#FFFFFF" stroke="#362B25" stroke-width="2.6"/><circle cx="34" cy="43" r="2.4" fill="#362B25"/><circle cx="46" cy="43" r="2.4" fill="#362B25"/><path d="M37 47 Q40 50 43 47" fill="none" stroke="#362B25" stroke-width="2" stroke-linecap="round"/><circle cx="29" cy="46" r="3" fill="#FF9EB5" opacity="0.7"/><circle cx="51" cy="46" r="3" fill="#FF9EB5" opacity="0.7"/></svg>` },
    { id: "st-cherry", scene: "cafe", slotX: 76, slotY: 32, slotRot: 8, name: "双子樱桃", tag: "美食", svg: `<svg viewBox="0 0 80 80"><path d="M28 48 Q38 24 44 16 Q48 26 54 48" fill="none" stroke="#2FA68F" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="54" cy="20" rx="10" ry="5" transform="rotate(-20 54 20)" fill="#4CC9A6" stroke="#362B25" stroke-width="2.2"/><circle cx="27" cy="54" r="13" fill="#F0566A" stroke="#362B25" stroke-width="2.5"/><circle cx="53" cy="54" r="13" fill="#F0566A" stroke="#362B25" stroke-width="2.5"/><circle cx="23" cy="50" r="3" fill="#FFF" opacity="0.7"/><circle cx="49" cy="50" r="3" fill="#FFF" opacity="0.7"/></svg>` },
    { id: "st-moon", scene: "study", slotX: 50, slotY: 28, slotRot: 0, name: "晚安月亮", tag: "自然", svg: `<svg viewBox="0 0 80 80"><path d="M50 14 A26 26 0 1 0 64 58 A20 20 0 1 1 50 14 Z" fill="#FFE066" stroke="#362B25" stroke-width="2.6" stroke-linejoin="round"/><circle cx="54" cy="28" r="3" fill="#FF9EB5"/><circle cx="62" cy="40" r="2.2" fill="#647CE6"/></svg>` },
    { id: "st-bag", scene: "study", slotX: 22, slotY: 66, slotRot: -5, name: "小书包", tag: "学习", svg: `<svg viewBox="0 0 80 80"><path d="M30 22 A10 10 0 0 1 50 22" fill="none" stroke="#362B25" stroke-width="3.5"/><rect x="18" y="22" width="44" height="44" rx="12" fill="#FF8FA3" stroke="#362B25" stroke-width="2.6"/><path d="M18 36 Q40 46 62 36" fill="none" stroke="#362B25" stroke-width="2.4"/><rect x="26" y="46" width="28" height="14" rx="5" fill="#FFF0F2" stroke="#362B25" stroke-width="2.2"/><circle cx="40" cy="39" r="3.5" fill="#FFD166" stroke="#362B25" stroke-width="2"/></svg>` },
    { id: "st-lollipop", scene: "cafe", slotX: 37, slotY: 82, slotRot: -8, name: "彩虹棒棒糖", tag: "甜品", svg: `<svg viewBox="0 0 80 80"><line x1="40" y1="46" x2="40" y2="74" stroke="#FFF" stroke-width="6" stroke-linecap="round"/><line x1="40" y1="46" x2="40" y2="74" stroke="#362B25" stroke-width="2.4" stroke-linecap="round"/><circle cx="40" cy="30" r="20" fill="#FF8FA3" stroke="#362B25" stroke-width="2.6"/><path d="M40 30 m-14 0 a14 14 0 1 0 28 0 a10 10 0 1 0 -20 0 a6 6 0 1 0 12 0" fill="none" stroke="#FFF8E7" stroke-width="4" stroke-linecap="round"/></svg>` },
    { id: "st-butterfly", scene: "garden", slotX: 78, slotY: 32, slotRot: 10, name: "梦境蝴蝶", tag: "自然", svg: `<svg viewBox="0 0 80 80"><ellipse cx="26" cy="32" rx="14" ry="11" transform="rotate(-20 26 32)" fill="#9EB0FF" stroke="#362B25" stroke-width="2.4"/><ellipse cx="54" cy="32" rx="14" ry="11" transform="rotate(20 54 32)" fill="#9EB0FF" stroke="#362B25" stroke-width="2.4"/><ellipse cx="28" cy="50" rx="11" ry="9" transform="rotate(15 28 50)" fill="#FFB8C9" stroke="#362B25" stroke-width="2.4"/><ellipse cx="52" cy="50" rx="11" ry="9" transform="rotate(-15 52 50)" fill="#FFB8C9" stroke="#362B25" stroke-width="2.4"/><rect x="37" y="24" width="6" height="32" rx="3" fill="#362B25"/></svg>` },
    { id: "st-balloon", scene: "room", slotX: 76, slotY: 32, slotRot: 10, name: "心形气球", tag: "装饰", svg: `<svg viewBox="0 0 80 80"><path d="M40 52 Q36 62 42 72" fill="none" stroke="#362B25" stroke-width="2.2" stroke-linecap="round"/><path d="M40 52 C18 40 16 18 28 16 C35 15 39 21 40 24 C41 21 45 15 52 16 C64 18 62 40 40 52 Z" fill="#FF7A8A" stroke="#362B25" stroke-width="2.6"/><circle cx="30" cy="26" r="3.5" fill="#FFF" opacity="0.65"/></svg>` },
    { id: "st-pot", scene: "garden", slotX: 64, slotY: 82, slotRot: -3, name: "微笑盆栽", tag: "植物", svg: `<svg viewBox="0 0 80 80"><path d="M24 44 H56 L51 68 H29 Z" fill="#E89428" stroke="#362B25" stroke-width="2.5" stroke-linejoin="round"/><rect x="20" y="38" width="40" height="8" rx="3" fill="#F4B254" stroke="#362B25" stroke-width="2.4"/><path d="M40 38 C32 22 18 24 26 38 Z" fill="#4CC9A6" stroke="#362B25" stroke-width="2.4"/><path d="M40 38 C48 16 62 22 54 38 Z" fill="#2FA68F" stroke="#362B25" stroke-width="2.4"/><circle cx="35" cy="55" r="2" fill="#362B25"/><circle cx="45" cy="55" r="2" fill="#362B25"/><path d="M38 59 Q40 61 42 59" fill="none" stroke="#362B25" stroke-width="1.8" stroke-linecap="round"/></svg>` },
    { id: "st-unicorn", scene: "study", slotX: 50, slotY: 66, slotRot: 3, name: "彩虹独角兽", tag: "萌宠", svg: `<svg viewBox="0 0 80 80"><path d="M38 8 L45 26 L34 26 Z" fill="#FFD166" stroke="#362B25" stroke-width="2.3"/><path d="M22 36 Q26 16 50 24 Q64 30 60 52 Q56 66 36 66 Q20 66 22 36 Z" fill="#FFFFFF" stroke="#362B25" stroke-width="2.6"/><path d="M48 24 Q62 22 64 36 Q56 36 52 30 Z" fill="#FF9EB5" stroke="#362B25" stroke-width="2"/><circle cx="33" cy="42" r="2.8" fill="#362B25"/><circle cx="27" cy="48" r="3.5" fill="#FF9EB5" opacity="0.7"/></svg>` },
    { id: "st-music", scene: "study", slotX: 78, slotY: 66, slotRot: -6, name: "音符八音盒", tag: "装饰", svg: `<svg viewBox="0 0 80 80"><rect x="16" y="38" width="48" height="28" rx="7" fill="#9EB0FF" stroke="#362B25" stroke-width="2.6"/><path d="M36 32 V14 L52 10 V28" fill="none" stroke="#F06D7E" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="32" r="4.5" fill="#F06D7E"/><circle cx="48" cy="28" r="4.5" fill="#F06D7E"/><circle cx="40" cy="52" r="6" fill="#FFD166" stroke="#362B25" stroke-width="2.2"/></svg>` },
    { id: "st-trophy", scene: "study", slotX: 64, slotY: 82, slotRot: 4, name: "学霸小奖杯", tag: "荣誉", svg: `<svg viewBox="0 0 80 80"><path d="M22 18 H58 V34 C58 46 50 52 40 52 C30 52 22 46 22 34 Z" fill="#FFD166" stroke="#362B25" stroke-width="2.6"/><path d="M22 24 H13 C13 36 18 40 24 40" fill="none" stroke="#362B25" stroke-width="2.6"/><path d="M58 24 H67 C67 36 62 40 56 40" fill="none" stroke="#362B25" stroke-width="2.6"/><rect x="36" y="52" width="8" height="10" fill="#F4A236" stroke="#362B25" stroke-width="2.4"/><rect x="24" y="62" width="32" height="8" rx="3" fill="#F4A236" stroke="#362B25" stroke-width="2.4"/><path d="M40 24 L42.5 30 L49 30.5 L44 35 L45.5 41 L40 37.5 L34.5 41 L36 35 L31 30.5 L37.5 30 Z" fill="#FFF"/></svg>` }
  ]
};
