/**
 * Codeforces-style real-world scenarios for all 60 exercises in the Exercise Bank.
 * Gives students concrete problem context before reading the exact C function contract.
 */
export const EXERCISE_CONTEXTS: Record<string, string> = {
  'ex-01':
    'A bank terminal adds the digits of a signed number. Handle `INT_MIN` carefully: its positive value will not fit in a 32-bit signed integer.',
  'ex-02':
    'A playlist has `len` tracks. From track `0`, pressing Previous gives `-1`. Skipping back 15 gives `-15`. Find the track each index wraps to.',
  'ex-03':
    'A weather station averages readings that can each exceed a billion micrometers. Their sum can overflow a 32-bit `int` even when the average fits.',
  'ex-04':
    'Shift English letters forward or backward around the alphabet to encode a clue. Keep spaces, digits, and punctuation unchanged.',
  'ex-05':
    'Reverse the crates between positions `[lo..hi]` on one shelf. Keep the other crates in place and use no second shelf.',
  'ex-06':
    'Find the second-highest distinct score. A tie for first still counts as one score, and all scores may be negative.',
  'ex-07':
    'Names copied from a spreadsheet can start or end with spaces, tabs, or Windows line endings (`\\r\\n`). Remove them in place.',
  'ex-08':
    'Search backward through captured IDs to find the last match. If the ID is missing, an unsigned `size_t` counter must still stop at the start.',
  'ex-09':
    'A prime test must handle `2,147,483,647` (`INT_MAX`). The multiplication in `i * i <= n` can overflow `int` before the loop reaches the square root.',
  'ex-10':
    'A sensor controller stores 32 on/off flags in one register (`uint32_t`). Toggle individual flags and count how many are on.',
  'ex-11':
    'A scanner sends repeated characters as a character and a count. For example, `"AAABBC"` becomes `"A3B2C1"`.',
  'ex-12':
    'Two printers share a queue. Move even job IDs ahead of odd ones in the same array without allocating another buffer.',
  'ex-13':
    'Append status tags to a fixed-size log buffer. A long tag can make `strcat` write past the end. Keep every write within the available space.',
  'ex-14':
    'Read a port number from a text file. `atoi()` returns `0` for `"abc"` and cannot reliably report overflow. Reject invalid text and values outside the allowed range.',
  'ex-15':
    'Count the sensors on the border of a rectangular floor plan. Count corners once, including when the grid has one row, one column, or one cell (`1×1`).',
  'ex-16':
    'Shift the samples in an audio buffer by `k` positions. Handle large and negative shifts without allocating a second buffer.',
  'ex-17':
    'Swap records by pointer and remove duplicate sorted keys in place. When both pointers identify the same record (`a == b`), an XOR swap can erase its ID.',
  'ex-18':
    'Total the valid rows in a CSV expense report. Handle extra spaces and skip blank lines.',
  'ex-19':
    'Insert or erase sensor readings at any index in a growable array. Shift overlapping elements safely and release memory when needed.',
  'ex-20':
    'Find a saddle point in a two-player payoff grid: a value that is a minimum in its row and a maximum in its column.',
  'ex-21':
    'Check three C macros. In `MUL_ADD(1 + 2, 3, 4)`, grouping matters. In `MAX(i++, j++)`, evaluating an argument twice can change a counter twice.',
  'ex-22':
    'Split a shell command into words, allowing extra whitespace. Store them in an `argv`-style `char **` array and free the memory after use.',
  'ex-23':
    'Rank players by rating. A difference of `0.05` matters. For exact ties, use fewer penalties, then alphabetical order by player name.',
  'ex-24':
    'Compute `(base^exp) % mod` for exponents up to `10^18`. Use binary exponentiation to keep the number of steps logarithmic and avoid overflow.',
  'ex-25':
    'Keep only the sensor readings in `[lo, hi]`. Use output parameters to return the newly allocated array and its length.',
  'ex-26':
    'Insert a patient’s ticket into a sorted linked list. Handle a ticket that belongs before the head so the highest-priority patient stays first.',
  'ex-27':
    'Visit a rectangular field in a clockwise spiral. Start at the outer edge and move inward to the center.',
  'ex-28':
    'Write reusable `reduce` and `filter` functions. Like Python’s `functools.reduce` and list comprehensions, the operation can vary. In C, the caller supplies a function pointer.',
  'ex-29':
    'Remove every packet with an expired session ID from a linked list. Free each removed node, including consecutive matches at the head.',
  'ex-30':
    'Each log entry starts with `HH:MM:SS LEVEL MESSAGE`. Keep the entries in the requested time window, including both endpoints.',
  'ex-31':
    'Replace every placeholder in a configuration string. The replacement may be longer or shorter. Calculate the output length before allocating space.',
  'ex-32':
    'Reverse the songs from `[left..right]` in a linked playlist. Reuse the existing nodes and keep the rest of the list connected.',
  'ex-33':
    'A grayscale image uses a dynamic `int **` matrix. Make a transposed copy, then practice mirroring an image horizontally in place.',
  'ex-34':
    'Sort book titles in `char *words[]` with `qsort`. Ignore capitalization so `"apple"` comes before `"Banana"`.',
  'ex-35':
    'An image batch has shape `(depth, height, width)` but uses one flat array. Convert coordinates to an index and extract a 2D slice.',
  'ex-36':
    'Build a JSON string from text and integers. Repeated `strcat` calls can turn `O(n)` work into `O(n²)`. Use a `StringBuilder` to keep the total copying cost linear.',
  'ex-37':
    'Move packets with `val < x` before packets with `val >= x` in a linked queue. Keep the original order within each group.',
  'ex-38':
    'Read whole log lines even when one line contains tens of thousands of characters. A fixed 256-byte buffer may hold only part of a line.',
  'ex-39':
    'Count primes up to `N` with limited RAM. Store eight flags per byte instead of using a `char` for each number.',
  'ex-40':
    'Starting at one cell on a map, find the area and perimeter of the connected lake or forest.',
  'ex-41':
    'Remove all-zero rows from a dynamic `int **` matrix. Free each removed row and move the remaining row pointers together.',
  'ex-42':
    'Check a binary search tree loaded from disk. Compare each key with the bounds set by all its ancestors. Free the tree when finished.',
  'ex-43':
    'Implement the C equivalent of `std::lower_bound`. Accept any element type, including `int`, `double`, and `struct`, using `void *`, `elem_size`, and a comparison function.',
  'ex-44':
    'Merge two sorted linked lists of user IDs. Keep one node per ID and free every duplicate node you discard.',
  'ex-45':
    'Evaluate one postfix expression per line. Handle negative numbers and report division by zero, missing operands, or extra values.',
  'ex-46':
    'Sort a linked list of tasks by priority in guaranteed `O(n log n)` time. The scheduler cannot call `malloc` while handling an interrupt.',
  'ex-47':
    'Find the brightest `k × k` square in a grid of `R × C` readings. Use 2D prefix sums to check all squares in `O(R · C)` time.',
  'ex-48':
    'Delete a key from a binary search tree. Handle a leaf, a node with one child, and a node with two children. Free the removed node.',
  'ex-49':
    'Build a growable array, `GenVec`, like `std::vector<T>`. Store any fixed-size record and call its optional cleanup function when freeing it.',
  'ex-50':
    'Read a CSV row with empty cells, quoted commas (`"Smith, Jr."`), or doubled quotes (`""`) inside a quoted field.',
  'ex-51':
    'Combine values along one axis of a flat tensor, like `np.sum(x, axis=k)` or `np.max(x, axis=k)`. The caller chooses the operation with a callback.',
  'ex-52':
    'A list loops back to an earlier node. Find where the cycle starts using `O(1)` extra memory, then break the cycle.',
  'ex-53':
    'Apply a `K × K` filter to a grayscale image. At the edges, either use zeros outside the image or reuse the nearest edge pixel.',
  'ex-54':
    'Count valid queen placements on an `n × n` board. Use three integer masks to track occupied columns and the two diagonal directions.',
  'ex-55':
    'Map identifier names to integer IDs in `O(1)` average time. Mark deleted slots so a search can still reach keys stored farther along the probe sequence.',
  'ex-56':
    'In a binary search tree, find the `k`-th smallest key and the lowest common ancestor of two keys known to be present.',
  'ex-57':
    'Most entries in this matrix are zero. Use Compressed Sparse Row (CSR) storage to multiply by a vector in `O(nnz)` time, where nnz counts stored nonzero entries.',
  'ex-58':
    'Append or delete lines in a text editor. Support repeated `UNDO` operations and free each stored line when it is no longer needed.',
  'ex-59':
    'A game running at 60 frames per second needs many small allocations. Hand out 8-byte-aligned chunks from one arena. Reset the arena together instead of calling `malloc` and `free` for each chunk.',
  'ex-60':
    'Evaluate formulas such as `-3 + 4 * (2 - 5)` with a recursive descent parser. Handle precedence, parentheses, unary minus, and division by zero.',
};
