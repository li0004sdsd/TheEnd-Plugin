(() => {
  const pad = (num) => String(num).padStart(2, "0");

  const characterList = [
    {
      id: "cat",
      label: "Reaper",
      file: "assets/cat.svg",
      category: "base",
      type: "static",
      personality: "神秘"
    },
    {
      id: "fox",
      label: "Wraith",
      file: "assets/fox.svg",
      category: "base",
      type: "static",
      personality: "狡黠"
    },
    {
      id: "bunny",
      label: "Scythe",
      file: "assets/bunny.svg",
      category: "base",
      type: "static",
      personality: "可爱"
    },
    {
      id: "lantern",
      label: "Lantern",
      file: "assets/festive-lantern.svg",
      category: "festive",
      type: "static",
      personality: "喜庆"
    },
    {
      id: "lion",
      label: "Lion",
      file: "assets/festive-lion.svg",
      category: "festive",
      type: "static",
      personality: "威武"
    },
    {
      id: "firecracker",
      label: "爆竹",
      file: "assets/festive-firecracker.svg",
      category: "festive",
      type: "static",
      personality: "热闹"
    },
    {
      id: "monster-cat",
      label: "噬咬猫",
      file: "assets/monster-cat.svg",
      category: "animated",
      type: "animated",
      personality: "活泼",
      hasAnimations: true
    },
    {
      id: "zombie",
      label: "丧尸",
      file: "assets/zombie.svg",
      category: "special",
      type: "static",
      personality: "呆萌"
    },
    {
      id: "train-zombie",
      label: "狂行感染者",
      file: "assets/train-zombie.svg",
      category: "special",
      type: "static",
      personality: "狂野"
    },
    {
      id: "queen-aura",
      label: "银紫女王",
      file: "assets/queen-aura.svg",
      category: "special",
      type: "static",
      personality: "优雅"
    },
    {
      id: "cute-bear",
      label: "可爱小熊",
      file: "assets/cute-bear.svg",
      category: "cute",
      type: "static",
      personality: "温柔"
    },
    {
      id: "cute-kitten",
      label: "软萌小猫",
      file: "assets/cute-kitten.svg",
      category: "cute",
      type: "static",
      personality: "软萌"
    },
    {
      id: "cute-penguin",
      label: "圆滚企鹅",
      file: "assets/cute-penguin.svg",
      category: "cute",
      type: "static",
      personality: "呆萌"
    },
    {
      id: "cute-rabbit",
      label: "治愈兔子",
      file: "assets/cute-rabbit.svg",
      category: "cute",
      type: "static",
      personality: "温暖"
    },
    {
      id: "cute-puppy",
      label: "呆萌小狗",
      file: "assets/cute-puppy.svg",
      category: "cute",
      type: "static",
      personality: "忠诚"
    }
  ];

  const labelOverrides = {
    "char-01": "列车见习员",
    "char-02": "雨夜邮差",
    "char-03": "和风巫女",
    "char-04": "霓虹街巡",
    "char-05": "深海歌姬",
    "char-06": "银翼学员",
    "char-07": "雪原医师",
    "char-08": "夜巡剑士",
    "char-09": "夜行信号员",
    "char-10": "霓虹黑客",
    "char-11": "赛博修补匠",
    "char-12": "光轨骑手",
    "char-13": "虚拟偶像",
    "char-14": "数据巡警",
    "char-15": "量子占卜师",
    "char-16": "电弧维修员"
  };

  for (let i = 1; i <= 50; i += 1) {
    const id = `char-${pad(i)}`;
    characterList.push({
      id,
      label: labelOverrides[id] || `角色 ${pad(i)}`,
      file: `assets/${id}.svg`
    });
  }

  const themeCatalog = [
    { id: "ios-light", label: "iOS Light", tone: "light", hue: 210 },
    { id: "ios-dark", label: "iOS Dark", tone: "dark", hue: 220 }
  ];

  const iosThemeNames = [
    { label: "iOS Graphite", tone: "dark", hue: 220 },
    { label: "iOS Slate", tone: "dark", hue: 210 },
    { label: "iOS Midnight", tone: "dark", hue: 230 },
    { label: "iOS Storm", tone: "dark", hue: 200 },
    { label: "iOS Ink", tone: "dark", hue: 240 },
    { label: "iOS Obsidian", tone: "dark", hue: 260 },
    { label: "iOS Deep Sea", tone: "dark", hue: 205 },
    { label: "iOS Navy", tone: "dark", hue: 220 },
    { label: "iOS Space Gray", tone: "dark", hue: 215 },
    { label: "iOS Onyx", tone: "dark", hue: 260 },
    { label: "iOS Night", tone: "dark", hue: 240 },
    { label: "iOS Shadow", tone: "dark", hue: 210 },
    { label: "iOS Cloud", tone: "light", hue: 210 },
    { label: "iOS Fog", tone: "light", hue: 200 },
    { label: "iOS Snow", tone: "light", hue: 210 },
    { label: "iOS Pearl", tone: "light", hue: 30 },
    { label: "iOS Sand", tone: "light", hue: 35 },
    { label: "iOS Stone", tone: "light", hue: 25 },
    { label: "iOS Clay", tone: "light", hue: 20 },
    { label: "iOS Warm White", tone: "light", hue: 25 },
    { label: "iOS Dawn", tone: "light", hue: 20 },
    { label: "iOS Sunrise", tone: "light", hue: 30 },
    { label: "iOS Sunset", tone: "light", hue: 12 },
    { label: "iOS Rose", tone: "light", hue: 350 },
    { label: "iOS Coral", tone: "light", hue: 10 },
    { label: "iOS Peach", tone: "light", hue: 20 },
    { label: "iOS Amber", tone: "light", hue: 35 },
    { label: "iOS Honey", tone: "light", hue: 45 },
    { label: "iOS Citrus", tone: "light", hue: 70 },
    { label: "iOS Mint", tone: "light", hue: 140 },
    { label: "iOS Sage", tone: "light", hue: 110 },
    { label: "iOS Moss", tone: "light", hue: 120 },
    { label: "iOS Teal", tone: "light", hue: 170 },
    { label: "iOS Aqua", tone: "light", hue: 185 },
    { label: "iOS Ocean", tone: "light", hue: 200 },
    { label: "iOS Sky", tone: "light", hue: 210 },
    { label: "iOS Azure", tone: "light", hue: 215 },
    { label: "iOS Cobalt", tone: "light", hue: 225 },
    { label: "iOS Indigo", tone: "light", hue: 250 },
    { label: "iOS Violet", tone: "light", hue: 275 },
    { label: "iOS Lilac", tone: "light", hue: 285 },
    { label: "iOS Lavender", tone: "light", hue: 300 },
    { label: "iOS Plum", tone: "light", hue: 310 },
    { label: "iOS Wine", tone: "dark", hue: 330 },
    { label: "iOS Cherry", tone: "light", hue: 350 },
    { label: "iOS Cocoa", tone: "dark", hue: 25 },
    { label: "iOS Mocha", tone: "light", hue: 28 },
    { label: "iOS Espresso", tone: "dark", hue: 22 },
    { label: "iOS Glacier", tone: "light", hue: 195 },
    { label: "iOS Aurora", tone: "light", hue: 170 }
  ];

  iosThemeNames.forEach((item, index) => {
    themeCatalog.push({
      id: `theme-${pad(index + 1)}`,
      label: item.label,
      tone: item.tone,
      hue: item.hue
    });
  });

  const themeList = themeCatalog.map((item) => ({
    id: item.id,
    label: item.label
  }));

  const themeLookup = themeCatalog.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {});

  const buildPalette = (hue, tone) => {
    const isDark = tone === "dark";
    const baseSat = isDark ? 18 : 22;
    const bgA = isDark ? 14 : 96;
    const bgB = isDark ? 20 : 90;
    const bgC = isDark ? 16 : 94;
    const text = isDark ? 92 : 16;
    const title = isDark ? 78 : 28;
    const detail = isDark ? 72 : 42;
    const accent = (hue + 35) % 360;
    const accent2 = (hue + 80) % 360;
    return {
      background: `linear-gradient(135deg, hsla(${hue}, ${baseSat}%, ${bgA}%, 0.96) 0%, hsla(${hue}, ${
        baseSat + 6
      }%, ${bgB}%, 0.94) 55%, hsla(${accent2}, ${baseSat + 4}%, ${bgC}%, 0.96) 100%)`,
      text: `hsl(${hue}, 22%, ${text}%)`,
      title: `hsl(${accent}, 38%, ${title}%)`,
      detail: `hsl(${hue}, 18%, ${detail}%)`,
      border: isDark
        ? `hsla(${hue}, 30%, 60%, 0.28)`
        : `hsla(${hue}, 18%, 70%, 0.45)`,
      progressTrack: isDark
        ? `hsla(${hue}, 22%, 62%, 0.18)`
        : `hsla(${hue}, 16%, 62%, 0.26)`,
      progressFill: `linear-gradient(90deg, hsl(${accent}, 60%, ${
        isDark ? 65 : 58
      }%) 0%, hsl(${accent2}, 52%, ${isDark ? 70 : 62}%) 70%, hsl(${hue}, 48%, ${
        isDark ? 58 : 52
      }%) 100%)`,
      alert: "linear-gradient(90deg, #b12332 0%, #ff3b30 50%, #b12332 100%)"
    };
  };

  const aliasTheme = {
    grim: "ios-dark",
    festive: "theme-25"
  };

  const getThemePalette = (key) => {
    const resolved = aliasTheme[key] || key || "ios-light";
    const preset = themeLookup[resolved] || themeLookup["ios-light"];
    return buildPalette(preset.hue, preset.tone);
  };

  const shapePresets = {
    rounded: {
      radius: "16px",
      borderWidth: 1,
      shadow: "0 10px 22px rgba(15, 23, 42, 0.2)"
    },
    square: {
      radius: "6px",
      borderWidth: 1,
      shadow: "0 10px 20px rgba(15, 23, 42, 0.18)"
    },
    circle: {
      radius: "999px",
      borderWidth: 1,
      shadow: "0 10px 22px rgba(15, 23, 42, 0.2)"
    }
  };

  const shapeList = [
    { id: "rounded", label: "iOS Rounded 16" },
    { id: "square", label: "iOS Square 6" },
    { id: "circle", label: "iOS Capsule" }
  ];

  const iosShapeStyles = [
    { label: "iOS Card", radius: 16, shadow: 0.22 },
    { label: "iOS Sheet", radius: 20, shadow: 0.18 },
    { label: "iOS Grouped", radius: 12, shadow: 0.16 },
    { label: "iOS Tile", radius: 10, shadow: 0.15 },
    { label: "iOS Panel", radius: 24, shadow: 0.2 },
    { label: "iOS Capsule", radius: 999, shadow: 0.2 },
    { label: "iOS Bubble", radius: 28, shadow: 0.2 },
    { label: "iOS Squircle", radius: 22, shadow: 0.18 },
    { label: "iOS Float", radius: 26, shadow: 0.24 },
    { label: "iOS Glass", radius: 18, shadow: 0.14 }
  ];

  for (let i = 1; i <= 50; i += 1) {
    const style = iosShapeStyles[(i - 1) % iosShapeStyles.length];
    const id = `shape-${pad(i)}`;
    const radius = style.radius === 999 ? 999 : style.radius + (i % 3) * 2;
    const shadowAlpha = style.shadow + (i % 4) * 0.01;
    shapePresets[id] = {
      radius: `${radius}px`,
      borderWidth: 1,
      shadow: `0 12px 24px rgba(15, 23, 42, ${shadowAlpha.toFixed(2)})`
    };
    shapeList.push({ id, label: `${style.label} ${pad(i)}` });
  }

  const animationStates = {
    idle: { duration: 260, label: "待机" },
    walk: { duration: 180, label: "走路" },
    run: { duration: 100, label: "跑步" },
    happy: { duration: 200, label: "开心" },
    confused: { duration: 300, label: "疑惑" },
    sleep: { duration: 400, label: "睡觉" }
  };

  const interactionMessages = {
    cat: [
      "喵~ 时间不等人哦",
      "珍惜每一刻吧",
      "又摸鱼了？",
      "生命在流逝...",
      "要不要休息一下？"
    ],
    fox: [
      "狡猾的时间溜走了",
      "别被我抓到偷懒~",
      "嘿嘿，又过了一天",
      "时光如梭呢",
      "专注工作！"
    ],
    bunny: [
      "蹦蹦跳跳过每一天！",
      "加油鸭！",
      "你今天真棒！",
      "要开心哦~",
      "一起努力吧！"
    ],
    "monster-cat": [
      "嗷呜~ 吃掉你的时间！",
      "动起来！动起来！",
      "我跑得好快！",
      "一起玩耍吧！",
      "精力充沛！"
    ],
    zombie: [
      "呃...时间...流逝...",
      "慢...慢慢来...",
      "不...要急...",
      "呆...呆着...",
      "嗯...嗯..."
    ],
    "cute-bear": [
      "抱抱你~ 要加油哦！",
      "今天也是元气满满！",
      "我会一直陪着你的！",
      "累了就休息一下吧~",
      "你是最棒的！"
    ],
    "cute-kitten": [
      "喵呜~ 摸摸我吧！",
      "陪你一起努力喵~",
      "今天的你也很可爱！",
      "喵喵喵~ 开心点！",
      "软软的一天~"
    ],
    "cute-penguin": [
      "摇摇摆摆跟着你~",
      "一起加油鸭！",
      "圆滚滚的快乐！",
      "要保持开心哦！",
      "我们是最棒的！"
    ],
    "cute-rabbit": [
      "蹦蹦跳跳好开心！",
      "胡萝卜时间到！",
      "要记得休息哦~",
      "一起度过美好的一天！",
      "你今天笑了吗？"
    ],
    "cute-puppy": [
      "汪汪！主人最棒了！",
      "忠诚地守护你~",
      "一起玩耍吧！",
      "摇尾巴~ 好开心！",
      "我会一直陪伴你的！"
    ],
    default: [
      "你好呀！",
      "加油工作！",
      "要注意休息哦",
      "今天也要努力！",
      "保持专注！"
    ]
  };

  const emotionEffects = {
    happy: {
      particles: ["✨", "💖", "🌟", "💫"],
      color: "#FFD700"
    },
    confused: {
      particles: ["?", "❓", "🤔"],
      color: "#B0B0B0"
    },
    excited: {
      particles: ["!", "❗", "⚡", "💥"],
      color: "#FF6B9D"
    },
    sleepy: {
      particles: ["💤", "😴", "Zzz"],
      color: "#87CEEB"
    }
  };

  globalThis.ACB = {
    characterList,
    themeList,
    shapeList,
    shapePresets,
    getThemePalette,
    animationStates,
    interactionMessages,
    emotionEffects
  };
})();
