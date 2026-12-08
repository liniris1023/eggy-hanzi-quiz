// 南一版 115上 國語五上第九冊各課生字表 + 基礎字資料庫
// 欄位說明：
// c: 生字, z: 注音, w: 語詞, parts: 部件陣列, struct: 結構(lr左右/tb上下/lmr左中右/tmb上中下/enc包圍/single獨體)

window.HANZI_LESSONS = [
  {
    id: "basic_01",
    group: "basic",
    title: "基礎字 第1組",
    subtitle: "自然萬物 (4字)",
    badge: "🌟 第1組",
    items: [
      { c: "日", z: "ㄖˋ", w: "日光", parts: ["口", "一"], struct: "enc" },
      { c: "月", z: "ㄩㄝˋ", w: "月亮", parts: ["月", "二"], struct: "enc" },
      { c: "山", z: "ㄕㄢ", w: "高山", parts: ["丨", "山"], struct: "single" },
      { c: "水", z: "ㄕㄨㄟˇ", w: "河水", parts: ["亅", "水"], struct: "single" }
    ]
  },
  {
    id: "basic_02",
    group: "basic",
    title: "基礎字 第2組",
    subtitle: "自然元素 (4字)",
    badge: "🌟 第2組",
    items: [
      { c: "火", z: "ㄏㄨㄛˇ", w: "大火", parts: ["丶", "人"], struct: "single" },
      { c: "木", z: "ㄇㄨˋ", w: "樹木", parts: ["十", "八"], struct: "single" },
      { c: "雨", z: "ㄩˇ", w: "下雨", parts: ["一", "巾", "灬"], struct: "enc" },
      { c: "土", z: "ㄊㄨˇ", w: "泥土", parts: ["十", "一"], struct: "single" }
    ]
  },
  {
    id: "basic_03",
    group: "basic",
    title: "基礎字 第3組",
    subtitle: "人與天地 (4字)",
    badge: "🌟 第3組",
    items: [
      { c: "人", z: "ㄖㄣˊ", w: "大人", parts: ["丿", "㇏"], struct: "single" },
      { c: "大", z: "ㄉㄚˋ", w: "大小", parts: ["一", "人"], struct: "single" },
      { c: "天", z: "ㄊㄧㄢ", w: "天空", parts: ["一", "大"], struct: "tb" },
      { c: "夫", z: "ㄈㄨ", w: "農夫", parts: ["二", "人"], struct: "single" }
    ]
  },
  {
    id: "basic_04",
    group: "basic",
    title: "基礎字 第4組",
    subtitle: "身體部位① (4字)",
    badge: "🌟 第4組",
    items: [
      { c: "手", z: "ㄕㄡˇ", w: "雙手", parts: ["丿", "二", "亅"], struct: "single" },
      { c: "目", z: "ㄇㄨˋ", w: "目光", parts: ["口", "二"], struct: "enc" },
      { c: "耳", z: "ㄦˇ", w: "耳朵", parts: ["一", "耳"], struct: "single" },
      { c: "牙", z: "ㄧㄚˊ", w: "牙齒", parts: ["一", "牙"], struct: "single" }
    ]
  },
  {
    id: "basic_05",
    group: "basic",
    title: "基礎字 第5組",
    subtitle: "身體部位② (4字)",
    badge: "🌟 第5組",
    items: [
      { c: "舌", z: "ㄕㄜˊ", w: "舌頭", parts: ["千", "口"], struct: "tb" },
      { c: "心", z: "ㄒㄧㄣ", w: "愛心", parts: ["丶", "乚", "丶"], struct: "single" },
      { c: "足", z: "ㄗㄨˊ", w: "手足", parts: ["口", "止"], struct: "tb" },
      { c: "眉", z: "ㄇㄟˊ", w: "眉毛", parts: ["尸", "目"], struct: "enc" }
    ]
  },
  {
    id: "basic_06",
    group: "basic",
    title: "基礎字 第6組",
    subtitle: "植物森果 (4字)",
    badge: "🌟 第6組",
    items: [
      { c: "身", z: "ㄕㄣ", w: "身體", parts: ["丿", "自", "丿"], struct: "single" },
      { c: "林", z: "ㄌㄧㄣˊ", w: "樹林", parts: ["木", "木"], struct: "lr" },
      { c: "森", z: "ㄙㄣ", w: "森林", parts: ["木", "林"], struct: "tb" },
      { c: "果", z: "ㄍㄨㄛˇ", w: "水果", parts: ["田", "木"], struct: "tb" }
    ]
  },
  {
    id: "basic_07",
    group: "basic",
    title: "基礎字 第7組",
    subtitle: "農作與衣物 (4字)",
    badge: "🌟 第7組",
    items: [
      { c: "竹", z: "ㄓㄨˊ", w: "竹子", parts: ["𥫗", "𥫗"], struct: "lr" },
      { c: "田", z: "ㄊㄧㄢˊ", w: "田地", parts: ["口", "十"], struct: "enc" },
      { c: "米", z: "ㄇㄧˇ", w: "白米", parts: ["丷", "木"], struct: "single" },
      { c: "衣", z: "ㄧ", w: "衣服", parts: ["亠", "𧘇"], struct: "tb" }
    ]
  },
  {
    id: "basic_08",
    group: "basic",
    title: "基礎字 第8組",
    subtitle: "生活器物① (4字)",
    badge: "🌟 第8組",
    items: [
      { c: "巾", z: "ㄐㄧㄣ", w: "毛巾", parts: ["冂", "丨"], struct: "single" },
      { c: "門", z: "ㄇㄣˊ", w: "大門", parts: ["門", "門"], struct: "lr" },
      { c: "戶", z: "ㄏㄨˋ", w: "窗戶", parts: ["丶", "尸"], struct: "tb" },
      { c: "刀", z: "ㄉㄠ", w: "小刀", parts: ["𠃌", "丿"], struct: "single" }
    ]
  },
  {
    id: "basic_09",
    group: "basic",
    title: "基礎字 第9組",
    subtitle: "生活器物② (4字)",
    badge: "🌟 第9組",
    items: [
      { c: "弓", z: "ㄍㄨㄥ", w: "弓箭", parts: ["弓", "一"], struct: "single" },
      { c: "車", z: "ㄔㄜ", w: "汽車", parts: ["一", "日", "十"], struct: "single" },
      { c: "舟", z: "ㄓㄡ", w: "小舟", parts: ["丿", "冂", "丶"], struct: "single" },
      { c: "井", z: "ㄐㄧㄥˇ", w: "水井", parts: ["二", "廾"], struct: "single" }
    ]
  },
  {
    id: "basic_10",
    group: "basic",
    title: "基礎字 第10組",
    subtitle: "器皿與數量 (4字)",
    badge: "🌟 第10組",
    items: [
      { c: "皿", z: "ㄇㄧㄣˇ", w: "器皿", parts: ["皿", "一"], struct: "single" },
      { c: "石", z: "ㄕˊ", w: "石頭", parts: ["厂", "口"], struct: "enc" },
      { c: "多", z: "ㄉㄨㄛ", w: "多少", parts: ["夕", "夕"], struct: "tb" },
      { c: "少", z: "ㄕㄠˇ", w: "很少", parts: ["小", "丿"], struct: "tb" }
    ]
  },
  {
    id: "basic_11",
    group: "basic",
    title: "基礎字 第11組",
    subtitle: "形容與動物① (4字)",
    badge: "🌟 第11組",
    items: [
      { c: "長", z: "ㄔㄤˊ", w: "長大", parts: ["長", "一"], struct: "single" },
      { c: "高", z: "ㄍㄠ", w: "高山", parts: ["亠", "口", "冋"], struct: "tmb" },
      { c: "小", z: "ㄒㄧㄠˇ", w: "大小", parts: ["亅", "八"], struct: "single" },
      { c: "犬", z: "ㄑㄩㄢˇ", w: "小犬", parts: ["大", "丶"], struct: "single" }
    ]
  },
  {
    id: "basic_12",
    group: "basic",
    title: "基礎字 第12組",
    subtitle: "動物② (4字)",
    badge: "🌟 第12組",
    items: [
      { c: "牛", z: "ㄋㄧㄡˊ", w: "小牛", parts: ["丿", "十", "一"], struct: "single" },
      { c: "羊", z: "ㄧㄤˊ", w: "山羊", parts: ["丷", "三", "丨"], struct: "single" },
      { c: "馬", z: "ㄇㄚˇ", w: "小馬", parts: ["馬", "灬"], struct: "tb" },
      { c: "兔", z: "ㄊㄨˋ", w: "兔子", parts: ["⺈", "口", "丶"], struct: "tb" }
    ]
  },
  {
    id: "basic_13",
    group: "basic",
    title: "基礎字 第13組",
    subtitle: "動物③ (4字)",
    badge: "🌟 第13組",
    items: [
      { c: "虎", z: "ㄏㄨˇ", w: "老虎", parts: ["虍", "儿"], struct: "enc" },
      { c: "鹿", z: "ㄌㄨˋ", w: "梅花鹿", parts: ["广", "比"], struct: "enc" },
      { c: "鼠", z: "ㄕㄨˇ", w: "老鼠", parts: ["臼", "𦥑"], struct: "tb" },
      { c: "虫", z: "ㄔㄨㄥˊ", w: "昆蟲", parts: ["口", "丨", "丶"], struct: "single" }
    ]
  },
  {
    id: "basic_14",
    group: "basic",
    title: "基礎字 第14組",
    subtitle: "魚貝與方位① (4字)",
    badge: "🌟 第14組",
    items: [
      { c: "羽", z: "ㄩˇ", w: "羽毛", parts: ["习", "习"], struct: "lr" },
      { c: "魚", z: "ㄩˊ", w: "小魚", parts: ["⺈", "田", "灬"], struct: "tmb" },
      { c: "貝", z: "ㄅㄟˋ", w: "貝殼", parts: ["目", "八"], struct: "tb" },
      { c: "左", z: "ㄗㄨㄛˇ", w: "左邊", parts: ["𠂇", "工"], struct: "enc" }
    ]
  },
  {
    id: "basic_15",
    group: "basic",
    title: "基礎字 第15組",
    subtitle: "方位與動作① (4字)",
    badge: "🌟 第15組",
    items: [
      { c: "右", z: "ㄧㄡˋ", w: "右邊", parts: ["𠂇", "口"], struct: "enc" },
      { c: "上", z: "ㄕㄤˋ", w: "上面", parts: ["卜", "一"], struct: "single" },
      { c: "下", z: "ㄒㄧㄚˋ", w: "下面", parts: ["一", "卜"], struct: "single" },
      { c: "出", z: "ㄔㄨ", w: "出去", parts: ["山", "凵"], struct: "tb" }
    ]
  },
  {
    id: "basic_16",
    group: "basic",
    title: "基礎字 第16組",
    subtitle: "方位與生活 (3字)",
    badge: "🌟 第16組",
    items: [
      { c: "入", z: "ㄖㄨˋ", w: "進入", parts: ["丿", "㇏"], struct: "single" },
      { c: "外", z: "ㄨㄞˋ", w: "外面", parts: ["夕", "卜"], struct: "lr" },
      { c: "生", z: "ㄕㄥ", w: "生活", parts: ["牛", "一"], struct: "single" }
    ]
  },
  {
    id: "L1",
    title: "第一課",
    subtitle: "五上第九冊",
    badge: "🚀 L1",
    items: [
      { c: "灘", z: "ㄊㄢ", w: "海灘", parts: ["氵", "難"], struct: "lr" },
      { c: "某", z: "ㄇㄡˇ", w: "某天", parts: ["甘", "木"], struct: "tb" },
      { c: "邁", z: "ㄇㄞˋ", w: "邁步", parts: ["辶", "萬"], struct: "enc" },
      { c: "拖", z: "ㄊㄨㄛ", w: "拖鞋", parts: ["扌", "它"], struct: "lr" },
      { c: "疲", z: "ㄆㄧˊ", w: "疲勞", parts: ["疒", "皮"], struct: "enc" },
      { c: "擁", z: "ㄩㄥˇ", w: "擁抱", parts: ["扌", "雍"], struct: "lr" },
      { c: "灌", z: "ㄍㄨㄢˋ", w: "灌水", parts: ["氵", "雚"], struct: "lr" },
      { c: "倦", z: "ㄐㄩㄢˋ", w: "疲倦", parts: ["亻", "卷"], struct: "lr" },
      { c: "恩", z: "ㄣ", w: "感恩", parts: ["因", "心"], struct: "tb" },
      { c: "遇", z: "ㄩˋ", w: "遇見", parts: ["辶", "禺"], struct: "enc" },
      { c: "擦", z: "ㄘㄚ", w: "擦臉", parts: ["扌", "察"], struct: "lr" },
      { c: "痕", z: "ㄏㄣˊ", w: "痕跡", parts: ["疒", "艮"], struct: "enc" },
      { c: "賠", z: "ㄆㄟˊ", w: "賠償", parts: ["貝", "咅"], struct: "lr" },
      { c: "償", z: "ㄔㄤˊ", w: "補償", parts: ["亻", "賞"], struct: "lr" },
      { c: "焦", z: "ㄐㄧㄠ", w: "焦急", parts: ["隹", "灬"], struct: "tb" },
      { c: "謹", z: "ㄐㄧㄣˇ", w: "謹慎", parts: ["言", "堇"], struct: "lr" },
      { c: "慎", z: "ㄕㄣˋ", w: "小心謹慎", parts: ["忄", "真"], struct: "lr" },
      { c: "較", z: "ㄐㄧㄠˋ", w: "比較", parts: ["車", "交"], struct: "lr" }
    ]
  },
  {
    id: "L2",
    title: "第二課",
    subtitle: "五上第九冊",
    badge: "🪐 L2",
    items: [
      { c: "傅", z: "ㄈㄨˋ", w: "師傅", parts: ["亻", "尃"], struct: "lr" },
      { c: "釘", z: "ㄉㄧㄥ", w: "鐵釘", parts: ["金", "丁"], struct: "lr" },
      { c: "延", z: "ㄧㄢˊ", w: "延長", parts: ["廴", "正"], struct: "enc" },
      { c: "遞", z: "ㄉㄧˋ", w: "傳遞", parts: ["辶", "虒"], struct: "enc" },
      { c: "富", z: "ㄈㄨˋ", w: "豐富", parts: ["宀", "畐"], struct: "tb" },
      { c: "穩", z: "ㄨㄣˇ", w: "穩定", parts: ["禾", "急"], struct: "lr" },
      { c: "按", z: "ㄢˋ", w: "按鈕", parts: ["扌", "安"], struct: "lr" },
      { c: "熟", z: "ㄕㄨˊ", w: "熟悉", parts: ["孰", "灬"], struct: "tb" },
      { c: "確", z: "ㄑㄩㄝˋ", w: "確定", parts: ["石", "寉"], struct: "lr" },
      { c: "掃", z: "ㄙㄠˇ", w: "打掃", parts: ["扌", "帚"], struct: "lr" },
      { c: "務", z: "ㄨˋ", w: "任務", parts: ["矛", "攵", "力"], struct: "tb" },
      { c: "讚", z: "ㄗㄢˋ", w: "稱讚", parts: ["言", "贊"], struct: "lr" },
      { c: "碑", z: "ㄅㄟ", w: "石碑", parts: ["石", "卑"], struct: "lr" },
      { c: "績", z: "ㄐㄧ", w: "成績", parts: ["糹", "責"], struct: "lr" },
      { c: "障", z: "ㄓㄤˋ", w: "障礙", parts: ["阝", "章"], struct: "lr" },
      { c: "率", z: "ㄌㄩˋ", w: "效率", parts: ["亠", "幺", "十"], struct: "tmb" },
      { c: "涵", z: "ㄏㄢˊ", w: "內涵", parts: ["氵", "函"], struct: "lr" },
      { c: "預", z: "ㄩˋ", w: "預習", parts: ["予", "頁"], struct: "lr" }
    ]
  },
  {
    id: "L3",
    title: "第三課",
    subtitle: "五上第九冊",
    badge: "⭐ L3",
    items: [
      { c: "評", z: "ㄆㄧㄥˊ", w: "評分", parts: ["言", "平"], struct: "lr" },
      { c: "性", z: "ㄒㄧㄥˋ", w: "個性", parts: ["忄", "生"], struct: "lr" },
      { c: "似", z: "ㄙˋ", w: "相似", parts: ["亻", "以"], struct: "lr" },
      { c: "卷", z: "ㄐㄩㄢˋ", w: "考卷", parts: ["𠔉", "卩"], struct: "tb" },
      { c: "楚", z: "ㄔㄨˇ", w: "清楚", parts: ["林", "疋"], struct: "tb" },
      { c: "綵", z: "ㄘㄞˇ", w: "綵帶", parts: ["糹", "采"], struct: "lr" },
      { c: "橡", z: "ㄒㄧㄤˋ", w: "橡皮擦", parts: ["木", "象"], struct: "lr" },
      { c: "塗", z: "ㄊㄨˊ", w: "塗鴉", parts: ["氵", "余", "土"], struct: "tb" },
      { c: "拼", z: "ㄆㄧㄣ", w: "拼圖", parts: ["扌", "并"], struct: "lr" },
      { c: "眉", z: "ㄇㄟˊ", w: "眉毛", parts: ["尸", "目"], struct: "enc" },
      { c: "秀", z: "ㄒㄧㄡˋ", w: "優秀", parts: ["禾", "乃"], struct: "tb" },
      { c: "妒", z: "ㄉㄨˋ", w: "嫉妒", parts: ["女", "戶"], struct: "lr" },
      { c: "忌", z: "ㄐㄧˋ", w: "忌妒", parts: ["己", "心"], struct: "tb" },
      { c: "屏", z: "ㄆㄧㄥˊ", w: "螢幕", parts: ["尸", "并"], struct: "enc" },
      { c: "惜", z: "ㄒㄧˊ", w: "愛惜", parts: ["忄", "昔"], struct: "lr" },
      { c: "慈", z: "ㄘˊ", w: "慈祥", parts: ["兹", "心"], struct: "tb" },
      { c: "慚", z: "ㄘㄢˊ", w: "慚愧", parts: ["忄", "斬"], struct: "lr" },
      { c: "愧", z: "ㄎㄨㄟˋ", w: "羞愧", parts: ["忄", "鬼"], struct: "lr" }
    ]
  },
  {
    id: "L4",
    title: "第四課",
    subtitle: "五上第九冊",
    badge: "🌙 L4",
    items: [
      { c: "乳", z: "ㄖㄨˇ", w: "鮮乳", parts: ["孚", "乚"], struct: "lr" },
      { c: "渣", z: "ㄓㄚ", w: "豆渣", parts: ["氵", "查"], struct: "lr" },
      { c: "臭", z: "ㄔㄡˋ", w: "臭味", parts: ["自", "犬"], struct: "tb" },
      { c: "滲", z: "ㄕㄣˋ", w: "滲透", parts: ["氵", "參"], struct: "lr" },
      { c: "漿", z: "ㄐㄧㄤ", w: "豆漿", parts: ["將", "水"], struct: "tb" },
      { c: "泉", z: "ㄑㄩㄢˊ", w: "泉水", parts: ["白", "水"], struct: "tb" },
      { c: "產", z: "ㄔㄢˇ", w: "生產", parts: ["文", "厂", "生"], struct: "enc" },
      { c: "鹵", z: "ㄌㄨˇ", w: "鹵味", parts: ["卜", "口", "乂"], struct: "enc" },
      { c: "列", z: "ㄌㄧㄝˋ", w: "排列", parts: ["歹", "刂"], struct: "lr" },
      { c: "羅", z: "ㄌㄨㄛˊ", w: "羅列", parts: ["罒", "維"], struct: "tb" },
      { c: "耀", z: "ㄧㄠˋ", w: "照耀", parts: ["光", "翟"], struct: "lr" },
      { c: "螢", z: "ㄧㄥˊ", w: "螢火蟲", parts: ["𤇾", "虫"], struct: "tb" },
      { c: "眩", z: "ㄒㄩㄢˋ", w: "暈眩", parts: ["目", "玄"], struct: "lr" },
      { c: "係", z: "ㄒㄧˋ", w: "關係", parts: ["亻", "系"], struct: "lr" },
      { c: "漲", z: "ㄓㄤˇ", w: "漲潮", parts: ["氵", "張"], struct: "lr" },
      { c: "殊", z: "ㄕㄨ", w: "特殊", parts: ["歹", "朱"], struct: "lr" },
      { c: "呈", z: "ㄔㄥˊ", w: "呈現", parts: ["口", "王"], struct: "tb" },
      { c: "貌", z: "ㄇㄠˋ", w: "面貌", parts: ["豸", "兒"], struct: "lr" }
    ]
  },
  {
    id: "L5",
    title: "第五課",
    subtitle: "五上第九冊",
    badge: "☄️ L5",
    items: [
      { c: "駛", z: "ㄕˇ", w: "駕駛", parts: ["馬", "史"], struct: "lr" },
      { c: "陡", z: "ㄉㄡˇ", w: "陡峭", parts: ["阝", "走"], struct: "lr" },
      { c: "峭", z: "ㄑㄧㄠˋ", w: "陡峭", parts: ["山", "肖"], struct: "lr" },
      { c: "崖", z: "ㄧㄚˊ", w: "山崖", parts: ["山", "厂", "圭"], struct: "tb" },
      { c: "躍", z: "ㄩㄝˋ", w: "跳躍", parts: ["足", "翟"], struct: "lr" },
      { c: "凹", z: "ㄠ", w: "凹凸", parts: ["凵", "一"], struct: "single" },
      { c: "凸", z: "ㄊㄨˊ", w: "凸出", parts: ["丄", "凵"], struct: "single" },
      { c: "坑", z: "ㄎㄥ", w: "坑洞", parts: ["土", "亢"], struct: "lr" },
      { c: "斧", z: "ㄈㄨˇ", w: "斧頭", parts: ["父", "斤"], struct: "tb" },
      { c: "雄", z: "ㄒㄩㄥˊ", w: "英雄", parts: ["厷", "隹"], struct: "lr" },
      { c: "偉", z: "ㄨㄟˇ", w: "偉大", parts: ["亻", "韋"], struct: "lr" },
      { c: "臨", z: "ㄌㄧㄣˊ", w: "來臨", parts: ["臣", "人", "品"], struct: "lr" },
      { c: "縱", z: "ㄗㄨㄥˋ", w: "縱使", parts: ["糹", "從"], struct: "lr" },
      { c: "稻", z: "ㄉㄠˋ", w: "稻米", parts: ["禾", "舀"], struct: "lr" },
      { c: "澄", z: "ㄔㄥˊ", w: "澄清", parts: ["氵", "登"], struct: "lr" },
      { c: "曳", z: "ㄧˋ", w: "搖曳", parts: ["曰", "丿", "乚"], struct: "single" },
      { c: "醉", z: "ㄗㄨㄟˋ", w: "陶醉", parts: ["酉", "卒"], struct: "lr" }
    ]
  },
  {
    id: "L6",
    title: "第六課",
    subtitle: "五上第九冊",
    badge: "🛸 L6",
    items: [
      { c: "綻", z: "ㄓㄢˋ", w: "綻放", parts: ["糹", "定"], struct: "lr" },
      { c: "暇", z: "ㄒㄧㄚˊ", w: "閒暇", parts: ["日", "叚"], struct: "lr" },
      { c: "磅", z: "ㄅㄤˋ", w: "磅秤", parts: ["石", "旁"], struct: "lr" },
      { c: "乎", z: "ㄏㄨ", w: "幾乎", parts: ["丿", "八", "亅"], struct: "single" },
      { c: "召", z: "ㄓㄠˋ", w: "召喚", parts: ["刀", "口"], struct: "tb" },
      { c: "溝", z: "ㄍㄡ", w: "水溝", parts: ["氵", "冓"], struct: "lr" },
      { c: "緩", z: "ㄏㄨㄢˇ", w: "緩慢", parts: ["糹", "爰"], struct: "lr" },
      { c: "蹲", z: "ㄉㄨㄣ", w: "蹲下", parts: ["足", "尊"], struct: "lr" },
      { c: "腹", z: "ㄈㄨˋ", w: "腹部", parts: ["月", "复"], struct: "lr" },
      { c: "浸", z: "ㄐㄧㄣˋ", w: "浸泡", parts: ["氵", "𠬶"], struct: "lr" },
      { c: "陸", z: "ㄌㄨˋ", w: "陸地", parts: ["阝", "坴"], struct: "lr" },
      { c: "殖", z: "ㄓˊ", w: "繁殖", parts: ["歹", "直"], struct: "lr" },
      { c: "愈", z: "ㄩˋ", w: "愈來愈好", parts: ["俞", "心"], struct: "tb" },
      { c: "悲", z: "ㄅㄟ", w: "悲傷", parts: ["非", "心"], struct: "tb" },
      { c: "顯", z: "ㄒㄧㄢˇ", w: "明顯", parts: ["𬀷", "頁"], struct: "lr" },
      { c: "阻", z: "ㄗㄨˇ", w: "阻擋", parts: ["阝", "且"], struct: "lr" },
      { c: "孵", z: "ㄈㄨ", w: "孵蛋", parts: ["卵", "孚"], struct: "lr" },
      { c: "歷", z: "ㄌㄧˋ", w: "歷史", parts: ["厂", "林", "止"], struct: "enc" }
    ]
  },
  {
    id: "L7",
    title: "第七課",
    subtitle: "五上第九冊",
    badge: "🔭 L7",
    items: [
      { c: "設", z: "ㄕㄜˋ", w: "設計", parts: ["言", "殳"], struct: "lr" },
      { c: "弧", z: "ㄏㄨˊ", w: "弧線", parts: ["弓", "瓜"], struct: "lr" },
      { c: "杆", z: "ㄍㄢ", w: "欄杆", parts: ["木", "干"], struct: "lr" },
      { c: "棟", z: "ㄉㄨㄥˋ", w: "一棟房子", parts: ["木", "東"], struct: "lr" },
      { c: "磁", z: "ㄘˊ", w: "磁鐵", parts: ["石", "茲"], struct: "lr" },
      { c: "磷", z: "ㄌㄧㄣˊ", w: "磷火", parts: ["石", "粦"], struct: "lr" },
      { c: "薑", z: "ㄐㄧㄤ", w: "生薑", parts: ["艹", "畺"], struct: "tb" },
      { c: "霜", z: "ㄕㄨㄤ", w: "冰霜", parts: ["雨", "相"], struct: "tb" },
      { c: "爪", z: "ㄓㄨㄚˇ", w: "爪子", parts: ["丿", "丨", "㇏"], struct: "single" },
      { c: "聖", z: "ㄕㄥˋ", w: "神聖", parts: ["耳", "口", "王"], struct: "tb" },
      { c: "際", z: "ㄐㄧˋ", w: "國際", parts: ["阝", "祭"], struct: "lr" },
      { c: "瞪", z: "ㄉㄥˋ", w: "瞪眼", parts: ["目", "登"], struct: "lr" },
      { c: "繪", z: "ㄏㄨㄟˋ", w: "繪畫", parts: ["糹", "會"], struct: "lr" },
      { c: "玻", z: "ㄅㄛ", w: "玻璃", parts: ["王", "皮"], struct: "lr" },
      { c: "璃", z: "ㄌㄧˊ", w: "琉璃", parts: ["王", "离"], struct: "lr" },
      { c: "遣", z: "ㄑㄧㄢˇ", w: "派遣", parts: ["辶", "𠳋"], struct: "enc" },
      { c: "投", z: "ㄊㄡˊ", w: "投球", parts: ["扌", "殳"], struct: "lr" },
      { c: "堅", z: "ㄐㄧㄢ", w: "堅強", parts: ["臤", "土"], struct: "tb" }
    ]
  },
  {
    id: "L8",
    title: "第八課",
    subtitle: "五上第九冊",
    badge: "🌌 L8",
    items: [
      { c: "鄉", z: "ㄒㄧㄤ", w: "家鄉", parts: ["幺", "皀", "阝"], struct: "lmr" },
      { c: "撲", z: "ㄆㄨ", w: "撲倒", parts: ["扌", "菐"], struct: "lr" },
      { c: "螺", z: "ㄌㄨㄛˊ", w: "螺絲", parts: ["虫", "累"], struct: "lr" },
      { c: "鮭", z: "ㄍㄨㄟ", w: "鮭魚", parts: ["魚", "圭"], struct: "lr" },
      { c: "葵", z: "ㄎㄨㄟˊ", w: "向日葵", parts: ["艹", "癸"], struct: "tb" },
      { c: "稱", z: "ㄔㄥ", w: "稱呼", parts: ["禾", "爫", "冉"], struct: "lr" },
      { c: "旋", z: "ㄒㄩㄢˊ", w: "旋轉", parts: ["方", "𠂉", "疋"], struct: "lr" },
      { c: "律", z: "ㄌㄩˋ", w: "紀律", parts: ["彳", "聿"], struct: "lr" },
      { c: "麥", z: "ㄇㄞˋ", w: "小麥", parts: ["來", "夂"], struct: "tb" },
      { c: "噓", z: "ㄒㄩ", w: "噓聲", parts: ["口", "虛"], struct: "lr" },
      { c: "硬", z: "ㄧㄥˋ", w: "堅硬", parts: ["石", "更"], struct: "lr" },
      { c: "扁", z: "ㄅㄧㄢˇ", w: "扁平", parts: ["戶", "冊"], struct: "enc" },
      { c: "抗", z: "ㄎㄤˋ", w: "抵抗", parts: ["扌", "亢"], struct: "lr" },
      { c: "筋", z: "ㄐㄧㄣ", w: "筋骨", parts: ["竹", "月", "力"], struct: "tb" },
      { c: "椒", z: "ㄐㄧㄠ", w: "胡椒", parts: ["木", "叔"], struct: "lr" },
      { c: "蒜", z: "ㄙㄨㄢˋ", w: "大蒜", parts: ["艹", "示", "示"], struct: "tb" },
      { c: "漢", z: "ㄏㄢˋ", w: "漢堡", parts: ["氵", "𦰩"], struct: "lr" },
      { c: "蓋", z: "ㄍㄞˋ", w: "蓋子", parts: ["艹", "盍"], struct: "tb" }
    ]
  },
  {
    id: "L9",
    title: "第九課",
    subtitle: "五上第九冊",
    badge: "💫 L9",
    items: [
      { c: "股", z: "ㄍㄨˇ", w: "股份", parts: ["月", "几", "又"], struct: "lr" },
      { c: "籍", z: "ㄐㄧˊ", w: "書籍", parts: ["竹", "耒", "昔"], struct: "tb" },
      { c: "訪", z: "ㄈㄤˇ", w: "訪問", parts: ["言", "方"], struct: "lr" },
      { c: "購", z: "ㄍㄡˋ", w: "購買", parts: ["貝", "冓"], struct: "lr" },
      { c: "票", z: "ㄆㄧㄠˋ", w: "車票", parts: ["覀", "示"], struct: "tb" },
      { c: "售", z: "ㄕㄡˋ", w: "販售", parts: ["隹", "口"], struct: "tb" },
      { c: "協", z: "ㄒㄧㄝˊ", w: "協助", parts: ["十", "办"], struct: "lr" },
      { c: "譯", z: "ㄧˋ", w: "翻譯", parts: ["言", "睪"], struct: "lr" },
      { c: "局", z: "ㄐㄩˊ", w: "郵局", parts: ["尸", "句"], struct: "enc" },
      { c: "亡", z: "ㄨㄤˊ", w: "逃亡", parts: ["亠", "乚"], struct: "single" },
      { c: "款", z: "ㄎㄨㄢˇ", w: "付款", parts: ["士", "示", "欠"], struct: "lr" },
      { c: "挖", z: "ㄨㄚ", w: "挖掘", parts: ["扌", "穵"], struct: "lr" },
      { c: "賺", z: "ㄓㄨㄢˋ", w: "賺錢", parts: ["貝", "兼"], struct: "lr" },
      { c: "鄰", z: "ㄌㄧㄣˊ", w: "鄰居", parts: ["粦", "阝"], struct: "lr" },
      { c: "幣", z: "ㄅㄧˋ", w: "硬幣", parts: ["敝", "巾"], struct: "tb" },
      { c: "夠", z: "ㄍㄡˋ", w: "足夠", parts: ["句", "多"], struct: "lr" },
      { c: "基", z: "ㄐㄧ", w: "基礎", parts: ["其", "土"], struct: "tb" },
      { c: "諸", z: "ㄓㄨ", w: "諸位", parts: ["言", "者"], struct: "lr" }
    ]
  },
  {
    id: "L10",
    title: "第十課",
    subtitle: "五上第九冊",
    badge: "🌟 L10",
    items: [
      { c: "閒", z: "ㄒㄧㄢˊ", w: "空閒", parts: ["門", "月"], struct: "enc" },
      { c: "駕", z: "ㄐㄧㄚˋ", w: "駕車", parts: ["加", "馬"], struct: "tb" },
      { c: "究", z: "ㄐㄧㄡˋ", w: "研究", parts: ["穴", "九"], struct: "tb" },
      { c: "營", z: "ㄧㄥˊ", w: "露營", parts: ["𤇾", "呂"], struct: "tb" },
      { c: "擔", z: "ㄉㄢ", w: "擔心", parts: ["扌", "詹"], struct: "lr" },
      { c: "警", z: "ㄐㄧㄥˇ", w: "警察", parts: ["敬", "言"], struct: "tb" },
      { c: "扭", z: "ㄋㄧㄡˇ", w: "扭轉", parts: ["扌", "丑"], struct: "lr" },
      { c: "規", z: "ㄍㄨㄟ", w: "規則", parts: ["夫", "見"], struct: "lr" },
      { c: "勸", z: "ㄑㄩㄢˋ", w: "勸告", parts: ["雚", "力"], struct: "lr" },
      { c: "仇", z: "ㄔㄡˊ", w: "報仇", parts: ["亻", "九"], struct: "lr" },
      { c: "討", z: "ㄊㄠˇ", w: "討論", parts: ["言", "寸"], struct: "lr" },
      { c: "鋼", z: "ㄍㄤ", w: "鋼鐵", parts: ["金", "岡"], struct: "lr" },
      { c: "繫", z: "ㄒㄧˋ", w: "繫鞋帶", parts: ["毄", "糸"], struct: "tb" },
      { c: "互", z: "ㄏㄨˋ", w: "互相", parts: ["一", "彐", "一"], struct: "single" },
      { c: "誼", z: "ㄧˋ", w: "友誼", parts: ["言", "宜"], struct: "lr" },
      { c: "畢", z: "ㄅㄧˋ", w: "畢業", parts: ["田", "艹", "十"], struct: "tmb" },
      { c: "訊", z: "ㄒㄩㄣˋ", w: "訊息", parts: ["言", "卂"], struct: "lr" },
      { c: "磊", z: "ㄌㄟˇ", w: "光明磊落", parts: ["石", "石", "石"], struct: "tb" }
    ]
  },
  {
    id: "L11",
    title: "第十一課",
    subtitle: "五上第九冊",
    badge: "🛰️ L11",
    items: [
      { c: "瀑", z: "ㄆㄨˋ", w: "瀑布", parts: ["氵", "暴"], struct: "lr" },
      { c: "垂", z: "ㄔㄨㄟˊ", w: "垂直", parts: ["千", "艹", "土"], struct: "single" },
      { c: "財", z: "ㄘㄞˊ", w: "財富", parts: ["貝", "才"], struct: "lr" },
      { c: "炫", z: "ㄒㄩㄢˋ", w: "炫耀", parts: ["火", "玄"], struct: "lr" },
      { c: "黯", z: "ㄢˋ", w: "黯淡", parts: ["黑", "音"], struct: "lr" },
      { c: "鰭", z: "ㄑㄧˊ", w: "魚鰭", parts: ["魚", "耆"], struct: "lr" },
      { c: "衛", z: "ㄨㄟˋ", w: "衛生", parts: ["彳", "韋", "亍"], struct: "lmr" },
      { c: "鬍", z: "ㄏㄨˊ", w: "鬍子", parts: ["髟", "胡"], struct: "tb" },
      { c: "盈", z: "ㄧㄥˊ", w: "輕盈", parts: ["乃", "又", "皿"], struct: "tb" },
      { c: "逝", z: "ㄕˋ", w: "消逝", parts: ["辶", "折"], struct: "enc" },
      { c: "貨", z: "ㄏㄨㄛˋ", w: "貨物", parts: ["化", "貝"], struct: "tb" },
      { c: "司", z: "ㄙ", w: "公司", parts: ["𠃌", "一", "口"], struct: "enc" },
      { c: "禱", z: "ㄉㄠˇ", w: "祈禱", parts: ["礻", "壽"], struct: "lr" },
      { c: "帝", z: "ㄉㄧˋ", w: "皇帝", parts: ["亠", "丷", "巾"], struct: "tmb" },
      { c: "訝", z: "ㄧㄚˋ", w: "驚訝", parts: ["言", "牙"], struct: "lr" },
      { c: "恍", z: "ㄏㄨㄤˇ", w: "恍神", parts: ["忄", "光"], struct: "lr" },
      { c: "悟", z: "ㄨˋ", w: "覺悟", parts: ["忄", "吾"], struct: "lr" },
      { c: "昂", z: "ㄤˊ", w: "昂貴", parts: ["日", "卬"], struct: "tb" }
    ]
  },
  {
    id: "L12",
    title: "第十二課",
    subtitle: "五上第九冊",
    badge: "🏆 L12",
    items: [
      { c: "鳴", z: "ㄇㄧㄥˊ", w: "鳥鳴", parts: ["口", "鳥"], struct: "lr" },
      { c: "潤", z: "ㄖㄨㄣˋ", w: "濕潤", parts: ["氵", "閏"], struct: "lr" },
      { c: "桂", z: "ㄍㄨㄟˋ", w: "桂花", parts: ["木", "圭"], struct: "lr" },
      { c: "幽", z: "ㄧㄡ", w: "幽靜", parts: ["山", "幺", "幺"], struct: "enc" },
      { c: "繚", z: "ㄌㄧㄠˊ", w: "繚繞", parts: ["糹", "尞"], struct: "lr" },
      { c: "詩", z: "ㄕ", w: "詩歌", parts: ["言", "寺"], struct: "lr" },
      { c: "描", z: "ㄇㄧㄠˊ", w: "描寫", parts: ["扌", "苗"], struct: "lr" },
      { c: "煩", z: "ㄈㄢˊ", w: "煩惱", parts: ["火", "頁"], struct: "lr" },
      { c: "敏", z: "ㄇㄧㄣˇ", w: "靈敏", parts: ["每", "攵"], struct: "lr" },
      { c: "銳", z: "ㄖㄨㄟˋ", w: "尖銳", parts: ["金", "兌"], struct: "lr" },
      { c: "城", z: "ㄔㄥˊ", w: "城市", parts: ["土", "成"], struct: "lr" },
      { c: "辭", z: "ㄘˊ", w: "告辭", parts: ["𤔔", "辛"], struct: "lr" },
      { c: "猿", z: "ㄩㄢˊ", w: "猿猴", parts: ["犭", "袁"], struct: "lr" },
      { c: "啼", z: "ㄊㄧˊ", w: "啼叫", parts: ["口", "帝"], struct: "lr" },
      { c: "舟", z: "ㄓㄡ", w: "小舟", parts: ["丿", "冂", "丶"], struct: "single" },
      { c: "敘", z: "ㄒㄩˋ", w: "敘述", parts: ["余", "攵"], struct: "lr" },
      { c: "歸", z: "ㄍㄨㄟ", w: "歸還", parts: ["𠂤", "帚"], struct: "lr" },
      { c: "箭", z: "ㄐㄧㄢˋ", w: "弓箭", parts: ["竹", "前"], struct: "tb" }
    ]
  }
];
