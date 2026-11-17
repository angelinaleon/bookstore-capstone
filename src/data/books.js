/**
 * Mock book catalogue. All titles, authors and publishers are fictional.
 *
 * @typedef {Object} Book
 * @property {string}   id
 * @property {string}   title
 * @property {string}   author
 * @property {string}   category           A `Category.id` from categories.js.
 * @property {number}   price              Integer USD cents (1499 === $14.99).
 * @property {number}   rating             0-5, one decimal.
 * @property {number}   reviewCount
 * @property {string}   coverImage         Local path served from /public.
 * @property {string}   description
 * @property {string}   brandOrPublisher
 * @property {string}   deliveryDate       ISO date (YYYY-MM-DD), computed at load: today + delivery days, skipping Sundays.
 * @property {number}   stock              Units available. 0 means out of stock.
 * @property {string[]} tags
 */

/** Returns an ISO date `days` delivery days from today, skipping Sundays. */
function deliveryDateIn(days) {
  const date = new Date()
  let remaining = days
  while (remaining > 0) {
    date.setDate(date.getDate() + 1)
    if (date.getDay() !== 0) remaining -= 1
  }
  const yyyy = date.getFullYear()
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

/** @type {Book[]} */
export const books = [
  // Fiction
  {
    id: 'bk-001',
    title: "The Lantern Keeper's Daughter",
    author: 'Marisol Vega',
    category: 'fiction',
    price: 1599,
    rating: 4.6,
    reviewCount: 1284,
    coverImage: '/images/covers/bk-001.svg',
    description:
      'On a storm-battered island, the last lighthouse keeper’s daughter uncovers letters that rewrite her family’s history and force her to choose between the home she loves and the truth.',
    brandOrPublisher: 'Harbor & Pine Press',
    deliveryDate: deliveryDateIn(3),
    stock: 42,
    tags: ['literary', 'family saga', 'coastal'],
  },
  {
    id: 'bk-002',
    title: 'Salt Roads',
    author: 'Imani Okafor',
    category: 'fiction',
    price: 1799,
    rating: 4.4,
    reviewCount: 862,
    coverImage: '/images/covers/bk-002.svg',
    description:
      'Three generations of women travel the old trade routes of West Africa, carrying recipes, debts and secrets that bind them together across a century.',
    brandOrPublisher: 'Meridian House',
    deliveryDate: deliveryDateIn(4),
    stock: 27,
    tags: ['historical', 'multigenerational', 'award-winner'],
  },
  {
    id: 'bk-003',
    title: 'A Quiet Year in Halloway',
    author: 'Peter Lindqvist',
    category: 'fiction',
    price: 1399,
    rating: 4.1,
    reviewCount: 413,
    coverImage: '/images/covers/bk-003.svg',
    description:
      'A retired schoolteacher spends one year documenting the small dramas of a sleepy village, and slowly realises he is part of the story he is telling.',
    brandOrPublisher: 'Northfold Books',
    deliveryDate: deliveryDateIn(3),
    stock: 18,
    tags: ['contemporary', 'small town', 'character-driven'],
  },

  // Mystery
  {
    id: 'bk-004',
    title: 'The Midnight Ledger',
    author: 'Eleanor Whitcombe',
    category: 'mystery',
    price: 1499,
    rating: 4.7,
    reviewCount: 2150,
    coverImage: '/images/covers/bk-004.svg',
    description:
      'A forensic accountant finds a second set of books in a shuttered bank, each entry pointing to a disappearance nobody ever reported.',
    brandOrPublisher: 'Blackthorn Publishing',
    deliveryDate: deliveryDateIn(2),
    stock: 64,
    tags: ['thriller', 'bestseller', 'financial crime'],
  },
  {
    id: 'bk-005',
    title: 'Dead Air at Cedar Point',
    author: 'Marcus Doyle',
    category: 'mystery',
    price: 1299,
    rating: 4.0,
    reviewCount: 587,
    coverImage: '/images/covers/bk-005.svg',
    description:
      'When a late-night radio host goes silent mid-broadcast, a local deputy has until sunrise to work out who was listening.',
    brandOrPublisher: 'Harbor & Pine Press',
    deliveryDate: deliveryDateIn(3),
    stock: 4,
    tags: ['whodunit', 'small town', 'suspense'],
  },
  {
    id: 'bk-006',
    title: 'The Glass Orchard',
    author: 'Priya Raman',
    category: 'mystery',
    price: 1699,
    rating: 4.5,
    reviewCount: 934,
    coverImage: '/images/covers/bk-006.svg',
    description:
      'An heirloom greenhouse, a missing botanist and a will with one impossible condition draw an insurance investigator into a family who would rather not be found out.',
    brandOrPublisher: 'Meridian House',
    deliveryDate: deliveryDateIn(4),
    stock: 31,
    tags: ['cozy', 'family secrets', 'investigator'],
  },

  // Science Fiction
  {
    id: 'bk-007',
    title: 'Orbit of Forgotten Things',
    author: 'Tomas Reyes',
    category: 'science-fiction',
    price: 1899,
    rating: 4.6,
    reviewCount: 1766,
    coverImage: '/images/covers/bk-007.svg',
    description:
      'A salvage crew recovers a derelict station whose memory banks hold the only record of a colony that Earth swears never existed.',
    brandOrPublisher: 'Starlight Editions',
    deliveryDate: deliveryDateIn(3),
    stock: 52,
    tags: ['space opera', 'first contact', 'bestseller'],
  },
  {
    id: 'bk-008',
    title: 'The Cartographers of Mars',
    author: 'Yuki Hasegawa',
    category: 'science-fiction',
    price: 2099,
    rating: 4.8,
    reviewCount: 2403,
    coverImage: '/images/covers/bk-008.svg',
    description:
      'Two rival survey teams race to map the lowlands of Mars, and discover the terrain is changing in ways no one has modelled.',
    brandOrPublisher: 'Starlight Editions',
    deliveryDate: deliveryDateIn(4),
    stock: 0,
    tags: ['hard sci-fi', 'exploration', 'award-winner'],
  },
  {
    id: 'bk-009',
    title: 'Signal Drift',
    author: 'Nadia Kowalski',
    category: 'science-fiction',
    price: 1599,
    rating: 4.2,
    reviewCount: 640,
    coverImage: '/images/covers/bk-009.svg',
    description:
      'A deep-space communications officer begins receiving messages from her own future, each one asking her to do something harder than the last.',
    brandOrPublisher: 'Northfold Books',
    deliveryDate: deliveryDateIn(3),
    stock: 23,
    tags: ['time loop', 'near future', 'psychological'],
  },

  // Biography
  {
    id: 'bk-010',
    title: 'Hands of Clay: The Life of Ruth Adeyemi',
    author: 'Daniel Foster',
    category: 'biography',
    price: 2199,
    rating: 4.5,
    reviewCount: 718,
    coverImage: '/images/covers/bk-010.svg',
    description:
      'The authorised biography of the ceramicist who turned a one-room studio into a global movement, drawn from decades of letters and interviews.',
    brandOrPublisher: 'Meridian House',
    deliveryDate: deliveryDateIn(5),
    stock: 15,
    tags: ['art', 'memoir-style', 'inspiring'],
  },
  {
    id: 'bk-011',
    title: 'Beyond the Summit',
    author: 'Anna Berglund',
    category: 'biography',
    price: 1899,
    rating: 4.3,
    reviewCount: 529,
    coverImage: '/images/covers/bk-011.svg',
    description:
      'A mountaineer’s honest account of failure, recovery and the expeditions that taught her more about people than peaks.',
    brandOrPublisher: 'Northfold Books',
    deliveryDate: deliveryDateIn(4),
    stock: 36,
    tags: ['adventure', 'resilience', 'sports'],
  },

  // Business
  {
    id: 'bk-012',
    title: 'The Focused Founder',
    author: 'Rachel Kim',
    category: 'business',
    price: 2499,
    rating: 4.4,
    reviewCount: 1342,
    coverImage: '/images/covers/bk-012.svg',
    description:
      'A practical framework for early-stage founders to say no, protect deep work and build a company around a single clear bet.',
    brandOrPublisher: 'Ledgerline Press',
    deliveryDate: deliveryDateIn(2),
    stock: 58,
    tags: ['startups', 'productivity', 'leadership'],
  },
  {
    id: 'bk-013',
    title: 'Small Bets, Big Futures',
    author: 'Omar Haddad',
    category: 'business',
    price: 1999,
    rating: 4.2,
    reviewCount: 781,
    coverImage: '/images/covers/bk-013.svg',
    description:
      'How to test ideas cheaply, learn quickly and compound modest wins into durable growth, with case studies from twenty small companies.',
    brandOrPublisher: 'Ledgerline Press',
    deliveryDate: deliveryDateIn(3),
    stock: 44,
    tags: ['strategy', 'experimentation', 'case studies'],
  },

  // Children
  {
    id: 'bk-014',
    title: 'Pip and the Paper Moon',
    author: 'Lucy Ashworth',
    category: 'children',
    price: 1099,
    rating: 4.9,
    reviewCount: 3012,
    coverImage: '/images/covers/bk-014.svg',
    description:
      'Pip the fox folds a paper moon to light the forest on the darkest night, and learns that small kindnesses travel the farthest.',
    brandOrPublisher: 'Little Acorn Books',
    deliveryDate: deliveryDateIn(2),
    stock: 120,
    tags: ['picture book', 'ages 3-6', 'bedtime'],
  },
  {
    id: 'bk-015',
    title: 'The Dragon Who Hated Mornings',
    author: 'Sam Okoye',
    category: 'children',
    price: 999,
    rating: 4.7,
    reviewCount: 1875,
    coverImage: '/images/covers/bk-015.svg',
    description:
      'Ember the dragon would rather sleep until noon, but when the village needs a hero at dawn, she finds a very grumpy kind of courage.',
    brandOrPublisher: 'Little Acorn Books',
    deliveryDate: deliveryDateIn(2),
    stock: 85,
    tags: ['funny', 'ages 5-8', 'fantasy'],
  },
]

export const getBookById = (id) => books.find((b) => b.id === id)
