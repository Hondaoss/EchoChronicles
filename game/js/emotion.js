// 情感分析引擎 - 基于关键词与表情符号
const EmotionEngine = {
  emotions: {
    happy: { 
      name: "快乐", icon: "😊", color: "#FFD700", 
      keywords: ["开心", "快乐", "高兴", "幸福", "哈哈", "嘻嘻", "耶", "爽", "棒", "赞", "喜欢", "爱", "美好", "开心极了", "太棒了", "好开心", "哈哈哈", "嘿嘿", "哇", "nice", "great", "happy", "love", "wonderful", "amazing", "笑", "喜悦", "欢乐", "痛快", "满足", "甜蜜"],
      effects: { particles: "gold", plant: "glowing", weather: "sunny", bg: "#FFF8DC" }
    },
    calm: { 
      name: "平静", icon: "😌", color: "#87CEEB",
      keywords: ["平静", "安静", "悠闲", "放松", "舒服", "惬意", "安逸", "安宁", "宁静", "平和", "淡然", "随缘", "慢", "静静", "发呆", "冥想", "深呼吸", "平静如水", "恬淡", "舒适", "舒坦", "calm", "peace", "relax"],
      effects: { particles: "blue", plant: "lotus", weather: "breeze", bg: "#E8F4FD" }
    },
    sad: { 
      name: "忧伤", icon: "😢", color: "#6A5ACD",
      keywords: ["难过", "伤心", "悲伤", "哭", "泪", "失落", "失望", "沮丧", "忧郁", "孤单", "寂寞", "孤独", "心碎", "痛苦", "想哭", "呜呜", "唉", "不开心", "难受", "压抑", "伤感", "sad", "cry", "blue", "depressed", "心痛", "酸楚"],
      effects: { particles: "purple", plant: "willow", weather: "rain", bg: "#E8E0F0" }
    },
    nostalgic: { 
      name: "怀念", icon: "🫶", color: "#DDA0DD",
      keywords: ["怀念", "回忆", "以前", "小时候", "过去", "曾经", "想家", "老家", "童年", "旧", "老照片", "时光", "岁月", "记忆", "当年", "那时候", "怀旧", "n nostalgic", "miss", "往事", "回味", "故人", "故乡"],
      effects: { particles: "pink", plant: "cherry", weather: "twilight", bg: "#FFF0F5" }
    },
    anxious: { 
      name: "焦虑", icon: "😰", color: "#FF6347",
      keywords: ["焦虑", "紧张", "担心", "害怕", "压力", "烦躁", "烦", "慌", "不安", "着急", "急", "恐惧", "恐慌", "焦虑不安", "忐忑", "心神不宁", "anxious", "worry", "stress", "nervous", "失眠", "头疼", "焦虑症"],
      effects: { particles: "orange", plant: "pine", weather: "storm", bg: "#FFF0E0" }
    },
    surprised: { 
      name: "惊喜", icon: "✨", color: "#00CED1",
      keywords: ["惊喜", "惊讶", "没想到", "居然", "竟然", "哇塞", "天啊", "我去", "卧槽", "牛逼", "厉害", "震惊", "意外", "surprise", "wow", "unexpected", "amazing", "神奇", "不可思议", "惊艳", "震撼"],
      effects: { particles: "rainbow", plant: "crystal", weather: "aurora", bg: "#F0FFFF" }
    }
  },

  analyze(text) {
    if (!text || text.trim().length === 0) {
      return { emotion: "calm", strength: 0.2 };
    }

    let scores = {};
    let totalScore = 0;

    for (let [key, emo] of Object.entries(this.emotions)) {
      let score = 0;
      for (let kw of emo.keywords) {
        const regex = new RegExp(kw, "gi");
        const matches = text.match(regex);
        if (matches) score += matches.length * (kw.length > 2 ? 1.5 : 1);
      }
      scores[key] = score;
      totalScore += score;
    }

    // Check emoji signals
    if (/😊|😄|😁|🥰|❤️/.test(text)) scores.happy += 2;
    if (/😌|🧘|🌿/.test(text)) scores.calm += 2;
    if (/😢|😭|💔|😞/.test(text)) scores.sad += 2;
    if (/🥹|🫶|📸|🌅/.test(text)) scores.nostalgic += 2;
    if (/😰|😱|💢|😤/.test(text)) scores.anxious += 2;
    if (/😲|🤯|🌟|🎉/.test(text)) scores.surprised += 2;

    // Find dominant emotion
    let maxScore = 0;
    let dominant = "calm";
    for (let [key, score] of Object.entries(scores)) {
      if (score > maxScore) {
        maxScore = score;
        dominant = key;
      }
    }

    // Calculate strength based on text length and score
    let textLength = text.length;
    let strength = Math.min(1, (maxScore / Math.max(1, textLength / 3)) * 0.8 + 0.2);

    return {
      emotion: dominant,
      strength: Math.round(strength * 100) / 100,
      scores: scores
    };
  },

  getFeedback(result) {
    const emo = this.emotions[result.emotion];
    const s = result.strength;
    let intensity = s < 0.4 ? "轻微" : s < 0.7 ? "明显" : "强烈";
    return {
      emotion: result.emotion,
      name: emo.name,
      icon: emo.icon,
      color: emo.color,
      intensity: intensity,
      strength: s,
      effects: emo.effects
    };
  }
};
