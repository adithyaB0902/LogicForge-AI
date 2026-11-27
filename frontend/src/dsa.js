export const algorithms = [
  { id: 'bubble', group: 'Sorting', name: 'Bubble sort', time: 'O(n²)', space: 'O(1)', structure: 'Array', summary: 'Compare adjacent values and move each largest value to the end.' },
  { id: 'insertion', group: 'Sorting', name: 'Insertion sort', time: 'O(n²)', space: 'O(1)', structure: 'Array', summary: 'Grow a sorted prefix by inserting each next value into its position.' },
  { id: 'selection', group: 'Sorting', name: 'Selection sort', time: 'O(n²)', space: 'O(1)', structure: 'Array', summary: 'Select the minimum remaining value and place it in the next sorted position.' },
  { id: 'merge', group: 'Sorting', name: 'Merge sort', time: 'O(n log n)', space: 'O(n)', structure: 'Array + recursion', summary: 'Divide the array, sort each half, and merge the sorted halves.' },
  { id: 'quick', group: 'Sorting', name: 'Quick sort', time: 'O(n log n) average', space: 'O(log n) average', structure: 'Array + recursion', summary: 'Partition around a pivot, then recursively sort both sides.' },
  { id: 'heap', group: 'Sorting', name: 'Heap sort', time: 'O(n log n)', space: 'O(1)', structure: 'Array-backed heap', summary: 'Build a max heap, then repeatedly move its root to the sorted suffix.' },
  { id: 'linear', group: 'Searching', name: 'Linear search', time: 'O(n)', space: 'O(1)', structure: 'Array', summary: 'Check values in order until the target is found or the array ends.' },
  { id: 'binary', group: 'Searching', name: 'Binary search', time: 'O(log n)', space: 'O(1)', structure: 'Sorted array', summary: 'Repeatedly halve the sorted search interval around its midpoint.' },
  { id: 'bfs', group: 'Graphs', name: 'Breadth-first search', time: 'O(V + E)', space: 'O(V)', structure: 'Graph + queue', summary: 'Visit a graph level by level using a first-in, first-out queue.' },
  { id: 'dfs', group: 'Graphs', name: 'Depth-first search', time: 'O(V + E)', space: 'O(V)', structure: 'Graph + stack', summary: 'Explore a path deeply before backtracking to earlier branches.' },
  { id: 'dijkstra', group: 'Graphs', name: 'Dijkstra shortest paths', time: 'O((V + E) log V)', space: 'O(V)', structure: 'Weighted graph + priority queue', summary: 'Repeatedly settle the closest unvisited node and relax its outgoing edges.' },
  { id: 'fibonacci', group: 'Dynamic programming', name: 'Fibonacci tabulation', time: 'O(n)', space: 'O(n)', structure: 'DP array', summary: 'Build each Fibonacci value from the two previously computed values.' },
  { id: 'knapsack', group: 'Dynamic programming', name: '0/1 knapsack', time: 'O(items × capacity)', space: 'O(items × capacity)', structure: 'DP table', summary: 'Choose the best value for each item prefix and capacity.' },
  { id: 'lcs', group: 'Dynamic programming', name: 'Longest common subsequence', time: 'O(m × n)', space: 'O(m × n)', structure: 'DP table', summary: 'Build the longest shared subsequence from prefixes of both strings.' },
  { id: 'inorder', group: 'Trees', name: 'In-order traversal', time: 'O(n)', space: 'O(h)', structure: 'Binary tree + recursion', summary: 'Visit left subtree, node, then right subtree.' },
  { id: 'preorder', group: 'Trees', name: 'Pre-order traversal', time: 'O(n)', space: 'O(h)', structure: 'Binary tree + recursion', summary: 'Visit node before its left and right subtrees.' },
  { id: 'postorder', group: 'Trees', name: 'Post-order traversal', time: 'O(n)', space: 'O(h)', structure: 'Binary tree + recursion', summary: 'Visit both subtrees before visiting the node.' },
  { id: 'stack', group: 'Data structures', name: 'Stack operations', time: 'O(1) per operation', space: 'O(n)', structure: 'Stack (LIFO)', summary: 'Push and pop values at the same end: the top of the stack.' },
  { id: 'queue', group: 'Data structures', name: 'Queue operations', time: 'O(1) per operation', space: 'O(n)', structure: 'Queue (FIFO)', summary: 'Enqueue at the back and dequeue from the front.' },
  { id: 'reverse-list', group: 'Data structures', name: 'Reverse a linked list', time: 'O(n)', space: 'O(1)', structure: 'Singly linked list', summary: 'Reverse one pointer at a time using previous, current, and next references.' },
]

const sampleGraph = {
  A: ['B', 'C'],
  B: ['A', 'D', 'E'],
  C: ['A', 'F'],
  D: ['B'],
  E: ['B', 'F'],
  F: ['C', 'E'],
}

const weightedGraph = {
  A: [['B', 4], ['C', 2]],
  B: [['A', 4], ['C', 1], ['D', 5]],
  C: [['A', 2], ['B', 1], ['D', 8], ['E', 10]],
  D: [['B', 5], ['C', 8], ['E', 2], ['F', 6]],
  E: [['C', 10], ['D', 2], ['F', 3]],
  F: [['D', 6], ['E', 3]],
}

const weightedEdges = [
  ['A', 'B', 4], ['A', 'C', 2], ['B', 'C', 1], ['B', 'D', 5],
  ['C', 'D', 8], ['C', 'E', 10], ['D', 'E', 2], ['D', 'F', 6], ['E', 'F', 3],
]

function frame(title, description, state, extra = {}) {
  return { title, description, state, ...extra }
}

function parseValues(values) {
  if (!Array.isArray(values) && !String(values).trim()) {
    throw new Error('Enter comma-separated numbers to visualize this algorithm.')
  }
  const parsed = Array.isArray(values) ? values.map(Number) : String(values).split(',').map(value => Number(value.trim()))
  if (!parsed.length || parsed.some(value => !Number.isFinite(value))) {
    throw new Error('Enter comma-separated numbers to visualize this algorithm.')
  }
  if (parsed.length > 12) throw new Error('Use 12 values or fewer for a readable animation.')
  return parsed
}

function makeArrayFrame(title, description, values, highlights = [], state = '') {
  return frame(title, description, state || `[${values.join(', ')}]`, {
    kind: 'array',
    values: [...values],
    highlights: [...highlights],
  })
}

function sortingTrace(algorithm, input) {
  const values = parseValues(input.values)
  const steps = [makeArrayFrame('Starting array', 'The algorithm begins with this input.', values)]

  if (algorithm === 'bubble') {
    for (let end = values.length - 1; end > 0; end--) {
      for (let index = 0; index < end; index++) {
        steps.push(makeArrayFrame('Compare neighbors', `${values[index]} and ${values[index + 1]} are adjacent. Swap them if they are out of order.`, values, [index, index + 1]))
        if (values[index] > values[index + 1]) {
          ;[values[index], values[index + 1]] = [values[index + 1], values[index]]
          steps.push(makeArrayFrame('Swap', 'The larger value moves one position toward the sorted end.', values, [index, index + 1]))
        }
      }
    }
  } else if (algorithm === 'insertion') {
    for (let index = 1; index < values.length; index++) {
      const current = values[index]
      let cursor = index - 1
      steps.push(makeArrayFrame('Choose next value', `${current} will be inserted into the sorted prefix.`, values, [index]))
      while (cursor >= 0 && values[cursor] > current) {
        steps.push(makeArrayFrame('Shift value', `${values[cursor]} is larger than ${current}, so shift it one place right.`, values, [cursor, cursor + 1]))
        values[cursor + 1] = values[cursor]
        cursor--
      }
      values[cursor + 1] = current
      steps.push(makeArrayFrame('Insert value', `${current} is now in its sorted position.`, values, [cursor + 1]))
    }
  } else if (algorithm === 'selection') {
    for (let start = 0; start < values.length - 1; start++) {
      let smallest = start
      for (let cursor = start + 1; cursor < values.length; cursor++) {
        steps.push(makeArrayFrame('Find the minimum', `Compare ${values[cursor]} with the current minimum ${values[smallest]}.`, values, [smallest, cursor]))
        if (values[cursor] < values[smallest]) smallest = cursor
      }
      ;[values[start], values[smallest]] = [values[smallest], values[start]]
      steps.push(makeArrayFrame('Place minimum', `${values[start]} is fixed at position ${start}.`, values, [start]))
    }
  } else if (algorithm === 'merge') {
    function mergeSort(left, right) {
      if (right - left < 2) return
      const middle = Math.floor((left + right) / 2)
      steps.push(makeArrayFrame('Divide', `Split the range into [${left}, ${middle}) and [${middle}, ${right}).`, values, [middle]))
      mergeSort(left, middle)
      mergeSort(middle, right)
      const merged = []
      let a = left
      let b = middle
      while (a < middle && b < right) {
        const selected = values[a] <= values[b] ? a++ : b++
        merged.push(values[selected])
        steps.push(makeArrayFrame('Merge sorted halves', `Take ${values[selected]} as the next smallest value.`, values, [selected]))
      }
      while (a < middle) merged.push(values[a++])
      while (b < right) merged.push(values[b++])
      merged.forEach((value, offset) => { values[left + offset] = value })
      steps.push(makeArrayFrame('Write merged range', `The range [${left}, ${right}) is sorted.`, values, Array.from({ length: right - left }, (_, offset) => left + offset)))
    }
    mergeSort(0, values.length)
  } else if (algorithm === 'quick') {
    function quickSort(low, high) {
      if (low >= high) return
      const pivot = values[high]
      let boundary = low
      steps.push(makeArrayFrame('Choose pivot', `${pivot} is the pivot. Values no greater than it will move left.`, values, [high]))
      for (let cursor = low; cursor < high; cursor++) {
        steps.push(makeArrayFrame('Partition', `Compare ${values[cursor]} with pivot ${pivot}.`, values, [cursor, high]))
        if (values[cursor] <= pivot) {
          ;[values[boundary], values[cursor]] = [values[cursor], values[boundary]]
          boundary++
          steps.push(makeArrayFrame('Move into left partition', 'Keep values less than or equal to the pivot on its left.', values, [boundary - 1, cursor]))
        }
      }
      ;[values[boundary], values[high]] = [values[high], values[boundary]]
      steps.push(makeArrayFrame('Place pivot', `${pivot} is now in its final sorted position.`, values, [boundary]))
      quickSort(low, boundary - 1)
      quickSort(boundary + 1, high)
    }
    quickSort(0, values.length - 1)
  } else if (algorithm === 'heap') {
    function heapify(size, root) {
      let largest = root
      const left = 2 * root + 1
      const right = left + 1
      if (left < size && values[left] > values[largest]) largest = left
      if (right < size && values[right] > values[largest]) largest = right
      if (largest !== root) {
        ;[values[root], values[largest]] = [values[largest], values[root]]
        steps.push(makeArrayFrame('Restore max-heap', 'Move the larger child upward to preserve the heap property.', values, [root, largest]))
        heapify(size, largest)
      }
    }
    for (let root = Math.floor(values.length / 2) - 1; root >= 0; root--) heapify(values.length, root)
    steps.push(makeArrayFrame('Max heap built', 'The largest value is at the root of the heap.', values, [0]))
    for (let end = values.length - 1; end > 0; end--) {
      ;[values[0], values[end]] = [values[end], values[0]]
      steps.push(makeArrayFrame('Move maximum to sorted suffix', `${values[end]} is now in its final position.`, values, [0, end]))
      heapify(end, 0)
    }
  }

  steps.push(makeArrayFrame('Complete', `${algorithms.find(item => item.id === algorithm).name} has finished.`, values))
  return steps
}

function searchTrace(algorithm, input) {
  const original = parseValues(input.values)
  if (input.target === undefined || String(input.target).trim() === '') {
    throw new Error('Enter a numeric search target.')
  }
  const target = Number(input.target)
  if (!Number.isFinite(target)) throw new Error('Enter a numeric search target.')
  const values = algorithm === 'binary' ? [...original].sort((a, b) => a - b) : [...original]
  const steps = [makeArrayFrame('Search input', algorithm === 'binary' ? 'Binary search starts with a sorted copy of the input.' : 'Linear search checks the input in its current order.', values)]
  let found = false

  if (algorithm === 'linear') {
    for (let index = 0; index < values.length; index++) {
      const match = values[index] === target
      steps.push(makeArrayFrame(match ? 'Target found' : 'Check next value', `${values[index]} ${match ? 'matches' : 'does not match'} target ${target}.`, values, [index]))
      if (match) { found = true; break }
    }
  } else {
    let low = 0
    let high = values.length - 1
    while (low <= high) {
      const middle = Math.floor((low + high) / 2)
      if (values[middle] === target) {
        found = true
        steps.push(makeArrayFrame('Target found', `${target} is at sorted index ${middle}.`, values, [middle], `low=${low}, mid=${middle}, high=${high}`))
        break
      }
      const moveRight = values[middle] < target
      steps.push(makeArrayFrame('Halve the search range', `${values[middle]} is ${moveRight ? 'less' : 'greater'} than ${target}; discard one half.`, values, [low, middle, high], `low=${low}, mid=${middle}, high=${high}`))
      if (moveRight) low = middle + 1
      else high = middle - 1
    }
  }
  if (!found) steps.push(makeArrayFrame('Target not found', `${target} does not occur in the input.`, values))
  return steps
}

function graphTrace(algorithm) {
  const nodes = Object.keys(sampleGraph)
  const edges = algorithm === 'dijkstra'
    ? weightedEdges.map(([from, to]) => [from, to])
    : [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'F'], ['E', 'F']]
  const steps = []
  const visited = new Set()
  const queue = []
  const stack = []
  const distances = Object.fromEntries(nodes.map(node => [node, Infinity]))
  const settled = new Set()

  const graphFrame = (title, description, active, state) => frame(title, description, state, {
    kind: 'graph',
    nodes,
    edges,
    edgeWeights: algorithm === 'dijkstra' ? weightedEdges : [],
    active,
    visited: [...visited],
    distances: algorithm === 'dijkstra' ? { ...distances } : null,
  })

  if (algorithm === 'dijkstra') {
    distances.A = 0
    steps.push(graphFrame('Initialize distances', 'Set the source A to 0 and every other node to infinity.', 'A', 'A: 0 · others: ∞'))
    while (settled.size < nodes.length) {
      const current = nodes.filter(node => !settled.has(node)).sort((a, b) => distances[a] - distances[b])[0]
      if (distances[current] === Infinity) break
      settled.add(current)
      steps.push(graphFrame('Settle nearest node', `No shorter route to ${current} can be found.`, current, `settled: ${[...settled].join(', ')}`))
      for (const [neighbor, weight] of weightedGraph[current]) {
        const candidate = distances[current] + weight
        if (candidate < distances[neighbor]) {
          distances[neighbor] = candidate
          steps.push(graphFrame('Relax edge', `Route through ${current} costs ${candidate}, improving distance to ${neighbor}.`, neighbor, `${current} → ${neighbor} (${weight}); distance[${neighbor}]=${candidate}`))
        }
      }
    }
    steps.push(graphFrame('Shortest paths complete', 'Final shortest distances from A are shown on the nodes.', '', nodes.map(node => `${node}: ${distances[node]}`).join(' · ')))
    return steps
  }

  if (algorithm === 'bfs') {
    queue.push('A')
    visited.add('A')
    steps.push(graphFrame('Enqueue start node', 'BFS begins at A and uses a queue to visit neighbors level by level.', 'A', 'queue: [A]'))
    while (queue.length) {
      const current = queue.shift()
      steps.push(graphFrame('Visit node', `Remove ${current} from the front of the queue.`, current, `queue: [${queue.join(', ')}]`))
      for (const neighbor of sampleGraph[current]) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor)
          queue.push(neighbor)
          steps.push(graphFrame('Discover neighbor', `${neighbor} is newly discovered; enqueue it once.`, neighbor, `queue: [${queue.join(', ')}]`))
        }
      }
    }
  } else {
    stack.push('A')
    steps.push(graphFrame('Push start node', 'DFS uses a stack to explore one path deeply before backtracking.', 'A', 'stack: [A]'))
    while (stack.length) {
      const current = stack.pop()
      if (visited.has(current)) continue
      visited.add(current)
      steps.push(graphFrame('Visit node', `Pop and visit ${current}.`, current, `stack: [${stack.join(', ')}]`))
      for (const neighbor of [...sampleGraph[current]].reverse()) {
        if (!visited.has(neighbor)) stack.push(neighbor)
      }
      steps.push(graphFrame('Add unvisited neighbors', `Push ${current}'s unvisited neighbors for later exploration.`, current, `stack: [${stack.join(', ')}]`))
    }
  }
  steps.push(graphFrame('Traversal complete', `${algorithms.find(item => item.id === algorithm).name} visited ${visited.size} nodes.`, '', `order: ${[...visited].join(' → ')}`))
  return steps
}

function tableTrace(algorithm, input) {
  const steps = []
  if (algorithm === 'fibonacci') {
    const n = Number(input.target)
    if (!Number.isInteger(n) || n < 0 || n > 20) throw new Error('Enter an integer n from 0 to 20.')
    const table = Array(n + 1).fill(null)
    if (n >= 0) table[0] = 0
    if (n >= 1) table[1] = 1
    steps.push(frame('Base cases', 'F(0)=0 and F(1)=1. Each next value uses the two previous values.', `dp=[${table.map(value => value ?? '·').join(', ')}]`, { kind: 'table', labels: table.map((_, index) => `F(${index})`), table: [table], active: [0, 1] }))
    for (let index = 2; index <= n; index++) {
      table[index] = table[index - 1] + table[index - 2]
      steps.push(frame(`Compute F(${index})`, `F(${index}) = F(${index - 1}) + F(${index - 2}) = ${table[index]}.`, `dp=[${table.join(', ')}]`, { kind: 'table', labels: table.map((_, item) => `F(${item})`), table: [table], active: [index] }))
    }
    return steps
  }
  if (algorithm === 'knapsack') {
    const capacity = Number(input.target)
    if (!Number.isInteger(capacity) || capacity < 0 || capacity > 12) throw new Error('Enter an integer capacity from 0 to 12.')
    const weights = [2, 3, 4]
    const values = [4, 5, 6]
    const table = Array.from({ length: weights.length + 1 }, () => Array(capacity + 1).fill(0))
    steps.push(frame('Initialize DP table', 'Rows represent considered items; columns represent capacity. Empty capacity has value zero.', `capacity=${capacity}`, { kind: 'table', labels: Array.from({ length: capacity + 1 }, (_, index) => `${index}`), table: table.map(row => [...row]) }))
    for (let item = 1; item <= weights.length; item++) {
      for (let cap = 1; cap <= capacity; cap++) {
        table[item][cap] = table[item - 1][cap]
        if (weights[item - 1] <= cap) {
          table[item][cap] = Math.max(table[item][cap], values[item - 1] + table[item - 1][cap - weights[item - 1]])
        }
        steps.push(frame(`Consider item ${item}`, `At capacity ${cap}, choose the better of skipping this item or taking it.`, `weight=${weights[item - 1]}, value=${values[item - 1]}`, { kind: 'table', labels: Array.from({ length: capacity + 1 }, (_, index) => `${index}`), table: table.map(row => [...row]), active: [item, cap] }))
      }
    }
    steps.push(frame('Best value', `Maximum value at capacity ${capacity} is ${table[weights.length][capacity]}.`, `dp[${weights.length}][${capacity}]=${table[weights.length][capacity]}`, { kind: 'table', labels: Array.from({ length: capacity + 1 }, (_, index) => `${index}`), table: table.map(row => [...row]), active: [weights.length, capacity] }))
    return steps
  }

  const first = String(input.sequenceA ?? 'ABCBDAB').toUpperCase().slice(0, 10)
  const second = String(input.sequenceB ?? 'BDCABA').toUpperCase().slice(0, 10)
  const table = Array.from({ length: first.length + 1 }, () => Array(second.length + 1).fill(0))
  steps.push(frame('Initialize prefix table', 'A matching character extends a subsequence; otherwise keep the best neighboring prefix.', `${first} × ${second}`, { kind: 'table', labels: ['', ...second], rowLabels: ['', ...first], table: table.map(row => [...row]) }))
  for (let row = 1; row <= first.length; row++) {
    for (let column = 1; column <= second.length; column++) {
      table[row][column] = first[row - 1] === second[column - 1]
        ? table[row - 1][column - 1] + 1
        : Math.max(table[row - 1][column], table[row][column - 1])
      steps.push(frame('Fill LCS cell', first[row - 1] === second[column - 1]
        ? `The characters match, so extend the diagonal subsequence.`
        : `The characters differ, so take the longer neighboring subsequence.`,
      `${first.slice(0, row)} × ${second.slice(0, column)}`, {
        kind: 'table',
        labels: ['', ...second],
        rowLabels: ['', ...first],
        table: table.map(values => [...values]),
        active: [row, column],
      }))
    }
  }
  steps.push(frame('Longest common subsequence', `The LCS length is ${table[first.length][second.length]}.`, `${first} × ${second}`, {
    kind: 'table', labels: ['', ...second], rowLabels: ['', ...first],
    table: table.map(row => [...row]), active: [first.length, second.length],
  }))
  return steps
}

function structureTrace(algorithm, input) {
  const values = parseValues(input.values)
  const steps = []
  if (algorithm === 'stack' || algorithm === 'queue') {
    const collection = []
    const stack = algorithm === 'stack'
    for (const value of values.slice(0, 6)) {
      collection.push(value)
      const state = stack
        ? `bottom → [${collection.join(', ')}] ← top`
        : `front → [${collection.join(', ')}]`
      steps.push(frame(stack ? 'Push onto stack' : 'Enqueue at back', `${value} is added to the ${stack ? 'top' : 'back'}.`, state, {
        kind: 'structure', values: [...collection], active: [collection.length - 1],
      }))
    }
    while (collection.length) {
      const removed = stack ? collection.pop() : collection.shift()
      const state = stack
        ? `bottom → [${collection.join(', ')}] ← top`
        : `front → [${collection.join(', ')}]`
      steps.push(frame(stack ? 'Pop from stack' : 'Dequeue from front', `${removed} is removed according to ${stack ? 'LIFO' : 'FIFO'} order.`, state, {
        kind: 'structure', values: [...collection],
      }))
    }
    return steps
  }

  const nodes = [4, 2, 6, 1, 3, 5, 7]
  const traversal = []
  const visit = index => {
    if (index >= nodes.length) return
    if (algorithm === 'preorder') {
      traversal.push(nodes[index])
      steps.push(treeFrame(nodes[index], 'Visit the current node before its children.', nodes, traversal))
    }
    visit(index * 2 + 1)
    if (algorithm === 'inorder') {
      traversal.push(nodes[index])
      steps.push(treeFrame(nodes[index], 'Visit the current node between its left and right subtrees.', nodes, traversal))
    }
    visit(index * 2 + 2)
    if (algorithm === 'postorder') {
      traversal.push(nodes[index])
      steps.push(treeFrame(nodes[index], 'Visit the current node after both subtrees.', nodes, traversal))
    }
  }
  visit(0)
  steps.push(treeFrame('', 'Traversal order is complete.', nodes, traversal))
  return steps
}

function treeFrame(active, description, nodes, traversal) {
  return frame(active ? `Visit node ${active}` : 'Traversal complete', description, `order: ${traversal.join(' → ')}`, {
    kind: 'tree',
    nodes,
    active: active ? [active] : [],
    traversal: [...traversal],
  })
}

function linkedListTrace(input) {
  const values = parseValues(input.values).slice(0, 8)
  const steps = [frame('Start with head', 'Use three references: previous, current, and next.', `null ← previous · current → ${values.join(' → ')}`, { kind: 'structure', values: [...values] })]
  const reversed = []
  for (let index = 0; index < values.length; index++) {
    reversed.unshift(values[index])
    steps.push(frame('Reverse one link', `Point ${values[index]}'s next reference back toward the previous node.`, `reversed: ${reversed.join(' → ')} · remaining: ${values.slice(index + 1).join(' → ') || 'null'}`, {
      kind: 'structure',
      values: [...reversed],
      active: [0],
    }))
  }
  steps.push(frame('New head', 'The previous pointer is now the head of the reversed list.', reversed.join(' → '), { kind: 'structure', values: reversed }))
  return steps
}

export function buildAlgorithmSteps(algorithm, input = {}) {
  if (['bubble', 'insertion', 'selection', 'merge', 'quick', 'heap'].includes(algorithm)) {
    return sortingTrace(algorithm, input)
  }
  if (['linear', 'binary'].includes(algorithm)) return searchTrace(algorithm, input)
  if (['bfs', 'dfs', 'dijkstra'].includes(algorithm)) return graphTrace(algorithm)
  if (['fibonacci', 'knapsack', 'lcs'].includes(algorithm)) return tableTrace(algorithm, input)
  if (['stack', 'queue'].includes(algorithm)) return structureTrace(algorithm, input)
  if (['inorder', 'preorder', 'postorder'].includes(algorithm)) return structureTrace(algorithm, input)
  if (algorithm === 'reverse-list') return linkedListTrace(input)
  throw new Error('Choose a supported DSA algorithm to create a visualization.')
}
