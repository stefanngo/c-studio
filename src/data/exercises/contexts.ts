/**
 * Codeforces-style real-world scenarios for all 60 exercises in the Exercise Bank.
 * Gives students concrete problem context before reading the exact C function contract.
 */
export const EXERCISE_CONTEXTS: Record<string, string> = {
  'ex-01':
    'A bank terminal computes a quick checksum by summing the decimal digits of signed ledger adjustments. Yesterday it crashed when an automated stress test fed the lowest possible 32-bit integer (`INT_MIN`), because negating it overflowed.',
  'ex-02':
    'A music player stores a playlist of `len` tracks in a circular ring. Pressing "Previous" from track `0` passes `-1` (or skipping back 15 songs passes `-15`), and the player must land cleanly on the right track index without crashing.',
  'ex-03':
    'A weather station logs daily cumulative rainfall measurements that can each reach over a billion micrometers. The current reporting script computes the average by summing values in a 32-bit `int`, silently wrapping into negative averages.',
  'ex-04':
    'A retro campus puzzle hunt encodes clue banners by shifting English letters forward or backward around the alphabet while leaving spaces, digits, and punctuation untouched.',
  'ex-05':
    'A warehouse robot rearranges crates along a single shelf by reversing only a chosen sub-range `[lo..hi]` in place without lifting crates onto a second shelf.',
  'ex-06':
    'A diving competition awards the silver medal to the runner-up score, even when two athletes tie for gold or every score is negative due to penalty deductions. You need to report the true second-highest distinct score.',
  'ex-07':
    'An exam registration form receives student names copied from spreadsheets with stray spaces, tabs, and Windows line endings (`\\r\\n`) at both ends. You must clean each string in place before saving it.',
  'ex-08':
    'A packet inspector scans a buffer of captured IDs from the end backward to find the most recent match. A previous version used an unsigned `size_t` countdown loop that hung forever whenever the target was missing.',
  'ex-09':
    'A cryptographic key generator validates large 32-bit candidate primes, including the Mersenne prime `2,147,483,647` (`INT_MAX`). Naive `i * i <= n` loops overflow `int` long before reaching the square root.',
  'ex-10':
    'An embedded microcontroller packs 32 hardware sensor enable/disable flags into a single 32-bit register (`uint32_t`) to save RAM. Your driver needs safe helpers to toggle individual bits and count active sensors.',
  'ex-11':
    'A black-and-white fax scanner transmits long horizontal runs of identical symbols. Compressing `"AAABBC"` into `"A3B2C1"` cuts transmission size dramatically before sending lines over a slow serial link.',
  'ex-12':
    'A print-shop queue dispatcher groups even-numbered job IDs ahead of odd-numbered jobs inside the same fixed RAM buffer so two separate printers can read their slices in parallel without extra memory.',
  'ex-13':
    'A network logger appends incoming status tags onto a fixed-size stack buffer. Using plain `strcat` caused stack overflows on long tags, so the team needs a safe bounded appender that never writes past capacity.',
  'ex-14':
    'A command-line configuration parser reads port numbers and limits from text files. Standard `atoi()` silently returns `0` on `"abc"` and overflows on huge numbers, so you must build a strict parser that rejects malformed or out-of-range strings.',
  'ex-15':
    'A campus security team installs motion sensors strictly along the outer perimeter of a rectangular building floor plan — including narrow 1-row corridors or single-room guard booths (`1×1`). You must sum only the border cells without double-counting corners.',
  'ex-16':
    'A real-time audio buffer shifts samples rightward by `k` steps (where `k` can be huge or negative) directly inside a tight microcontroller RAM slice where allocating a second copy is forbidden.',
  'ex-17':
    'A database index compaction routine swaps records by pointer and removes duplicate sorted keys in place. During self-swaps (`a == b`), a classic XOR swap accidentally zeroed out customer IDs.',
  'ex-18':
    'An accounting script receives messy CSV expense sheets containing inconsistent spaces and blank lines between groups. It needs to total every valid row cleanly while skipping empty lines.',
  'ex-19':
    'A live telemetry dashboard stores sensor readings in a growable C array. Operators can insert new calibration points at any index or erase corrupted readings without leaking memory or corrupting overlapping slots.',
  'ex-20':
    'In a two-player resource game represented as a payoff grid, a conservative "saddle point" move gives the safest floor in its row while simultaneously blocking the opponent\'s highest gain in its column.',
  'ex-21':
    'A teammate wrote three C helper macros to speed up math and debugging checks, but expressions like `MUL_ADD(1 + 2, 3, 4)` and `MAX(i++, j++)` are producing bizarre results and double-incrementing loop counters.',
  'ex-22':
    'A mini Linux shell needs to break a typed command line with arbitrary whitespace into an `argv`-style `char **` array of individual words and release every byte cleanly once the command finishes.',
  'ex-23':
    'An online chess and esports leaderboard ranks players by fractional Elo rating (often differing by just `0.05` points), breaking exact ties by fewer penalties and then alphabetically by player handle.',
  'ex-24':
    'A public-key encryption routine computes `(base^exp) % mod` for exponents up to `10^18`. Multiplying in a loop would take centuries, so you need logarithmic binary exponentiation without intermediate overflow.',
  'ex-25':
    'A quality-control analyzer scans a batch of sensor voltages and extracts only readings inside the safe operating window `[lo, hi]`, handing back both the freshly allocated filtered array and its count via output parameters.',
  'ex-26':
    'A hospital triage queue keeps incoming patient priority tickets in a sorted singly linked list. Inserting each new ticket directly in order — including before the current head — keeps the next urgent case at the front.',
  'ex-27':
    'A drone mapping a rectangular field flies inward in a clockwise spiral from the outer perimeter so it captures overlapping perimeter imagery before finishing in the center.',
  'ex-28':
    'A data-processing library in C wants reusable `reduce` and `filter` helpers like Python\'s `functools.reduce` and list comprehensions, letting callers plug in any custom operation via function pointers.',
  'ex-29':
    'A message broker purges every expired packet matching a target session ID from an active linked list. Consecutive expired nodes and matches at the head of the list must all be unlinked and freed with zero leaks.',
  'ex-30':
    'An incident responder investigating a server outage filters thousands of timestamped Linux log lines (`HH:MM:SS LEVEL MESSAGE`) down to only the exact inclusive time window when latency spiked.',
  'ex-31':
    'A build tool substitutes template placeholders across configuration strings where replacements may be shorter, longer, or appear repeatedly. It must compute the exact output length so the result never overflows or wastes heap memory.',
  'ex-32':
    'A playlist editor lets users reverse only a selected contiguous range of songs `[left..right]` inside a linked playlist without copying song nodes or leaking memory.',
  'ex-33':
    'An image-editing utility rotates and mirrors grayscale pixel grids stored as dynamic `int **` matrices, requiring both a transposed matrix copy and an in-place horizontal mirror.',
  'ex-34':
    'A library catalog sorts book titles stored as `char *words[]` alphabetically regardless of capitalization (`"apple"` before `"Banana"`), using standard `qsort`.',
  'ex-35':
    'A lightweight C inference engine stores 3D image batches `(depth, height, width)` inside a single flat 1D buffer like NumPy and needs fast coordinate-to-offset indexing and 2D slice extraction.',
  'ex-36':
    'A JSON exporter builds large output payloads piece by piece from strings and integers. Repeated `strcat` calls turned `O(n)` serialization into `O(n²)` timeouts, so you need an amortized `O(n)` `StringBuilder`.',
  'ex-37':
    'A network packet scheduler moves all low-latency packets (`val < x`) ahead of normal packets (`val >= x`) inside a linked queue while preserving the original arrival order within each group.',
  'ex-38':
    'A log ingestion pipeline must read lines that can occasionally stretch to tens of thousands of characters (such as minified JSON dumps) without truncating them at a fixed 256-byte buffer limit.',
  'ex-39':
    'A memory-constrained IoT device counts prime numbers up to `N` inside just a few kilobytes of RAM by packing 8 boolean flags per byte inside a bitset sieve instead of using a 1-byte-per-number `char` array.',
  'ex-40':
    'A satellite terrain analyzer measures both the total area and shoreline perimeter of a connected lake or forest patch on a 2D map grid starting from one clicked coordinate.',
  'ex-41':
    'A sparse spreadsheet engine strips completely empty (all-zero) rows out of a dynamic `int **` matrix in place, freeing the dropped rows and compacting the pointer spine so downstream math skips dead rows.',
  'ex-42':
    'An in-memory database index uses a Binary Search Tree for fast sorted key lookup. Before trusting an imported tree from disk, it must validate the strict BST ordering invariant across all ancestor bounds and free the tree safely.',
  'ex-43':
    'A generic C standard-library extension needs a C++ `std::lower_bound` equivalent working on any element type (`int`, `double`, `struct`) via `void *`, `elem_size`, and a comparator callback.',
  'ex-44':
    'Two distributed servers each produce a sorted linked list of active user IDs. You must merge them into a single sorted list with duplicate IDs removed and every discarded node freed cleanly.',
  'ex-45':
    'A scientific HP-style engineering calculator evaluates postfix (Reverse Polish Notation) expressions line by line, supporting negative numbers and reporting division-by-zero or malformed stack errors cleanly.',
  'ex-46':
    'A kernel scheduler sorts a linked list of pending tasks by priority in guaranteed `O(n log n)` time without calling `malloc` (allocating memory inside an interrupt handler is forbidden).',
  'ex-47':
    'A city planner evaluating solar-panel density scans a large `R × C` irradiance grid to find the brightest `k × k` square block. Re-summing every square from scratch is too slow, so 2D prefix sums bring it down to `O(R · C)`.',
  'ex-48':
    'An active symbol table backed by a Binary Search Tree must support deleting retired keys cleanly — whether the key sits at a leaf, has one child, or sits at an internal node with two subtrees — with zero memory leaks.',
  'ex-49':
    'A systems C toolkit needs a reusable growable container (`GenVec`, like C++ `std::vector<T>`) capable of storing any fixed-size struct and running an optional custom destructor callback on each item when freed.',
  'ex-50':
    'A spreadsheet importer parses real-world RFC-style CSV rows where text cells can be empty, contain embedded commas inside quotes (`"Smith, Jr."`), or include escaped double quotes (`""`).',
  'ex-51':
    'A machine-learning runtime reduces an arbitrary N-dimensional flat tensor along any chosen axis (like `np.sum(x, axis=k)` or `np.max(x, axis=k)`) using a caller-supplied reduction callback.',
  'ex-52':
    'A memory-corruption bug accidentally linked the tail of a singly linked list back into an earlier node, causing infinite loops. Your recovery tool must find the exact entry node of the cycle in `O(1)` memory and sever the loop.',
  'ex-53':
    'A computer-vision filter applies a `K × K` blur or edge-detection kernel across a grayscale image, supporting both zero-padded borders and edge-clamped borders.',
  'ex-54':
    'A constraint-solver benchmark counts valid N-Queens placements on an `n × n` board. Using 3 integer bitmasks (columns and both diagonals) replaces slow board scans with single-cycle bitwise checks.',
  'ex-55':
    'A fast compiler symbol table maps identifier strings to integer IDs in `O(1)` average time using an open-addressing hash table where deletions must leave tombstones so later lookups do not break probe chains.',
  'ex-56':
    'A hierarchical permission tree stored as a BST answers two frequent queries: finding the `k`-th smallest rank ID and locating the lowest common ancestor shared by two verified keys.',
  'ex-57':
    'Physics simulations work on huge matrices where 99% of entries are zero. Storing only non-zero entries in Compressed Sparse Row (CSR) format lets matrix-vector multiplication run in `O(nnz)` time and minimal RAM.',
  'ex-58':
    'A lightweight terminal text editor lets users append lines, delete lines by index, and press `UNDO` repeatedly to restore previous edits — managing every heap string cleanly with zero leaks.',
  'ex-59':
    'A real-time 60 FPS game engine avoids calling `malloc`/`free` thousands of times per frame by carving 8-byte-aligned chunks out of one pre-allocated Arena buffer and resetting the entire buffer in one instruction.',
  'ex-60':
    'A configuration engine evaluates user-written arithmetic formulas (`-3 + 4 * (2 - 5)`) with full operator precedence, nested parentheses, unary minus, and clean division-by-zero handling via recursive descent.',
};
