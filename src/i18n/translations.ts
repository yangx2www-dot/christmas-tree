import { christmasConfig } from '../config/christmasConfig'
import type {
  ChristmasSiteConfig,
  GingerbreadAccessory,
  TreePalette,
  TreeTrait,
} from '../types/christmas'

export type Language = 'zh' | 'en'

const LANG_STORAGE_KEY = 'christmas_tree_lang_v1'

export function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'zh'
  const urlLang = new URLSearchParams(window.location.search).get('lang')?.toLowerCase()
  if (urlLang === 'en' || urlLang === 'zh') return urlLang
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY)
    if (saved === 'en' || saved === 'zh') return saved
  } catch {
    // ignore
  }
  return 'zh'
}

export function saveLanguage(lang: Language) {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang)
  } catch {
    // ignore
  }
}

export const PERSONALITY_COPY_EN: Record<TreeTrait, { title: string; summary: string }> = {
  warmth: {
    title: 'By the Hearth',
    summary:
      'People exhale around you. While everyone else rushes past December, you remember to put the kettle on and let the cold room warm up.',
  },
  dreamy: {
    title: 'Snow-Night Wanderer',
    summary:
      'You keep a small margin at the edge of crowded rooms. Faint light, winter wind, and late skies stay with you long after others walk past.',
  },
  classic: {
    title: 'Keeper of the Lamp',
    summary:
      'You care little for grand speeches, yet you remember every person who stayed. Familiar faces across a dinner table mean more to you than any spectacle.',
  },
  playful: {
    title: 'Pockets Full of Sparks',
    summary:
      'An ordinary Tuesday turns lighter in your hands. Waiting for a late bus in the snow becomes a story worth keeping when you are around.',
  },
}

const EN_LAYERS: Record<
  string,
  {
    layerTitle: string
    question: string
    subtitle: string
    options: Record<string, { text: string; psychologyHint: string; ornamentName: string }>
  }
> = {
  l1: {
    layerTitle: 'Layer 1 · First Glance Outside',
    question: 'You open the window on Christmas Eve. What color do you hope the sky is?',
    subtitle: 'Pick the winter sky you want to linger over. It sets the glow of your tree.',
    options: {
      l1_a: {
        text: 'Warm amber and caramel gold, like firelight spilling from old windowpanes onto fresh snow',
        psychologyHint: 'You keep warmth close at hand. Even a passing word from you helps the people nearby settle down.',
        ornamentName: 'Caramel Lantern',
      },
      l1_b: {
        text: 'Clear glacier silver-blue, like midnight aurora hanging low over a wide field',
        psychologyHint: 'You guard a calm corner inside yourself. Noise stays outside, leaving room to see what you want.',
        ornamentName: 'Aurora Crystal',
      },
      l1_c: {
        text: 'Deep evergreen pine, like a winter night shot on old film, weathered and steady',
        psychologyHint: 'You trust things that last. People and keepsakes alike grow dearer to you with time.',
        ornamentName: 'Pine Bell',
      },
      l1_d: {
        text: 'Twilight rose and violet, like first snow catching neon light outside a corner sweetshop',
        psychologyHint: 'You kept a piece of childhood curiosity. Under the right streetlamp, even a plain block looks like a story.',
        ornamentName: 'Frosted Bauble',
      },
    },
  },
  l2: {
    layerTitle: 'Layer 2 · A Pause at the Market',
    question: 'Walking through a snowy Christmas market, what makes you slow down first?',
    subtitle: 'What catches your attention reveals how you rest best',
    options: {
      l2_a: {
        text: 'Steaming mulled cinnamon wine beside a hot cocoa topped with toasted marshmallows',
        psychologyHint: 'A hot meal and a warm mug pull you out of a hard week faster than advice ever could.',
        ornamentName: 'Marshmallow Cocoa',
      },
      l2_b: {
        text: 'A turning wooden music box inside a corner shop window, chiming into the cold air',
        psychologyHint: 'Small beauties stop you in your tracks. A tune or a dim window lamp can hold you for half a minute.',
        ornamentName: 'Wooden Music Box',
      },
      l2_c: {
        text: 'A square full of strangers singing old carols and laughing through the countdown',
        psychologyHint: 'Joy feels real to you when it travels across a crowd and comes back as laughter.',
        ornamentName: 'Carol Wreath',
      },
      l2_d: {
        text: 'A gingerbread stall strung with fairy lights, where the baker hands you a striped candy cane',
        psychologyHint: 'You love plain, uncomplicated kindness. When days turn bitter, you know how to find something sweet.',
        ornamentName: 'Candy Cane',
      },
    },
  },
  l3: {
    layerTitle: 'Layer 3 · Stocking by the Bed',
    question: 'You hang a stocking before bed. What do you secretly hope to find at dawn?',
    subtitle: 'What you reach for becomes the charm on this branch',
    options: {
      l3_a: {
        text: 'A thick crimson pair of wool socks, warm enough to carry you through January',
        psychologyHint: 'You trust what you can hold. Someone who stays through an ordinary winter matters more than loud promises.',
        ornamentName: 'Knit Stocking',
      },
      l3_b: {
        text: 'A vintage train ticket stamped with a northern town you have never visited',
        psychologyHint: 'You keep a departure ticket tucked in your mind. When weeks start repeating, you need fresh wind.',
        ornamentName: 'Snowland Ticket',
      },
      l3_c: {
        text: 'A handwritten letter under a gold wax seal, recalling small moments from this year',
        psychologyHint: 'You treasure the time someone spends on you. Ink on paper still carries a voice years later.',
        ornamentName: 'Wax-Sealed Letter',
      },
      l3_d: {
        text: 'A jingling mystery box that refuses to give away its secret until the ribbon comes off',
        psychologyHint: 'You leave room for surprise. Even without knowing what comes next, you reach out gladly.',
        ornamentName: 'Mystery Gift Box',
      },
    },
  },
  l4: {
    layerTitle: 'Layer 4 · Hanging One Lamp',
    question: 'If you hang a single small lamp on this tree, where does it go?',
    subtitle: 'Where you set a light mirrors how you show up for others',
    options: {
      l4_a: {
        text: 'Deep near the trunk, warming the whole tree steadily from within',
        psychologyHint: 'People close to you rely on your steadiness. You say little, yet rooms feel safer once you arrive.',
        ornamentName: 'Golden Pinecone',
      },
      l4_b: {
        text: 'Out on the breezy outer tip, so someone walking home in the cold can spot it from the street',
        psychologyHint: 'Your kindness asks for no password. Small lights you leave out often reach people you never meet.',
        ornamentName: 'Starlight Ice Lamp',
      },
      l4_c: {
        text: 'Right next to a friend’s lamp, so the two glows keep each other company',
        psychologyHint: 'Good nights feel complete to you when shared shoulder to shoulder. Even the wind softens.',
        ornamentName: 'Twin Bells',
      },
      l4_d: {
        text: 'Tucked behind pine needles, visible only to someone who leans in from the right angle',
        psychologyHint: 'You save your softest thoughts for people who truly pay attention. Being recognized by the right person is enough.',
        ornamentName: 'Secret Prism Orb',
      },
    },
  },
  l5: {
    layerTitle: 'Layer 5 · One Polaroid Before Midnight',
    question: 'One minute left before midnight. What do you frame in a single Polaroid?',
    subtitle: 'The second you press the shutter is the winter you want to keep',
    options: {
      l5_a: {
        text: 'Friends clinking glasses around a crowded table, slightly blurred by laughter and steam',
        psychologyHint: 'Neat framing means little to you. Real laughter and warm glasses make the best photograph.',
        ornamentName: 'Festive Clink',
      },
      l5_b: {
        text: 'Fresh snow settling on pine tips and a windowsill, the street hushed enough to hear it fall',
        psychologyHint: 'You know how to step back from noise. A little blank space and falling snow bring your pulse down.',
        ornamentName: 'Snow Globe',
      },
      l5_c: {
        text: 'Two pairs of knit socks beside a low fire and two mugs of cocoa steaming on the table',
        psychologyHint: 'You prefer slow, one-on-one evenings over big parties. Someone listening without checking the clock is enough.',
        ornamentName: 'Hearth Candles',
      },
      l5_d: {
        text: 'A crooked peace-sign selfie wearing oversized plush reindeer antlers',
        psychologyHint: 'You know how to make a dull evening laugh. Wherever you sit, people loosen up fast.',
        ornamentName: 'Reindeer Antlers',
      },
    },
  },
  l6: {
    layerTitle: 'Layer 6 · One Thing for Next Year',
    question: 'Almost at the top. If Santa packs one thing into your coat pocket for next year, which do you take?',
    subtitle: 'Hang this last star, then meet at the crown',
    options: {
      l6_a: {
        text: '"Unrushed sleep", fewer 2 a.m. loops in your head, and mornings that start rested',
        psychologyHint: 'You have learned to go gentler on yourself. Letting a few things go takes real courage.',
        ornamentName: 'Peace Star',
      },
      l6_b: {
        text: '"Open roads", new cities in cold wind, and a few long-postponed first tries',
        psychologyHint: 'Fixed tracks bore you. Your curiosity still wants to see what lies past the next bend.',
        ornamentName: 'Compass Star',
      },
      l6_c: {
        text: '"Warm tables", the people you miss close by, and noisy dinners all year',
        psychologyHint: 'People always come first for you. Healthy family and friends within reach are the whole wish.',
        ornamentName: 'Crimson Bow',
      },
      l6_d: {
        text: '"Lightness & small luck", catching good news that never showed up on the calendar',
        psychologyHint: 'You walk forward with a light step. Staying open tends to invite good surprises to your door.',
        ornamentName: 'Clover Magic Star',
      },
    },
  },
}

const EN_EASTER_EGGS: Record<string, { displayName: string; badge: string; secretMessage: string }> = {
  mom: {
    displayName: 'Mom',
    badge: 'Warmest Lamp',
    secretMessage:
      'Mom, thank you for carrying so much of home on your shoulders all year. Dress warm and stop turning the heater down to save a dime. Merry Christmas. I will come home for dinner more next year.',
  },
  dad: {
    displayName: 'Dad',
    badge: 'Steady Ground',
    secretMessage:
      'Merry Christmas, Dad. I rarely say this on the phone, yet I remember every time you had my back. Get to bed earlier and wear a hat when the wind picks up.',
  },
  bestie: {
    displayName: 'Bestie',
    badge: 'Still Here',
    secretMessage:
      'Thanks for sitting through all my rambling again this year. Merry Christmas. Once things slow down, dinner is on me, and we have another year to wander.',
  },
}

export function getLocalizedConfig(lang: Language): ChristmasSiteConfig {
  if (lang === 'zh') return christmasConfig

  return {
    ...christmasConfig,
    welcomeTitle: 'Snow is falling. Meet me at the treetop.',
    welcomeLetter:
      'Another year is nearly over, and I wanted to leave you something quiet before December ends. This tree has six branches. At each one, pick the winter scene that pulls at you first, and an ornament will hang where you paused. Take your time. I will be waiting near the top star.',
    hostWish:
      'May next year bring fewer detours, warm soup on cold nights, and the people we miss only a short ride away.',
    defaultGiftMessage:
      'Thank you for being part of my year. Days move fast, and winter feels lighter knowing I still have someone like you to talk to. Merry Christmas. Rest well tonight.',
    layers: christmasConfig.layers.map((layer) => {
      const enLayer = EN_LAYERS[layer.id]
      if (!enLayer) return layer
      return {
        ...layer,
        layerTitle: enLayer.layerTitle,
        question: enLayer.question,
        subtitle: enLayer.subtitle,
        options: layer.options.map((opt) => {
          const enOpt = enLayer.options[opt.id]
          if (!enOpt) return opt
          return {
            ...opt,
            text: enOpt.text,
            psychologyHint: enOpt.psychologyHint,
            ornamentName: enOpt.ornamentName,
          }
        }),
      }
    }),
    easterEggs: christmasConfig.easterEggs.map((egg) => {
      const enEgg = EN_EASTER_EGGS[egg.key]
      return enEgg ? { ...egg, ...enEgg } : egg
    }),
  }
}

export interface UiCopy {
  musicOnLabel: string
  musicOffLabel: string
  musicAriaOn: string
  musicAriaOff: string
  welcome: {
    eyebrow: (host: string) => string
    teaser: (host: string) => string
    tapSealHint: string
    openBtn: string
    letterOpenedBadge: string
    nameLabel: string
    namePlaceholder: string
    startBtn: string
  }
  climb: {
    fullViewBadge: string
    layerBadge: (current: number, total: number) => string
    fullViewSub: string
    climbingSub: (guest: string) => string
    backToClimbBtn: string
    fullTreeBtn: string
    summitLabel: string
    rootLabel: string
    placedOrnament: (name: string) => string
    matchedHost: (host: string) => string
    optionOrnamentPrefix: string
    scrollHint: string
    mobileSpinHint: string
    unlockedBadge: (layer: number, total: number) => string
    nextLayerBtn: (next: number) => string
    toSummitBtn: (host: string) => string
    collectedLabel: (count: number, total: number) => string
  }
  summit: {
    eyebrow: string
    title: string
    subtitle: (host: string) => string
    stageTitle: string
    hostBellBadge: (host: string) => string
    colorLabel: string
    accessoryLabel: string
    wishLabel: string
    wishPlaceholder: string
    quickWishes: string[]
    shareLabel: string
    shareSub: string
    summonBtn: string
    scarfNames: Record<string, string>
    accessories: Record<GingerbreadAccessory, { label: string; badgeText: string }>
  }
  sleigh: {
    eyebrow: string
    hostWishPrefix: (host: string) => string
    guestWishPrefix: (guest: string) => string
    flyingNote: string
  }
  finale: {
    treeTitle: (guest: string) => string
    sharedCountPill: (count: number) => string
    sharedHiddenPill: (count: number) => string
    defaultHint: string
    zodiacOnHint: string
    zodiacOffHint: string
    celebrationHint: string
    shakeEnabledHint: string
    sharedOnHint: (count: number) => string
    sharedOffHint: string
    resetViewBtn: string
    resetViewHint: string
    deletedHint: string
    myStarBadge: string
    likedBtn: string
    likeBtn: string
    hideAdminBtn: string
    nextStarBtn: string
    atmosphereTitle: string
    paletteLabel: string
    palettes: Record<TreePalette, string>
    starCrownLabel: string
    star5pt: string
    star8pt: string
    snowLabel: string
    snowGentle: string
    snowBlizzard: string
    wishStyleLabel: string
    wishHidden: string
    wishMedallion: string
    wishOrb: string
    baublesLabel: string
    showText: string
    hideText: string
    celebrateBtn: string
    enableShakeBtn: string
    dockZodiac: string
    dockTree: string
    dockAtmosphere: string
    dockShared: string
    dockSolo: string
    dockGift: string
    dockPoster: string
  }
  poster: {
    matchedBadge: (count: number, total: number) => string
    fallbackTree: string
    cardTitle: (guest: string, host: string) => string
    qrTitle: string
    qrSub: string
    saveBtn: string
    savingBtn: string
    longPressHint: string
    longPressSub: string
    directDownloadBtn: string
    backToCardBtn: string
    copyBtn: string
    copiedBtn: string
    copyPrompt: string
    replayShared: string
    replayOwn: string
  }
  gift: {
    eyebrowSecret: string
    eyebrowDefault: string
    toGuest: (guest: string) => string
    signOff: (host: string) => string
  }
}

export function getUiCopy(lang: Language): UiCopy {
  if (lang === 'en') {
    return {
      musicOnLabel: 'Playing',
      musicOffLabel: 'Music',
      musicAriaOn: 'Mute Christmas music',
      musicAriaOff: 'Play Christmas music',
      welcome: {
        eyebrow: (host) => `From ${host} · Winter 2026`,
        teaser: (host) =>
          `${host} left a winter note for you. Break the wax seal and dress a tree with six small things you love.`,
        tapSealHint: 'Tap the wax seal ✦',
        openBtn: 'Open the Letter',
        letterOpenedBadge: 'Winter Note · Dec 2026',
        nameLabel: 'Your name or nickname (for the tree plaque)',
        namePlaceholder: 'Write your name...',
        startBtn: 'Step Beneath the Tree',
      },
      climb: {
        fullViewBadge: 'Full 3D Tree View',
        layerBadge: (cur, total) => `Climbing · Layer ${cur} / ${total}`,
        fullViewSub: 'Drag to spin 360° & admire every ornament',
        climbingSub: (guest) => `${guest} is ascending, hanging one ornament per branch`,
        backToClimbBtn: 'Focus Branch',
        fullTreeBtn: 'Full Tree View',
        summitLabel: 'Crown ★',
        rootLabel: 'Base',
        placedOrnament: (name) => `✦ Hung 「${name}」 on the boughs`,
        matchedHost: (host) => `In sync with ${host}`,
        optionOrnamentPrefix: '✦ Hang 3D ornament: ',
        scrollHint: 'Tap or scroll down to choose ↓',
        mobileSpinHint: 'Swipe sideways to spin · Scroll freely ↓',
        unlockedBadge: (layer, total) => `Layer ${layer} / ${total} · Bespoke Ornament Hung`,
        nextLayerBtn: (next) => `Climb to Layer ${next}`,
        toSummitBtn: (host) => `Ascend to Meet ${host} ★`,
        collectedLabel: (count, total) => `Tree Ornaments Collected (${count}/${total})`,
      },
      summit: {
        eyebrow: 'AT THE TREETOP · 2026',
        title: 'You made it to the top.',
        subtitle: (host) =>
          `${host} saved a spot by the top star. Pick a winter look and leave one wish for the night sky.`,
        stageTitle: 'On the Top Branch',
        hostBellBadge: (host) => `${host} · Gold Bell`,
        colorLabel: 'Starlight Glow',
        accessoryLabel: 'Winter Accessory',
        wishLabel: 'Leave a wish for next year:',
        wishPlaceholder: 'Write something short (up to 80 chars)...',
        quickWishes: [
          'Warm meals, sound sleep, and the people I miss nearby.',
          'Fewer detours next year, and a little extra luck on ordinary days.',
          'Time to visit a snowy town I have never seen before.',
        ],
        shareLabel: 'Hang my wish on the shared Christmas tree',
        shareSub: 'Uncheck to keep it private',
        summonBtn: 'Send Wish Up the Sky',
        scarfNames: {
          '#ef4444': 'Crimson',
          '#38bdf8': 'Aurora Blue',
          '#10b981': 'Emerald',
          '#a855f7': 'Lavender',
          '#f59e0b': 'Warm Gold',
        },
        accessories: {
          'santa-hat': { label: 'Santa Hat', badgeText: 'Santa Hat' },
          cocoa: { label: 'Hot Cocoa', badgeText: 'Hot Cocoa' },
          bell: { label: 'Gold Bell', badgeText: 'Gold Bell' },
          none: { label: 'Classic', badgeText: 'Ribbon Bow' },
        },
      },
      sleigh: {
        eyebrow: 'Starlight Wishes Collected ✦',
        hostWishPrefix: (host) => `${host}’s wish: `,
        guestWishPrefix: (guest) => `${guest}’s wish: `,
        flyingNote: 'Santa’s sleigh is carrying your wishes to the crown star, lighting up the whole sky…',
      },
      finale: {
        treeTitle: (guest) => `${guest}’s Starlight Tree`,
        sharedCountPill: (count) => `${count} shared wish stars · Tap to peek`,
        sharedHiddenPill: (count) => `${count} friends’ wishes tucked away · Tap to peek`,
        defaultHint: 'Drag to orbit · Double-tap or click Reset to level upright',
        zodiacOnHint: '♈ Morphed into the 360° 12-Zodiac Celestial Dome. Drag to find your sign.',
        zodiacOffHint: '🎄 Starlight gathered back into your Christmas tree',
        celebrationHint: '✨ Aurora wave cascade & winter snowfall activated!',
        shakeEnabledHint: '✨ Shake-to-celebrate enabled. Shake your phone for aurora waves!',
        sharedOnHint: (count) => `✨ Showing ${count} shared wish stars (tap again to hide)`,
        sharedOffHint: '🎄 Shared wishes hidden. Enjoying your pure Christmas tree.',
        resetViewBtn: 'Reset Upright',
        resetViewHint: '✦ View smoothly leveled back upright',
        deletedHint: 'Wish hidden from the shared sky',
        myStarBadge: 'My Star',
        likedBtn: 'Starlight Sent',
        likeBtn: 'Send Starlight',
        hideAdminBtn: 'Hide',
        nextStarBtn: 'Next Wish',
        atmosphereTitle: '✦ Winter Night Controls',
        paletteLabel: 'Neon Tree Palette',
        palettes: {
          'aurora-rose': 'Cyber Neon',
          'frost-silver': 'Aurora Ice',
          'caramel-gold': 'Luxe Gold',
          'forest-emerald': 'Holiday Glow',
        },
        starCrownLabel: 'Crown Star',
        star5pt: '★ 5-Point',
        star8pt: '✦ 8-Point',
        snowLabel: 'Snowfall',
        snowGentle: 'Gentle',
        snowBlizzard: 'Blizzard',
        wishStyleLabel: 'Friends’ Wishes',
        wishHidden: 'Hidden',
        wishMedallion: 'Charms',
        wishOrb: 'Tiny Orbs',
        baublesLabel: '3D Baubles',
        showText: 'Show',
        hideText: 'Hide',
        celebrateBtn: 'Trigger Aurora Wave',
        enableShakeBtn: 'Enable Shake',
        dockZodiac: '12 Zodiac',
        dockTree: 'Form Tree',
        dockAtmosphere: 'Mood',
        dockShared: 'Hide Wishes',
        dockSolo: 'Wishes',
        dockGift: 'Gift',
        dockPoster: 'Poster',
      },
      poster: {
        matchedBadge: (count, total) => `${count}/${total} In Sync`,
        fallbackTree: 'Starlight Christmas Tree Illuminated',
        cardTitle: (guest, host) => `${guest} & ${host} · Summit Keepsake`,
        qrTitle: 'Scan to light up your tree',
        qrSub: '3D Starlight Tree · 2026',
        saveBtn: 'Save Poster',
        savingBtn: 'Generating…',
        longPressHint: '✦ Poster Ready! Long-press image to save or share',
        longPressSub: 'Works natively in WeChat & mobile album',
        directDownloadBtn: 'Download PNG',
        backToCardBtn: 'Back',
        copyBtn: 'Copy Share Link',
        copiedBtn: 'Link Copied',
        copyPrompt: 'Copy this link to share with friends:',
        replayShared: 'Climb My Own Christmas Tree',
        replayOwn: 'Climb Again',
      },
      gift: {
        eyebrowSecret: 'Special Secret Card',
        eyebrowDefault: 'Christmas Blessing',
        toGuest: (guest) => `Dear ${guest}`,
        signOff: (host) => `— Waiting at the tree top, ${host} 🎄`,
      },
    }
  }

  return {
    musicOnLabel: '圣诞旋律播放中',
    musicOffLabel: '开启音乐',
    musicAriaOn: '关闭圣诞音乐',
    musicAriaOff: '开启圣诞音乐',
    welcome: {
      eyebrow: (host) => `From ${host} · Winter 2026`,
      teaser: (host) =>
        `${host} 在今年冬天给你留了一封信。拆开火漆，替这棵树挂上几样你喜欢的小东西。`,
      tapSealHint: '轻触火漆启封 ✦',
      openBtn: '拆开这封来信',
      letterOpenedBadge: '十二月来信 · 2026',
      nameLabel: '怎么称呼你？（会写在你的树顶铭牌上）',
      namePlaceholder: '写下你的名字或昵称...',
      startBtn: '走到树下',
    },
    climb: {
      fullViewBadge: '整棵圣诞树全景',
      layerBadge: (cur, total) => `穿梭攀升中 · 第 ${cur} / ${total} 层`,
      fullViewSub: '拖动可 360° 自由旋转欣赏整棵星光树与挂件',
      climbingSub: (guest) => `${guest} 正点亮圣诞树，每选一题挂上一枚清晰 3D 挂件`,
      backToClimbBtn: '特写视角',
      fullTreeBtn: '整棵树视图',
      summitLabel: '树顶 ★',
      rootLabel: '树根',
      placedOrnament: (name) => `✦ 已在枝梢挂上「${name}」`,
      matchedHost: (host) => `与 ${host} 心有灵犀`,
      optionOrnamentPrefix: '✦ 挂上专属挂件：',
      scrollHint: '点击或下滑查看本层选择 ↓',
      mobileSpinHint: '左右滑旋转看树 · 上下滑顺畅翻页',
      unlockedBadge: (layer, total) => `第 ${layer} / ${total} 层 · 专属挂件已点亮`,
      nextLayerBtn: (next) => `继续攀登第 ${next} 层`,
      toSummitBtn: (host) => `登顶去见 ${host} ★`,
      collectedLabel: (count, total) => `已挂上树枝的专属挂件 (${count}/${total})`,
    },
    summit: {
      eyebrow: 'AT THE TREETOP · 2026',
      title: '你爬到树顶了',
      subtitle: (host) =>
        `${host} 在星星旁边给你留了位置。挑个喜欢的冬日装扮，写下一句留给明年的愿望吧。`,
      stageTitle: '树顶相逢',
      hostBellBadge: (host) => `${host} · 金色小铃铛`,
      colorLabel: '星光底色',
      accessoryLabel: '冬日配饰',
      wishLabel: '写一句留给明年的话：',
      wishPlaceholder: '随便写点什么（80 字以内）...',
      quickWishes: [
        '明年少走弯路，睡个好觉，想见的人都在近处。',
        '兜里有钱，日子顺心，普通的一天也能撞见小运气。',
        '攒够假期，去一座还没去过的雪国小城吹吹风。',
      ],
      shareLabel: '把这句愿望轻轻挂到大家的共享圣诞树上',
      shareSub: '取消勾选则仅自己可见',
      summonBtn: '挂上愿望，点亮整棵树',
      scarfNames: {
        '#ef4444': '圣诞红',
        '#38bdf8': '极光蓝',
        '#10b981': '松林绿',
        '#a855f7': '香芋紫',
        '#f59e0b': '暖阳金',
      },
      accessories: {
        'santa-hat': { label: '圣诞帽', badgeText: '红绒圣诞帽' },
        cocoa: { label: '热可可', badgeText: '棉花糖可可' },
        bell: { label: '小铃铛', badgeText: '金色小铃铛' },
        none: { label: '简洁款', badgeText: '暖绒蝴蝶结' },
      },
    },
    sleigh: {
      eyebrow: 'Starlight Wishes Collected ✦',
      hostWishPrefix: (host) => `${host} 的愿望：`,
      guestWishPrefix: (guest) => `${guest} 的愿望：`,
      flyingNote: '星光雪橇已载着心愿飞向树顶星冠，正在为你点亮整片夜空…',
    },
    finale: {
      treeTitle: (guest) => `${guest} 的星光圣诞树`,
      sharedCountPill: (count) => `树周悬浮着 ${count} 颗好友愿望星 · 点我偷看`,
      sharedHiddenPill: (count) => `已隐藏 ${count} 颗好友愿望星 · 点我偷看一颗`,
      defaultHint: '拖动 360° 赏树 · 歪了可点「回正视角」或双击树身一键摆正',
      zodiacOnHint: '♈ 粒子已化作 360° 十二星座星穹，拖动旋转寻找你的星座',
      zodiacOffHint: '🎄 十二星座星光已重新聚拢为你的圣诞树',
      celebrationHint: '✨ 极光流光浪潮与浪漫飞雪已点亮！',
      shakeEnabledHint: '✨ 摇一摇彩蛋已开启，摇晃手机召唤极光流光！',
      sharedOnHint: (count) => `✨ 已显示 ${count} 颗好友愿望星（再点一次可隐藏）`,
      sharedOffHint: '🎄 已隐藏所有好友愿望，静享你的纯净圣诞树',
      resetViewBtn: '回正视角',
      resetViewHint: '✦ 圣诞树已平滑回正居中',
      deletedHint: '已从共享星空隐藏该愿望',
      myStarBadge: '我的星',
      likedBtn: '已送星光',
      likeBtn: '送他星光',
      hideAdminBtn: '隐藏',
      nextStarBtn: '换一颗看看',
      atmosphereTitle: '✦ 雪夜氛围控制台',
      paletteLabel: '树身星光配色',
      palettes: {
        'aurora-rose': '赛博霓虹',
        'frost-silver': '极光冰蓝',
        'caramel-gold': '黑金流光',
        'forest-emerald': '幻彩圣诞',
      },
      starCrownLabel: '树顶星冠',
      star5pt: '★ 五角星',
      star8pt: '✦ 八芒星',
      snowLabel: '雪夜风雪',
      snowGentle: '温柔雪',
      snowBlizzard: '暴雪夜',
      wishStyleLabel: '好友愿望星',
      wishHidden: '隐藏',
      wishMedallion: '挂牌',
      wishOrb: '小光球',
      baublesLabel: '树身彩球',
      showText: '显示',
      hideText: '隐藏',
      celebrateBtn: '触发极光流光浪潮',
      enableShakeBtn: '开启摇一摇',
      dockZodiac: '十二星座',
      dockTree: '聚拢成树',
      dockAtmosphere: '氛围',
      dockShared: '隐藏愿望',
      dockSolo: '愿望星',
      dockGift: '礼盒',
      dockPoster: '纪念卡',
    },
    poster: {
      matchedBadge: (count, total) => `同频星光 ${count}/${total}`,
      fallbackTree: '星光圣诞树已点亮',
      cardTitle: (guest, host) => `${guest} & ${host} 的树顶之约`,
      qrTitle: '扫码点亮你的 2026 星光树',
      qrSub: '长按识别 · 挂上你的圣诞愿望',
      saveBtn: '保存纪念海报',
      savingBtn: '生成高清图中…',
      longPressHint: '✦ 高清海报已生成！长按图片保存相册或转发好友',
      longPressSub: '完美适配微信长按保存与发送朋友圈',
      directDownloadBtn: '直接下载原图',
      backToCardBtn: '返回卡片',
      copyBtn: '复制分享链接',
      copiedBtn: '已复制链接',
      copyPrompt: '复制下面链接发给朋友：',
      replayShared: '我也来爬一次这棵圣诞树',
      replayOwn: '重新再爬一次树',
    },
    gift: {
      eyebrowSecret: 'Special Secret Card',
      eyebrowDefault: 'Christmas Blessing',
      toGuest: (guest) => `致 ${guest}`,
      signOff: (host) => `—— 在树顶等你的 ${host} 🎄`,
    },
  }
}

export function formatRelativeTimeLocalized(timestamp: number, lang: Language): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000))
  if (lang === 'en') {
    if (diffSec < 60) return 'Just lit'
    const diffMin = Math.floor(diffSec / 60)
    if (diffMin < 60) return `${diffMin}m ago`
    const diffHour = Math.floor(diffMin / 60)
    if (diffHour < 24) return `${diffHour}h ago`
    return `${Math.floor(diffHour / 24)}d ago`
  }
  if (diffSec < 60) return '刚刚点亮'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin} 分钟前`
  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) return `${diffHour} 小时前`
  return `${Math.floor(diffHour / 24)} 天前`
}
