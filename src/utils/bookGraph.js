import { getCategoryById } from '../data/categories.js'

/**
 * Book knowledge graph and graph-based recommendations. Pure functions, no React.
 *
 * Nodes: Book, Author, Category, Tag. Edges connect a book to its author, category and tags.
 * Recommendations walk seed book -> shared author/tag/category -> candidate book, and keep that
 * path as the evidence for "why" the candidate was recommended.
 */

/** Edge types, named from the book's point of view. */
export const EDGE_TYPES = {
  author: 'written-by',
  tag: 'has-tag',
  category: 'in-category',
}

/** How strongly each kind of shared attribute links two books: author > tag > category. */
export const EDGE_WEIGHTS = { author: 3, tag: 2, category: 1 }

/** Seeds from the cart count for more than seeds from past orders. */
export const SEED_WEIGHTS = { cart: 1.5, order: 1 }

/** Evidence paths kept per recommendation (strongest first). */
export const MAX_EVIDENCE = 2

const nodeId = (type, key) => `${type}:${key}`

/**
 * Builds the graph for a list of books.
 * @returns {{
 *   nodes: Map<string, { id: string, type: 'book'|'author'|'category'|'tag', label: string }>,
 *   edges: { from: string, to: string, type: string, via: 'author'|'tag'|'category' }[],
 *   neighbors: Map<string, string[]>,
 * }} `neighbors` maps a node id to the ids of every node it shares an edge with.
 */
export function buildBookGraph(books) {
  const nodes = new Map()
  const edges = []
  const neighbors = new Map()

  const addNode = (id, type, label) => {
    if (!nodes.has(id)) {
      nodes.set(id, { id, type, label })
      neighbors.set(id, [])
    }
  }
  const addEdge = (from, to, via) => {
    edges.push({ from, to, type: EDGE_TYPES[via], via })
    neighbors.get(from).push(to)
    neighbors.get(to).push(from)
  }

  for (const book of books) {
    const bookNode = nodeId('book', book.id)
    addNode(bookNode, 'book', book.title)

    const authorNode = nodeId('author', book.author)
    addNode(authorNode, 'author', book.author)
    addEdge(bookNode, authorNode, 'author')

    const categoryNode = nodeId('category', book.category)
    addNode(categoryNode, 'category', getCategoryById(book.category)?.name ?? book.category)
    addEdge(bookNode, categoryNode, 'category')

    for (const tag of new Set(book.tags ?? [])) {
      const tagNode = nodeId('tag', tag)
      addNode(tagNode, 'tag', tag)
      addEdge(bookNode, tagNode, 'tag')
    }
  }

  return { nodes, edges, neighbors }
}

/**
 * Seed books as `Map<bookId, 'cart'|'order'>`. A book that is both in the cart and in an
 * order is a cart seed. Ids that are not in the graph are ignored.
 */
function collectSeeds(graph, orderedBookIds, cartBookIds) {
  const seeds = new Map()
  for (const id of orderedBookIds) {
    if (graph.nodes.has(nodeId('book', id))) seeds.set(id, 'order')
  }
  for (const id of cartBookIds) {
    if (graph.nodes.has(nodeId('book', id))) seeds.set(id, 'cart')
  }
  return seeds
}

/**
 * Recommends books related to the seeds, with the evidence path for each.
 *
 * `orderedBookIds` must already exclude books from cancelled orders (callers filter orders).
 * Seed books and out-of-stock books are never recommended. A candidate's score is the sum of
 * the weights of its paths from every seed (edge weight x seed weight). Ties are broken by
 * rating, then review count, then id so the order is always deterministic.
 *
 * @returns {{
 *   book: object,
 *   score: number,
 *   evidence: {
 *     seedBookId: string,
 *     seedTitle: string,
 *     via: 'author'|'tag'|'category',
 *     label: string,
 *     source: 'cart'|'order',
 *   }[],
 * }[]} `evidence[0]` is the primary (strongest) path and is never empty.
 */
export function getGraphRecommendations({
  books,
  orderedBookIds = [],
  cartBookIds = [],
  limit = 4,
}) {
  const graph = buildBookGraph(books)
  const booksById = new Map(books.map((b) => [b.id, b]))
  const seeds = collectSeeds(graph, orderedBookIds, cartBookIds)

  // candidate book id -> { score, paths: Map<seedBookId, strongest path from that seed> }
  const candidates = new Map()

  for (const [seedId, source] of seeds) {
    const seed = booksById.get(seedId)
    for (const attrId of graph.neighbors.get(nodeId('book', seedId))) {
      const attr = graph.nodes.get(attrId)
      if (attr.type === 'book') continue
      const via = attr.type
      const weight = EDGE_WEIGHTS[via] * SEED_WEIGHTS[source]

      for (const otherId of graph.neighbors.get(attrId)) {
        if (graph.nodes.get(otherId).type !== 'book') continue
        const candidate = booksById.get(otherId.slice('book:'.length))
        if (!candidate || seeds.has(candidate.id) || candidate.stock <= 0) continue

        const entry = candidates.get(candidate.id) ?? { score: 0, paths: new Map() }
        entry.score += weight
        const best = entry.paths.get(seedId)
        if (!best || weight > best.weight) {
          entry.paths.set(seedId, {
            weight,
            seedBookId: seedId,
            seedTitle: seed.title,
            via,
            label: attr.label,
            source,
          })
        }
        candidates.set(candidate.id, entry)
      }
    }
  }

  return [...candidates]
    .map(([id, { score, paths }]) => ({
      book: booksById.get(id),
      score,
      evidence: [...paths.values()]
        .sort((a, b) => b.weight - a.weight || a.seedBookId.localeCompare(b.seedBookId))
        .slice(0, MAX_EVIDENCE)
        .map(({ seedBookId, seedTitle, via, label, source }) => ({
          seedBookId,
          seedTitle,
          via,
          label,
          source,
        })),
    }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.book.rating - a.book.rating ||
        b.book.reviewCount - a.book.reviewCount ||
        a.book.id.localeCompare(b.book.id),
    )
    .slice(0, limit)
}

/**
 * Deterministic "because" sentence from the primary evidence, for instant display and as the
 * fallback when the LLM explanation is unavailable. Example:
 * `Because you bought "The Midnight Ledger" (also in Mystery).`
 */
export function buildTemplateReason(recommendation) {
  const [primary] = recommendation.evidence
  const lead =
    primary.source === 'cart'
      ? `Because you have "${primary.seedTitle}" in your cart`
      : `Because you bought "${primary.seedTitle}"`
  const shared = {
    author: `also by ${primary.label}`,
    tag: `also tagged "${primary.label}"`,
    category: `also in ${primary.label}`,
  }[primary.via]
  return `${lead} (${shared}).`
}
