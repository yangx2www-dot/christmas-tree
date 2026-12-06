import type { ChristmasSiteConfig } from '../types/christmas'

/**
 * 🎄 圣诞树核心配置文件
 * 你可以随时修改这里的主人名字、开场寄语、预设答案、题目列表和亲友专属彩蛋！
 */
export const christmasConfig: ChristmasSiteConfig = {
  hostName: 'Yang',
  welcomeTitle: '一棵只属于我们的圣诞树',
  welcomeLetter:
    '今年的圣诞节，我种了一棵属于自己的小树。现在想邀请你凭直觉答几道冬日小题——看看你的心里藏着怎样的雪夜风景，也看看我们的树靠近时，会碰撞出怎样的星光。',
  defaultGiftMessage:
    '愿这个冬天所有的温柔与好运，都像今晚的雪花一样，轻轻落在你的肩头。圣诞快乐，永远平安喜乐！',
  // 将你喜欢的圣诞歌曲 MP3 放到 public/music/christmas.mp3，即可自动加载；未放置时会自动使用内置八音盒旋律
  bgmUrl: './music/christmas.mp3',

  // 主人（你）的预设答案：key 对应下方 questions 的 id，value 对应选项 id
  hostAnswers: {
    q1: 'q1_a',
    q2: 'q2_b',
    q3: 'q3_c',
    q4: 'q4_b',
    q5: 'q5_a',
    q6: 'q6_c',
  },

  // 心理测试题库（你可以自由增删修改题目与权重）
  questions: [
    {
      id: 'q1',
      question: '平安夜突然下起鹅毛大雪，你最想怎么度过这个夜晚？',
      subtitle: '直觉选出最让你心动的画面',
      options: [
        {
          id: 'q1_a',
          text: '窝在暖融融的壁炉边，和重要的人分吃刚烤好的曲奇',
          tag: '壁炉暖意',
          orbColor: '#fbbf24',
          weights: { warmth: 3, classic: 1 },
        },
        {
          id: 'q1_b',
          text: '裹上厚围巾出门踩雪，在没人的街道上看路灯把雪染成金色',
          tag: '漫步雪街',
          orbColor: '#7dd3fc',
          weights: { dreamy: 3, warmth: 1 },
        },
        {
          id: 'q1_c',
          text: '把房间装点得满满当当，放起老电影和朋友热闹碰杯',
          tag: '复古派对',
          orbColor: '#f87171',
          weights: { classic: 3, playful: 1 },
        },
        {
          id: 'q1_d',
          text: '堆一个戴红围巾的小雪人，给路过的小猫也留一份小鱼干',
          tag: '童话奇遇',
          orbColor: '#f472b6',
          weights: { playful: 3, dreamy: 1 },
        },
      ],
    },
    {
      id: 'q2',
      question: '推开一间森林小木屋的门，桌上有四杯热饮，你会端起哪一杯？',
      options: [
        {
          id: 'q2_a',
          text: '飘着肉桂香气的热红酒，暖意从指尖蔓延到心里',
          tag: '肉桂红酒',
          orbColor: '#fb7185',
          weights: { classic: 3, warmth: 1 },
        },
        {
          id: 'q2_b',
          text: '铺满烤棉花糖的热可可，甜而不腻的冬日治愈',
          tag: '棉花糖可可',
          orbColor: '#fcd34d',
          weights: { warmth: 3, playful: 1 },
        },
        {
          id: 'q2_c',
          text: '带着淡淡蓝莓与薄荷清香的微光气泡热茶',
          tag: '星夜果茶',
          orbColor: '#93c5fd',
          weights: { dreamy: 3 },
        },
        {
          id: 'q2_d',
          text: '顶着一朵姜饼人拉花的焦糖海盐拿铁',
          tag: '姜饼拿铁',
          orbColor: '#f9a8d4',
          weights: { playful: 3, classic: 1 },
        },
      ],
    },
    {
      id: 'q3',
      question: '如果圣诞树上有一种自带魔法的挂件，你希望它能实现什么？',
      options: [
        {
          id: 'q3_a',
          text: '把今年所有的遗憾悄悄融化，只留下轻盈的好心情',
          tag: '融雪许愿星',
          orbColor: '#a5f3fc',
          weights: { dreamy: 3, warmth: 1 },
        },
        {
          id: 'q3_b',
          text: '让此刻惦记着的人，恰好也在这个瞬间想起你',
          tag: '心意铃铛',
          orbColor: '#fde047',
          weights: { warmth: 3, classic: 1 },
        },
        {
          id: 'q3_c',
          text: '明天一早醒来，床头真的多出一张去往远方的车票',
          tag: '远行车票',
          orbColor: '#c4b5fd',
          weights: { dreamy: 2, playful: 2 },
        },
        {
          id: 'q3_d',
          text: '让家里永远像圣诞节一样热闹、温暖、充满笑声',
          tag: '欢聚花环',
          orbColor: '#fca5a5',
          weights: { classic: 3, warmth: 1 },
        },
      ],
    },
    {
      id: 'q4',
      question: '给今晚的雪夜挑一首背景旋律，你更偏爱哪种感觉？',
      options: [
        {
          id: 'q4_a',
          text: '黑胶唱片里沙沙作响的爵士老歌，慵懒又浪漫',
          tag: '黑胶爵士',
          orbColor: '#fb923c',
          weights: { classic: 3, warmth: 1 },
        },
        {
          id: 'q4_b',
          text: '叮咚清脆的八音盒纯音乐，像走进安静的童话镇',
          tag: '八音盒曲',
          orbColor: '#bae6fd',
          weights: { dreamy: 3 },
        },
        {
          id: 'q4_c',
          text: '欢快跳跃的圣诞流行金曲，听着就想跟着晃动',
          tag: '轻快金曲',
          orbColor: '#f472b6',
          weights: { playful: 3 },
        },
        {
          id: 'q4_d',
          text: '木柴噼啪作响的白噪音，配着窗外落雪的沙沙声',
          tag: '炉火雪声',
          orbColor: '#fcd34d',
          weights: { warmth: 3 },
        },
      ],
    },
    {
      id: 'q5',
      question: '拆开圣诞树下那只系着丝带的神秘礼盒，你最期待里面是？',
      options: [
        {
          id: 'q5_a',
          text: '一封手写信和一张老照片，记录着某个闪闪发光的瞬间',
          tag: '手写信笺',
          orbColor: '#fde68a',
          weights: { warmth: 3, classic: 1 },
        },
        {
          id: 'q5_b',
          text: '一条软乎乎的羊绒围巾或手织毛线袜，整个冬天都暖暖的',
          tag: '暖冬织物',
          orbColor: '#fda4af',
          weights: { classic: 2, warmth: 2 },
        },
        {
          id: 'q5_c',
          text: '一颗装着微型极光与银河的水晶球八音盒',
          tag: '极光水晶球',
          orbColor: '#7dd3fc',
          weights: { dreamy: 3 },
        },
        {
          id: 'q5_d',
          text: '一盒造型奇奇怪怪、味道却超惊喜的手工糖果',
          tag: '奇趣糖果',
          orbColor: '#f9a8d4',
          weights: { playful: 3 },
        },
      ],
    },
    {
      id: 'q6',
      question: '零点钟声敲响时，你抬头望向窗外，希望天空出现什么？',
      options: [
        {
          id: 'q6_a',
          text: '一抹缓缓流动的绿色与紫罗兰极光，静谧而梦幻',
          tag: '极光降临',
          orbColor: '#6ee7b7',
          weights: { dreamy: 3 },
        },
        {
          id: 'q6_b',
          text: '远方广场升起的金色烟花，照亮整片夜空',
          tag: '零点烟花',
          orbColor: '#fbbf24',
          weights: { classic: 2, playful: 2 },
        },
        {
          id: 'q6_c',
          text: '万家灯火次第亮起，每扇窗后都有温暖的故事',
          tag: '万家灯火',
          orbColor: '#fdba74',
          weights: { warmth: 3 },
        },
        {
          id: 'q6_d',
          text: '圣诞老人驾着驯鹿雪橇一闪而过，留下一串金粉',
          tag: '驯鹿星轨',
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
