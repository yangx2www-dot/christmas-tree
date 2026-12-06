import type { ChristmasSiteConfig } from '../types/christmas'

/**
 * 🎄 圣诞树核心配置文件
 * 你可以随时修改这里的主人名字、开场寄语、预设答案、题目列表和亲友专属彩蛋！
 */
export const christmasConfig: ChristmasSiteConfig = {
  hostName: 'Yang',
  welcomeTitle: '一棵只属于我们的圣诞树',
  welcomeLetter:
    '今年的圣诞节，我凭着自己的日常小习惯种下了一棵属于我的圣诞树。现在想邀请你也来做几道轻松的生活小题——看看你的日常会开出怎样一棵树，也看看我们的两棵树靠近时，会碰撞出怎样的圣诞星光。',
  defaultGiftMessage:
    '愿这个冬天所有的温柔与好运，都像今晚的雪花一样，轻轻落在你的肩头。圣诞快乐，新的一年平安顺遂、自由开心！',
  // 将你喜欢的圣诞歌曲 MP3 放到 public/music/christmas.mp3，即可自动加载；未放置时会自动使用内置八音盒旋律
  bgmUrl: './music/christmas.mp3',

  // 主人（你）亲自作答的真实答案：B, B, D, D, B, B
  hostAnswers: {
    q1: 'q1_b',
    q2: 'q2_b',
    q3: 'q3_d',
    q4: 'q4_d',
    q5: 'q5_b',
    q6: 'q6_b',
  },

  // 生活日常类心理测试题库（4 个选项分别对应 warmth / dreamy / classic / playful 倾向分）
  questions: [
    {
      id: 'q1',
      question: '忙完一整周终于迎来周末，外面正好下着冷雨或小雪，你最想怎么度过？',
      subtitle: '凭第一直觉选出最舒服的状态',
      options: [
        {
          id: 'q1_a',
          text: '窝在家里盖着厚毯子追剧/看书，点个热乎乎的外卖或自己煮碗面',
          tag: '宅家暖意',
          orbColor: '#fbbf24',
          weights: { warmth: 3, classic: 1 },
        },
        {
          id: 'q1_b',
          text: '趁着人少出门散散步、逛逛街，戴着耳机享受安静的冬日空气',
          tag: '冬日漫步',
          orbColor: '#7dd3fc',
          weights: { dreamy: 3, warmth: 1 },
        },
        {
          id: 'q1_c',
          text: '约上家人或三五好友吃顿热气腾腾的火锅，聊聊天、热闹一下',
          tag: '热锅欢聚',
          orbColor: '#f87171',
          weights: { classic: 3, warmth: 1 },
        },
        {
          id: 'q1_d',
          text: '突然来兴致折腾点新鲜事，比如去打卡一家新店、拼个乐高或做顿甜点',
          tag: '随兴探趣',
          orbColor: '#f472b6',
          weights: { playful: 3, dreamy: 1 },
        },
      ],
    },
    {
      id: 'q2',
      question: '冬天走在街上突然嘴馋，路边摊和甜品店里你最忍不住买哪一样？',
      options: [
        {
          id: 'q2_a',
          text: '捧在手里烫乎乎的烤红薯或糖炒栗子',
          tag: '暖手红薯',
          orbColor: '#fcd34d',
          weights: { warmth: 3, classic: 1 },
        },
        {
          id: 'q2_b',
          text: '一杯热拿铁或清甜的果茶，边走边喝',
          tag: '冬日热饮',
          orbColor: '#93c5fd',
          weights: { dreamy: 3 },
        },
        {
          id: 'q2_c',
          text: '刚出炉热腾腾的关东煮、糖葫芦或煎饼果子',
          tag: '烟火小吃',
          orbColor: '#fb7185',
          weights: { classic: 3, warmth: 1 },
        },
        {
          id: 'q2_d',
          text: '造型特别可爱的小蛋糕、蛋挞或限定口味奶茶',
          tag: '甜蜜限定',
          orbColor: '#f9a8d4',
          weights: { playful: 3, warmth: 1 },
        },
      ],
    },
    {
      id: 'q3',
      question: '平时出去旅游或逛公园，你手机相册里存得最多的是哪类照片？',
      options: [
        {
          id: 'q3_a',
          text: '温暖的生活小片段（一束光、桌上的一顿饭、家里的宠物）',
          tag: '温柔日常',
          orbColor: '#fde047',
          weights: { warmth: 3 },
        },
        {
          id: 'q3_b',
          text: '好看的风景、晚霞、夜晚的街灯或海边',
          tag: '晚霞风景',
          orbColor: '#a5f3fc',
          weights: { dreamy: 3 },
        },
        {
          id: 'q3_c',
          text: '和家人朋友的大合照、聚餐干杯的瞬间',
          tag: '珍贵合照',
          orbColor: '#fca5a5',
          weights: { classic: 3, warmth: 1 },
        },
        {
          id: 'q3_d',
          text: '搞怪表情、路边奇奇怪怪的招牌或偶遇的小动物',
          tag: '奇趣抓拍',
          orbColor: '#c4b5fd',
          weights: { playful: 3, dreamy: 1 },
        },
      ],
    },
    {
      id: 'q4',
      question: '如果今天突然多出 2 小时完全属于自己的空闲时间，没有任何待办事项，你会？',
      options: [
        {
          id: 'q4_a',
          text: '泡杯热饮，舒舒服服发会儿呆或者睡个香甜的午觉',
          tag: '惬意放空',
          orbColor: '#fcd34d',
          weights: { warmth: 3 },
        },
        {
          id: 'q4_b',
          text: '听听歌、写点东西，或者看一部节奏慢慢的电影',
          tag: '静谧时光',
          orbColor: '#bae6fd',
          weights: { dreamy: 3 },
        },
        {
          id: 'q4_c',
          text: '给好久没联系的朋友/家人打个电话或发消息聊聊天',
          tag: '惦记联系',
          orbColor: '#fb923c',
          weights: { classic: 3, warmth: 1 },
        },
        {
          id: 'q4_d',
          text: '刷刷有意思的视频、打两把游戏，或者研究一个一直想试的小爱好',
          tag: '快乐充电',
          orbColor: '#f472b6',
          weights: { playful: 3 },
        },
      ],
    },
    {
      id: 'q5',
      question: '给重要的人挑礼物时，你平时更倾向于哪种风格？',
      options: [
        {
          id: 'q5_a',
          text: '实用又贴心的日用好物（比如舒服的围巾、保温杯、护手霜）',
          tag: '贴心实用',
          orbColor: '#fde68a',
          weights: { warmth: 3, classic: 1 },
        },
        {
          id: 'q5_b',
          text: '有纪念意义、带点仪式感的小物件（手写卡片、香薰、摆件）',
          tag: '纪念仪式',
          orbColor: '#7dd3fc',
          weights: { dreamy: 3, warmth: 1 },
        },
        {
          id: 'q5_c',
          text: '直接请吃一顿大餐，或者买对方一直念叨着想要的东西',
          tag: '实在宠爱',
          orbColor: '#fda4af',
          weights: { classic: 3 },
        },
        {
          id: 'q5_d',
          text: '脑洞大开、拆开会让人笑出声的有趣小玩意儿',
          tag: '惊喜脑洞',
          orbColor: '#f9a8d4',
          weights: { playful: 3 },
        },
      ],
    },
    {
      id: 'q6',
      question: '这一年马上就要结束了，如果用一个词形容你对新一年的小期待，你会选？',
      options: [
        {
          id: 'q6_a',
          text: '安稳顺遂——日子平平安安，身边人健康开心就好',
          tag: '安稳顺遂',
          orbColor: '#fdba74',
          weights: { warmth: 3, classic: 1 },
        },
        {
          id: 'q6_b',
          text: '自由浪漫——去没去过的地方，看更多不一样的风景',
          tag: '自由浪漫',
          orbColor: '#6ee7b7',
          weights: { dreamy: 3 },
        },
        {
          id: 'q6_c',
          text: '热气腾腾——事业学业有进步，常和喜欢的人相聚',
          tag: '热气腾腾',
          orbColor: '#fbbf24',
          weights: { classic: 3 },
        },
        {
          id: 'q6_d',
          text: '惊喜不断——解锁新技能、遇到新趣事，每天都有小雀跃',
          tag: '惊喜不断',
          orbColor: '#f472b6',
          weights: { playful: 3, dreamy: 1 },
        },
      ],
    },
  ],

  // 特定亲友专属秘密彩蛋：输入对应昵称或通过 ?to=key 访问时触发
  easterEggs: [
    {
      key: 'mom',
      displayName: '妈妈',
      badge: '最温暖的港湾',
      secretMessage: '妈，谢谢你一年到头总是把家里照顾得这么暖。圣诞快乐，新的一年一定要少操心、多开心，身体健康最重要！',
    },
    {
      key: 'dad',
      displayName: '爸爸',
      badge: '永远的靠山',
      secretMessage: '爸，圣诞快乐！平时很少肉麻，但一直很感谢你的默默支持，记得注意休息，少熬夜～',
    },
    {
      key: 'bestie',
      displayName: '死党',
      badge: '年度最佳损友',
      secretMessage: '今年也辛苦啦，谢谢你一直都在！明年我们继续一起吃好吃的、去想去的地方，圣诞快乐！',
    },
  ],
}
