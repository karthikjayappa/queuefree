import {
  vendors,
  menuCategories,
  menuItems,
  reviews,
  coupons,
  orders,
  generateId,
  generatePickupToken,
  reserveSlot,
  formatSlotLabel,
  type Vendor,
  type MenuCategory,
  type MenuItem,
  type Order,
} from "./store";

const u = (id: string, w = 800, h = 600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`;

interface SeedItem {
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  isVeg?: boolean;
  prepTimeMins?: number;
  tags?: string[];
  bestseller?: boolean;
  available?: boolean;
}

interface SeedCategory {
  name: string;
  items: SeedItem[];
}

interface SeedVendor {
  slug: string;
  storeName: string;
  description: string;
  category: Vendor["category"];
  address: string;
  logoUrl: string;
  bannerUrl: string;
  rating: number;
  totalReviews: number;
  avgPrepTimeMins: number;
  isOpen: boolean;
  tags: string[];
  priceForTwo: number;
  opensAt?: string;
  isVegOnly?: boolean;
  isFeatured?: boolean;
  menu: SeedCategory[];
}

const seedVendors: SeedVendor[] = [
  {
    slug: "annapurna-canteen",
    storeName: "Annapurna Canteen",
    description:
      "VIT Pune's most-loved campus canteen — South Indian breakfasts, North Indian thalis, and the famous masala chai.",
    category: "CANTEEN",
    address: "VIT Pune, Bibwewadi, Pune",
    logoUrl: u("1546069901-ba9599a7e63c", 200, 200),
    bannerUrl: u("1567188040759-fb8a883dc6d8", 1600, 600),
    rating: 4.7,
    totalReviews: 2143,
    avgPrepTimeMins: 8,
    isOpen: true,
    tags: ["South Indian", "Thali", "Snacks", "Chai"],
    priceForTwo: 180,
    opensAt: "8:00 AM",
    isVegOnly: true,
    isFeatured: true,
    menu: [
      {
        name: "Breakfast Specials",
        items: [
          {
            name: "Masala Dosa",
            description:
              "Crispy golden dosa filled with spiced potato masala, served with sambar and three chutneys.",
            price: 80,
            imageUrl: u("1668236543090-82eba5ee5976"),
            bestseller: true,
            tags: ["bestseller"],
          },
          {
            name: "Idli Sambar (3 pcs)",
            description:
              "Soft steamed rice cakes with hot sambar and coconut chutney.",
            price: 60,
            imageUrl: u("1589301760014-d929f3979dbc"),
          },
          {
            name: "Poha",
            description:
              "Maharashtrian flattened rice tempered with mustard, curry leaves, peanuts and lemon.",
            price: 50,
            imageUrl: u("1604908176997-125f25cc6f3d"),
          },
          {
            name: "Vada Pav",
            description:
              "Pune classic — spicy potato fritter in a soft pav with green and dry garlic chutney.",
            price: 35,
            imageUrl: u("1606491956689-2ea866880c84"),
            bestseller: true,
          },
        ],
      },
      {
        name: "Thalis & Mains",
        items: [
          {
            name: "Veg Thali",
            description:
              "Two sabzis, dal, rice, four phulkas, salad, papad and a sweet of the day.",
            price: 130,
            imageUrl: u("1631452180519-c014fe946bc7"),
            bestseller: true,
          },
          {
            name: "Rajma Chawal",
            description:
              "Slow-cooked Punjabi rajma with steamed basmati rice and a wedge of onion.",
            price: 90,
            imageUrl: u("1567188040759-fb8a883dc6d8"),
          },
          {
            name: "Paneer Butter Masala + Roti",
            description:
              "Cubes of paneer in a rich tomato butter gravy, served with two phulkas.",
            price: 140,
            imageUrl: u("1631452180775-50300dd13b56"),
          },
        ],
      },
      {
        name: "Snacks & Chai",
        items: [
          {
            name: "Cutting Chai",
            description:
              "Strong Maharashtrian masala chai brewed fresh in small batches.",
            price: 15,
            imageUrl: u("1571934811356-5cc061b6821f"),
          },
          {
            name: "Samosa (2 pcs)",
            description:
              "Crispy flaky samosas with imli and green chutney.",
            price: 30,
            imageUrl: u("1601050690597-df0568f70950"),
          },
          {
            name: "Maggi Masala",
            description:
              "Hostel-style Maggi with butter, onions, capsicum and a dash of extra masala.",
            price: 55,
            imageUrl: u("1612927601601-6638404737ce"),
          },
        ],
      },
    ],
  },
  {
    slug: "biryani-by-billu",
    storeName: "Biryani by Billu",
    description:
      "Hyderabadi dum biryani made the way Billu Bhai's grandmother taught him. Slow-cooked, layered, legendary.",
    category: "TAKEAWAY",
    address: "Phoenix Marketcity Food Street, Hyderabad",
    logoUrl: u("1565299624946-b28f40a0ae38", 200, 200),
    bannerUrl: u("1563379091339-03b21ab4a4f8", 1600, 600),
    rating: 4.8,
    totalReviews: 5821,
    avgPrepTimeMins: 18,
    isOpen: true,
    tags: ["Biryani", "Hyderabadi", "Mughlai"],
    priceForTwo: 480,
    opensAt: "11:30 AM",
    isFeatured: true,
    menu: [
      {
        name: "Signature Biryanis",
        items: [
          {
            name: "Hyderabadi Chicken Dum Biryani",
            description:
              "Long-grain basmati layered with marinated chicken, mint, fried onions and saffron. Slow-dummed for 45 minutes.",
            price: 280,
            imageUrl: u("1633945274405-b6c8069047b0"),
            isVeg: false,
            bestseller: true,
            tags: ["spicy", "bestseller"],
            prepTimeMins: 18,
          },
          {
            name: "Mutton Biryani (Bone-in)",
            description:
              "Tender mutton pieces with khada masala, slow cooked in basmati and ghee. Served with mirchi-ka-salan and raita.",
            price: 360,
            imageUrl: u("1599487488170-d11ec9c172f0"),
            isVeg: false,
            bestseller: true,
            prepTimeMins: 22,
          },
          {
            name: "Veg Dum Biryani",
            description:
              "Mixed vegetables and paneer dum-cooked with biryani masala, kewra and rose water.",
            price: 220,
            imageUrl: u("1596797038530-2c107229654b"),
            isVeg: true,
          },
          {
            name: "Egg Biryani",
            description:
              "Boiled eggs, basmati and Hyderabadi spice. Comforting and quick.",
            price: 200,
            imageUrl: u("1589302168068-964664d93dc0"),
            isVeg: false,
          },
        ],
      },
      {
        name: "Sides & Kebabs",
        items: [
          {
            name: "Chicken 65",
            description:
              "Crispy fried chicken tossed in curry leaves, ginger and a fiery red chilli marinade.",
            price: 220,
            imageUrl: u("1599487488170-d11ec9c172f0"),
            isVeg: false,
            tags: ["spicy"],
          },
          {
            name: "Mirchi-ka-Salan",
            description:
              "Long green chillies in a peanut, sesame and tamarind gravy. The Hyderabadi biryani's best friend.",
            price: 80,
            imageUrl: u("1631452180519-c014fe946bc7"),
            isVeg: true,
          },
          {
            name: "Boondi Raita",
            description:
              "Cool yogurt with crispy boondi, cumin and a hint of black salt.",
            price: 60,
            imageUrl: u("1571877227200-a0d98ea607e9"),
            isVeg: true,
          },
        ],
      },
      {
        name: "Desserts",
        items: [
          {
            name: "Double-ka-Meetha",
            description:
              "Hyderabadi bread pudding soaked in saffron-cardamom milk syrup, topped with slivered almonds.",
            price: 90,
            imageUrl: u("1571115332105-d343e7a8a7f7"),
            isVeg: true,
          },
          {
            name: "Qubani-ka-Meetha",
            description:
              "Stewed apricots with a scoop of vanilla ice cream.",
            price: 110,
            imageUrl: u("1488477181946-6428a0291777"),
            isVeg: true,
          },
        ],
      },
    ],
  },
  {
    slug: "third-wave-coffee",
    storeName: "Third Wave Coffee Co.",
    description:
      "Single-origin coffee from Indian estates, slow-pour ritual, soundtrack of indie afternoons.",
    category: "CAFE",
    address: "Indiranagar 100ft Road, Bengaluru",
    logoUrl: u("1495474472287-4d71bcdd2085", 200, 200),
    bannerUrl: u("1453614512568-c4024d13c247", 1600, 600),
    rating: 4.6,
    totalReviews: 1287,
    avgPrepTimeMins: 6,
    isOpen: true,
    tags: ["Coffee", "Sandwiches", "Bakes"],
    priceForTwo: 380,
    opensAt: "7:00 AM",
    isVegOnly: true,
    isFeatured: true,
    menu: [
      {
        name: "Coffee Bar",
        items: [
          {
            name: "Single Origin Pour Over (Chikmagalur)",
            description:
              "Bright, floral, with notes of jasmine and stone fruit. Brewed slowly to order.",
            price: 220,
            imageUrl: u("1497935586351-b67a49e012bf"),
            bestseller: true,
            prepTimeMins: 7,
          },
          {
            name: "Iced Spanish Latte",
            description:
              "Double shot, condensed milk, cold milk over a tower of ice. Sweet and silky.",
            price: 240,
            imageUrl: u("1461023058943-07fcbe16d735"),
            bestseller: true,
          },
          {
            name: "Cortado",
            description:
              "Equal parts espresso and warm milk in a 4oz glass.",
            price: 180,
            imageUrl: u("1517701604599-bb29b565090c"),
          },
          {
            name: "Filter Coffee",
            description:
              "South Indian style — chicory blend, hot frothy milk, served in a tumbler-davara.",
            price: 90,
            imageUrl: u("1442550528053-c431ecb55509"),
          },
        ],
      },
      {
        name: "All-Day Plates",
        items: [
          {
            name: "Avocado Toast",
            description:
              "Sourdough, smashed avocado, chilli flakes, sumac, lemon, microgreens.",
            price: 320,
            imageUrl: u("1541592106381-b31e9677c0e5"),
          },
          {
            name: "Bombay Chilli Cheese Toast",
            description:
              "Cheddar, jalapeños, onion, coriander, lime mayo, on grilled milk bread.",
            price: 240,
            imageUrl: u("1528735602780-2552fd46c7af"),
            bestseller: true,
          },
        ],
      },
      {
        name: "Bakes",
        items: [
          {
            name: "Chocolate Babka",
            description:
              "Slow-fermented brioche layered with dark chocolate ganache.",
            price: 180,
            imageUrl: u("1486427944299-d1955d23e34d"),
          },
          {
            name: "Cinnamon Roll",
            description:
              "Warm pull-apart cinnamon roll with cream cheese glaze.",
            price: 160,
            imageUrl: u("1509365465985-25d11c17e812"),
          },
        ],
      },
    ],
  },
  {
    slug: "monginis-corner",
    storeName: "Monginis Corner",
    description:
      "Neighbourhood bakery doing fresh-baked cakes, puffs and the unbeatable cream rolls since 1987.",
    category: "BAKERY",
    address: "Linking Road, Bandra West, Mumbai",
    logoUrl: u("1486427944299-d1955d23e34d", 200, 200),
    bannerUrl: u("1486427944299-d1955d23e34d", 1600, 600),
    rating: 4.5,
    totalReviews: 932,
    avgPrepTimeMins: 5,
    isOpen: true,
    tags: ["Cakes", "Puffs", "Pastries"],
    priceForTwo: 250,
    opensAt: "9:00 AM",
    isVegOnly: false,
    menu: [
      {
        name: "Cakes",
        items: [
          {
            name: "Black Forest Pastry",
            description:
              "Chocolate sponge layered with whipped cream, kirsch-soaked cherries and dark chocolate shavings.",
            price: 70,
            imageUrl: u("1565958011703-44f9829ba187"),
            isVeg: true,
            bestseller: true,
          },
          {
            name: "Pineapple Pastry",
            description:
              "Soft vanilla sponge, vanilla cream, candied pineapple.",
            price: 60,
            imageUrl: u("1488477181946-6428a0291777"),
            isVeg: true,
          },
          {
            name: "Rich Chocolate Truffle (500g)",
            description:
              "Two layers of chocolate ganache between moist chocolate sponge.",
            price: 480,
            imageUrl: u("1606312619070-d48b4c652a52"),
            isVeg: true,
            prepTimeMins: 8,
          },
        ],
      },
      {
        name: "Puffs & Patties",
        items: [
          {
            name: "Veg Puff",
            description:
              "Flaky puff pastry filled with curried potato peas mash.",
            price: 35,
            imageUrl: u("1601050690597-df0568f70950"),
            isVeg: true,
            bestseller: true,
          },
          {
            name: "Chicken Patty",
            description:
              "Buttery shortcrust filled with peppery minced chicken.",
            price: 55,
            imageUrl: u("1565958011703-44f9829ba187"),
            isVeg: false,
          },
          {
            name: "Cream Roll",
            description:
              "Crisp cone of pastry, vanilla diplomat cream piped to order.",
            price: 40,
            imageUrl: u("1486427944299-d1955d23e34d"),
            isVeg: true,
          },
        ],
      },
    ],
  },
  {
    slug: "campus-court",
    storeName: "Campus Food Court",
    description:
      "5 kitchens under one roof — North Indian, Chinese, South Indian, Italian, and the famous chaat counter.",
    category: "FOOD_COURT",
    address: "IT Park, Hinjewadi Phase 2, Pune",
    logoUrl: u("1555396273-367ea4eb4db5", 200, 200),
    bannerUrl: u("1504674900247-0877df9cc836", 1600, 600),
    rating: 4.4,
    totalReviews: 1864,
    avgPrepTimeMins: 12,
    isOpen: true,
    tags: ["Multi-cuisine", "Quick bites", "Chinese"],
    priceForTwo: 300,
    opensAt: "10:00 AM",
    isFeatured: true,
    menu: [
      {
        name: "Indo-Chinese",
        items: [
          {
            name: "Veg Hakka Noodles",
            description:
              "Wok-tossed noodles with cabbage, capsicum, spring onion and dark soy.",
            price: 150,
            imageUrl: u("1568901346375-23c9450c58cd"),
            isVeg: true,
            bestseller: true,
          },
          {
            name: "Chilli Chicken (dry)",
            description:
              "Crispy chicken tossed with capsicum, onion and a hot-sweet sauce. Punjabi style.",
            price: 220,
            imageUrl: u("1559847844-5315695dadae"),
            isVeg: false,
            bestseller: true,
          },
          {
            name: "Schezwan Fried Rice",
            description:
              "Spicy red Schezwan fried rice with veggies and a fried egg on top (optional).",
            price: 170,
            imageUrl: u("1603133872878-684f208fb84b"),
            isVeg: true,
          },
        ],
      },
      {
        name: "Chaat Counter",
        items: [
          {
            name: "Pani Puri (8 pcs)",
            description:
              "Crispy puris with tangy mint-coriander pani, sweet tamarind, chana and potato.",
            price: 60,
            imageUrl: u("1606491956689-2ea866880c84"),
            isVeg: true,
            bestseller: true,
          },
          {
            name: "Sev Puri",
            description:
              "Flat puris loaded with chutneys, onion, tomato, sev and pomegranate.",
            price: 80,
            imageUrl: u("1606491956689-2ea866880c84"),
            isVeg: true,
          },
          {
            name: "Dahi Puri",
            description:
              "Cool yogurt, chutneys, sev, on crisp puris.",
            price: 90,
            imageUrl: u("1606491956689-2ea866880c84"),
            isVeg: true,
          },
        ],
      },
      {
        name: "Italian",
        items: [
          {
            name: "Margherita Pizza (9-inch)",
            description:
              "Hand-stretched dough, San Marzano tomato, fresh mozzarella, basil.",
            price: 240,
            imageUrl: u("1565299624946-b28f40a0ae38"),
            isVeg: true,
          },
          {
            name: "Penne Arrabbiata",
            description:
              "Penne in a fiery garlic-tomato sauce with chilli flakes and parsley.",
            price: 220,
            imageUrl: u("1473093295043-cdd812d0e601"),
            isVeg: true,
          },
        ],
      },
    ],
  },
  {
    slug: "sharmas-paratha-house",
    storeName: "Sharma's Paratha House",
    description:
      "Old Delhi-style stuffed parathas, hand-rolled and tawa-fresh. Pickle, dahi, white butter on the side.",
    category: "TAKEAWAY",
    address: "Connaught Place Inner Circle, New Delhi",
    logoUrl: u("1631452180775-50300dd13b56", 200, 200),
    bannerUrl: u("1631452180775-50300dd13b56", 1600, 600),
    rating: 4.5,
    totalReviews: 1456,
    avgPrepTimeMins: 10,
    isOpen: false,
    tags: ["Parathas", "North Indian", "Breakfast"],
    priceForTwo: 220,
    opensAt: "Tomorrow 7:00 AM",
    isVegOnly: true,
    menu: [
      {
        name: "Stuffed Parathas",
        items: [
          {
            name: "Aloo Paratha",
            description:
              "Whole wheat paratha stuffed with spiced potato, served with achar and white butter.",
            price: 80,
            imageUrl: u("1631452180775-50300dd13b56"),
            bestseller: true,
          },
          {
            name: "Paneer Paratha",
            description:
              "Soft paneer stuffing with green chilli and coriander.",
            price: 100,
            imageUrl: u("1631452180775-50300dd13b56"),
          },
          {
            name: "Gobi Paratha",
            description:
              "Grated cauliflower spiced with ajwain and red chilli.",
            price: 90,
            imageUrl: u("1631452180775-50300dd13b56"),
          },
          {
            name: "Mooli Paratha",
            description:
              "Winter classic — radish, ginger, green chilli.",
            price: 80,
            imageUrl: u("1631452180775-50300dd13b56"),
          },
        ],
      },
      {
        name: "Sides",
        items: [
          {
            name: "Lassi (Sweet)",
            description:
              "Thick chilled lassi topped with malai and a pinch of cardamom.",
            price: 70,
            imageUrl: u("1571877227200-a0d98ea607e9"),
          },
          {
            name: "Boondi Raita",
            description:
              "Cool yogurt with crispy boondi, cumin.",
            price: 50,
            imageUrl: u("1571877227200-a0d98ea607e9"),
          },
        ],
      },
    ],
  },
];

const seedReviewsByVendor: Record<
  string,
  { customerName: string; rating: number; comment: string; daysAgo: number }[]
> = {
  "annapurna-canteen": [
    {
      customerName: "Priya Sharma",
      rating: 5,
      comment:
        "Pre-ordered breakfast every day this semester. Walk in, scan, eat. Saves me a full hour every week.",
      daysAgo: 2,
    },
    {
      customerName: "Rohan M.",
      rating: 5,
      comment:
        "The masala dosa is just like home. And no waiting in the lunch line — total game-changer.",
      daysAgo: 4,
    },
    {
      customerName: "Aisha K.",
      rating: 4,
      comment:
        "Vada pav is excellent. Sometimes the chai runs out by 11 — order early!",
      daysAgo: 8,
    },
  ],
  "biryani-by-billu": [
    {
      customerName: "Karan T.",
      rating: 5,
      comment:
        "Best mutton biryani in Hyderabad, hands down. The mirchi-ka-salan elevates it to another level.",
      daysAgo: 1,
    },
    {
      customerName: "Sneha R.",
      rating: 5,
      comment:
        "Ordered for an office lunch — 12 biryanis ready exactly on time, packed beautifully.",
      daysAgo: 6,
    },
    {
      customerName: "Vikram P.",
      rating: 4,
      comment:
        "Spice level is real. Ask for medium if you can't handle Hyderabadi heat.",
      daysAgo: 10,
    },
  ],
  "third-wave-coffee": [
    {
      customerName: "Meera J.",
      rating: 5,
      comment:
        "The Chikmagalur pour over is the highlight of my morning. Pre-order means no queue at 9am rush.",
      daysAgo: 3,
    },
    {
      customerName: "Arjun M.",
      rating: 5,
      comment:
        "Bombay chilli cheese toast + iced spanish latte. The combination should be illegal.",
      daysAgo: 5,
    },
  ],
  "monginis-corner": [
    {
      customerName: "Anjali D.",
      rating: 4,
      comment:
        "The cream rolls are nostalgia in a bite. Fresh and not overly sweet.",
      daysAgo: 7,
    },
  ],
  "campus-court": [
    {
      customerName: "Devansh G.",
      rating: 5,
      comment:
        "Pani puri ready when I reach. The chaat counter aunty even remembers my chutney preference.",
      daysAgo: 2,
    },
    {
      customerName: "Riya S.",
      rating: 4,
      comment:
        "Great variety. The Hakka noodles and pizza are surprisingly both excellent.",
      daysAgo: 9,
    },
  ],
  "sharmas-paratha-house": [
    {
      customerName: "Tarun B.",
      rating: 5,
      comment:
        "Aloo paratha + lassi at 8am. Picked up in 30 seconds. This is how Delhi breakfast should work.",
      daysAgo: 4,
    },
  ],
};

const couponSeed: import("./store").Coupon[] = [
  {
    code: "COLLEGE30",
    discountType: "FLAT",
    discountValue: 30,
    minOrder: 100,
    description: "₹30 off on orders above ₹100 for college canteens",
  },
  {
    code: "WELCOME50",
    discountType: "FLAT",
    discountValue: 50,
    minOrder: 200,
    description: "₹50 off your first order above ₹200",
  },
  {
    code: "QUEUEFREE10",
    discountType: "PERCENT",
    discountValue: 10,
    minOrder: 150,
    maxDiscount: 100,
    description: "10% off, max ₹100 discount",
  },
];

let seeded = false;

export function seed(): void {
  if (seeded) return;
  seeded = true;

  for (const sv of seedVendors) {
    const vendor: Vendor = {
      id: generateId("vnd"),
      slug: sv.slug,
      storeName: sv.storeName,
      description: sv.description,
      category: sv.category,
      address: sv.address,
      logoUrl: sv.logoUrl,
      bannerUrl: sv.bannerUrl,
      rating: sv.rating,
      totalReviews: sv.totalReviews,
      avgPrepTimeMins: sv.avgPrepTimeMins,
      isOpen: sv.isOpen,
      tags: sv.tags,
      priceForTwo: sv.priceForTwo,
      opensAt: sv.opensAt,
      isVegOnly: sv.isVegOnly ?? false,
      isFeatured: sv.isFeatured ?? false,
    };
    vendors.push(vendor);

    sv.menu.forEach((cat, ci) => {
      const category: MenuCategory = {
        id: generateId("cat"),
        vendorId: vendor.id,
        name: cat.name,
        sortOrder: ci,
      };
      menuCategories.push(category);

      cat.items.forEach((it) => {
        const item: MenuItem = {
          id: generateId("itm"),
          vendorId: vendor.id,
          categoryId: category.id,
          name: it.name,
          description: it.description,
          price: it.price,
          imageUrl: it.imageUrl,
          isAvailable: it.available !== false,
          isVeg: it.isVeg !== false,
          prepTimeMins: it.prepTimeMins ?? 8,
          tags: it.tags ?? [],
          bestseller: it.bestseller ?? false,
        };
        menuItems.push(item);
      });
    });

    const vendorReviews = seedReviewsByVendor[sv.slug] ?? [];
    for (const r of vendorReviews) {
      reviews.push({
        id: generateId("rev"),
        vendorId: vendor.id,
        orderId: generateId("ord"),
        customerName: r.customerName,
        rating: r.rating,
        comment: r.comment,
        createdAt: new Date(
          Date.now() - r.daysAgo * 24 * 60 * 60 * 1000,
        ).toISOString(),
      });
    }
  }

  coupons.push(...couponSeed);

  seedDemoOrders();
}

function seedDemoOrders(): void {
  const today = new Date();
  const dateKey = today.toISOString().slice(0, 10);
  const customer = "Priya Sharma";

  const annapurna = vendors.find((v) => v.slug === "annapurna-canteen");
  const billu = vendors.find((v) => v.slug === "biryani-by-billu");
  const cafe = vendors.find((v) => v.slug === "third-wave-coffee");

  const buildOrder = (
    vendor: Vendor,
    itemNames: string[],
    status: Order["status"],
    minutesAgo: number,
    slotMinutesFromNow: number,
    customerName = customer,
  ): Order | null => {
    const items = itemNames
      .map((n) => menuItems.find((m) => m.vendorId === vendor.id && m.name === n))
      .filter((x): x is MenuItem => !!x);
    if (items.length === 0) return null;

    const subtotal = items.reduce((s, it) => s + it.price, 0);
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + tax;

    const slotMs = today.getTime() + slotMinutesFromNow * 60 * 1000;
    const slot = new Date(slotMs);
    const slotTime = `${slot.getHours().toString().padStart(2, "0")}:${slot
      .getMinutes()
      .toString()
      .padStart(2, "0")}`;
    const slotId = generateId("slt");

    reserveSlot(vendor.id, dateKey, slotTime);

    const token = generatePickupToken();
    const order: Order = {
      id: generateId("ord"),
      vendorId: vendor.id,
      vendorName: vendor.storeName,
      vendorAddress: vendor.address,
      vendorLogoUrl: vendor.logoUrl,
      customerName,
      customerPhone: "+91 98765 43210",
      status,
      paymentStatus: status === "CANCELLED" ? "REFUNDED" : "PAID",
      pickupToken: token,
      qrPayload: `queuefree:order:${token}`,
      subtotal,
      discount: 0,
      tax,
      total,
      slotId,
      slotTime,
      slotLabel: formatSlotLabel(slotTime),
      createdAt: new Date(today.getTime() - minutesAgo * 60 * 1000).toISOString(),
      estimatedReadyAt: slot.toISOString(),
      items: items.map((it) => ({
        id: generateId("oit"),
        menuItemId: it.id,
        itemNameSnapshot: it.name,
        quantity: 1,
        unitPrice: it.price,
        imageUrl: it.imageUrl,
        isVeg: it.isVeg,
      })),
    };
    return order;
  };

  if (annapurna) {
    const o = buildOrder(
      annapurna,
      ["Masala Dosa", "Cutting Chai"],
      "READY",
      18,
      4,
      customer,
    );
    if (o) orders.push(o);

    const o2 = buildOrder(
      annapurna,
      ["Vada Pav", "Samosa (2 pcs)"],
      "PREPARING",
      6,
      9,
      "Rohan M.",
    );
    if (o2) orders.push(o2);

    const o3 = buildOrder(
      annapurna,
      ["Veg Thali"],
      "PENDING",
      2,
      30,
      "Aisha K.",
    );
    if (o3) orders.push(o3);

    const o4 = buildOrder(
      annapurna,
      ["Idli Sambar (3 pcs)", "Cutting Chai"],
      "ACCEPTED",
      4,
      18,
      "Devansh G.",
    );
    if (o4) orders.push(o4);

    const oCompleted = buildOrder(
      annapurna,
      ["Poha", "Cutting Chai"],
      "COMPLETED",
      120,
      -90,
      customer,
    );
    if (oCompleted) orders.push(oCompleted);
  }

  if (billu) {
    const o = buildOrder(
      billu,
      ["Hyderabadi Chicken Dum Biryani", "Boondi Raita"],
      "COMPLETED",
      60 * 24,
      -60 * 23,
      customer,
    );
    if (o) orders.push(o);
  }

  if (cafe) {
    const o = buildOrder(
      cafe,
      ["Iced Spanish Latte", "Bombay Chilli Cheese Toast"],
      "READY",
      8,
      2,
      customer,
    );
    if (o) orders.push(o);
  }
}
