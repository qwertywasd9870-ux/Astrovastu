export type Post = {
  slug: string;
  title: string;
  description: string;
  category: "Vastu" | "Astrology";
  readMinutes: number;
  date: string; // ISO
  keywords: string[];
  sections: { heading: string; paragraphs: string[] }[];
};

export const POSTS: Post[] = [
  {
    slug: "vastu-tips-for-home-in-vadodara",
    title: "Vastu Tips for Your Home in Vadodara: A Practical Starter Guide",
    description:
      "Simple, practical Vastu Shastra tips for Vadodara homes and apartments: entrance, living room, kitchen, bedroom and pooja room, explained clearly.",
    category: "Vastu",
    readMinutes: 5,
    date: "2025-11-04",
    keywords: ["vastu tips for home", "vastu expert in Vadodara", "vastu for flat in Vadodara"],
    sections: [
      {
        heading: "Start with the entrance",
        paragraphs: [
          "In Vastu Shastra, the main door is the mouth of the house; it is where energy, and opportunity, enters. Keep it well lit, clean and free from clutter. A name plate, a simple toran and a tidy shoe rack outside go a long way.",
          "In most Vadodara apartments you cannot change the door direction, and that is fine. Focus on what you can control: lighting, cleanliness, a working doorbell and an uncluttered threshold.",
        ],
      },
      {
        heading: "Living room and open spaces",
        paragraphs: [
          "The north, north-east and east zones suit living areas because they receive gentle morning light. Place heavier furniture along the south and west walls, and keep the centre of the room open.",
          "Avoid dark, heavy curtains over the east-facing windows. Let natural light in as early as possible.",
        ],
      },
      {
        heading: "Kitchen, bedroom and pooja room",
        paragraphs: [
          "The south-east is the zone of Agni (fire), which is why it is the preferred location for the kitchen. The cook ideally faces east while cooking.",
          "The south-west suits the master bedroom, with the bed head towards the south or west. The north-east is the ideal place for the pooja room, kept light and clean.",
        ],
      },
      {
        heading: "Small corrections that help",
        paragraphs: [
          "Repair leaking taps, remove broken clocks and unused items, and keep the north-east of your home clutter-free. These are low-cost steps you can start today.",
          "Every home is different. For advice tailored to your floor plan and your family's birth charts, a personal consultation is the best step.",
        ],
      },
    ],
  },
  {
    slug: "main-entrance-direction-vastu",
    title: "Main Entrance Direction in Vastu: What Each Direction Means",
    description:
      "Which main door direction is best according to Vastu? Understand north, east, south and west-facing entrances and simple remedies if your door faces a challenging direction.",
    category: "Vastu",
    readMinutes: 4,
    date: "2025-11-18",
    keywords: ["main door vastu", "east facing house vastu", "vastu consultant Vadodara"],
    sections: [
      {
        heading: "North and east facing entrances",
        paragraphs: [
          "North is the direction of Kubera, associated with prosperity and opportunity. East is the direction of the rising sun, linked with health, clarity and new beginnings. Both are traditionally considered very favourable for the main entrance.",
        ],
      },
      {
        heading: "West and south facing entrances",
        paragraphs: [
          "A west-facing entrance can be excellent for business owners and for homes where stability and gains are the priority. South-facing entrances are often feared, but Vastu is nuanced: the exact position of the door within the wall (the padas) matters as much as the direction itself.",
        ],
      },
      {
        heading: "If your door direction is not ideal",
        paragraphs: [
          "Do not panic or rush into construction. Simple remedies, such as proper lighting, a clean threshold, auspicious symbols and balanced colours, are the first line of correction.",
          "A consultant can evaluate your exact entrance padas and suggest remedies suited to your home.",
        ],
      },
    ],
  },
  {
    slug: "kitchen-vastu-tips",
    title: "Kitchen Vastu: Layout, Direction and Colours That Work",
    description:
      "Practical kitchen Vastu tips covering the best direction, stove position, sink placement and colours for a harmonious Indian kitchen.",
    category: "Vastu",
    readMinutes: 4,
    date: "2025-12-02",
    keywords: ["kitchen vastu", "stove direction vastu", "vastu tips for kitchen"],
    sections: [
      {
        heading: "The ideal location",
        paragraphs: [
          "The south-east corner, ruled by Agni, is the best location. If that is not possible, the north-west is the next best choice.",
        ],
      },
      {
        heading: "Stove, sink and storage",
        paragraphs: [
          "Place the stove so the cook faces east. Keep the sink (water) and stove (fire) apart: they are opposing elements, so avoid placing them side by side. Store heavy grains and appliances along the south or west wall.",
        ],
      },
      {
        heading: "Colours and finishing",
        paragraphs: [
          "Soft yellows, oranges, cream and light greens suit kitchens. Avoid dark black counters in large areas, and keep the space ventilated, with a window on the east wall if possible.",
        ],
      },
    ],
  },
  {
    slug: "vastu-for-shop-and-office",
    title: "Vastu for Shop and Office: Boost Focus and Footfall",
    description:
      "Business Vastu tips for shops, offices and clinics: owner's seating, cash counter, entrance and layout guidance for growing businesses.",
    category: "Vastu",
    readMinutes: 5,
    date: "2026-01-10",
    keywords: ["business vastu", "shop vastu Vadodara", "office vastu tips"],
    sections: [
      {
        heading: "The owner's seat",
        paragraphs: [
          "The owner or decision-maker should ideally sit in the south-west of the space, facing north or east, with a solid wall behind. This supports stability, authority and clear thinking.",
        ],
      },
      {
        heading: "Cash counter and finances",
        paragraphs: [
          "Place the cash box or locker in the north, the zone of Kubera, so it opens towards the north. Avoid placing it under a beam or in a cluttered corner.",
        ],
      },
      {
        heading: "Entrance and display",
        paragraphs: [
          "A clean, bright entrance is non-negotiable. Display your best products in the north-east or east, and keep the north-east free of heavy storage.",
          "For a detailed study of your shop or office plan, our Business Vastu consultation covers layout, seating and practical corrections.",
        ],
      },
    ],
  },
  {
    slug: "janam-kundli-what-it-reveals",
    title: "Janam Kundli: What Your Birth Chart Really Reveals",
    description:
      "Learn what a Janam Kundli (Vedic birth chart) is, what information is needed, and how astrologers read houses, planets and dashas.",
    category: "Astrology",
    readMinutes: 5,
    date: "2026-01-24",
    keywords: ["janam kundli", "astrologer in Vadodara", "birth chart reading"],
    sections: [
      {
        heading: "What is a Janam Kundli?",
        paragraphs: [
          "A Janam Kundli is a map of the sky at the exact moment and place of your birth. It divides the sky into twelve houses, each linked to an area of life, and shows where the nine planets (Navagraha) were positioned.",
        ],
      },
      {
        heading: "What you need to prepare",
        paragraphs: [
          "Your exact date, time and place of birth are essential. Even a few minutes' difference can shift the rising sign (Lagna), which changes the entire chart.",
        ],
      },
      {
        heading: "How it is read",
        paragraphs: [
          "An astrologer studies the strength of planets, their houses and aspects, along with the dasha timeline, which shows which planetary period you are living through. The aim is not prediction for its own sake, but understanding your tendencies and timing.",
        ],
      },
    ],
  },
  {
    slug: "kundli-matching-guna-milan-explained",
    title: "Kundli Matching and Guna Milan Explained Simply",
    description:
      "How does kundli matching work? A clear explanation of the 36-point Guna Milan, Manglik dosha and why compatibility goes beyond points.",
    category: "Astrology",
    readMinutes: 4,
    date: "2026-02-08",
    keywords: ["kundli matching", "guna milan", "manglik dosha"],
    sections: [
      {
        heading: "The 36-point Ashtakoot system",
        paragraphs: [
          "Guna Milan compares eight aspects (kootas) of two charts, including temperament, mental compatibility and health, for a maximum of 36 points. Traditionally, 18 or more is considered acceptable.",
        ],
      },
      {
        heading: "Beyond the score",
        paragraphs: [
          "A good matching also looks at Manglik status, Nadi, the strength of the seventh house and the running dashas of both individuals. A high score does not guarantee harmony, and a lower score does not doom a match.",
        ],
      },
      {
        heading: "Approach it calmly",
        paragraphs: [
          "Matching works best as guidance for informed conversation between families, not as a source of fear. A thoughtful astrologer will explain doshas along with practical, balanced remedies.",
        ],
      },
    ],
  },
];

export const getPost = (slug: string) => POSTS.find((p) => p.slug === slug);
