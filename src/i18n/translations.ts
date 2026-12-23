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
    title: 'Hearth Glow · Warm Winter Beacon',
    summary:
      'A glowing hearth lives inside your heart. With steady presence and quiet kindness, you turn even the coldest winter nights soft and warm.',
  },
  dreamy: {
    title: 'Aurora Night · Free Snowland Wanderer',
    summary:
      'Clear-eyed, romantic, and sensitive to small wonders—you hold a sparkling universe within and bring gentle magic wherever you roam.',
  },
  classic: {
    title: 'Evergreen Pine · Keeper of Cherished Bonds',
    summary:
      'Steadfast and deeply loyal, you treasure lasting companionship. To you, the greatest Christmas miracle is having the people you love right beside you.',
  },
  playful: {
    title: 'Frosted Fairytale · Spark of Wonder',
    summary:
      'A curious child still lives in your heart, turning ordinary days into whimsical adventures. Winter is never dull whenever you are around.',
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
    layerTitle: 'Layer 1 · Roots of the Night Sky',
    question: 'On Christmas Eve, you open the window—what color of winter sky do you hope to see first?',
    subtitle: 'Your color intuition sets the glowing aura of your tree and winter spirit',
    options: {
      l1_a: {
        text: 'Warm amber & caramel gold — like hearth fire reflected on fresh snow, vivid and grounding',
        psychologyHint: 'Radiant Hearth Soul: Your sincerity and warmth effortlessly brighten everyone around you.',
        ornamentName: 'Caramel Lantern',
      },
      l1_b: {
        text: 'Crisp glacier silver-blue — like quiet arctic aurora over snow, luminous and free',
        psychologyHint: 'Starlight Thinker: You carry a quiet universe inside, seeing the world with clarity and grace.',
        ornamentName: 'Aurora Crystal',
      },
      l1_c: {
        text: 'Deep evergreen forest — like a timeless classic Christmas film, calm and dependable',
        psychologyHint: 'Evergreen Guardian: Reliable and heartfelt, you cherish every enduring bond.',
        ornamentName: 'Pine Bell',
      },
      l1_d: {
        text: 'Dreamy twilight rose-violet — like neon snowfall over a candy house, whimsical and alive',
        psychologyHint: 'Fairytale Dreamer: You keep a childlike wonder alive and spot magic in everyday moments.',
        ornamentName: 'Frosted Bauble',
      },
    },
  },
  l2: {
    layerTitle: 'Layer 2 · Scents of the Winter Market',
    question: 'Stepping into a snowy Christmas market, what scent or sound stops you in your tracks first?',
    subtitle: 'What delights your senses reveals how your heart heals best',
    options: {
      l2_a: {
        text: 'Freshly mulled cinnamon wine and toasted-marshmallow hot cocoa steaming at a wooden stall',
        psychologyHint: 'Sensory Healer: Simple warmth and a cozy cup can melt away any weariness.',
        ornamentName: 'Marshmallow Cocoa',
      },
      l2_b: {
        text: 'The crystalline chime of a spinning wooden Christmas music box in a quiet corner',
        psychologyHint: 'Poetic Soul: Melodies and small rituals move you deeply; you find romance in details.',
        ornamentName: 'Wooden Music Box',
      },
      l2_c: {
        text: 'A choir singing timeless carols while the cheerful crowd counts down together',
        psychologyHint: 'Joyful Resonator: Shared laughter multiplies your happiness—you love celebrating together.',
        ornamentName: 'Carol Wreath',
      },
      l2_d: {
        text: 'A fairy-lit gingerbread stall where the baker hands you a bright red-and-white candy cane',
        psychologyHint: 'Collector of Sweet Moments: Pure, bright joy is your sweetest charm against life’s storms.',
        ornamentName: 'Candy Cane',
      },
    },
  },
  l3: {
    layerTitle: 'Layer 3 · Stockings by the Hearth',
    question: 'Hanging your Christmas stocking on Christmas Eve, what do you secretly hope to find inside by morning?',
    subtitle: 'Your deepest wish becomes the lucky charm hanging on this branch',
    options: {
      l3_a: {
        text: 'A thick, plush crimson wool pair of socks to keep you cozy all winter long',
        psychologyHint: 'Grounded Keeper: Over grand promises, you treasure steady, tangible care.',
        ornamentName: 'Knit Stocking',
      },
      l3_b: {
        text: 'A mysterious train ticket stamped with snowland coordinates, inviting you to depart anytime',
        psychologyHint: 'Free Explorer: You long for distant horizons and fresh adventures beyond routine.',
        ornamentName: 'Snowland Ticket',
      },
      l3_c: {
        text: 'A handwritten letter sealed in golden wax, filled with this year’s cherished memories',
        psychologyHint: 'Sentimental Storyteller: Heartfelt words and shared memories outweigh any material gift.',
        ornamentName: 'Wax-Sealed Letter',
      },
      l3_d: {
        text: 'A jingling limited-edition Christmas mystery box full of unexpected surprises',
        psychologyHint: 'Spark of Serendipity: Unknown little delights light up your eyes with effortless optimism.',
        ornamentName: 'Mystery Gift Box',
      },
    },
  },
  l4: {
    layerTitle: 'Layer 4 · Glow of Christmas Eve',
    question: 'If you could hang one glowing fairy lamp on the Christmas tree yourself, where would you place it?',
    subtitle: 'Where you place your light mirrors how you shine in relationships',
    options: {
      l4_a: {
        text: 'Right near the heart of the trunk, steadily illuminating the entire tree from within',
        psychologyHint: 'Quiet Anchor: You naturally become the steady heart who gives others safety and warmth.',
        ornamentName: 'Golden Pinecone',
      },
      l4_b: {
        text: 'Out on the breezy outer boughs so even passersby outside the window catch its sparkle',
        psychologyHint: 'Beacon of Kindness: Your gentleness overflows effortlessly, warming even strangers.',
        ornamentName: 'Starlight Ice Lamp',
      },
      l4_c: {
        text: 'Right next to a friend’s lamp—two lights glowing side by side always look lovelier',
        psychologyHint: 'Kindred Companion: Joy feels truly complete only when shared with someone dear.',
        ornamentName: 'Twin Bells',
      },
      l4_d: {
        text: 'Tucked in a secret nook behind pine needles, waiting to sparkle from just the right angle',
        psychologyHint: 'Keeper of Hidden Gems: You adore intimate inside jokes and quiet resonance with kindred souls.',
        ornamentName: 'Secret Prism Orb',
      },
    },
  },
  l5: {
    layerTitle: 'Layer 5 · A Snow-Night Polaroid',
    question: 'One minute before midnight chimes, you snap a single Polaroid to keep forever—what is in the frame?',
    subtitle: 'The moment you freeze reveals what you hold dearest in life',
    options: {
      l5_a: {
        text: 'Everyone clinking glasses and laughing around the table, slightly motion-blurred and full of life',
        psychologyHint: 'Present-Moment Spirit: Perfection doesn’t matter—real laughter and warmth right now are priceless.',
        ornamentName: 'Festive Clink',
      },
      l5_b: {
        text: 'Snowflakes settling softly on pine tips and windowsills, quiet enough to hear the snow fall',
        psychologyHint: 'Poetic Observer: Even amidst noise, you cherish stillness and the beauty of quiet space.',
        ornamentName: 'Snow Globe',
      },
      l5_c: {
        text: 'Two pairs of knit socks beside a crackling fireplace and two steaming mugs of cocoa',
        psychologyHint: 'Deep Devotion: You prize unhurried, heartfelt one-on-one connection and peace.',
        ornamentName: 'Hearth Candles',
      },
      l5_d: {
        text: 'A silly peace-sign selfie wearing oversized reindeer antlers and grinning at the camera',
        psychologyHint: 'Soul of the Party: Wherever you go, boredom disappears—you turn everyday life into play.',
        ornamentName: 'Reindeer Antlers',
      },
    },
  },
  l6: {
    layerTitle: 'Layer 6 · Starlight Steps to the Summit',
    question: 'Almost at the tree top! If Santa could pack one blessing into your New Year, which would you choose?',
    subtitle: 'Your final guiding star at the crown—choose it and meet at the summit',
    options: {
      l6_a: {
        text: '“Ease & Peace” — less overthinking, and deep, restful sleep every single night',
        psychologyHint: 'Inner Harmony: Protecting your calm and loving yourself gently is your clearest wisdom.',
        ornamentName: 'Peace Star',
      },
      l6_b: {
        text: '“Freedom & Wild Horizons” — chasing new winds and bravely trying what you’ve never tried',
        psychologyHint: 'Fearless Voyager: The world is vast, and your curiosity refuses to stand still.',
        ornamentName: 'Compass Star',
      },
      l6_c: {
        text: '“Reunion & Warmth” — family and dear friends close by, days growing ever brighter',
        psychologyHint: 'Wholehearted Guardian: Love given and received is your truest strength.',
        ornamentName: 'Crimson Bow',
      },
      l6_d: {
        text: '“Luck & Serendipity” — opening life’s surprise box and catching every unexpected wonder',
        psychologyHint: 'Lucky Magic: Stay light and curious, and good fortune naturally gravitates toward you.',
        ornamentName: 'Clover Magic Star',
      },
    },
  },
}

const EN_EASTER_EGGS: Record<string, { displayName: string; badge: string; secretMessage: string }> = {
  mom: {
    displayName: 'Mom',
    badge: 'Warmest Harbor',
    secretMessage:
      'Mom, thank you for keeping home so warm all year long. Merry Christmas! Wishing you less worry, endless smiles, and good health above all.',
  },
  dad: {
    displayName: 'Dad',
    badge: 'Steadiest Pillar',
    secretMessage:
      'Merry Christmas, Dad! I don’t say it often, but I’m always grateful for your quiet support. Remember to rest well and don’t stay up too late!',
  },
  bestie: {
    displayName: 'Bestie',
    badge: 'Partner in Crime',
    secretMessage:
      'Thanks for sticking by me through another year! Here’s to more great food and unforgettable trips next year—Merry Christmas!',
  },
}

export function getLocalizedConfig(lang: Language): ChristmasSiteConfig {
  if (lang === 'zh') return christmasConfig

  return {
    ...christmasConfig,
    welcomeTitle: 'Climb This Starlight Tree — I’ll Meet You at the Top',
    welcomeLetter:
      'This Christmas, I made a 6-layer starlight tree just for you. Look up from beneath the boughs: at every layer, follow your intuition and pick a festive moment—a bespoke 3D ornament will light up on the branches. I’ll be waiting beside the crown star to send our wishes up with Santa!',
    hostWish:
      'May the coming year bring peace, bright eyes, and warm reunions filled with laughter!',
    defaultGiftMessage:
      'May tonight’s falling snow and golden stardust carry every bit of luck and gentleness your way. Merry Christmas—stay joyful and free!',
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
          `${host} sealed a velvet winter letter for you. Tap the golden wax seal to illuminate our flowing 3D Christmas tree.`,
        tapSealHint: 'Tap the golden wax seal to open ✦',
        openBtn: 'Break Wax Seal & Open',
        letterOpenedBadge: 'Wax Seal Opened · Winter Letter',
        nameLabel: 'What should we call you? (engraved on your starlight plaque)',
        namePlaceholder: 'Enter your name or nickname...',
        startBtn: 'Light Up My Tree',
      },
      climb: {
        fullViewBadge: 'Full 3D Tree View',
        layerBadge: (cur, total) => `Climbing · Layer ${cur} / ${total}`,
        fullViewSub: 'Drag to spin 360° & admire every ornament',
        climbingSub: (guest) => `${guest} is ascending—every choice hangs a 3D ornament`,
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
        eyebrow: 'REACHED THE TREE TOP · 2026',
        title: 'You Reached the Summit!',
        subtitle: (host) =>
          `${host} is already waiting beside the crown star as a gingerbread pal. Pick your festive look & aura, then hang your wish into the night sky.`,
        stageTitle: 'Summit Rendezvous',
        hostBellBadge: (host) => `${host} · Gold Bell`,
        colorLabel: 'Starlight Aura',
        accessoryLabel: 'Gingerbread Look',
        wishLabel: 'Write your Christmas wish—Santa’s sleigh will carry it to light up the tree:',
        wishPlaceholder: 'Write your New Year / Christmas wish (up to 80 chars)...',
        quickWishes: [
          'Wishing peace, health, and warm reunions in the new year!',
          'May next year bring good fortune, joy, and zero worries!',
          'Ready to explore new places—fearless, bright, and free!',
        ],
        shareLabel: 'Hang my wish as a glowing star on our shared Christmas tree',
        shareSub: 'Uncheck to keep your wish private to yourself',
        summonBtn: 'Send Wish & Summon Santa',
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
        zodiacOnHint: '♈ Morphed into the 360° 12-Zodiac Celestial Dome—drag to find your sign',
        zodiacOffHint: '🎄 Starlight gathered back into your Christmas tree',
        celebrationHint: '✨ Aurora wave cascade & winter snowfall activated!',
        shakeEnabledHint: '✨ Shake-to-celebrate enabled—shake your phone for aurora waves!',
        sharedOnHint: (count) => `✨ Showing ${count} shared wish stars (tap again to hide)`,
        sharedOffHint: '🎄 Shared wishes hidden — enjoying your pure Christmas tree',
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
        `${host} 在雪夜里为你封存了一封绯红丝绒来信，轻触金色火漆启封，点亮只属于我们的流光圣诞树。`,
      tapSealHint: '轻触金色火漆印启封 ✦',
      openBtn: '轻启金色火漆来信',
      letterOpenedBadge: '火漆已启封 · 冬夜来信',
      nameLabel: '怎么称呼你？（将镌刻在你的圣诞树星光铭牌上）',
      namePlaceholder: '输入你的名字或昵称...',
      startBtn: '开始点亮我的圣诞树',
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
      eyebrow: 'REACHED THE TREE TOP · 2026',
      title: '你终于爬到树顶啦！',
      subtitle: (host) =>
        `${host} 早就化作圣诞姜饼人在树顶星冠旁等你。挑一个喜欢的配饰与专属星光，把你的心愿挂上漫天星空吧。`,
      stageTitle: '树顶之约',
      hostBellBadge: (host) => `${host} · 金色小铃铛`,
      colorLabel: '专属星光色',
      accessoryLabel: '姜饼人造型',
      wishLabel: '写下你的圣诞愿望，星光雪橇将带它点亮整棵树：',
      wishPlaceholder: '写下你的新年/圣诞愿望（80 字以内）...',
      quickWishes: [
        '希望新的一年平安健康，常和重要的人见面！',
        '希望明年暴富暴美，烦恼通通清零！',
        '想去更多没去过的地方，自在又勇敢！',
      ],
      shareLabel: '把我的愿望化作一颗星星，挂到大家的共享圣诞树上',
      shareSub: '取消勾选则仅自己可见，不会公开展示',
      summonBtn: '挂上心愿，召唤星光雪橇',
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
