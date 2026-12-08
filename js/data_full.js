/* =========================================================
 * data_full.js — 三年级上册全册教材考点补全包 + 小公主作文魔法屋蓝图
 * 严格同步 2024 审核新版：
 *   - 语文（人教统编版三上）：补齐1-8单元词语表至120词、多音字24题、语文园地词句段24题、8篇单元习作积木
 *   - 数学（北师大版三上）：补齐图形与观察20题、两步应用题拆解20题
 *   - 英语（人教PEP版三上）：补齐26字母自然拼读 Letters & sounds
 * ========================================================= */

(function () {
  const D = window.APP_DATA;
  if (!D) return;

  // =========================================================
  // 1. 语文看拼音选字词扩充（cv41 ~ cv120，与原有 40 词合共 120 词，覆盖 1-8 单元）
  // =========================================================
  const extraCnVocab = [
    // 第1单元
    { id: "cv41", unit: 1, pinyin: "róng qiú", word: "绒球", maskIndex: 0, target: "绒", options: ["绒", "线", "城", "戒"], hint: "毛绒绒像丝线一样柔软，绞丝旁加戎" },
    { id: "cv42", unit: 1, pinyin: "cū zhuàng", word: "粗壮", maskIndex: 0, target: "粗", options: ["粗", "祖", "组", "租"], hint: "大米粒有粗有细，米字旁加且" },
    { id: "cv43", unit: 1, pinyin: "zhī gàn", word: "枝干", maskIndex: 0, target: "枝", options: ["枝", "技", "支", "肢"], hint: "树枝是木头长的，木字旁" },
    { id: "cv44", unit: 1, pinyin: "jié bái", word: "洁白", maskIndex: 0, target: "洁", options: ["洁", "结", "吉", "晴"], hint: "用水洗得干干净净，三点水加吉" },
    { id: "cv45", unit: 1, pinyin: "zhèn yǔ", word: "阵雨", maskIndex: 0, target: "阵", options: ["阵", "陈", "车", "际"], hint: "双耳旁加车，一阵雷阵雨" },
    { id: "cv46", unit: 1, pinyin: "fēng dí", word: "风笛", maskIndex: 1, target: "笛", options: ["笛", "苗", "油", "由"], hint: "笛子是用竹子做的，竹字头加由" },
    { id: "cv47", unit: 1, pinyin: "gōng kè", word: "功课", maskIndex: 1, target: "课", options: ["课", "颗", "棵", "果"], hint: "上课要用嘴说话，言字旁加果" },
    { id: "cv48", unit: 1, pinyin: "hōng xiǎng", word: "轰响", maskIndex: 0, target: "轰", options: ["轰", "车", "双", "轩"], hint: "上面一个车，下面一双“又”" },
    { id: "cv49", unit: 1, pinyin: "zǎo chen", word: "早晨", maskIndex: 1, target: "晨", options: ["晨", "辰", "城", "农"], hint: "早晨太阳升起，日字头加辰" },

    // 第2单元
    { id: "cv50", unit: 2, pinyin: "yán rè", word: "炎热", maskIndex: 0, target: "炎", options: ["炎", "严", "淡", "谈"], hint: "两把火叠在一起，表示非常热" },
    { id: "cv51", unit: 2, pinyin: "fēng shù", word: "枫树", maskIndex: 0, target: "枫", options: ["枫", "风", "丰", "疯"], hint: "枫树是一种树，木字旁加风" },
    { id: "cv52", unit: 2, pinyin: "jú huā", word: "菊花", maskIndex: 0, target: "菊", options: ["菊", "局", "橘", "举"], hint: "草字头下面包着一个“米”" },
    { id: "cv53", unit: 2, pinyin: "pín pín", word: "频频", maskIndex: 0, target: "频", options: ["频", "步", "涉", "顶"], hint: "左边是“步”，右边是“页”" },
    { id: "cv54", unit: 2, pinyin: "qì wèi", word: "气味", maskIndex: 1, target: "味", options: ["味", "妹", "未", "抹"], hint: "品尝味道要用嘴，口字旁加未" },
    { id: "cv55", unit: 2, pinyin: "pái liè", word: "排列", maskIndex: 0, target: "排", options: ["排", "非", "推", "辈"], hint: "用手把东西排整齐，提手旁加非" },
    { id: "cv56", unit: 2, pinyin: "tú àn", word: "图案", maskIndex: 1, target: "案", options: ["案", "安", "按", "暗"], hint: "上面是“安”，下面木桌“木”" },
    { id: "cv57", unit: 2, pinyin: "chí dào", word: "迟到", maskIndex: 0, target: "迟", options: ["迟", "尺", "近", "远"], hint: "走之底托着一个“尺”" },
    { id: "cv58", unit: 2, pinyin: "xiāng tián", word: "香甜", maskIndex: 1, target: "甜", options: ["甜", "舌", "甘", "填"], hint: "舌头尝到甘甜的味道，舌加甘" },

    // 第3单元
    { id: "cv59", unit: 3, pinyin: "mén bǎn", word: "门板", maskIndex: 1, target: "板", options: ["板", "饭", "返", "反"], hint: "门板是木头做的，木字旁加反" },
    { id: "cv60", unit: 3, pinyin: "páng biān", word: "旁边", maskIndex: 0, target: "旁", options: ["旁", "傍", "榜", "房"], hint: "上面是“立”，中间秃宝盖，下面是“方”" },
    { id: "cv61", unit: 3, pinyin: "ān xīn", word: "安心", maskIndex: 0, target: "安", options: ["安", "按", "案", "完"], hint: "宝盖头下面一个“女”，平安安心" },
    { id: "cv62", unit: 3, pinyin: "yīn cǐ", word: "因此", maskIndex: 1, target: "此", options: ["此", "比", "些", "紫"], hint: "左边是“止”，右边是“匕”" },
    { id: "cv63", unit: 3, pinyin: "héng xīn", word: "恒心", maskIndex: 0, target: "恒", options: ["恒", "但", "坦", "怕"], hint: "心里有长久的坚持，竖心旁加亘" },
    { id: "cv64", unit: 3, pinyin: "shén shèng", word: "神圣", maskIndex: 1, target: "圣", options: ["圣", "怪", "经", "轻"], hint: "上面是“又”，下面是“土”" },
    { id: "cv65", unit: 3, pinyin: "méng fā", word: "萌发", maskIndex: 0, target: "萌", options: ["萌", "明", "盟", "芽"], hint: "小草在阳光月光下发芽，草字头加明" },
    { id: "cv66", unit: 3, pinyin: "tuǒ dàng", word: "妥当", maskIndex: 0, target: "妥", options: ["妥", "采", "受", "爱"], hint: "爪字头下面一个“女”" },
    { id: "cv67", unit: 3, pinyin: "gé lóu", word: "阁楼", maskIndex: 0, target: "阁", options: ["阁", "格", "各", "闹"], hint: "门字框里面装着一个“各”" },
    { id: "cv68", unit: 3, pinyin: "péi zhí", word: "培植", maskIndex: 0, target: "培", options: ["培", "陪", "赔", "倍"], hint: "给植物培土需要泥土，提土旁" },
    { id: "cv69", unit: 3, pinyin: "lí mǐ", word: "厘米", maskIndex: 0, target: "厘", options: ["厘", "理", "里", "厚"], hint: "厂字头里面装着一个“里”" },

    // 第4单元
    { id: "cv70", unit: 4, pinyin: "shēng míng", word: "声明", maskIndex: 0, target: "声", options: ["声", "生", "升", "胜"], hint: "上面是“士”（上长下短），不是“土”" },
    { id: "cv71", unit: 4, pinyin: "pǔ tōng", word: "普通", maskIndex: 0, target: "普", options: ["普", "谱", "昔", "晋"], hint: "上面并列两点加横，下面是“日”" },
    { id: "cv72", unit: 4, pinyin: "tiáo jiàn", word: "条件", maskIndex: 1, target: "件", options: ["件", "牛", "伴", "许"], hint: "单人旁加牛，一件事情的条件" },
    { id: "cv73", unit: 4, pinyin: "zhǐ jia", word: "指甲", maskIndex: 1, target: "甲", options: ["甲", "由", "申", "田"], hint: "竖笔向下出头，不要写成了“由”" },
    { id: "cv74", unit: 4, pinyin: "zuò mèng", word: "做梦", maskIndex: 1, target: "梦", options: ["梦", "林", "楚", "多"], hint: "树林下面有个傍晚的“夕”" },
    { id: "cv75", unit: 4, pinyin: "wěi ba", word: "尾巴", maskIndex: 0, target: "尾", options: ["尾", "屋", "毛", "居"], hint: "尸字头下面藏着毛茸茸的“毛”" },
    { id: "cv76", unit: 4, pinyin: "yá chǐ", word: "牙齿", maskIndex: 1, target: "齿", options: ["齿", "止", "此", "龄"], hint: "上面是“止”，下面框里藏“人”" },
    { id: "cv77", unit: 4, pinyin: "shí wù", word: "食物", maskIndex: 0, target: "食", options: ["食", "良", "饮", "饭"], hint: "上面人字头，下面是“良”" },
    { id: "cv78", unit: 4, pinyin: "shēn qǐng", word: "申请", maskIndex: 0, target: "申", options: ["申", "伸", "甲", "由"], hint: "上下两头都出头，和“伸”对比记" },
    { id: "cv79", unit: 4, pinyin: "jiè shào", word: "介绍", maskIndex: 1, target: "绍", options: ["绍", "招", "照", "召"], hint: "绞丝旁加召，语文园地重点词" },

    // 第5单元
    { id: "cv80", unit: 5, pinyin: "mǔ qīn", word: "母亲", maskIndex: 0, target: "母", options: ["母", "每", "舟", "海"], hint: "注意笔顺：竖折、横折钩、点、横、点" },
    { id: "cv81", unit: 5, pinyin: "yǔ máo", word: "羽毛", maskIndex: 0, target: "羽", options: ["羽", "习", "扇", "翠"], hint: "两个“习”并排在一起像翅膀" },
    { id: "cv82", unit: 5, pinyin: "bǔ yú", word: "捕鱼", maskIndex: 0, target: "捕", options: ["捕", "铺", "蒲", "哺"], hint: "抓捕要用手，提手旁加甫" },
    { id: "cv83", unit: 5, pinyin: "shèng kāi", word: "盛开", maskIndex: 0, target: "盛", options: ["盛", "城", "诚", "盆"], hint: "上面是“成”，下面是器皿“皿”" },
    { id: "cv84", unit: 5, pinyin: "shǐ jìn", word: "使劲", maskIndex: 0, target: "使", options: ["使", "便", "更", "史"], hint: "单人旁加“吏”，不是“更”" },
    { id: "cv85", unit: 5, pinyin: "diào yú", word: "钓鱼", maskIndex: 0, target: "钓", options: ["钓", "钩", "约", "勺"], hint: "金字旁加“勺”，里面是一点" },
    { id: "cv86", unit: 5, pinyin: "hé lǒng", word: "合拢", maskIndex: 1, target: "拢", options: ["拢", "龙", "笼", "宠"], hint: "用手把花瓣合拢起来，提手旁加龙" },
    { id: "cv87", unit: 5, pinyin: "xǐ ài", word: "喜爱", maskIndex: 0, target: "喜", options: ["喜", "善", "嘉", "吉"], hint: "上面是“士”，欢欢喜喜" },
    { id: "cv88", unit: 5, pinyin: "yī běn zhèng jīng", word: "一本正经", maskIndex: 3, target: "经", options: ["经", "轻", "径", "颈"], hint: "绞丝旁加“巠”，形容非常认真" },
    { id: "cv89", unit: 5, pinyin: "chuán fū", word: "船夫", maskIndex: 0, target: "船", options: ["船", "沿", "铅", "般"], hint: "舟字旁代表小船，右边上面是“几”" },

    // 第6单元
    { id: "cv90", unit: 6, pinyin: "yōu měi", word: "优美", maskIndex: 0, target: "优", options: ["优", "忧", "犹", "尤"], hint: "单人旁加“尤”，不要写成了竖心旁" },
    { id: "cv91", unit: 6, pinyin: "jiāo cuò", word: "交错", maskIndex: 1, target: "错", options: ["错", "惜", "借", "蜡"], hint: "金字旁加昔，纵横交错" },
    { id: "cv92", unit: 6, pinyin: "yán shí", word: "岩石", maskIndex: 0, target: "岩", options: ["岩", "岸", "炭", "石"], hint: "山上有石头，上面“山”下面“石”" },
    { id: "cv93", unit: 6, pinyin: "tiáo wén", word: "条纹", maskIndex: 1, target: "纹", options: ["纹", "文", "蚊", "坟"], hint: "布料上的花纹，绞丝旁加文" },
    { id: "cv94", unit: 6, pinyin: "féi liào", word: "肥料", maskIndex: 1, target: "料", options: ["料", "科", "抖", "斜"], hint: "左边是“米”，右边是“斗”" },
    { id: "cv95", unit: 6, pinyin: "jiē dào", word: "街道", maskIndex: 0, target: "街", options: ["街", "行", "衡", "往"], hint: "双人旁夹着两个“土”，大马路" },
    { id: "cv96", unit: 6, pinyin: "bèi ké", word: "贝壳", maskIndex: 1, target: "壳", options: ["壳", "亮", "壶", "克"], hint: "上面是“士”，下面秃宝盖加几" },
    { id: "cv97", unit: 6, pinyin: "tíng yuàn", word: "庭院", maskIndex: 0, target: "庭", options: ["庭", "挺", "廷", "蜓"], hint: "广字头下面藏着“廷”" },
    { id: "cv98", unit: 6, pinyin: "shì xiàn", word: "视线", maskIndex: 0, target: "视", options: ["视", "现", "规", "观"], hint: "示字旁（一点）加“见”，用眼睛看" },
    { id: "cv99", unit: 6, pinyin: "cāng cuì", word: "苍翠", maskIndex: 0, target: "苍", options: ["苍", "仓", "抢", "枪"], hint: "草字头加“仓”，草木深绿茂盛" },

    // 第7单元
    { id: "cv100", unit: 7, pinyin: "wēn róu", word: "温柔", maskIndex: 1, target: "柔", options: ["柔", "矛", "茅", "揉"], hint: "上面是“矛”，下面是“木”，柔和的微风" },
    { id: "cv101", unit: 7, pinyin: "chōng mǎn", word: "充满", maskIndex: 1, target: "满", options: ["满", "漫", "瞒", "两"], hint: "三点水，水装得满满的" },
    { id: "cv102", unit: 7, pinyin: "wēi lì", word: "威力", maskIndex: 0, target: "威", options: ["威", "成", "咸", "感"], hint: "厂字框里面一横托着“女”，别漏这一横" },
    { id: "cv103", unit: 7, pinyin: "yuè qì", word: "乐器", maskIndex: 1, target: "器", options: ["器", "哭", "骂", "品"], hint: "四个“口”围着中间一只“犬”" },
    { id: "cv104", unit: 7, pinyin: "kūn chóng", word: "昆虫", maskIndex: 0, target: "昆", options: ["昆", "比", "皆", "晃"], hint: "上面“日”下面“比”，昆虫世界" },
    { id: "cv105", unit: 7, pinyin: "bān jiā", word: "搬家", maskIndex: 0, target: "搬", options: ["搬", "般", "船", "盘"], hint: "搬东西要用手，提手旁加般" },
    { id: "cv106", unit: 7, pinyin: "qiān zī bǎi tài", word: "千姿百态", maskIndex: 1, target: "姿", options: ["姿", "资", "次", "瓷"], hint: "优美的姿态，下面是“女”" },
    { id: "cv107", unit: 7, pinyin: "dào yìng", word: "倒映", maskIndex: 1, target: "映", options: ["映", "央", "影", "应"], hint: "阳光照映在水面，日字旁加央" },
    { id: "cv108", unit: 7, pinyin: "páng xiè", word: "螃蟹", maskIndex: 0, target: "螃", options: ["螃", "旁", "榜", "膀"], hint: "语文园地识字加油站，虫字旁加旁" },
    { id: "cv109", unit: 7, pinyin: "wú qióng", word: "无穷", maskIndex: 1, target: "穷", options: ["穷", "究", "空", "穿"], hint: "穴宝盖下面一个“力”" },

    // 第8单元
    { id: "cv110", unit: 8, pinyin: "chéng jiù", word: "成就", maskIndex: 1, target: "就", options: ["就", "救", "旧", "京"], hint: "左边是“京”，右边是“尤”" },
    { id: "cv111", unit: 8, pinyin: "kǎo shì", word: "考试", maskIndex: 1, target: "试", options: ["试", "式", "拭", "诚"], hint: "言字旁加式，记住千万别多写一撇" },
    { id: "cv112", unit: 8, pinyin: "nǔ lì", word: "努力", maskIndex: 0, target: "努", options: ["努", "怒", "奴", "如"], hint: "努力要花力气，下面是“力”，发怒才是“心”" },
    { id: "cv113", unit: 8, pinyin: "kè kǔ", word: "刻苦", maskIndex: 0, target: "刻", options: ["刻", "该", "孩", "核"], hint: "用刀刻字，立刀旁" },
    { id: "cv114", unit: 8, pinyin: "shǒu shù tái", word: "手术台", maskIndex: 1, target: "术", options: ["术", "木", "本", "禾"], hint: "木字右上角多一点，手术的术" },
    { id: "cv115", unit: 8, pinyin: "zhèn dì", word: "阵地", maskIndex: 0, target: "阵", options: ["阵", "陈", "陆", "队"], hint: "双耳旁加“车”，不是“东”" },
    { id: "cv116", unit: 8, pinyin: "xiāo miè", word: "消灭", maskIndex: 1, target: "灭", options: ["灭", "火", "灾", "灰"], hint: "一横压在“火”上面，把火盖灭" },
    { id: "cv117", unit: 8, pinyin: "cōng cōng", word: "匆匆", maskIndex: 0, target: "匆", options: ["匆", "勿", "忽", "葱"], hint: "“勿”中间多一点，行色匆匆" },
    { id: "cv118", unit: 8, pinyin: "lián xù", word: "连续", maskIndex: 0, target: "连", options: ["连", "莲", "联", "运"], hint: "走之底托着“车”，接连不断" },
    { id: "cv119", unit: 8, pinyin: "zhǎ yǎn", word: "眨眼", maskIndex: 0, target: "眨", options: ["眨", "泛", "乏", "睁"], hint: "眼睛一眨一眨，目字旁加乏" },
    { id: "cv120", unit: 8, pinyin: "yǎn kuàng", word: "眼眶", maskIndex: 1, target: "眶", options: ["眶", "框", "筐", "逛"], hint: "眼睛四周的眶，目字旁，木框才是木字旁" }
  ];
  D.chineseVocab.push(...extraCnVocab);

  // =========================================================
  // 2. 语文多音字扩充（cp11 ~ cp24，合共 24 题，全部来自三上识字表蓝色多音字）
  // =========================================================
  const extraCnPoly = [
    { id: "cp11", unit: 1, sentence: "风吹过树梢，树叶轻轻地摇【晃】起来。", char: "晃", answer: "huàng", options: ["huàng", "huǎng"], hint: "摇晃、晃动读四声 huàng；明晃晃刺眼读三声 huǎng" },
    { id: "cp12", unit: 1, sentence: "孙中山想：为了弄清楚道理，就是【挨】打也值得。", char: "挨", answer: "ái", options: ["ái", "āi"], hint: "挨打、挨饿（遭受）读二声 ái；挨着坐读一声 āi" },
    { id: "cp13", unit: 3, sentence: "小狗学叫，差点被猎人一枪打【中】。", char: "中", answer: "zhòng", options: ["zhòng", "zhōng"], hint: "打中、百发百中读四声 zhòng；中间、中国读一声 zhōng" },
    { id: "cp14", unit: 3, sentence: "猎人以为树林里有狐狸，对着那边开了几枪子【弹】。", char: "弹", answer: "dàn", options: ["dàn", "tán"], hint: "子弹、炮弹读四声 dàn；弹钢琴、弹跳读二声 tán" },
    { id: "cp15", unit: 4, sentence: "小蚂蚁队长提醒大家：偷吃奶酪要受【处】罚。", char: "处", answer: "chǔ", options: ["chǔ", "chù"], hint: "处罚、处分、处理（动作）读三声 chǔ；到处、住处读四声 chù" },
    { id: "cp16", unit: 4, sentence: "红头一【骨】碌从大黄牛嘴里爬了起来。", char: "骨", answer: "gū", options: ["gū", "gǔ"], hint: "一骨碌、花骨朵读一声 gū；骨头读三声 gǔ" },
    { id: "cp17", unit: 4, sentence: "青头大喊着回【应】了好朋友红头。", char: "应", answer: "yìng", options: ["yìng", "yīng"], hint: "答应、回应读四声 yìng；应该读一声 yīng" },
    { id: "cp18", unit: 4, sentence: "我上学前把红领巾仔细地【系】在脖子上。", char: "系", answer: "jì", options: ["jì", "xì"], hint: "系鞋带、系红领巾（打结）读 jì；联系、关系读 xì" },
    { id: "cp19", unit: 6, sentence: "海底的岩石上，海【参】在懒洋洋地蠕动。", char: "参", answer: "shēn", options: ["shēn", "cān"], hint: "海参、人参读 shēn；参加、参观读 cān" },
    { id: "cp20", unit: 6, sentence: "我们去公园的小湖里【划】船真开心。", char: "划", answer: "huá", options: ["huá", "huà"], hint: "划船、划算读二声 huá；计划、划分读四声 huà" },
    { id: "cp21", unit: 6, sentence: "这座海滨小城里住着许多好客的人家，宿【舍】也很整洁。", char: "舍", answer: "shè", options: ["shè", "shě"], hint: "宿舍、校舍（房子）读四声 shè；舍不得、施舍读三声 shě" },
    { id: "cp22", unit: 6, sentence: "我在班级课本剧里演了一个可爱的【角】色。", char: "角", answer: "jué", options: ["jué", "jiǎo"], hint: "角色、主角读 jué；角落、三角形读 jiǎo" },
    { id: "cp23", unit: 8, sentence: "大家【担】心白求恩大夫的安危，劝他离开。", char: "担", answer: "dān", options: ["dān", "dàn"], hint: "担心、担任读一声 dān；重担、一担水读四声 dàn" },
    { id: "cp24", unit: 8, sentence: "赵一曼悄悄把粗瓷大碗送【还】给了炊事员。", char: "还", answer: "huán", options: ["huán", "hái"], hint: "归还、送还读 huán；还有、还是读 hái" }
  ];
  D.chinesePolyphones.push(...extraCnPoly);

  // =========================================================
  // 3. 新增：语文园地·词句段运用专项（24 题，全 8 单元真题）
  // =========================================================
  D.chineseGarden = [
    // Unit 1：身体部位成语
    { id: "cg1", unit: 1, tag: "第一单元·成语特点", q: "「摇头晃脑、披头散发、手忙脚乱」这组词语的共同特点是什么？", answer: "都含有身体部位名称", options: ["都含有身体部位名称", "都和四季天气有关", "都是描写动物叫声", "都含有两个数字"], hint: "看里面的字：头、脑、发、手、脚，全都是身体部位！" },
    { id: "cg2", unit: 1, tag: "第一单元·成语运用", q: "小明出门忘了带红领巾，急得（   ），到处翻书包。", answer: "手忙脚乱", options: ["手忙脚乱", "摇头晃脑", "秋高气爽", "鸦雀无声"], hint: "形容做事非常慌张没有条理，用「手忙脚乱」" },
    { id: "cg3", unit: 1, tag: "第一单元·成语运用", q: "小妹妹背古诗的时候（   ）的，样子真可爱。", answer: "摇头晃脑", options: ["摇头晃脑", "提心吊胆", "口干舌燥", "目瞪口呆"], hint: "形容读诗自得其乐的神态，用「摇头晃脑」" },
    // Unit 2：四季词语与理解词义
    { id: "cg4", unit: 2, tag: "第二单元·四季词语", q: "下面哪组词语全部是用来形容「秋天」的？", answer: "秋高气爽、金桂飘香、层林尽染", options: ["秋高气爽、金桂飘香、层林尽染", "春光明媚、鸟语花香、草长莺飞", "烈日炎炎、骄阳似火、绿树成荫", "冰天雪地、鹅毛大雪、天寒地冻"], hint: "秋高气爽、桂花香、枫叶染红树林，都是秋天的招牌画面" },
    { id: "cg5", unit: 2, tag: "第二单元·理解词义", q: "「小明打碎了花瓶，心中有些忐忑不安。」句中“忐忑不安”的意思是？", answer: "心神不定、非常害怕", options: ["心神不定、非常害怕", "非常高兴和激动", "特别骄傲和自豪", "悠闲自在不着急"], hint: "联系后文“害怕爸爸妈妈责备”，就能猜出是心神不定！" },
    { id: "cg6", unit: 2, tag: "第二单元·理解词义", q: "「听了老师的鼓励，我憧憬着即将到来的运动会。」“憧憬”的意思是？", answer: "满怀向往和期待", options: ["满怀向往和期待", "感到非常生气", "已经全部忘记", "害怕不敢参加"], hint: "联系语境“即将到来的好活动”，憧憬就是向往期待" },
    // Unit 3：修改病句符号（考试必考！）
    { id: "cg7", unit: 3, tag: "第三单元·修改符号", q: "病句「李老师以经走了。」里“以”写成了错别字，应该用哪种修改符号改成“已”？", answer: "改正符号", options: ["改正符号", "删除符号", "增补符号", "对调符号"], hint: "错别字换成正确字，用「改正符号」圈出错字写上对字" },
    { id: "cg8", unit: 3, tag: "第三单元·修改符号", q: "病句「他穿着一件灰色的上衣，一顶蓝色的帽子。」少了动词“戴着”，应该用？", answer: "增补符号", options: ["增补符号", "删除符号", "改正符号", "省略号"], hint: "帽子不能“穿着”，漏了“戴着”，要用「增补符号」补上" },
    { id: "cg9", unit: 3, tag: "第三单元·修改符号", q: "病句「菜园里种了很多蔬菜，有土豆、黄瓜、西瓜和西红柿。」应该怎样修改？", answer: "用删除符号去掉“、西瓜”", options: ["用删除符号去掉“、西瓜”", "把“蔬菜”改成“水果”", "用增补符号加上“苹果”", "不用修改，完全正确"], hint: "西瓜是水果不是蔬菜！把多余不合类的词用「删除符号」删掉" },
    // Unit 4：口字旁归类 & 数字成语
    { id: "cg10", unit: 4, tag: "第四单元·口字旁规律", q: "课本里「啃、嚼、吞、咽、咬、叼」这组口字旁的字，共同点是什么？", answer: "都与“吃东西的动作”有关", options: ["都与“吃东西的动作”有关", "都是模拟声音的词", "都与“大声叫喊”有关", "都与天气变化有关"], hint: "啃骨头、嚼饭、吞咽，全都是嘴巴吃东西的动作" },
    { id: "cg11", unit: 4, tag: "第四单元·口字旁规律", q: "下面哪组口字旁的字全是表示“拟声（模拟声音）”的？", answer: "嘀、呜、吱、哗、啪、嗡", options: ["嘀、呜、吱、哗、啪、嗡", "咬、叼、嚼、咽、啃、含", "喊、嚷、唤、啼、吼、吵", "吃、喝、吹、吐、吸、尝"], hint: "哗啦啦、啪嗒、嗡嗡，这些都是模拟自然界声音的字" },
    { id: "cg12", unit: 4, tag: "第四单元·数字成语", q: "「百发百中、四面八方」都是带数字的成语，下面哪一个也是同类成语？", answer: "七嘴八舌", options: ["七嘴八舌", "摇头晃脑", "成群结队", "一本正经"], hint: "找里面藏着两个数字的成语：七、八！" },
    // Unit 5：观察描写（习作单元）
    { id: "cg13", unit: 5, tag: "第五单元·细致观察", q: "在《搭船的鸟》里，作者先写翠鸟羽毛是翠绿的、翅膀带蓝色，再写它冲进水里叼鱼。这是抓住了？", answer: "外形颜色 + 捕鱼动作", options: ["外形颜色 + 捕鱼动作", "翠鸟的名字和年龄", "船夫划船的价钱", "当天的天气预报"], hint: "写小动物高分秘诀：先写外形颜色，再放大它的连续动作！" },
    { id: "cg14", unit: 5, tag: "第五单元·观察变化", q: "在《金色的草地》中，作者之所以发现草地会变色，是因为？", answer: "在不同时间（早、中、晚）细心观察了蒲公英花瓣的张开与合拢", options: ["在不同时间（早、中、晚）细心观察了蒲公英花瓣的张开与合拢", "有人偷偷在草地上刷了油漆", "草地每天都会换一个地方", "太阳每天变成绿色"], hint: "持续在不同时间观察同一个事物，就能写出特别棒的观察作文！" },
    // Unit 6：关键中心句 & 得字短语 & ABB词
    { id: "cg15", unit: 6, tag: "第六单元·找中心句", q: "读下面一段话，哪一句是概括全段意思的「关键中心句」？\n“小城里每一个庭院都栽了很多树。有桉树、椰子树、橄榄树、凤凰树，还有别的许多亚热带树木。”", answer: "小城里每一个庭院都栽了很多树。", options: ["小城里每一个庭院都栽了很多树。", "有桉树、椰子树、橄榄树。", "还有别的许多亚热带树木。", "这句话没有中心句。"], hint: "第一句先总说“栽了很多树”，后面全在举例说明有哪些树！" },
    { id: "cg16", unit: 6, tag: "第六单元·得字短语", q: "照样子「王老师急得直跺脚」，把下面句子补充得最有画面感：「妹妹开心得（   ）」", answer: "一蹦三尺高，眼睛笑成了月牙", options: ["一蹦三尺高，眼睛笑成了月牙", "非常高兴", "很开心", "笑了一下"], hint: "“得”字后面加上具体的动作和表情，句子立刻活起来！" },
    { id: "cg17", unit: 6, tag: "第六单元·ABB画面词", q: "放学后的教室里一个人也没有，显得（   ）的。", answer: "空荡荡", options: ["空荡荡", "闹哄哄", "乱糟糟", "兴冲冲"], hint: "没有人空空如也，用「空荡荡」最贴切" },
    { id: "cg18", unit: 6, tag: "第六单元·ABB画面词", q: "小公主拿到期待已久的珍珠奶茶，（   ）地往家跑。", answer: "兴冲冲", options: ["兴冲冲", "慢腾腾", "颤巍巍", "懒洋洋"], hint: "形容兴致勃勃、非常开心的样子，用「兴冲冲」" },
    { id: "cg19", unit: 6, tag: "第六单元·围绕中心句", q: "如果要用「操场上可真热闹啊！」作开头写一段话，下面哪一句最适合接着写？", answer: "有的同学在跳长绳，有的在踢足球，还有的在比赛跑步。", options: ["有的同学在跳长绳，有的在踢足球，还有的在比赛跑步。", "今天早上我吃了一个鸡蛋和一杯牛奶。", "我的铅笔盒是粉红色的，上面画着小猫。", "夜晚的天空静悄悄的，星星眨着眼睛。"], hint: "后面的每一句话都要紧紧扣住“操场热闹”来写！" },
    // Unit 7：偏旁归类 & 摘抄
    { id: "cg20", unit: 7, tag: "第七单元·偏旁归类", q: "语文园地识字加油站里「鲤、鲫、鲨」都是鱼字旁，那么「螃、蟹、螺、蝌、蚪」的共同部首是？", answer: "虫字旁（多与小动物/水生生物有关）", options: ["虫字旁（多与小动物/水生生物有关）", "三点水（与水流有关）", "草字头（与植物有关）", "木字旁（与树木有关）"], hint: "古人把许多水陆小动物都归在虫字旁家族里" },
    { id: "cg21", unit: 7, tag: "第七单元·顶针接龙句", q: "课本原句接龙：「小溪淙淙，流向河流；河流潺潺，流向大海；（   ）。」下一句顺着“大海”写是？", answer: "大海哗哗，汹涌澎湃", options: ["大海哗哗，汹涌澎湃", "微风轻轻，吹过树林", "小鸟叽叽，飞上蓝天", "池塘静静，开满荷花"], hint: "前一句的尾巴“大海”，正好做下一句的开头，这叫顶针！" },
    // Unit 8：陆续/继续/连续 & 目字旁
    { id: "cg22", unit: 8, tag: "第八单元·近义词辨析", q: "课本原题：我军的伤员（   ）从火线上抬下来。（表示有先有后、一个接一个）", answer: "陆续", options: ["陆续", "连续", "继续", "持续"], hint: "有先后、时断时续地到来，用「陆续」" },
    { id: "cg23", unit: 8, tag: "第八单元·近义词辨析", q: "课本原题：白求恩大夫在手术台旁，（   ）工作了六十九个小时。（表示一直没停过）", answer: "连续", options: ["连续", "陆续", "继续", "断续"], hint: "中间没有间断、一口气干了 69 小时，用「连续」" },
    { id: "cg24", unit: 8, tag: "第八单元·目字旁家族", q: "「睁、眨、瞪、瞅、瞧」这组字都是目字旁，它们全部与什么有关？", answer: "眼睛的动作", options: ["眼睛的动作", "手部的动作", "说话的声音", "奔跑的速度"], hint: "“目”就是眼睛，睁眼、眨眼、瞪眼全靠眼睛完成！" }
  ];

  // =========================================================
  // 4. 新增：数学图形与空间观察专项（20 题，北师大三上第4、5单元）
  // =========================================================
  D.mathShapes = [
    { id: "ms1", unit: 5, unitLabel: "第五单元·认识角", q: "每一个角都是由（   ）组成的。", answer: "1个顶点和2条直直的边", options: ["1个顶点和2条直直的边", "2个顶点和1条弯弯的边", "3个顶点和3条边", "1个圆圈和1条线"], hint: "记牢角的定义：尖尖的 1 个顶点，伸出 2 条直直的边！" },
    { id: "ms2", unit: 5, unitLabel: "第五单元·认识角", q: "把一个角的两条边用铅笔画得更长一些，这个角的大小会（   ）。", answer: "不变", options: ["不变", "变大", "变小", "变成直角"], hint: "经典易错坑！角的大小只跟两条边“张开的大小”有关，跟边画多长无关！" },
    { id: "ms3", unit: 5, unitLabel: "第五单元·认识角", q: "比直角小的角叫作（   ），比直角大的角叫作钝角。", answer: "锐角", options: ["锐角", "平角", "钝角", "三角"], hint: "口诀：锐角尖尖比直角小，钝角大大比直角大！" },
    { id: "ms4", unit: 5, unitLabel: "第五单元·认识角", q: "钟面上「3 时整」或「9 时整」时，时针和分针形成的角是（   ）。", answer: "直角", options: ["直角", "锐角", "钝角", "不是角"], hint: "3 点整时钟指针一横一竖，正好是一个方方正正的直角！" },
    { id: "ms5", unit: 5, unitLabel: "第五单元·认识角", q: "钟面上「2 时整」时，时针和分针形成的角比直角小，它是（   ）。", answer: "锐角", options: ["锐角", "直角", "钝角", "无法判断"], hint: "2 点整张口比 3 点整小，所以是尖尖的锐角" },
    { id: "ms6", unit: 5, unitLabel: "第五单元·认识角", q: "钟面上「4 时整」时，时针和分针张开得比直角更大，它是（   ）。", answer: "钝角", options: ["钝角", "锐角", "直角", "周角"], hint: "4 点整张口超过了 3 点整的直角，所以是钝角" },
    { id: "ms7", unit: 5, unitLabel: "第五单元·认识角", q: "用放大镜去看一个直角，在放大镜里看到的角仍然是（   ）。", answer: "直角", options: ["直角", "钝角", "锐角", "两条直线"], hint: "放大镜只把边看粗看长了，张开的角度一点没变，还是直角！" },
    { id: "ms8", unit: 5, unitLabel: "第五单元·认识角", q: "一块三角板上，最多有（   ）个直角。", answer: "1 个", options: ["1 个", "2 个", "3 个", "0 个"], hint: "每块三角尺上只有 1 个直角，另外 2 个全都是锐角" },
    { id: "ms9", unit: 5, unitLabel: "第五单元·长方形正方形", q: "长方形和正方形的四个角都是（   ）。", answer: "直角", options: ["直角", "锐角", "钝角", "不一样大"], hint: "长方形和正方形的 4 个角全都是方方正正的直角！" },
    { id: "ms10", unit: 5, unitLabel: "第五单元·长方形正方形", q: "长方形的（   ）相等；正方形的（   ）都相等。", answer: "对边；四条边", options: ["对边；四条边", "四条边；对边", "两条邻边；两条边", "只有一条边；三条边"], hint: "长方形上下相等、左右相等（对边相等）；正方形 4 条边一样长" },
    { id: "ms11", unit: 5, unitLabel: "第五单元·剪图形", q: "在一张长 10 厘米、宽 6 厘米的长方形彩纸上，剪下一个最大的正方形，这个正方形的边长是（   ）厘米。", answer: "6", options: ["6", "10", "4", "16"], hint: "正方形 4 条边必须一样长，最大只能取长方形较短的“宽”，也就是 6 厘米！" },
    { id: "ms12", unit: 5, unitLabel: "第五单元·周长", q: "一个长方形安静书封面，长 20 厘米，宽 10 厘米，给它四周贴一圈花边，至少需要（   ）厘米花边。", answer: "60", options: ["60", "30", "40", "200"], hint: "长方形周长 = (长 + 宽) × 2 = (20 + 10) × 2 = 60 厘米！" },
    { id: "ms13", unit: 5, unitLabel: "第五单元·周长", q: "一块正方形手帕的边长是 8 厘米，它的周长是（   ）厘米。", answer: "32", options: ["32", "16", "64", "24"], hint: "正方形有 4 条相等的边：8 × 4 = 32 厘米" },
    { id: "ms14", unit: 5, unitLabel: "第五单元·周长", q: "用一根长 24 厘米的丝带，正好围成一个正方形，这个正方形每条边长（   ）厘米。", answer: "6", options: ["6", "4", "8", "12"], hint: "反过来想：24 厘米平均分给 4 条边，24 ÷ 4 = 6 厘米" },
    { id: "ms15", unit: 5, unitLabel: "第五单元·周长进阶", q: "用篱笆围一块长 8 米、宽 5 米的长方形菜地，如果有一条长边靠墙，至少需要（   ）米篱笆。", answer: "18", options: ["18", "26", "21", "13"], hint: "长边靠墙就少围 1 条 8 米的边：8 + 5 + 5 = 18 米！" },
    { id: "ms16", unit: 4, unitLabel: "第四单元·观察物体", q: "站在一个固定的位置观察桌上的长方体纸巾盒，一次最多能同时看到（   ）个面。", answer: "3 个", options: ["3 个", "1 个", "4 个", "6 个"], hint: "北师大三上必考：站在斜上方角落，最多同时看到上面、前面、侧面共 3 个面！" },
    { id: "ms17", unit: 4, unitLabel: "第四单元·观察物体", q: "站在玩具小汽车的「正后方」看，你能清楚看到的是（   ）。", answer: "车尾灯和后车牌", options: ["车尾灯和后车牌", "两个前车灯", "侧面两个车轮", "车顶全部和车头"], hint: "想象自己走到汽车屁股后面，看到的当然是车尾！" },
    { id: "ms18", unit: 4, unitLabel: "第四单元·观察物体", q: "妙想站在茶壶右边看到壶嘴朝右，淘气走到茶壶对面站在左边看，他看到的壶嘴朝（   ）。", answer: "左", options: ["左", "右", "上", "看不见"], hint: "面对面站着观察同一件物体，看到的左右方向正好相反！" },
    { id: "ms19", unit: 4, unitLabel: "第四单元·观察物体", q: "不管从正面、侧面还是上面看，看到的图形全都是圆形的物体是（   ）。", answer: "乒乓球（球体）", options: ["乒乓球（球体）", "长方体铅笔盒", "圆柱形水杯", "三角尺"], hint: "只有圆滚滚的球，从任何方向看都是一个圆" },
    { id: "ms20", unit: 4, unitLabel: "第四单元·空间方向", q: "课本《记录我们的校园》里，画校园平面图时，地图上通常规定「上北、下南、（   ）」。", answer: "左西、右东", options: ["左西、右东", "左东、右西", "左南、右北", "随便画"], hint: "方向口诀记牢：上北下南，左西右东！" }
  ];

  // =========================================================
  // 5. 新增：数学两步应用题分步拆解专项（20 题，覆盖全册真实情境）
  // 每题两步走：先选「第1步先算什么」→ 再算「最终结果」
  // =========================================================
  D.mathWordProblems = [
    { id: "mw1", unit: 1, unitLabel: "混合运算·买奶茶", story: "小公主买 3 杯小奶茶，每杯 8 元，付给收银员阿姨 50 元，应找回多少元？", stepPrompt: "先算 3 杯奶茶一共花多少元：3 × 8 = 24", stepWrong: "先算 50 - 8 = 42", finalAns: 26, finalOptions: [26, 24, 34, 16], tip: "第1步 3×8=24 元；第2步 50-24=26 元" },
    { id: "mw2", unit: 1, unitLabel: "混合运算·分糖果", story: "盒子里有 18 颗草莓糖和 14 颗牛奶糖，平均分给 4 位好朋友，每人分到几颗？", stepPrompt: "先算两种糖一共多少颗：18 + 14 = 32", stepWrong: "先算 18 ÷ 4", finalAns: 8, finalOptions: [8, 7, 9, 12], tip: "带括号 (18+14)÷4：先加得 32，再 32÷4=8 颗" },
    { id: "mw3", unit: 1, unitLabel: "混合运算·贴纸本", story: "安静书共有 45 个空位，已经贴了 9 张，剩下的如果每天贴 6 张，还需要几天贴完？", stepPrompt: "先算还剩多少空位：45 - 9 = 36", stepWrong: "先算 45 ÷ 6", finalAns: 6, finalOptions: [6, 5, 7, 9], tip: "先算剩下 45-9=36 张，再算 36÷6=6 天" },
    { id: "mw4", unit: 1, unitLabel: "混合运算·买蛋挞", story: "一盒 6 个蛋挞卖 30 元，小公主还单买了一个 7 元的布丁，平均每个蛋挞比布丁便宜几元？", stepPrompt: "先算 1 个蛋挞多少元：30 ÷ 6 = 5", stepWrong: "先算 30 - 7 = 23", finalAns: 2, finalOptions: [2, 3, 5, 12], tip: "每个蛋挞 30÷6=5 元，比布丁便宜 7-5=2 元" },
    { id: "mw5", unit: 3, unitLabel: "大数加减·里程表", story: "爸爸开车周末自驾，出发前里程表读数是 245 千米，到公园后显示 380 千米，一共行驶了多少千米？", stepPrompt: "用结束读数减去出发读数：380 - 245", stepWrong: "把两个数加起来：380 + 245", finalAns: 135, finalOptions: [135, 145, 125, 625], tip: "里程表求当日行驶路程：后数减前数 380-245=135 千米" },
    { id: "mw6", unit: 3, unitLabel: "大数加减·存星星", story: "小公主上周攒了 120 颗星星，这周比上周多攒了 35 颗，两周一共攒了多少颗星星？", stepPrompt: "先算这周攒了多少颗：120 + 35 = 155", stepWrong: "直接算 120 + 35 当作两周总数", finalAns: 275, finalOptions: [275, 155, 255, 285], tip: "两步走别漏加！这周 155 颗，两周合起来 120+155=275 颗" },
    { id: "mw7", unit: 3, unitLabel: "大数加减·图书馆", story: "绘本角原有 300 本故事书，上午借出 86 本，下午借出 114 本，现在还剩多少本？", stepPrompt: "先算一共借出多少本：86 + 114 = 200", stepWrong: "先算 114 - 86 = 28", finalAns: 100, finalOptions: [100, 200, 110, 128], tip: "凑整巧算超快：86+114=200 本，300-200=100 本！" },
    { id: "mw8", unit: 6, unitLabel: "搭配中的学问", story: "小公主有 2 顶可爱的帽子和 3 条漂亮的裙子，每次选 1 顶帽子配 1 条裙子，一共有几种搭配？", stepPrompt: "每顶帽子配 3 条裙子，用乘法：2 × 3", stepWrong: "把它们加起来：2 + 3", finalAns: 6, finalOptions: [6, 5, 8, 9], tip: "北师大《搭配中的学问》：2 顶 × 3 条 = 6 种不同搭配！" },
    { id: "mw9", unit: 6, unitLabel: "搭配中的学问", story: "奶茶店有 3 种茶底（红茶、绿茶、乌龙）和 4 种小料（珍珠、布丁、椰果、芋圆），各选 1 种有几种点法？", stepPrompt: "用茶底数量乘以小料数量：3 × 4", stepWrong: "用茶底加上小料：3 + 4", finalAns: 12, finalOptions: [12, 7, 10, 16], tip: "每种茶底都能配 4 种小料：3 × 4 = 12 种！" },
    { id: "mw10", unit: 6, unitLabel: "搭配中的学问", story: "从家到公园有 2 条路，从公园到图书馆有 4 条路，小公主从家经过公园去图书馆，有几种走法？", stepPrompt: "两段路程相乘：2 × 4", stepWrong: "两段路程相加：2 + 4", finalAns: 8, finalOptions: [8, 6, 10, 4], tip: "先选前一段 2 条之一，再选后一段 4 条之一：2×4=8 种走法" },
    { id: "mw11", unit: 6, unitLabel: "乘除法应用", story: "文具盒每个 12 元，买了 3 个文具盒和 1 本 9 元的手账本，一共花多少元？", stepPrompt: "先算 3 个文具盒的钱：12 × 3 = 36", stepWrong: "先算 12 + 9 = 21", finalAns: 45, finalOptions: [45, 36, 39, 55], tip: "12×3=36 元，再加手账本 36+9=45 元" },
    { id: "mw12", unit: 6, unitLabel: "乘除法应用", story: "动物园门票成人每张 40 元，儿童半价。爸爸带小公主去玩，买一大一小两张票共需多少元？", stepPrompt: "先算儿童半价票：40 ÷ 2 = 20 元", stepWrong: "直接算 40 × 2 = 80 元", finalAns: 60, finalOptions: [60, 80, 50, 20], tip: "儿童票 20 元 + 爸爸 40 元 = 60 元" },
    { id: "mw13", unit: 6, unitLabel: "乘除法应用", story: "老师把 66 张贴纸平均分给 3 个小组，每个小组再平均分给 2 位同学，每人分到几张？", stepPrompt: "先算每个小组分几张：66 ÷ 3 = 22", stepWrong: "先算 66 - 3 = 63", finalAns: 11, finalOptions: [11, 22, 33, 12], tip: "66÷3=22 张，再平均分给 2 人：22÷2=11 张" },
    { id: "mw14", unit: 7, unitLabel: "认识小数·购物", story: "一根烤肠 3.5 元，一瓶牛奶 4.2 元，小公主带了 10 元钱买这两样，还剩多少元？", stepPrompt: "先算两样一共多少钱：3.5 + 4.2 = 7.7 元", stepWrong: "先算 10 - 3.5 = 6.5 后直接结束", finalAns: 2.3, finalOptions: [2.3, 3.3, 2.7, 7.7], tip: "一共花 7.7 元，10.0 - 7.7 = 2.3 元！" },
    { id: "mw15", unit: 7, unitLabel: "认识小数·身高", story: "小公主身高 1.35 米，站在 0.4 米高的小凳子上，比爸爸（1.78 米）还矮多少米？", stepPrompt: "先算站上凳子的总高度：1.35 + 0.4 = 1.75 米", stepWrong: "算成 1.35 + 0.04 = 1.39 米", finalAns: 0.03, finalOptions: [0.03, 0.3, 0.39, 0.13], tip: "小数点对齐！1.35 + 0.40 = 1.75 米，1.78 - 1.75 = 0.03 米" },
    { id: "mw16", unit: 2, unitLabel: "测量单位换算", story: "一根彩带长 2 米，做蝴蝶结剪掉 6 分米，这根彩带还剩多少分米？", stepPrompt: "先把 2 米换算成分米：2 米 = 20 分米", stepWrong: "直接算 2 + 6 = 8", finalAns: 14, finalOptions: [14, 16, 4, 26], tip: "单位不同必须先统一！20 分米 - 6 分米 = 14 分米" },
    { id: "mw17", unit: 8, unitLabel: "探索年月日", story: "小公主上午 9:00 出发去游乐园，下午 2:00 回家，她在游乐园一共玩了几个小时？", stepPrompt: "先把下午 2 时换成 24 时计时法：14 时", stepWrong: "直接用 9 - 2 = 7 小时", finalAns: 5, finalOptions: [5, 7, 4, 6], tip: "下午 2 时 = 14 时，14 - 9 = 5 小时！" },
    { id: "mw18", unit: 8, unitLabel: "探索年月日", story: "美术课从 14:20 开始，一节课 40 分钟，下课时间是几点整？", stepPrompt: "把分钟相加：20 分 + 40 分 = 60 分 = 1 小时", stepWrong: "把 40 加在 14 上", finalAns: 15, finalOptions: [15, 14, 16, 13], tip: "60 分钟正好进 1 小时，14 时 + 1 时 = 15 时（下午 3 点整）" },
    { id: "mw19", unit: 8, unitLabel: "调查与记录", story: "班级投票选吉祥物，用画“正”字记录：大熊猫有 3 个完整的“正”字外加 2 画，大熊猫得了几票？", stepPrompt: "1 个“正”字代表 5 票，先算 3 × 5 = 15", stepWrong: "1 个“正”字当成 4 票算", finalAns: 17, finalOptions: [17, 15, 14, 18], tip: "正字有 5 笔！3×5 + 2 = 17 票" },
    { id: "mw20", unit: 8, unitLabel: "调查与记录", story: "调查全班最爱的水果：草莓 16 人，芒果 12 人，葡萄比芒果少 4 人，喜欢草莓的比喜欢葡萄的多几人？", stepPrompt: "先算喜欢葡萄的有几人：12 - 4 = 8 人", stepWrong: "直接算 16 - 12 = 4 人", finalAns: 8, finalOptions: [8, 4, 12, 20], tip: "葡萄 12-4=8 人，草莓比葡萄多 16-8=8 人" }
  ];

  // =========================================================
  // 6. 新增：英语 26 字母自然拼读 Letters & sounds（严格同步 PEP 三上 Unit 1-6）
  // =========================================================
  D.englishPhonics = [
    { id: "ph1", unit: 1, letter: "Aa", sound: "/æ/", pos: "first", word: "apple", word2: "bag", meaning: "苹果 / 书包", emoji: "🍎", options: ["a", "e", "i", "o"], chant: "A is for /æ/, apple and bag!" },
    { id: "ph2", unit: 1, letter: "Bb", sound: "/b/", pos: "first", word: "bed", word2: "Bob", meaning: "床 / 鲍勃", emoji: "🛏️", options: ["b", "d", "p", "c"], chant: "B is for /b/, bed and Bob!" },
    { id: "ph3", unit: 1, letter: "Cc", sound: "/k/", pos: "first", word: "cat", word2: "can", meaning: "小猫 / 易拉罐", emoji: "🐱", options: ["c", "s", "g", "d"], chant: "C is for /k/, cat and can!" },
    { id: "ph4", unit: 1, letter: "Dd", sound: "/d/", pos: "first", word: "dog", word2: "sad", meaning: "小狗 / 难过", emoji: "🐶", options: ["d", "b", "t", "p"], chant: "D is for /d/, dog and sad!" },
    { id: "ph5", unit: 2, letter: "Ee", sound: "/e/", pos: "first", word: "egg", word2: "nest", meaning: "鸡蛋 / 鸟巢", emoji: "🥚", options: ["e", "a", "i", "u"], chant: "E is for /e/, egg and nest!" },
    { id: "ph6", unit: 2, letter: "Ff", sound: "/f/", pos: "first", word: "fish", word2: "beef", meaning: "小鱼 / 牛肉", emoji: "🐟", options: ["f", "v", "h", "p"], chant: "F is for /f/, fish and beef!" },
    { id: "ph7", unit: 2, letter: "Gg", sound: "/ɡ/", pos: "first", word: "girl", word2: "pig", meaning: "女孩 / 小猪", emoji: "👧", options: ["g", "j", "k", "c"], chant: "G is for /ɡ/, girl and pig!" },
    { id: "ph8", unit: 2, letter: "Hh", sound: "/h/", pos: "first", word: "hat", word2: "hot", meaning: "帽子 / 炎热", emoji: "👒", options: ["h", "f", "n", "m"], chant: "H is for /h/, hat and hot!" },
    { id: "ph9", unit: 3, letter: "Ii", sound: "/ɪ/", pos: "first", word: "ill", word2: "kid", meaning: "生病 / 小孩", emoji: "🧒", options: ["i", "e", "a", "u"], chant: "I is for /ɪ/, ill and kid!" },
    { id: "ph10", unit: 3, letter: "Jj", sound: "/dʒ/", pos: "first", word: "jet", word2: "job", meaning: "喷气机 / 工作", emoji: "✈️", options: ["j", "g", "y", "l"], chant: "J is for /dʒ/, jet and job!" },
    { id: "ph11", unit: 3, letter: "Kk", sound: "/k/", pos: "first", word: "kite", word2: "Kim", meaning: "风筝 / 金", emoji: "🪁", options: ["k", "g", "t", "h"], chant: "K is for /k/, kite and Kim!" },
    { id: "ph12", unit: 3, letter: "Ll", sound: "/l/", pos: "first", word: "lion", word2: "leg", meaning: "狮子 / 腿", emoji: "🦁", options: ["l", "r", "n", "m"], chant: "L is for /l/, lion and leg!" },
    { id: "ph13", unit: 4, letter: "Mm", sound: "/m/", pos: "first", word: "map", word2: "mum", meaning: "地图 / 妈妈", emoji: "🗺️", options: ["m", "n", "w", "b"], chant: "M is for /m/, map and mum!" },
    { id: "ph14", unit: 4, letter: "Nn", sound: "/n/", pos: "first", word: "new", word2: "fan", meaning: "新的 / 风扇", emoji: "✨", options: ["n", "m", "l", "r"], chant: "N is for /n/, new and fan!" },
    { id: "ph15", unit: 4, letter: "Oo", sound: "/ɒ/", pos: "first", word: "orange", word2: "fox", meaning: "橙子 / 狐狸", emoji: "🍊", options: ["o", "a", "u", "e"], chant: "O is for /ɒ/, orange and fox!" },
    { id: "ph16", unit: 4, letter: "Pp", sound: "/p/", pos: "first", word: "pen", word2: "cup", meaning: "钢笔 / 杯子", emoji: "🖊️", options: ["p", "b", "d", "q"], chant: "P is for /p/, pen and cup!" },
    { id: "ph17", unit: 5, letter: "Qq", sound: "/kw/", pos: "first", word: "queen", word2: "quiet", meaning: "女王 / 安静", emoji: "👑", options: ["q", "k", "p", "c"], chant: "Q is for /kw/, queen and quiet!" },
    { id: "ph18", unit: 5, letter: "Rr", sound: "/r/", pos: "first", word: "red", word2: "ruler", meaning: "红色 / 尺子", emoji: "📏", options: ["r", "l", "w", "n"], chant: "R is for /r/, red and ruler!" },
    { id: "ph19", unit: 5, letter: "Ss", sound: "/s/", pos: "first", word: "see", word2: "bus", meaning: "看见 / 公交车", emoji: "🚌", options: ["s", "z", "c", "x"], chant: "S is for /s/, see and bus!" },
    { id: "ph20", unit: 5, letter: "Tt", sound: "/t/", pos: "first", word: "Ted", word2: "sit", meaning: "泰德 / 坐下", emoji: "🪑", options: ["t", "d", "p", "k"], chant: "T is for /t/, Ted and sit!" },
    { id: "ph21", unit: 5, letter: "Uu", sound: "/ʌ/", pos: "first", word: "up", word2: "run", meaning: "向上 / 奔跑", emoji: "⬆️", options: ["u", "o", "a", "e"], chant: "U is for /ʌ/, up and run!" },
    { id: "ph22", unit: 6, letter: "Vv", sound: "/v/", pos: "first", word: "van", word2: "vet", meaning: "货车 / 兽医", emoji: "🚐", options: ["v", "w", "f", "u"], chant: "V is for /v/, van and vet!" },
    { id: "ph23", unit: 6, letter: "Ww", sound: "/w/", pos: "first", word: "we", word2: "win", meaning: "我们 / 获胜", emoji: "🏆", options: ["w", "v", "m", "y"], chant: "W is for /w/, we and win!" },
    { id: "ph24", unit: 6, letter: "Xx", sound: "/ks/", pos: "last", word: "box", word2: "six", meaning: "盒子 / 数字六（尾音）", emoji: "📦", options: ["x", "s", "z", "k"], chant: "X is at the end /ks/, box and six!" },
    { id: "ph25", unit: 6, letter: "Yy", sound: "/j/", pos: "first", word: "yellow", word2: "yo-yo", meaning: "黄色 / 溜溜球", emoji: "🟡", options: ["y", "j", "w", "i"], chant: "Y is for /j/, yellow and yo-yo!" },
    { id: "ph26", unit: 6, letter: "Zz", sound: "/z/", pos: "first", word: "Zip", word2: "quiz", meaning: "小松鼠Zip / 测验", emoji: "🐿️", options: ["z", "s", "x", "c"], chant: "Z is for /z/, Zip and quiz!" }
  ];

  // =========================================================
  // 7. 小公主作文魔法屋 · 玩法 A：「句子吹泡泡」五感扩句积木（12 组）
  // 专治“流水账不会写长”，每点 1 张卡实时涨字数
  // =========================================================
  D.writingBubbles = [
    {
      id: "wb1",
      title: "喝珍珠奶茶",
      tag: "美食五感",
      boring: "今天喝的奶茶真好喝。",
      steps: [
        {
          label: "第 1 步 · 眼睛看到了什么？",
          cards: [
            "杯底沉着圆滚滚的黑糖珍珠，像一串亮晶晶的小黑弹珠，上面还飘着白白软软的奶盖。",
            "透明的杯子壁上挂着一道道琥珀色的糖浆花纹，冰块在奶白色的茶汤里轻轻晃动。",
            "淡粉色的草莓果茶里躺着新鲜的果肉丁，拿在手里像捧着一杯会发光的小彩虹。"
          ]
        },
        {
          label: "第 2 步 · 动作与声音",
          cards: [
            "我迫不及待地插上吸管，深深吸了一大口，一颗珍珠“咕噜”一下滑进嘴里。",
            "我先用吸管轻轻搅了三圈，冰块发出“叮叮当当”清脆的碰撞声，然后大口吸起来。",
            "我小心翼翼揭开杯盖的一角，先舔了一口绵密的奶盖，嘴边立马留下一圈白胡子。"
          ]
        },
        {
          label: "第 3 步 · 味道与心情",
          cards: [
            "嚼起来软软弹弹的，浓浓的奶香混着焦糖甜味在舌尖化开，我开心得眼睛眯成了小月牙！",
            "清清甜甜的果香立刻填满口腔，连刚才写作业的小疲惫都“咻”地飞走了！",
            "暖乎乎的奶茶顺着喉咙滑进肚子里，心里甜滋滋的，觉得自己是最幸福的小公主！"
          ]
        }
      ]
    },
    {
      id: "wb2",
      title: "吃脆皮炸鸡",
      tag: "美食五感",
      boring: "香脆的炸鸡很好吃。",
      steps: [
        {
          label: "第 1 步 · 眼睛看到与闻到",
          cards: [
            "刚出锅的炸鸡裹着金黄酥脆的外壳，还冒着细细的热气，诱人的香味直往鼻子里钻。",
            "纸袋刚一打开，圆嘟嘟的鸡米花金灿灿的，表面撒着一点点鲜红的番茄酱，光看就让人流口水。",
            "鸡腿被炸得像穿了一层金色的脆鳞片，油亮亮的，隔着桌子都能闻到咸香的味道。"
          ]
        },
        {
          label: "第 2 步 · 动作与声音",
          cards: [
            "我吹了吹热气，小心地咬下一大口，牙齿间立刻响起“咔嚓咔嚓”脆响的声音。",
            "我抓起一块滚烫的鸡块，左手倒右手吹了两下，迫不及待地送进嘴里大嚼起来。",
            "我先蘸了满满一圈酸甜的番茄酱，闭着眼睛“咔滋”咬下去，酥脆的渣渣掉了一点在纸袋里。"
          ]
        },
        {
          label: "第 3 步 · 味道与心情",
          cards: [
            "外皮脆得像秋天的落叶，里面的鸡肉却又嫩又多汁，我一边嚼一边忍不住竖起大拇指！",
            "咸香的味道在嘴里炸开，比平时吃什么零食都香，我幸福得晃起了小脚丫！",
            "和爸爸一人一块分享着吃，连空气里都飘着热乎乎的快乐味道！"
          ]
        }
      ]
    },
    {
      id: "wb3",
      title: "可爱的布丁小猫",
      tag: "观察动物",
      boring: "我家的小猫很可爱。",
      steps: [
        {
          label: "第 1 步 · 眼睛看外形",
          cards: [
            "布丁小猫浑身披着奶黄色的绒毛，圆滚滚的像一颗大团子，一双碧绿的眼睛像两颗玻璃弹珠。",
            "它的两只三角形小耳朵总是机灵地竖着，粉嘟嘟的小鼻子下面还长着几根细细的白胡须。",
            "晒太阳时它把身子缩成一只暖呼呼的毛绒面包，毛茸茸的尾巴轻轻搭在自己的小爪子上。"
          ]
        },
        {
          label: "第 2 步 · 动作与声音",
          cards: [
            "只要我拿出逗猫棒一晃，它就猛地弓起背，“嗖”地扑过去，用肉嘟嘟的小肉垫拍打羽毛。",
            "每次我放学推开门，它就迈着小碎步跑过来，用毛茸茸的小脑袋蹭我的脚踝，嘴里发出“喵呜”的撒娇声。",
            "它最爱用粉红色的小舌头认真舔爪子，舔完再往圆圆的小脸上抹两下，像在给自己洗脸。"
          ]
        },
        {
          label: "第 3 步 · 心里感受",
          cards: [
            "摸着它软绵绵的背，听着肚皮里“呼噜呼噜”的小马达声，我所有的烦恼一下子全没了！",
            "看着它笨手笨脚追自己尾巴转圈的傻样子，我笑得捂住了肚子，心里暖洋洋的！",
            "它真是我最贴心的小伙伴，有它陪在身边，家里每天都充满欢笑！"
          ]
        }
      ]
    },
    {
      id: "wb4",
      title: "秋天的银杏叶",
      tag: "写景必用",
      boring: "秋天的落叶很漂亮。",
      steps: [
        {
          label: "第 1 步 · 颜色与形状",
          cards: [
            "秋风一吹，银杏叶全都变成了亮晶晶的金黄色，每一片都像一把精致的小扇子。",
            "水泥道上铺满了梧桐叶和枫叶，金黄配着火红，远远望去就像一条彩色的绒毯。",
            "阳光穿过树梢洒在黄叶上，整棵银杏树亮闪闪的，好像挂满了无数枚金色的小邮票。"
          ]
        },
        {
          label: "第 2 步 · 飘落的样子与声音",
          cards: [
            "一阵凉爽的秋风拂过，叶子们打着旋儿从枝头飘下来，像一群金色的小蝴蝶在半空中跳舞。",
            "我穿着运动鞋踩在厚厚的落叶上，脚下立刻响起“沙沙、咔嚓”的音乐声。",
            "我伸出双手去接飘落的叶子，它调皮地绕过我的指尖，轻轻落在了我的肩膀上。"
          ]
        },
        {
          label: "第 3 步 · 动作与心情",
          cards: [
            "我弯下腰挑了一片最完整的夹进安静书里，想把这份美丽的秋天偷偷收藏起来！",
            "我忍不住在落叶地毯上转了个圈，觉得秋天真是一位最会画画的大魔术师！",
            "走在这样金灿灿的小路上，连上学的脚步都变得像小鸟一样轻快了！"
          ]
        }
      ]
    },
    {
      id: "wb5",
      title: "下雨天踩水坑",
      tag: "生活趣事",
      boring: "今天下雨了，很好玩。",
      steps: [
        {
          label: "第 1 步 · 看到的雨景",
          cards: [
            "细细的雨丝像银白色的纺线从天空斜斜飘落，路边的小水洼里泛起一圈又一圈透明的涟漪。",
            "乌云拉开了灰色的小窗帘，大颗大颗的雨滴落在树叶上，把叶子洗得翠绿发亮。",
            "五颜六色的小雨伞在校门口挤成了一片会移动的花海，路面上映着亮晶晶的灯光。"
          ]
        },
        {
          label: "第 2 步 · 动作与声音",
          cards: [
            "雨滴敲打在我的小雨伞上，发出“嘀嗒、嘀嗒”欢快的鼓点声，好像在给我伴奏。",
            "我穿着小黄鸭雨靴，助跑两步“啪嗒”踩进水坑里，亮晶晶的水花一下子四处飞溅。",
            "我伸出一只小手探出伞外，冰凉调皮的雨珠立刻蹦到掌心，痒酥酥的。"
          ]
        },
        {
          label: "第 3 步 · 心里感受",
          cards: [
            "空气里弥漫着泥土和小草湿润的清香，我觉得下雨天也藏着数不清的小快乐！",
            "看着水花在脚边绽放成一朵朵透明的小白花，我咯咯笑个不停，一点也不想回家！",
            "打着小伞听着雨声慢慢走，连平时安静的小路都变成了一场奇妙的音乐会！"
          ]
        }
      ]
    },
    {
      id: "wb6",
      title: "操场赛跑冲刺",
      tag: "写事动作",
      boring: "我在操场上跑步很累。",
      steps: [
        {
          label: "第 1 步 · 起跑前的紧张",
          cards: [
            "站在红色的塑胶跑道起点线上，我的心像揣了一只乱撞的小兔子，“扑通扑通”跳得飞快。",
            "发令哨马上要响了，我微微弯下腰，眼睛紧紧盯着前方白色的终点线，手心都渗出了汗珠。",
            "操场两旁围满了加油的同学，微风吹起我的马尾辫，我暗暗给自己打气：一定要坚持到底！"
          ]
        },
        {
          label: "第 2 步 · 奔跑的动作与声音",
          cards: [
            "“哔——”哨声一响，我双腿用力一蹬，像离弦的小箭一样冲了出去，耳边全是呼呼的风声。",
            "跑到最后五十米，我的双腿像灌了铅一样沉重，呼吸也变得急促起来，但我仍使劲摆动双臂往前冲。",
            "耳边传来同学们震天响的“加油！加油！”，我咬紧牙关，迈开大步拼命向前加速。"
          ]
        },
        {
          label: "第 3 步 · 冲线后的感受",
          cards: [
            "冲过终点线的那一刻，虽然额头上满是豆大的汗珠，但我长舒一口气，心里满是自豪！",
            "好朋友立刻跑过来递给我一张纸巾，对我竖起大拇指，我累得气喘吁吁却笑得特别灿烂！",
            "原来只要不放弃，一直往前跑，就会发现自己比想象中更勇敢！"
          ]
        }
      ]
    },
    {
      id: "wb7",
      title: "妈妈的微笑",
      tag: "写人神态",
      boring: "妈妈对我笑了。",
      steps: [
        {
          label: "第 1 步 · 发生了什么瞬间",
          cards: [
            "当我把写得工工整整的作业本递到妈妈面前时，她放下手里的碗筷，仔细地一页页翻看。",
            "周末清晨我悄悄帮妈妈把餐桌擦得干干净净，还端上了一杯温热的白开水。",
            "我终于独立算对了那道最难的竖式题，兴奋地举着草稿纸跑进厨房找妈妈。"
          ]
        },
        {
          label: "第 2 步 · 细致神态与动作",
          cards: [
            "妈妈的嘴角慢慢向上扬起，眼角弯成两道温柔的小月牙，轻轻摸了摸我的小脑袋。",
            "妈妈先是惊讶地眨了眨眼，接着脸上绽开了花一样的笑容，张开双臂把我紧紧抱进怀里。",
            "她温柔的目光亮晶晶的，笑着帮我理了理额前的碎发，柔声夸我“真是长大了”！"
          ]
        },
        {
          label: "第 3 步 · 内心感受",
          cards: [
            "那一刻，一股暖流从头顶一直流到脚尖，我觉得妈妈的笑容比冬天的阳光还要温暖！",
            "心里像喝了蜜一样甜滋滋的，我暗下决心，以后还要做更多让妈妈开心的事！",
            "被妈妈夸奖的感觉真好，连窗外的小鸟好像都在为我欢快地唱歌！"
          ]
        }
      ]
    },
    {
      id: "wb8",
      title: "考出好成绩",
      tag: "写事心情",
      boring: "这次测验我考得不错，我很开心。",
      steps: [
        {
          label: "第 1 步 · 发卷前的小紧张",
          cards: [
            "老师抱着厚厚一叠试卷走进教室，整个屋子瞬间静悄悄的，我悄悄攥紧了衣角。",
            "听着老师一个个念名字，我的心提到了嗓子眼，既盼着快点拿到卷子又有点小紧张。",
            "试卷轻轻放到桌上的那一秒，我先闭着眼深吸一口气，才敢慢慢掀开卷子的一角。"
          ]
        },
        {
          label: "第 2 步 · 看见分数的瞬间",
          cards: [
            "哇！卷子右上角赫然写着一个鲜红又漂亮的“96”分，旁边还有老师画的一颗大五角星！",
            "看到那一个个鲜红的对勾，尤其是之前总错的进位加法全对了，我惊喜得差点从座位上蹦起来。",
            "红彤彤的分数像一朵盛开的小红花映在眼前，我反复看了三遍才敢相信自己的眼睛。"
          ]
        },
        {
          label: "第 3 步 · 心情与收获",
          cards: [
            "我心里乐开了花，觉得每天坚持闯关打卡的汗水全都变成了闪闪发光的小星星！",
            "放学路上，连路边的小草都在向我点头微笑，我恨不得立刻飞回家给爸爸妈妈看！",
            "原来只要一步步把红灯错题消灭掉，我也能变得这么厉害！"
          ]
        }
      ]
    },
    {
      id: "wb9",
      title: "草莓奶油蛋糕",
      tag: "美食五感",
      boring: "生日蛋糕又好看又好吃。",
      steps: [
        {
          label: "第 1 步 · 眼睛看外形",
          cards: [
            "圆圆的蛋糕裹着雪白绵软的奶油，像一座迷你小雪山，山顶上整整齐齐摆着一圈鲜红饱满的大草莓。",
            "淡粉色的奶油被裱花袋挤成了一朵朵精致的蕾丝小花，中间还插着一根闪闪发亮的金色小蜡烛。",
            "透明盒子刚揭开，香甜的草莓味混着奶香扑面而来，蛋糕表面撒着彩色的糖珠，漂亮得让人舍不得下刀。"
          ]
        },
        {
          label: "第 2 步 · 动作与声音",
          cards: [
            "我闭上眼睛许下悄悄的心愿，鼓起腮帮子“呼”地吹灭蜡烛，大家立刻鼓掌欢呼起来。",
            "我用小勺子轻轻挖下一大块，连着半颗红艳艳的草莓一起送进嘴里。",
            "叉子刚一碰上去，蓬松的蛋糕坯就轻轻陷了下去，绵软得像在切一朵云彩。"
          ]
        },
        {
          label: "第 3 步 · 味道与心情",
          cards: [
            "冰凉丝滑的奶油在舌尖一秒融化，草莓酸酸甜甜的汁水迸出来，好吃得我连眉毛都弯了起来！",
            "软绵绵的蛋糕甜而不腻，幸福的味道从嘴里一直蔓延到心窝里！",
            "和最爱的人一起分着吃蛋糕，连嘴角沾上一点白奶油都觉得好开心！"
          ]
        }
      ]
    },
    {
      id: "wb10",
      title: "观察小蚂蚁搬家",
      tag: "课本同步观察",
      boring: "小蚂蚁正在搬食物。",
      steps: [
        {
          label: "第 1 步 · 蹲下来细看",
          cards: [
            "我蹲在花坛边，发现一只黑亮的小蚂蚁正围着一块比它身子还大两倍的面包屑团团转。",
            "草丛里的石板路上，一群小蚂蚁排成了一条黑压压、井然有序的长队，正在忙碌地赶路。",
            "它头顶两根细细的触角一抖一抖的，像两根神奇的小天线，不停地四处探路。"
          ]
        },
        {
          label: "第 2 步 · 蚂蚁的神奇动作",
          cards: [
            "它先试着自己用力推了推，面包屑纹丝不动；于是它转身跑回洞口，用触角跟同伴“碰头说悄悄话”。",
            "不一会儿，七八只小蚂蚁齐刷刷赶来，有的在前头拉，有的在后头顶，齐心协力把食物抬了起来。",
            "遇到一块小石子挡路时，它们谁也没有慌乱，稳稳地绕了个弯，继续迈着小步子往前搬。"
          ]
        },
        {
          label: "第 3 步 · 心里惊叹",
          cards: [
            "看着这么小小的一群生命竟如此团结，我忽然明白了“人心齐，泰山移”的真正意思！",
            "大自然真像一本读不完的大书，只要蹲下来认真看，每一厘米土地上都在上演精彩故事！",
            "我小心翼翼绕开它们的队伍，心里默默为这群勇敢的小大力士点赞！"
          ]
        }
      ]
    },
    {
      id: "wb11",
      title: "夏夜公园纳凉",
      tag: "第六单元同步",
      boring: "夏天的夜晚很舒服。",
      steps: [
        {
          label: "第 1 步 · 夜晚的画面",
          cards: [
            "太阳公公收起最后一缕晚霞，深蓝色的夜空悄悄挂上一弯银色的小月牙，几颗调皮的星星一闪一闪。",
            "公园里的路灯亮起温暖的鹅黄色光芒，湖面被晚风吹皱，倒映着灯光，像撒了一河碎金子。",
            "大榕树下的石凳旁聚满了纳凉的邻居，大家摇着大蒲扇，空气里飘着淡淡的茉莉花香。"
          ]
        },
        {
          label: "第 2 步 · 听到的声音与动静",
          cards: [
            "草丛里的蟋蟀和青蛙开起了热闹的大合唱，“唧唧、呱呱”的声音此起彼伏。",
            "一阵凉丝丝的晚风拂过树梢，树叶“沙沙”轻响，吹散了白天的暑气。",
            "我和小伙伴们追着发光的小泡泡在草坪上奔跑，清脆的笑声传得好远好远。"
          ]
        },
        {
          label: "第 3 步 · 感受",
          cards: [
            "深吸一口凉爽清甜的晚风，我觉得夏天的夜晚真是太温柔、太迷人了！",
            "牵着爸爸妈妈的手慢慢往家走，影子被路灯拉得长长的，心里装满了安稳的小幸福！",
            "这一刻真希望时间走得慢一点，让我多听一会儿夏夜的音乐会！"
          ]
        }
      ]
    },
    {
      id: "wb12",
      title: "挑选心爱文具",
      tag: "日常细节",
      boring: "我在文具店买了一支笔。",
      steps: [
        {
          label: "第 1 步 · 看到的货架画面",
          cards: [
            "文具店的货架像一座五彩缤纷的宝库，一排排粉色、淡蓝、鹅黄色的中性笔整整齐齐地站着军姿。",
            "我的目光一下子被笔筒角落里那支樱花粉的自动铅笔吸住了，笔帽顶上还蹲着一只迷你布丁猫。",
            "货架上摆满了亮晶晶的咕卡贴纸和草莓味的橡皮，每一件都可爱得让人挪不开脚步。"
          ]
        },
        {
          label: "第 2 步 · 动作与试用",
          cards: [
            "我轻轻拿起它，在旁边的试写纸上画了一颗圆圆的小星星，笔尖滑溜溜的，出水特别顺畅。",
            "我按了两下笔帽，“咔哒、咔哒”清脆的声响真好听，握在手里软软的护套刚好贴合手指。",
            "我反复比对了两支最喜欢的款式，最后郑重其事地挑中了这支写字最舒服的宝贝。"
          ]
        },
        {
          label: "第 3 步 · 开心心情",
          cards: [
            "把它放进我的小书包时，我觉得连回家写作业都变成了一件值得期待的快乐事！",
            "摸着这支自己用努力换来的新铅笔，我迫不及待想用它写出全班最漂亮的字！",
            "走出文具店，我感觉手里的袋子轻飘飘的，心里却装得满满当当！"
          ]
        }
      ]
    }
  ];

  // =========================================================
  // 8. 小公主作文魔法屋 · 玩法 B：8 篇单元习作 4 步搭积木出 300 字（100% 同步 2024 统编三上）
  // 每一段 3 个约 75-95 字的高质量 9 岁女孩口吻句卡，4 段组合稳稳 310~370 字！
  // =========================================================
  D.writingPrompts = [
    {
      id: "wp1",
      unit: 1,
      title: "猜猜他是谁",
      unitTag: "第一单元 · 写人习作",
      methodTip: "课本绝招：别一开头就说出名字！按「外貌特征 → 性格特点 → 一件趣事 → 结尾提问」写，大家肯定抢着猜！",
      defaultTitle: "猜猜她是谁",
      goodWords: ["浓眉大眼", "马尾辫", "爱笑", "热心肠", "手忙脚乱", "乐于助人", "眼睛弯弯", "形影不离"],
      steps: [
        {
          stepTitle: "第 1 步 · 卖关子介绍外貌",
          guide: "写 1~2 个最明显的外貌特征（头发、眼睛、酒窝或身高），记住千万别暴露名字哦！",
          cards: [
            "在我们班，有一位和我形影不离的好朋友。她个子高高的，每天都扎着一条神气的高马尾，走起路来一甩一甩的。最让人记住的是她那双水灵灵的大眼睛，只要一笑起来，眼睛就会弯成两道可爱的小月牙，脸颊边还会露出两个浅浅的小酒窝。",
            "我们班里藏着一位“开心果”同学。他圆圆的小脸上架着一副淡蓝色的眼镜，留着清爽的小平头，笑起来总爱露出一颗调皮的小虎牙。他穿衣服总是一尘不染，课桌收拾得像小士兵一样整齐，一眼就能在人群里认出他。",
            "今天我要介绍一位非常特别的同桌。她皮肤白白嫩嫩的，留着齐齐的妹妹头，发卡每天都不重样，不是粉色蝴蝶结就是小草莓。她说话的声音细细柔柔的，像微风吹过风铃一样好听，全班同学都特别喜欢和她聊天。"
          ]
        },
        {
          stepTitle: "第 2 步 · 写写她的爱好或性格",
          guide: "她平时最喜欢做什么？或者性格最突出的是什么？（比如爱画画、爱读书、爱跑步、特别热心）",
          cards: [
            "她不仅样子可爱，还是个不折不扣的“小画家”。每到课间休息，别的同学都在走廊追跑打闹，她却总是安静地坐在座位上，拿出彩色水彩笔在画本上涂涂画画。什么毛茸茸的小猫、香甜的珍珠奶茶、彩虹城堡，在她笔下全都活灵活现，大家常围着她赞叹不已。",
            "她的性格特别热心肠，是大家公认的“小太阳”。不管班里谁忘了带橡皮、尺子，或者有道数学题怎么算都算不明白，只要轻轻喊她一声，她就会立刻放下手里的事情，笑眯眯地凑过来耐心帮忙，从来不会嫌麻烦。",
            "她超级喜欢运动，尤其是跳绳和跑步。体育课上，细细的跳绳在她手里转得呼呼生风，像画出一个透明的光圈，一分钟能轻轻松松跳一百六十多个！每次学校开运动会，她都是我们班最闪亮的小健将，大家喊加油的声音都快把操场震翻了。"
          ]
        },
        {
          stepTitle: "第 3 步 · 放大一件具体小事（拿高分关键！）",
          guide: "用一件真事证明她就是这样的人，加上动作、对话和表情，字数立刻涨 100 字！",
          cards: [
            "记得上周三的数学课上，我突然发现铅笔盒里居然忘了装直尺，急得满头大汗、手忙脚乱，眼看老师就要检查画图作业了，我的眼泪都快掉下来。就在这时，她悄悄把自己的粉色小尺子推到我桌边，小声说：“别急呀，我们先合用一把，画完再还我就好！”那一刻，我心里暖烘烘的，连忙小声向她道谢，顺利完成了作业。",
            "有一次美术课画“秋天的校园”，我不小心把水彩颜料滴到了天空上，把本来蓝莹莹的画纸弄脏了一大块，沮丧得趴在桌子上直叹气。她走过来仔细瞧了瞧，神秘地眨眨眼说：“别难过，我们可以把它变成一片金色的晚霞云朵呀！”说着她教我添了几笔柔和的橙黄色，那块墨点竟然真的变成了一朵漂亮的火烧云，让我佩服极了！",
            "上个星期五放学突然下起瓢泼大雨，我站在校门口望着雨帘急得直跺脚，因为妈妈加班要晚点来接我。正当我不知所措时，一把印着小兔子的花雨伞悄悄举到了我头顶。回头一看，正是她笑盈盈的脸！她大方地拉起我的手说：“我们顺路，先一起躲在保安亭等妈妈吧！”一路上她把大半边伞都倾斜给我，自己的肩膀却淋湿了一小块。"
          ]
        },
        {
          stepTitle: "第 4 步 · 俏皮反问结尾",
          guide: "用一句好玩的话收尾，把悬念抛给老师和同学们去猜！",
          cards: [
            "这么爱笑、又画得一手好画、还特别乐于助人的好伙伴，你一定已经在脑海里浮现出她的样子了吧？哈哈，现在就请你大声猜一猜，她到底是谁呢？",
            "听了我讲的这么多小秘密，是不是觉得她特别讨人喜欢？悄悄告诉你，她现在就坐在我们教室里呢！同学们，快睁大眼睛找一找，猜猜她是谁吧！",
            "有这样一位温暖又有趣的好朋友陪在身边，我每天来上学都像过节一样开心。亲爱的老师和同学们，你们猜出这位神秘小伙伴的名字了吗？"
          ]
        }
      ]
    },
    {
      id: "wp2",
      unit: 2,
      title: "写日记",
      unitTag: "第二单元 · 日记习作",
      methodTip: "课本格式满分秘诀：第一行一定要写「几月几日 星期几 天气」，下面挑今天最有意思的 1 件小事写透就行，别记流水账！",
      isDiary: true,
      defaultTitle: "开心的一天",
      goodWords: ["兴冲冲", "垂头丧气", "小心翼翼", "哈哈大笑", "甜滋滋", "难忘", "终于", "成就感"],
      steps: [
        {
          stepTitle: "第 1 步 · 开门见山写起因",
          guide: "日记已经自动帮你写好了今天的日期、星期和天气！直接说今天发生了什么好玩的事。",
          cards: [
            "今天放学回家，我心里一直挂念着一件超级重要的事——攒够十五颗学习星星，兑换我梦寐以求的波霸奶茶！一放下小书包，我就立刻打开安静书，准备向最后两关发起冲刺。",
            "今天晚饭前，我突然发现下排那颗晃了好几天的乳牙终于松得快要掉下来了！我对着镜子轻轻一碰，它就歪歪斜斜地打起秋千，让我既紧张又好奇，心想：它到底什么时候会自己跳出来呢？",
            "今天下午阳光暖洋洋的，爸爸带我去小区楼下的小花园散步。刚走到花坛边，我就被一阵扑鼻而来的甜香味吸引住了——原来角落里的桂花树悄悄开满了米粒般大小的小黄花！"
          ]
        },
        {
          stepTitle: "第 2 步 · 写写遇到的小波折",
          guide: "写点小曲折（比如算错了一道题、不敢拔牙、风吹落了花瓣），日记才像故事一样好看！",
          cards: [
            "前几关我顺顺利利拿了满分，可到了退位减法竖式时，我因为心急忘了向十位借走一，一下子亮起了小提示灯。我撇了撇嘴，心里有点小着急，真想干脆关掉不练了。深吸一口气后，我提醒自己：“别急，照着亮灯格子一步步来！”果然，放慢速度后我连着算对了四道难题！",
            "我想把那颗小牙齿轻轻摇下来，可是手指刚碰到它，就觉得微微有点发酸，吓得我赶紧缩回手。妈妈笑着说：“别怕，吃一口脆脆的苹果说不定它就自己退休啦！”我半信半疑地咬了一口香甜的大苹果，心里“扑通扑通”跳个不停。",
            "我蹲在树下想捡几朵完整的桂花做书签，可是花朵实在太小太娇嫩了，刚用手指一捏就容易散开。一阵秋风调皮地吹过，树枝摇晃起来，金黄色的小花像下起了一场香喷喷的“桂花雨”，纷纷扬扬落在我的头发和肩膀上。"
          ]
        },
        {
          stepTitle: "第 3 步 · 放大最开心的高潮瞬间",
          guide: "写出你看到的、听到的、尝到的和心里的感觉！",
          cards: [
            "当第六朵小花终于“叮咚”一声点亮，满屏飘起金色樱花礼花时，我激动得原地蹦了起来！爸爸立刻守信给我点了一杯少糖黑糖珍珠奶茶。吸上一大口，QQ 弹弹的珍珠混着丝滑的奶香在嘴里化开，这杯靠自己努力赚来的奶茶，比以前喝过的每一杯都要甜！",
            "就在我咬下第三口脆苹果时，突然觉得嘴里“咯噔”一下，那颗调皮的小牙齿竟然真的掉下来了！我惊喜地大叫一声，举着这颗雪白的小乳牙冲到镜子前，张嘴一看，下面多了一个透风的小缺口，逗得全家人哈哈大笑！妈妈帮我把小牙洗干净，装进了精致的小铁盒里。",
            "我灵机一动，跑回家拿来一张干净的宣纸铺在树下，轻轻摇了一下细细的树枝，香甜的桂花就乖乖落在了纸面上。我小心翼翼把它们夹进安静书里，翻开书页时，整本书都散发着清幽迷人的桂花香，闻起来舒服极了！"
          ]
        },
        {
          stepTitle: "第 4 步 · 一句话写今日收获",
          guide: "日记结尾用 1~2 句话写写你睡觉前的心情或小感悟。",
          cards: [
            "原来坚持做好一件小事，带来的快乐可以这么大！今天真是收获满满、甜滋滋的一天，明天我还要继续加油！",
            "换掉乳牙就说明我又长大一岁啦！今晚我要把这件好玩的事悄悄写进日记里，等长大了再翻出来看，一定特别有意思！",
            "大自然把这么好闻的礼物藏在身边，只要细心观察就能发现。真希望每天都能像今天一样，收藏一点闪闪发光的小幸福！"
          ]
        }
      ]
    },
    {
      id: "wp3",
      unit: 3,
      title: "续写故事",
      unitTag: "第三单元 · 想象续写",
      methodTip: "课本原题：李晓明快过九岁生日了，可爸爸妈妈在外地工作，同学们商量怎么给他惊喜。按「悄悄商量 → 暗中准备 → 生日惊喜 → 感动结局」写准拿高分！",
      defaultTitle: "李晓明的秘密生日会",
      goodWords: ["兴高采烈", "垂头丧气", "悄悄", "五颜六色", "热泪盈眶", "齐声欢呼", "惊喜万分", "温暖"],
      steps: [
        {
          stepTitle: "第 1 步 · 接住课本开头（商量秘密计划）",
          guide: "大家听说李晓明爸妈在外地，赶紧凑在一起想出一个温暖的好主意！",
          cards: [
            "听说李晓明快过九岁生日了，可他的爸爸妈妈都在外地工作没法赶回来，大家看着他默默望向窗外的背影，心里都酸酸的。下课后，班长趁李晓明去打水，赶紧把全班同学聚在一起悄悄说：“明天我们全班偷偷帮晓明办一场秘密生日会吧！”大家一听，立刻举手欢呼赞成。",
            "看着李晓明因为爸爸妈妈不在身边而低着头默默叹气，同桌小美灵机一动，拉着几个好朋友轻声商量：“我们把教室悄悄布置成生日城堡，再每人亲手画一张祝福贺卡送给他，好不好？”同学们齐刷刷点头，还拉钩约定：谁也不许提前走漏半点风声！"
          ]
        },
        {
          stepTitle: "第 2 步 · 写写大家秘密准备的过程",
          guide: "分工合作写具体：谁买蛋糕、谁吹气球、谁在黑板上画画、谁负责把李晓明引开？",
          cards: [
            "第二天一大早，同学们比平时早到了二十分钟，一场紧张又欢乐的“秘密行动”开始了！力气大的男生吹起五颜六色的气球挂满窗边；会画画的女生在黑板上画了一个三层大蛋糕，写上彩色的“李晓明生日快乐”；王老师还特地提来一个散发着草莓香的真奶油蛋糕，藏在讲台下面。",
            "午休时间，班长故意请李晓明帮忙去图书馆还几本书，把他暂时支开。教室里立刻热闹起来：大家有的拉起亮闪闪的彩带，有的把全班四十张亲手写满心愿的彩色纸鹤放进礼盒里，还有人把窗帘轻轻拉上，点亮了蛋糕上那九根跳动着暖黄色火苗的小蜡烛。"
          ]
        },
        {
          stepTitle: "第 3 步 · 推开门的惊喜大爆发（高潮！）",
          guide: "写清楚李晓明推开门的表情、动作，还有大家一起唱生日歌的画面！",
          cards: [
            "“吱呀”一声，教室门被轻轻推开了。李晓明刚迈进一只脚，就看见漆黑的教室里亮起一圈温柔的烛光！“祝你生日快乐——！”全班同学一起从课桌后跳出来，齐声唱起欢快的生日歌，彩色的纸花飘落在他头顶。李晓明先是目瞪口呆地站在原地，接着眼眶一红，激动得说不出话来，脸上露出了无比灿烂的笑容。",
            "随着门把手轻轻转动，李晓明抱着作业本走了进来。“砰”的一声，两个彩带礼花筒在空中绽放！大家捧着草莓大蛋糕围上前，异口同声大喊：“晓明，九岁生日快乐！”李晓明惊讶地睁大双眼，用手轻轻擦了擦眼角亮晶晶的泪花，连声说：“谢谢你们，这真是我收过最棒的惊喜！”"
          ]
        },
        {
          stepTitle: "第 4 步 · 许愿分蛋糕的温暖结局",
          guide: "用许愿、吃蛋糕、感受班集体的温暖来完美收尾！",
          cards: [
            "在大家热烈的掌声里，李晓明戴上金色的纸皇冠，闭上眼睛认真许下九岁的心愿，一口气吹灭了九根蜡烛。我们一人分到一块香甜的草莓蛋糕，奶油沾到了鼻尖上，笑声飞出了窗外。虽然爸爸妈妈远在他乡，但在这个充满爱的班级大家庭里，他一点儿也不孤单！",
            "王老师还帮大家拍了一张大合照，发给了远方的李晓明爸爸妈妈。品尝着甜丝丝的生日蛋糕，李晓明开心地说：“有这么多好朋友陪着我，今年是我最难忘的一个生日！”温暖的阳光照进教室，也照进了我们每个人的心里。"
          ]
        }
      ]
    },
    {
      id: "wp4",
      unit: 4,
      title: "我来编童话",
      unitTag: "第四单元 · 童话习作",
      methodTip: "课本魔法盒：挑 2 个角色（国王/啄木鸟/玫瑰花/小狐狸）+ 1 个时间地点（黄昏/森林超市/星期天/小河边），让它们遇到一个小难题再解决它！",
      defaultTitle: "森林超市里的微笑糖果",
      goodWords: ["森林超市", "垂头丧气", "灵机一动", "七嘴八舌", "兴高采烈", "神奇", "分享", "恍然大悟"],
      steps: [
        {
          stepTitle: "第 1 步 · 设定奇妙角色与舞台",
          guide: "交代时间、地点和童话主角（记住：童话里的动物和花朵都会像人一样说话哦！）",
          cards: [
            "在一个阳光暖暖的星期天早晨，森林深处新开张了一家“彩虹森林超市”。店主是一只爱笑的布丁小猫，货架上摆满了松果饼干、露珠奶茶和亮晶晶的星星糖。一大早，爱唠叨的啄木鸟大叔和骄傲的红玫瑰花小姐都赶来逛超市了。",
            "黄昏的余晖把小河边染成了漂亮的橘黄色，草丛里住着一位穿着红裙子的玫瑰花公主，还有一只热心肠的啄木鸟医生。每天傍晚，河边的萤火虫点亮小灯笼，这里就会变成森林里最温柔的小王国。",
            "从前，在一座开满鲜花的山谷里，住着一位总是板着脸的国王。他有数不清的黄金珠宝，却怎么也笑不出来。星期天下午，国王走出王宫散步，迷路走进了一家挂着风铃的小小面包屋。"
          ]
        },
        {
          stepTitle: "第 2 步 · 遇到一个意想不到的难题",
          guide: "没有小麻烦就没有故事！让主角遇到一件急事或怪事。",
          cards: [
            "可刚过中午，一只垂头丧气的小刺猬慢吞吞走进超市，眼泪啪嗒啪嗒掉在地板上。原来它不小心把妈妈给的松果硬币弄丢了，买不到生日蛋糕，急得缩成了一个小刺球。超市里的大家看了，七嘴八舌地想帮它出主意。",
            "这天傍晚，森林里忽然刮起一阵呼呼作响的怪风，把玫瑰花公主最心爱的两片花瓣吹得蔫巴巴的，连小河里的水都变得浑浊起来。玫瑰花公主伤心地低下了头，觉得自己再也不是森林里最美的花了，躲在草叶后偷偷哭泣。",
            "面包屋里只有一只正在揉面的小狐狸。国王尝了一口刚出炉的蜂蜜面包，皱起眉头说：“挺香的，可我心里还是空落落的，为什么大家都那么开心，唯独我笑不出来呢？”小狐狸歪着脑袋眨了眨眼，决定帮国王寻找丢失的微笑。"
          ]
        },
        {
          stepTitle: "第 3 步 · 齐心协力想出奇思妙想（高潮！）",
          guide: "主角怎么动脑筋、用真诚和勇气把问题解决掉？加上一两句对话更生动！",
          cards: [
            "布丁小猫灵机一动，笑着对小刺猬说：“别哭啦！我们超市今天正好缺一位小小理货员，只要你帮我把十罐草莓果酱摆整齐，我就用一份特大号松果蛋糕作为你的工资！”小刺猬一听眼睛立刻亮了，啄木鸟大叔也飞来帮忙衔起彩带，大家有说有笑干得热火朝天，不一会儿就把货架收拾得亮晶晶的。",
            "热心的啄木鸟医生飞过来，轻轻敲了敲树干大喊：“大家快出来帮忙呀！”小溪流哗啦啦送来清甜的露珠，小蜜蜂嗡嗡衔来香甜的花粉，大伙儿一起帮玫瑰花公主搭起了一道挡风的小树枝篱笆。喝足了清凉的露珠，玫瑰花公主渐渐舒展开花瓣，重新变得水灵灵、娇艳动人！",
            "小狐狸笑眯眯地把一篮热乎乎的草莓小面包递给国王，说：“陛下，请跟我去给山脚下迷路的小白兔和生病的老熊送点心吧！”国王将信将疑地跟着去敲开一扇扇门。每当小动物们接过热面包，高兴得向国王鞠躬道谢时，国王惊奇地发现，自己的嘴角竟然不知不觉向上扬了起来！"
          ]
        },
        {
          stepTitle: "第 4 步 · 快乐又带小道理的结尾",
          guide: "用温暖欢快的画面结束你的原创童话故事！",
          cards: [
            "捧着用自己劳动换来的松果蛋糕，小刺猬开心地道了谢，还切下最大的一块分给布丁小猫和啄木鸟。夕阳下，森林超市里飘出一阵阵甜甜的笑声——原来，靠双手努力和彼此帮助，才是最神奇的魔法呀！",
            "玫瑰花公主再也不傲慢了，她大方地向每一位路过的小动物送出花香。从那以后，小河边的晚风里总是回荡着大家的歌声，大家都明白：互相照顾的朋友，比皇冠上的宝石还要珍贵！",
            "国王恍然大悟地哈哈大笑起来，笑声传遍了整座山谷！原来真正的快乐不是把宝贝藏在盒子里，而是愿意走出大门，把温暖分享给身边的每一个人。"
          ]
        }
      ]
    },
    {
      id: "wp5",
      unit: 5,
      title: "我们眼中的缤纷世界",
      unitTag: "第五单元 · 习作单元（观察）",
      methodTip: "课本习作单元秘诀：像《搭船的鸟》和《我爱故乡的杨梅》一样，写一种你细心观察过的小动物、水果或植物，按「外形 → 细看/变化 → 动作或味道 → 喜爱之情」写！",
      defaultTitle: "我爱娇红的大草莓",
      goodWords: ["红彤彤", "一粒粒", "毛茸茸", "翠绿", "酸甜多汁", "仔细观察", "活灵活现", "爱不释手"],
      steps: [
        {
          stepTitle: "第 1 步 · 亮出你观察的“主角”",
          guide: "点明你最近仔细观察了哪一种水果、植物或小动物，你有多喜欢它。",
          cards: [
            "五彩缤纷的世界里藏着许多奇妙的小宝贝，而在各种各样香甜的水果中，我最爱仔细观察的，就是那娇艳诱人的大草莓啦！每到草莓上市的季节，妈妈总会买回一大篮，让我看也看不够、吃也吃不腻。",
            "窗台上的阳光暖暖的，我们家养了一盆神奇的“含羞草”。它不像玫瑰那样娇艳，也没有桂花那样浓郁的香气，可只要你轻轻走近仔细观察，就会发现这棵小小的植物藏着天大的趣味。",
            "外婆家的小院里养着一只胖嘟嘟的橘白花小猫，名叫“布丁”。这个周末我当了一回“小小观察员”，悄悄跟在它身后看了一整天，竟然发现了好多以前没注意到的有趣秘密！"
          ]
        },
        {
          stepTitle: "第 2 步 · 放大镜看外形与颜色",
          guide: "用比喻句写清楚它的形状、颜色、大小，甚至摸上去的手感！",
          cards: [
            "我挑出一颗圆润饱满的大草莓捧在手心细细端详。它的身材像一颗胖乎乎的小红心，又像一盏迷你的小红灯笼。头顶戴着一顶翠绿色的五角星小花帽，鲜红透亮的外衣上，整整齐齐嵌着一粒粒芝麻大小的金黄色小籽。凑近一闻，一股清清甜甜的果香立刻钻进了鼻孔。",
            "含羞草的茎细细长长的，上面撑开着一片片翠绿的羽毛状小叶，每一根小枝干两边都对称排列着十几对芝麻粒般的小叶片。在微风里轻轻摆动时，整盆含羞草就像穿着绿纱裙的小仙女，灵动又乖巧。",
            "布丁长得圆滚滚的，背上是奶黄和雪白相间的绒毛，摸起来软绵绵的像一朵棉花糖。最神奇的是它的眼睛——大白天阳光强烈时，它的瞳孔会眯成两条细细的黑线；一到了傍晚光线暗下来，瞳孔又会瞬间变成两颗又大又圆的黑葡萄！"
          ]
        },
        {
          stepTitle: "第 3 步 · 写写神奇的变化、动作或味道（高分核心！）",
          guide: "用眼、手、口多种感官写出它在接触、变化或品尝时的细节！",
          cards: [
            "把草莓放在水龙头下冲得亮晶晶的，我迫不及待地咬下一大口。牙齿刚轻轻一碰，红艳艳的果肉里立刻迸出满口酸甜清凉的汁水！细细一嚼，果肉软嫩多汁，香甜中带着一丝清爽的微酸，连舌尖都染上了一点淡淡的红，吞下去后嘴里还留着甜甜的回味，真是越吃越上瘾！",
            "最让我着迷的是它“害羞”的绝活！我伸出一根指头，轻轻碰了一下最上面的小叶片。神奇的事发生了：那对叶片像受了惊吓的小朋友，一秒钟之内“唰”地合拢起来，紧接着整根叶柄也害羞地垂下了小脑袋！可别急，大约过了十分钟，见周围安静了，它又慢悠悠地把叶子重新舒展开，好像在偷偷张望呢！",
            "我还发现布丁特别讲卫生。每次吃完猫粮，它就坐到阳台的阳光里，伸出粉红色带着细小倒刺的小舌头，认认真真把两只前爪舔湿，再往圆圆的脸蛋和耳朵上仔细抹两遍，连胡须都要理得整整齐齐。玩累了，它会把身子蜷成一只大面包，喉咙里发出轻柔的“呼噜呼噜”声进入梦乡。"
          ]
        },
        {
          stepTitle: "第 4 步 · 抒发观察的快乐与喜爱",
          guide: "呼应单元主题：只要留心观察，世界处处都是惊喜！",
          cards: [
            "一颗小小的草莓，不仅样子讨人喜欢，味道更是美妙无比！通过这次细细观察，我发现只要放慢脚步、多看多闻多尝，身边的每一样小东西都藏着大自然的满满心意！",
            "这盆会害羞、会“睡觉”的小植物给我带来了数不清的欢乐。原来缤纷的世界就在我们的窗台边，只要睁大善于发现的眼睛，每天都能遇见新奇的小奇迹！",
            "看着阳光下甜甜睡着的布丁，我心里充满了喜爱。谢谢你，可爱的小伙伴，让我懂得了留心观察生活是一件多么美妙的事情！"
          ]
        }
      ]
    },
    {
      id: "wp6",
      unit: 6,
      title: "这儿真美",
      unitTag: "第六单元 · 写景习作",
      methodTip: "课本高分结构：直接套用《海滨小城》的「总起中心句 + 按顺序分写 2~3 处美景 + 结尾赞美」，层次立刻清清楚楚！",
      defaultTitle: "校园的秋天真美",
      goodWords: ["风景优美", "碧蓝如洗", "金灿灿", "成群结队", "五颜六色", "欢声笑语", "流连忘返", "画卷"],
      steps: [
        {
          stepTitle: "第 1 步 · 总起亮出美丽的地方",
          guide: "用一句响亮的中心句开头，直接点明你想夸的美丽地方在哪里！",
          cards: [
            "我们的校园一年四季都很迷人，但我最喜欢的，还是秋天里像童话画卷一样的校园！每当微风吹起，校园的每一个角落都仿佛被涂上了温暖又灿烂的颜色，美得让人移不开眼睛。",
            "我家附近有一座精致的小公园，那里就像一颗藏在城市里的绿宝石。不论清晨还是傍晚，只要踏进公园的大门，满眼的绿意和花香就会扑面而来，真是个让人流连忘返的好地方！",
            "外婆家门前有一条弯弯的小河，河水清澈见底，两岸风景优美。每个周末我最盼望的事，就是牵着爸爸妈妈的手沿着河岸慢慢散步，欣赏这幅动人的自然画卷。"
          ]
        },
        {
          stepTitle: "第 2 步 · 按顺序写第 1 处美景（头顶与树木）",
          guide: "围绕中心句，先写大门口、银杏树或天空与花坛的色彩画面！",
          cards: [
            "走进校园大门，最先映入眼帘的是两排高大挺拔的银杏树。秋天的阳光照在树梢上，满树的叶子变得金灿灿的，远看像撑起了一把把金色的大伞。微风拂过，扇子般的银杏叶打着旋儿缓缓飘落，把灰色的水泥小道铺成了一条亮晶晶的黄金地毯，踩上去发出“沙沙”的悦耳声响。",
            "走进公园，小路两旁的花坛五彩缤纷、生机勃勃。火红的月季、淡粉的格桑花、鹅黄色的菊花你挤我碰，竞相开放，好像在比谁的裙子更漂亮。花丛中，几只彩色的小蝴蝶扇动着翅膀翩翩起舞，勤劳的小蜜蜂也嗡嗡地忙着采花蜜，热闹极了！",
            "抬头望去，秋日的天空碧蓝如洗，几朵棉花糖似的白云悠闲地飘来飘去。岸边的垂柳甩着细长的绿辫子，轻轻拂过水面，激起一圈圈小小的波纹。不远处的草坪上，几株野菊花迎风摇曳，散发着淡淡的清香。"
          ]
        },
        {
          stepTitle: "第 3 步 · 写第 2 处美景（水面或热闹的人）",
          guide: "有静有动文章才活起来！写写湖水鱼儿，或是在景色里玩耍的人们。",
          cards: [
            "穿过银杏大道，就来到了充满活力的塑胶大操场。下课铃一响，操场上立刻成了欢乐的海洋！有的同学三五成群地跳着长绳，彩绳在空中划出一道道优美的弧线；有的在树荫下笑着丢沙包；还有的捡起漂亮的落叶拼成蝴蝶图案。清脆的欢声笑语在秋风里飘荡，让校园变得更加生机勃勃。",
            "顺着石子路再往里走，一片波光粼粼的小湖出现在眼前。湖水清得像一面大镜子，倒映着蓝天、白云和岸边的垂柳。低头细看，一群红橙相间的小金鱼正成群结队地游来游去，时而吐出一串透明的小水泡，时而欢快地抢食游人撒下的面包屑，可爱极了！",
            "傍晚时分，太阳公公把半边天涂成了温柔的玫瑰粉色，晚霞倒映在清澈的小河里，整条河像系上了一条闪闪发光的彩绸。河边的大石头上，几位爷爷正悠闲地垂钓，小朋友们踩着晚风欢快地奔跑，构成了一幅温馨又宁静的画。"
          ]
        },
        {
          stepTitle: "第 4 步 · 抒情赞美点题结尾",
          guide: "最后再回扣题目「这儿真美」，表达你的喜爱和赞叹！",
          cards: [
            "秋天的校园既有金黄宁静的落叶大道，又有充满笑声的操场。我爱这如诗如画的校园，这里真是太美啦！",
            "花香、湖水、微风和欢笑交织在一起，难怪大家每天都爱来这里散步。我们家门口的这座小公园，真是一处百看不厌的宝藏美景！",
            "每次离开小河边，我都要依依不舍地多回头望几眼。这样迷人的家乡美景，我真想把它永远画进我的安静书里！"
          ]
        }
      ]
    },
    {
      id: "wp7",
      unit: 7,
      title: "我有一个想法",
      unitTag: "第七单元 · 观点与建议",
      methodTip: "课本三步满分法：① 摆出你发现的身边现象 → ② 说清这样有什么不好（或好处）→ ③ 提出你聪明的小建议！",
      defaultTitle: "放下手机，多陪陪我吧",
      goodWords: ["低头族", "专心致志", "聚精会神", "冷清", "建议", "亲近自然", "欢声笑语", "希望"],
      steps: [
        {
          stepTitle: "第 1 步 · 写清楚我发现的现象",
          guide: "把你最近在家里或学校观察到的一个真实小现象说出来！",
          cards: [
            "最近我发现身边爱玩手机的大人实在太多了。不管是周末家庭聚餐，还是晚饭后的客厅里，大家常常低着头、眼睛死死盯着小小的手机屏幕，手指不停地滑来滑去，好像被手机施了定身魔法一样。",
            "最近我一直在想一个特别棒的主意：我们班教室的窗台宽宽敞敞的，阳光又充足，能不能一起开辟一个小小的“班级植物角”呢？如果窗台上摆满绿油油的小盆栽，教室一定会变得特别有生机！",
            "这几天路过小区花坛时，我发现草坪边经常散落着几张被随手丢弃的零食包装袋和喝完的奶茶杯，原本绿油油、干干净净的草地一下子变得乱糟糟的，看了真让人心疼。"
          ]
        },
        {
          stepTitle: "第 2 步 · 举一个真实的小例子",
          guide: "用 1 件具体发生的小事，让大家立刻懂你的感受！",
          cards: [
            "记得上个星期天，我们去给外婆过生日。满满一桌子热气腾腾的好菜刚端上来，大人们拍完照片就又各自低头刷起手机，很少像以前那样你一言我一语地聊家常。就连爸爸下班回家后，有时也靠在沙发上看手机，我兴冲冲举着满星的安静书喊他看，他头也不抬地“嗯嗯”应付两声，让我心里有点小失落。",
            "平时课间休息，我们写完作业常常不知道看点什么来放松眼睛。如果在窗台边种上多肉植物、水培绿萝、或者几颗会发芽的小绿豆，大家下课就能凑过去看看嫩芽长高了几厘米，还能记录它们的成长日记，眼睛既能休息，又能学到好多课本外的自然知识。",
            "昨天一阵大风吹过，一个空塑料袋被吹起来挂在了小桂花树的枝头上，迎风呼呼乱晃，就像给漂亮的小树贴了一块难看的膏药。清洁工阿姨每天弯腰一遍遍去捡，额头上都渗出了细密的汗珠，看着特别辛苦。"
          ]
        },
        {
          stepTitle: "第 3 步 · 亮出我的聪明改进建议",
          guide: "提出 1~2 条大家立刻就能做到的具体小办法！",
          cards: [
            "过于沉迷手机不仅伤害视力，更让原本热闹的家里变得冷清了。所以，我有一个小小的建议：每天晚上吃完饭后，我们全家人可以定一个“无手机半小时”！把手机统一放进客厅的“小篮子休息站”，大家一起散散步、玩玩成语接龙，或者听我讲讲学校里的趣事。",
            "我的建议是：请每位愿意参加的同学从家里带一盆容易照料的小花草，在花盆上贴好“小主人名片”。我们再成立一个植物小护卫队，每天轮流给花儿浇水、晒太阳、擦叶子，到了期末还可以评一评谁养的植物最精神！",
            "所以我建议：第一，小区物业可以在长椅旁边多放两个可爱的卡通分类垃圾桶，提醒大家顺手投递；第二，我们小朋友也可以亲手画几块温馨的小提示牌，写上“小草爱干净，请把垃圾送回家”，插在花坛边提醒路过的每一个人。"
          ]
        },
        {
          stepTitle: "第 4 步 · 描绘改变后的美好画面",
          guide: "用满怀期待的一段话收尾，让老师一眼给你打高分！",
          cards: [
            "手机里的世界再热闹，也比不上家人的笑脸和温暖的陪伴。真心希望爸爸妈妈和大人们都能常常放下手机，多抬头看看身边爱你们的人，让家里重新充满清脆的欢声笑语！",
            "既能美化我们的教室、保护视力，又能锻炼大家细心观察和负责任的好习惯，真是一举多得！希望老师和同学们能够采纳我的这个小小想法！",
            "保护环境并不是什么遥远的大事，只要每个人都多迈一小步，不随手乱扔垃圾，我们的家园一定会永远像春天的花园一样整洁美丽！"
          ]
        }
      ]
    },
    {
      id: "wp8",
      unit: 8,
      title: "那次经历真难忘",
      unitTag: "第八单元 · 写事习作",
      methodTip: "课本“放电影”秘诀：把事情按「开始前的心情 → 中间遇到困难 → 突破那一刻的动作与声音 → 事后的自豪感悟」放慢镜头写出来！",
      defaultTitle: "那次勇敢上台真难忘",
      goodWords: ["记忆犹新", "紧张万分", "鼓起勇气", "热烈的掌声", "坚持不懈", "自豪", "欢呼雀跃", "永生难忘"],
      steps: [
        {
          stepTitle: "第 1 步 · 像放电影一样引出那次经历",
          guide: "先点明在无数记忆里，哪一件事最让你忘不掉！",
          cards: [
            "在我的成长相册里，藏着许多亮晶晶的回忆，但最让我记忆犹新、至今想起来还心跳加速的，还是这个学期我第一次鼓起勇气走上讲台朗诵古诗的那次经历！",
            "提起我最难忘的一次挑战，一定是那个秋风习习的周末，我跟着爸爸在广场上学会骑两轮自行车的事。虽然摔了两次小跟头，可学会那一刻的快乐，我一辈子都不会忘记！",
            "去年冬天的一个周末，我第一次系上小围裙，跟着妈妈亲手包了一盘圆滚滚的水饺。别看只是一顿家常饭，那次手忙脚乱又笑声不断的经历，让我至今想起来心里还甜滋滋的！"
          ]
        },
        {
          stepTitle: "第 2 步 · 写写刚开始的紧张或小挫折",
          guide: "先写自己有多害怕、多难，后面成功时才会更激动人心！",
          cards: [
            "轮到我上台前，教室里安静极了，我的心像揣了一只乱蹦的小兔子，“扑通扑通”跳个不停，手心也紧张得直冒冷汗。看着台下几十双亮晶晶的眼睛，我的声音抖得像蚊子哼哼，连第一句诗都差点卡在喉咙里，恨不得立刻找个地缝钻进去。",
            "刚骑上车没三秒，车头就像一条不听话的小蛇左右乱晃，“哎呀”一声，我连人带车歪倒在草坪边，膝盖蹭破了一点皮。我委屈得撅起小嘴，眼睛红红的，差点就把车推到一边不想学了。",
            "刚开始学包饺子，圆圆的饺子皮在我手里特别调皮！不是馅儿放得太多撑破了肚皮，就是怎么捏都粘不牢，摆在案板上东倒西歪，像一个个没站稳的小胖墩。看着妈妈包得像元宝一样精致，我泄气地叹了口气，鼻尖上还不小心蹭了一撮白面粉。"
          ]
        },
        {
          stepTitle: "第 3 步 · 坚持突破的高光时刻（放大镜！）",
          guide: "写出谁鼓励了你，你是怎么咬牙试第二次、第三次终于成功的！",
          cards: [
            "就在我快要退缩时，我看见台下的语文老师正朝我微笑点头，好朋友也在座位上悄悄对我竖起大拇指。我深吸一口气，在心里默念“我可以的！”，重新抬起头，清脆响亮地念出：“停车坐爱枫林晚，霜叶红于二月花！”越读越顺畅，声音也越来越自信，每一个字都像跳动的小音符飞进大家耳朵里。",
            "爸爸走过来温柔地扶起我，笑着鼓励说：“别低头看脚，眼睛直视前方，用力蹬踏板，爸爸在后面稳稳扶着你呢！”我擦干眼泪重新跨上车，目视前方使劲一蹬。微风在耳边呼呼吹过，车子竟然稳稳向前滑行起来！回头一看，爸爸早就松开了手，正站在十几米外朝我挥手欢呼呢！",
            "妈妈笑着给我擦掉鼻尖的面粉，手把手放慢动作教我：“舀一勺馅儿放正中间，边缘沾一点清水，先捏紧顶上再往两边打小褶子。”我照着秘诀小心翼翼试了一次，哇！一个白白胖胖、挺着小肚子的漂亮饺子真的稳稳站起来了！我越包越顺手，很快就摆满了整整一排！"
          ]
        },
        {
          stepTitle: "第 4 步 · 收获掌声与成长的结尾",
          guide: "写出成功那一刻的自豪心情，以及这件事教会了你什么！",
          cards: [
            "朗诵结束的那一秒，教室里立刻响起了雷鸣般热烈的掌声！走下讲台时，我的脚步轻快得像要飞起来。那次难忘的经历告诉我：只要勇敢迈出第一步，害羞的小蜗牛也能变成闪闪发光的小百灵！",
            "迎着温暖的夕阳，我骑着车在广场上自由地转了一圈又一圈，开心得大喊：“我会骑车啦！”那次经历让我深深懂得了：遇到困难别轻言放弃，锲而不舍就一定能尝到成功的甜美滋味！",
            "晚饭时，端着自己亲手包的热腾腾的饺子，全家人一边吃一边对我竖起大拇指，我觉得比平时吃过的任何大餐都要香！原来靠自己动手做成一件事，带来的成就感竟然这么难忘！"
          ]
        }
      ]
    }
  ];
})();
