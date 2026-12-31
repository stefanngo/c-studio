import type { BankExercise } from '../../types';

const CHECK_HEADER = `static int passed = 0, total = 0;
#define CHECK(expr) do { total++; if (expr) { passed++; printf("  PASS  %s\\n", #expr); } else { printf("  FAIL  %s\\n", #expr); } } while (0)`;

function makeCheckTests(names: string[]) {
  const pts = Math.floor(100 / names.length);
  return names.map((name, i) => ({
    id: `t${i + 1}`,
    name,
    stdin: '',
    expectedStdout: '',
    points: i === names.length - 1 ? 100 - pts * (names.length - 1) : pts,
  }));
}

export const MODERATE_A_EXERCISES: BankExercise[] = [
  {
    id: 'ex-13',
    code: 'EX13',
    title: 'Safe Bounded String Append (strlcat Style)',
    elo: 1100,
    tier: 'moderate',
    tags: ['Strings', 'Pointers'],
    estMinutes: 14,
    prompt:
      'Implement `size_t safe_append(char *dst, size_t dst_cap, const char *src)` that appends `src` to `dst` without ever writing past `dst[dst_cap - 1]`, ALWAYS null-terminating when `dst_cap > 0`, and returning the total length it tried to create (`initial_dst_len + strlen(src)`).',
    constraints: 'Handle dst_cap == 0, full dst, and exact-fit truncation cleanly.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['normal-fit', 'truncation', 'already-full', 'zero-cap']),
    hints: [
      'Measure `dlen = strlen(dst)` (clamped by `dst_cap`) and `slen = strlen(src)`.',
      'If `dlen >= dst_cap`, return `dst_cap + slen` without writing.',
      'Available char slots = `dst_cap - 1 - dlen`. Copy `min(slen, avail)` chars and write `dst[dlen + copied] = \'\\0\'`.',
    ],
    catchTitle: 'strncat’s Third Parameter Is Remaining Chars, Not Buffer Size',
    catchExplanation:
      'Passing `sizeof(dst)` to `strncat` causes buffer overflows because `strncat` appends up to `n` MORE bytes plus `\'\\0\'`! Tracking `dst_cap - 1 - dlen` guarantees zero overflows.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <string.h>

${CHECK_HEADER}

size_t safe_append(char *dst, size_t dst_cap, const char *src) {
    // TODO
    (void)dst; (void)dst_cap; (void)src;
    return 0;
}

int main(void) {
    char b1[12] = "Hi, ";
    CHECK(safe_append(b1, sizeof(b1), "VGU!") == 8 && strcmp(b1, "Hi, VGU!") == 0);

    char b2[7] = "Hello";
    CHECK(safe_append(b2, sizeof(b2), "World") == 10 && strcmp(b2, "HelloW") == 0);

    char b3[6] = "12345";
    CHECK(safe_append(b3, sizeof(b3), "67") == 7 && strcmp(b3, "12345") == 0);

    char b4[4] = "a";
    CHECK(safe_append(b4, 0, "xyz") == 3 && strcmp(b4, "a") == 0);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-14',
    code: 'EX14',
    title: 'Strict Overflow-Checked my_atoi',
    elo: 1100,
    tier: 'moderate',
    tags: ['Strings', 'Types & Overflow', 'I/O & Parsing'],
    estMinutes: 16,
    prompt:
      'Implement `int parse_int_strict(const char *s, int *out)` that skips leading/trailing spaces, parses an optional `+`/`-` and digits into `*out`, and returns `1` ONLY if the entire trimmed token is a valid 32-bit `int` (reject trailing junk like `"12a"`, empty `""`, and overflow beyond `[INT_MIN, INT_MAX]`).',
    constraints: 'Must accept INT_MIN (-2147483648) and INT_MAX (2147483647), and reject 2147483648 and -2147483649.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['valid-signed', 'INT_MAX-and-MIN', 'overflow-rejected', 'trailing-junk', 'empty-or-sign-only']),
    hints: [
      'Accumulate in `long long acc = 0;` (or check `acc > (INT_MAX - d) / 10` before multiplying) so intermediate values never trigger UB.',
      'Handle `sign = -1` carefully: `acc` can reach `2147483648LL` when `sign == -1`, and only `2147483647LL` when `sign == 1`!',
      'Require at least 1 digit AND skip trailing whitespace to verify `*p == \'\\0\'`.',
    ],
    catchTitle: 'Standard atoi Silently Ignores Trailing Garbage and Overflows',
    catchExplanation:
      'C’s `atoi("12abc")` silently returns `12` and overflows with UB! Checking bounds before multiplying and verifying the end of the string catches malformed inputs cleanly.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <limits.h>
#include <ctype.h>

${CHECK_HEADER}

int parse_int_strict(const char *s, int *out) {
    // TODO
    (void)s; (void)out;
    return 0;
}

int main(void) {
    int v = 0;
    CHECK(parse_int_strict("  -42  ", &v) == 1 && v == -42);
    CHECK(parse_int_strict("2147483647", &v) == 1 && v == INT_MAX &&
          parse_int_strict("-2147483648", &v) == 1 && v == INT_MIN);
    CHECK(parse_int_strict("2147483648", &v) == 0 &&
          parse_int_strict("-2147483649", &v) == 0);
    CHECK(parse_int_strict("123abc", &v) == 0);
    CHECK(parse_int_strict("  +  ", &v) == 0 && parse_int_strict("", &v) == 0);
    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-15',
    code: 'EX15',
    title: 'Matrix Border Sum (Degenerate Shapes)',
    elo: 1100,
    tier: 'moderate',
    tags: ['Arrays & 2D', 'Control Flow'],
    estMinutes: 12,
    prompt:
      'Implement `long long border_sum(int rows, int cols, const int *flat)` for a row-major `rows × cols` matrix returning the sum of every border cell ONCE (no double-counted corners, and works for `1×1`, `1×C`, and `R×1` grids!).',
    constraints: '1 <= rows, cols <= 1000. flat[r * cols + c] is cell (r, c).',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['3x4-rect', '1x1-single', '1x5-row', '4x1-col']),
    hints: [
      'A cell `(r, c)` is on the border iff `r == 0 || r == rows - 1 || c == 0 || c == cols - 1`!',
      'Or sum top row, then bottom row only if `rows > 1`, then left col `1..rows-2`, then right col `1..rows-2` only if `cols > 1`.',
      'Always test degenerate `1×1`, `1×C`, and `R×1` inputs on matrix exam tasks!',
    ],
    catchTitle: 'Naive 4-Edge Loops Double-Count Corners and Thin Matrices',
    catchExplanation:
      'On a `1×5` matrix, top row == bottom row! Guarding `rows > 1` / `cols > 1` (or checking the single border condition per cell) handles all degenerate geometries cleanly.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>

${CHECK_HEADER}

long long border_sum(int rows, int cols, const int *flat) {
    // TODO: flat[r * cols + c]
    (void)rows; (void)cols; (void)flat;
    return -1;
}

int main(void) {
    int m1[12] = {1,2,3,4, 5,99,99,6, 7,8,9,10};
    CHECK(border_sum(3, 4, m1) == 55);

    int m2[1] = {42};
    CHECK(border_sum(1, 1, m2) == 42);

    int m3[5] = {1, 2, 3, 4, 5};
    CHECK(border_sum(1, 5, m3) == 15);

    int m4[4] = {10, -2, 3, 9};
    CHECK(border_sum(4, 1, m4) == 20);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-16',
    code: 'EX16',
    title: 'In-Place Array Rotation by k (O(1) Space)',
    elo: 1150,
    tier: 'moderate',
    tags: ['Arrays & 2D', 'Pointers', 'Types & Overflow'],
    estMinutes: 15,
    prompt:
      'Implement `void rotate_right(int *a, int n, long long k)` rotating `a[0..n-1]` right by `k` steps IN PLACE in O(n) time and O(1) extra memory. `k` can be `0`, huge (`2,000,000,000`), or negative (meaning rotate left!).',
    constraints: '0 <= n <= 100000. Must NOT allocate a copy array.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['right-2', 'huge-k', 'negative-k', 'n-zero-or-one']),
    hints: [
      'If `n <= 1`, return immediately. Normalize `int r = (int)(((k % n) + n) % n);`. If `r == 0`, return.',
      'Reversal algorithm: reverse `[0..n-1]`, reverse `[0..r-1]`, reverse `[r..n-1]`!',
      'Write a small `static void rev(int *a, int lo, int hi)` helper to keep it 8 lines total.',
    ],
    catchTitle: '3-Reverse Trick + Modulo Normalization Beats O(k*n) Shifting',
    catchExplanation:
      'Shifting 1 step `k` times times out when `k = 2e9` (just like Mock Exam Part b `ROTATE k`!). Reducing `k % n` and applying 3 in-place reversals runs in O(n) time and O(1) RAM.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>

${CHECK_HEADER}

static int eq(const int *a, const int *b, int n) {
    for (int i = 0; i < n; i++) if (a[i] != b[i]) return 0;
    return 1;
}

void rotate_right(int *a, int n, long long k) {
    // TODO: O(n) time, O(1) extra space
    (void)a; (void)n; (void)k;
}

int main(void) {
    int a1[] = {1, 2, 3, 4, 5}, e1[] = {4, 5, 1, 2, 3};
    rotate_right(a1, 5, 2);
    CHECK(eq(a1, e1, 5));

    int a2[] = {1, 2, 3, 4}, e2[] = {2, 3, 4, 1};
    rotate_right(a2, 4, 2000000003LL);
    CHECK(eq(a2, e2, 4));

    int a3[] = {10, 20, 30, 40}, e3[] = {20, 30, 40, 10};
    rotate_right(a3, 4, -1);
    CHECK(eq(a3, e3, 4));

    int a4[] = {9};
    rotate_right(a4, 1, 5);
    rotate_right(a4, 0, 5);
    CHECK(a4[0] == 9);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-17',
    code: 'EX17',
    title: 'Pointer Aliasing Safe Swap & In-Place Dedup',
    elo: 1150,
    tier: 'moderate',
    tags: ['Pointers', 'Arrays & 2D'],
    estMinutes: 14,
    prompt:
      'Implement two functions: (1) `void safe_swap(int *a, int *b)` that works even when `a == b` (aliased to the same address!), and (2) `int dedup_sorted(int *a, int n)` removing consecutive duplicates in a sorted array in place and returning the new length.',
    constraints: 'Handle a == b aliasing and n == 0 safely.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['swap-distinct', 'swap-aliased-self', 'dedup-normal', 'dedup-empty-and-single']),
    hints: [
      'Never use XOR swap (`*a ^= *b; *b ^= *a; *a ^= *b;`) without checking `if (a == b) return;` — XORing a variable with itself zeros it!',
      'Using a normal `int tmp = *a; *a = *b; *b = tmp;` is BOTH faster and naturally safe when `a == b`.',
      'In `dedup_sorted`: if `n <= 1` return `n`; keep write index `w = 1`, copy `a[i]` whenever `a[i] != a[w - 1]`.',
    ],
    catchTitle: 'Pointer Aliasing Breaks Clever In-Place Tricks',
    catchExplanation:
      'Two pointers `int *a, int *b` can legally point to the exact same memory address! Always verify your algorithm when `a == b` (e.g., swapping `a[i]` with `a[min_idx]` when `i == min_idx`).',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>

${CHECK_HEADER}

void safe_swap(int *a, int *b) {
    // TODO
    (void)a; (void)b;
}

int dedup_sorted(int *a, int n) {
    // TODO
    (void)a; (void)n;
    return -1;
}

int main(void) {
    int x = 10, y = 25;
    safe_swap(&x, &y);
    CHECK(x == 25 && y == 10);

    safe_swap(&x, &x);
    CHECK(x == 25);

    int arr[] = {-2, -2, 0, 1, 1, 1, 5, 5};
    int len = dedup_sorted(arr, 8);
    CHECK(len == 4 && arr[0] == -2 && arr[1] == 0 && arr[2] == 1 && arr[3] == 5);

    int one[] = {7};
    CHECK(dedup_sorted(one, 0) == 0 && dedup_sorted(one, 1) == 1);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-18',
    code: 'EX18',
    title: 'CSV Row Sum Parser (stdin -> stdout)',
    elo: 1150,
    tier: 'moderate',
    tags: ['I/O & Parsing', 'Strings', 'Control Flow'],
    estMinutes: 15,
    prompt:
      'Read lines from `stdin` until EOF. Each line contains comma-separated integers (possibly with spaces around numbers, or blank lines which should be skipped). For each non-empty line, print `count=<k> sum=<s>`.',
    constraints: 'Lines up to 1000 chars. Sums fit in long long.',
    checkMode: 'io',
    maxScore: 100,
    tests: [
      { id: 't1', name: 'multi-line csv', stdin: '10, 20, -5\n7\n', expectedStdout: 'count=3 sum=25\ncount=1 sum=7', points: 34 },
      { id: 't2', name: 'blank lines skipped', stdin: '\n  \n-10,-20\n\n', expectedStdout: 'count=2 sum=-30', points: 33 },
      { id: 't3', name: 'large values', stdin: '1000000000, 1000000000, 1000000000\n', expectedStdout: 'count=3 sum=3000000000', points: 33 },
    ],
    hints: [
      'Read each line with `fgets(line, sizeof(line), stdin)`.',
      'Walk a `const char *p = line;` using `strtoll(p, &end, 10)`! If `end == p`, skip past comma/spaces.',
      'Only print a line if `count > 0` (this automatically skips blank/whitespace-only lines).',
    ],
    catchTitle: 'strtoll + endptr Parses Delimited Streams Cleanly Without Mutating',
    catchExplanation:
      'Unlike `strtok` (which destroys the buffer and fails on empty delimiters), `strtoll(p, &end, 10)` tells you the exact next pointer after each number and naturally uses 64-bit `long long`.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    char line[1024];
    while (fgets(line, sizeof(line), stdin) != NULL) {
        // TODO: parse comma-separated integers and print "count=%d sum=%lld\\n" if count > 0
    }
    return 0;
}
`,
      },
    ],
  },
  {
    id: 'ex-19',
    code: 'EX19',
    title: 'Dynamic Vector Insert & Erase with memmove',
    elo: 1200,
    tier: 'moderate',
    tags: ['Dynamic Memory', 'Pointers', 'Arrays & 2D'],
    estMinutes: 16,
    prompt:
      'Implement `int vec_insert(int **arr, int *n, int *cap, int idx, int val)` and `int vec_erase(int *arr, int *n, int idx)`. Both return `1` on success and `0` on out-of-bounds index (leaving array untouched). Use `memmove` for shifting and safe `tmp = realloc(...)` when growing.',
    constraints: 'Valid insert idx: 0..*n. Valid erase idx: 0..*n-1. Zero leaks.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['insert-front-mid-back', 'insert-oob', 'erase-front-mid-back', 'erase-oob']),
    hints: [
      'Validate `idx` FIRST before allocating or modifying anything!',
      'Insert shift right: `memmove(&(*arr)[idx + 1], &(*arr)[idx], (size_t)(*n - idx) * sizeof(int));` (when `idx < *n`).',
      'Erase shift left: `memmove(&arr[idx], &arr[idx + 1], (size_t)(*n - 1 - idx) * sizeof(int));` (when `idx < *n - 1`).',
    ],
    catchTitle: 'Byte Count vs Element Count in memmove',
    catchExplanation:
      'Passing `*n - idx` instead of `(size_t)(*n - idx) * sizeof(int)` copies only a quarter of the `int`s! Always multiply by `sizeof(*arr)` and validate bounds before mutating.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

${CHECK_HEADER}

int vec_insert(int **arr, int *n, int *cap, int idx, int val) {
    // TODO
    (void)arr; (void)n; (void)cap; (void)idx; (void)val;
    return 0;
}

int vec_erase(int *arr, int *n, int idx) {
    // TODO
    (void)arr; (void)n; (void)idx;
    return 0;
}

int main(void) {
    int *v = NULL, n = 0, cap = 0;
    CHECK(vec_insert(&v, &n, &cap, 0, 20) == 1 &&
          vec_insert(&v, &n, &cap, 0, 10) == 1 &&
          vec_insert(&v, &n, &cap, 2, 30) == 1 &&
          vec_insert(&v, &n, &cap, 1, 15) == 1 &&
          n == 4 && v[0] == 10 && v[1] == 15 && v[2] == 20 && v[3] == 30);

    CHECK(vec_insert(&v, &n, &cap, -1, 99) == 0 && vec_insert(&v, &n, &cap, 5, 99) == 0 && n == 4);

    CHECK(vec_erase(v, &n, 0) == 1 && vec_erase(v, &n, 2) == 1 &&
          n == 2 && v[0] == 15 && v[1] == 20);

    CHECK(vec_erase(v, &n, 2) == 0 && vec_erase(v, &n, -1) == 0 && n == 2);

    free(v);
    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-20',
    code: 'EX20',
    title: '2D Saddle Point with Tie Handling',
    elo: 1200,
    tier: 'moderate',
    tags: ['Arrays & 2D', 'Pointers', 'Control Flow'],
    estMinutes: 15,
    prompt:
      'A saddle point `(r, c)` is simultaneously the MINIMUM value in its row `r` (`<=` all in row) AND the MAXIMUM value in its column `c` (`>=` all in col). Implement `int find_saddle(int rows, int cols, const int *m, int *out_r, int *out_c)` returning `1` for the first saddle point in row-major order, or `0` if none exists.',
    constraints: 'Rows may contain duplicate minimum values — checking ONLY the first min column in a row misses a tied saddle point!',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['unique-saddle', 'tied-row-min-catch', 'no-saddle', '1x1-always-saddle']),
    hints: [
      'Find `row_min` for row `r`, then check EVERY column `c` where `m[r * cols + c] == row_min`!',
      'For each such `c`, scan all rows `k = 0..rows-1` to verify `m[k * cols + c] <= row_min`.',
      'Because we iterate `r` outer and `c` inner, the first match found is guaranteed first in row-major order.',
    ],
    catchTitle: 'Tied Minimums Break "Check Only Argmin Column"',
    catchExplanation:
      'In row `{3, 3}`, column 0 might not be the max of column 0, while column 1 IS the max of column 1! Never discard tied candidates before verifying the second condition.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>

${CHECK_HEADER}

int find_saddle(int rows, int cols, const int *m, int *out_r, int *out_c) {
    // TODO: m[r * cols + c]
    (void)rows; (void)cols; (void)m; (void)out_r; (void)out_c;
    return 0;
}

int main(void) {
    int r = -1, c = -1;
    int m1[] = {1, 2, 3,  4, 5, 6,  7, 8, 9};
    CHECK(find_saddle(3, 3, m1, &r, &c) == 1 && r == 2 && c == 0);

    /* Row 0 has tied min=5 at (0,0) and (0,1); col 0 has 9>5, col 1 has max 5! */
    int m2[] = {5, 5,  9, 2};
    CHECK(find_saddle(2, 2, m2, &r, &c) == 1 && r == 0 && c == 1);

    int m3[] = {1, 4,  3, 2};
    CHECK(find_saddle(2, 2, m3, &r, &c) == 0);

    int m4[] = {-7};
    CHECK(find_saddle(1, 1, m4, &r, &c) == 1 && r == 0 && c == 0);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-21',
    code: 'EX21',
    title: 'Macro Side-Effect & Precedence Audit',
    elo: 1200,
    tier: 'moderate',
    tags: ['Preprocessor & Bitwise', 'Control Flow'],
    estMinutes: 12,
    prompt:
      'Fix the three broken preprocessor utilities in `main.c`: (1) `MUL_ADD(a, b, c)` should safely compute `a * b + c` even with expression args; (2) `safe_clamp(int x, int lo, int hi)` must replace the broken `CLAMP` macro so `safe_clamp(i++, 0, 10)` only increments `i` ONCE; (3) `SWAP_INT(x, y)` must work safely inside a braceless `if (...) SWAP_INT(a, b); else ...`.',
    constraints: 'All 4 checks must pass with zero -Wall -Wextra warnings.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['precedence-fixed', 'single-eval-clamp', 'do-while-swap-if-else', 'swap-negative']),
    hints: [
      'Wrap every parameter and the whole macro in parentheses: `#define MUL_ADD(a, b, c) (((a) * (b)) + (c))`.',
      'Use a `static inline int safe_clamp(int x, int lo, int hi)` function so arguments are evaluated exactly once.',
      'Wrap multi-statement `SWAP_INT` in `do { int _t = (x); (x) = (y); (y) = _t; } while (0)` (no trailing semicolon!).',
    ],
    catchTitle: 'Macros Copy Text Literally — Parenthesize, do/while(0), or Use inline',
    catchExplanation:
      'Text expansion breaks operator precedence, swallows `else` branches, and double-evaluates `i++`. Knowing when to use `do { ... } while (0)` vs `static inline` is essential C hygiene.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>

${CHECK_HEADER}

/* TODO 1: Fix precedence bug in MUL_ADD */
#define MUL_ADD(a, b, c) a * b + c

/* TODO 2: Replace broken macro behavior with a single-evaluation safe_clamp */
static inline int safe_clamp(int x, int lo, int hi) {
    (void)x; (void)lo; (void)hi;
    return -999;
}

/* TODO 3: Fix SWAP_INT so it works safely inside if (...) SWAP_INT(a, b); else ... */
#define SWAP_INT(x, y) do { (void)(x); (void)(y); } while (0)

int main(void) {
    CHECK(MUL_ADD(1 + 2, 3 + 1, 5) * 2 == 34);

    int i = 15;
    int c = safe_clamp(i++, 0, 10);
    CHECK(c == 10 && i == 16);

    int a = 3, b = 9;
    if (a < b)
        SWAP_INT(a, b);
    else
        a = -1;
    CHECK(a == 9 && b == 3);

    int p = -4, q = 7;
    SWAP_INT(p, q);
    CHECK(p == 7 && q == -4);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-22',
    code: 'EX22',
    title: 'Dynamic Word Splitter (char **)',
    elo: 1250,
    tier: 'moderate',
    tags: ['Dynamic Memory', 'Strings', 'Double Pointers'],
    estMinutes: 18,
    prompt:
      'Implement `char **split_words(const char *s, int *out_count)` and `void free_words(char **words, int count)`. Split `s` on one or more spaces `\' \'`, returning a heap array of heap-allocated word strings (`NULL` and `*out_count = 0` when there are no words). Zero memory leaks!',
    constraints: 'Handle leading spaces, multiple consecutive spaces, trailing spaces, and empty strings.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['normal-spaces', 'extra-spaces', 'empty-or-spaces-only', 'single-word']),
    hints: [
      'Either count words in pass 1 then allocate exact `char **` array, OR grow `char **` with `realloc`.',
      'For each word spanning `[start..end)`, allocate `end - start + 1` bytes, `memcpy` the slice, and write `\'\\0\'`.',
      'In `free_words`, guard `if (!words) return;`, loop `free(words[i])`, then `free(words)`.',
    ],
    catchTitle: 'Every Level of char ** Owns Its Own Heap Block',
    catchExplanation:
      'Returning `char **` allocates `1 + count` separate heap blocks (the spine + each string). On 0 words, returning `NULL` with `*out_count = 0` avoids `malloc(0)` pitfalls.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

${CHECK_HEADER}

char **split_words(const char *s, int *out_count) {
    // TODO
    (void)s;
    *out_count = 0;
    return NULL;
}

void free_words(char **words, int count) {
    // TODO
    (void)words; (void)count;
}

int main(void) {
    int n = -1;
    char **w1 = split_words("hello vgu world", &n);
    CHECK(w1 != NULL && n == 3 && strcmp(w1[0], "hello") == 0 && strcmp(w1[2], "world") == 0);
    free_words(w1, n);

    char **w2 = split_words("   alpha   beta   ", &n);
    CHECK(w2 != NULL && n == 2 && strcmp(w2[0], "alpha") == 0 && strcmp(w2[1], "beta") == 0);
    free_words(w2, n);

    char **w3 = split_words("     ", &n);
    CHECK(w3 == NULL && n == 0);
    free_words(w3, n);

    char **w4 = split_words("C11", &n);
    CHECK(w4 != NULL && n == 1 && strcmp(w4[0], "C11") == 0);
    free_words(w4, n);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-23',
    code: 'EX23',
    title: 'Multi-Key Struct Leaderboard Comparator',
    elo: 1250,
    tier: 'moderate',
    tags: ['Structs', 'Function Pointers', 'Strings'],
    estMinutes: 15,
    prompt:
      'Implement `int cmp_player(const void *a, const void *b)` for `qsort` sorting `Player` structs by: (1) higher `rating` (`double`) first; (2) if `rating` is equal, FEWER `penalties` (`int`) first; (3) if still tied, lexicographically smaller `name` (`strcmp`) first.',
    constraints: 'Ratings differ by as little as 0.05 (so casting difference to int FAILS!).',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['fractional-rating-desc', 'penalty-tiebreak', 'name-tiebreak', 'full-order']),
    hints: [
      'Cast `const Player *x = (const Player *)a, *y = (const Player *)b;`.',
      'Compare doubles explicitly: `if (x->rating < y->rating) return 1; if (x->rating > y->rating) return -1;`.',
      'For penalties: `if (x->penalties != y->penalties) return (x->penalties > y->penalties) - (x->penalties < y->penalties);`, finally `return strcmp(x->name, y->name);`.',
    ],
    catchTitle: 'Float Truncation & Multi-Key Strict Weak Ordering',
    catchExplanation:
      'Returning `(int)(y->rating - x->rating)` truncates `0.15` to `0`, scrambling rankings! Explicit `<` / `>` checks preserve strict weak ordering for `qsort`.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

${CHECK_HEADER}

typedef struct {
    char name[32];
    double rating;
    int penalties;
} Player;

int cmp_player(const void *a, const void *b) {
    // TODO
    (void)a; (void)b;
    return 0;
}

int main(void) {
    Player p[] = {
        {"Cuong", 9.50, 2},
        {"Binh",  9.55, 5},
        {"An",    9.50, 2},
        {"Dung",  9.50, 1},
        {"Em",    9.60, 0}
    };
    qsort(p, 5, sizeof(p[0]), cmp_player);
    CHECK(strcmp(p[0].name, "Em") == 0 && strcmp(p[1].name, "Binh") == 0);
    CHECK(strcmp(p[2].name, "Dung") == 0);
    CHECK(strcmp(p[3].name, "An") == 0 && strcmp(p[4].name, "Cuong") == 0);
    CHECK(cmp_player(&p[0], &p[0]) == 0);
    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-24',
    code: 'EX24',
    title: 'Fast Modular Power (Binary Exponentiation)',
    elo: 1250,
    tier: 'moderate',
    tags: ['Functions & Recursion', 'Types & Overflow'],
    estMinutes: 14,
    prompt:
      'Implement `long long mod_pow(long long base, long long exp, long long mod)` computing `(base^exp) % mod` in O(log exp) time for `exp >= 0`, `mod >= 1`. Handle `mod == 1` (answer is ALWAYS `0`, even for `exp == 0`!) and negative `base` properly.',
    constraints: '0 <= exp <= 1e18, 1 <= mod <= 1e9.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['basic-power', 'exp-zero-mod-one-catch', 'huge-exponent', 'negative-base']),
    hints: [
      'Check `if (mod == 1) return 0;` FIRST — otherwise `exp == 0` mistakenly returns `1` instead of `1 % 1 == 0`!',
      'Normalize `base = ((base % mod) + mod) % mod;` before starting.',
      'Recurse or loop: if `exp` is odd multiply `res = (res * base) % mod`, square `base = (base * base) % mod`, and halve `exp /= 2`.',
    ],
    catchTitle: 'exp == 0 with mod == 1 Must Return 0, Not 1',
    catchExplanation:
      'A classic edge case: returning `1` blindly when `exp == 0` violates `x % 1 == 0`. Checking `if (mod == 1) return 0;` and normalizing negative bases handles every corner case.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>

${CHECK_HEADER}

long long mod_pow(long long base, long long exp, long long mod) {
    // TODO
    (void)base; (void)exp; (void)mod;
    return -1;
}

int main(void) {
    CHECK(mod_pow(2, 10, 1000) == 24);
    CHECK(mod_pow(5, 0, 1) == 0 && mod_pow(5, 0, 7) == 1);
    CHECK(mod_pow(3, 1000000000LL, 1000000007LL) == 134484998LL);
    CHECK(mod_pow(-2, 3, 5) == 2);
    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-25',
    code: 'EX25',
    title: 'Double-Pointer Out-Param Range Filter',
    elo: 1300,
    tier: 'moderate',
    tags: ['Double Pointers', 'Dynamic Memory', 'Pointers'],
    estMinutes: 15,
    prompt:
      'Implement `int extract_in_range(const int *a, int n, int lo, int hi, int **out_arr, int *out_n)` that allocates a new heap array containing all elements `lo <= a[i] <= hi` in original order, writes the pointer into `*out_arr` and count into `*out_n`, and returns `1` on success (`0` on bad args). When 0 elements match, set `*out_arr = NULL` and `*out_n = 0` and return `1`.',
    constraints: 'Caller frees `*out_arr`. Zero leaks.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['normal-filter', 'zero-matches-sets-NULL', 'all-match', 'invalid-bounds']),
    hints: [
      'Always initialize `*out_arr = NULL; *out_n = 0;` at the start so caller never holds uninitialized garbage!',
      'Pass 1 counts matching elements; if `count == 0`, return `1` cleanly with `*out_arr == NULL`.',
      'Pass 2 allocates `*out_arr = malloc((size_t)count * sizeof(int))`, fills it, sets `*out_n = count`, returns `1`.',
    ],
    catchTitle: 'Initialize Out-Parameters Before Any Early Return',
    catchExplanation:
      'If a caller passes an uninitialized `int *res;` and you return early without setting `*out_arr = NULL`, `free(res)` in the caller crashes! Setting out-params upfront prevents dangling pointers.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>

${CHECK_HEADER}

int extract_in_range(const int *a, int n, int lo, int hi, int **out_arr, int *out_n) {
    // TODO
    (void)a; (void)n; (void)lo; (void)hi; (void)out_arr; (void)out_n;
    return 0;
}

int main(void) {
    int a[] = {-5, 2, 10, 4, 8, -1};
    int *res = (int *)0x1;
    int rn = -1;

    CHECK(extract_in_range(a, 6, 0, 8, &res, &rn) == 1 &&
          rn == 3 && res != NULL && res[0] == 2 && res[1] == 4 && res[2] == 8);
    free(res);

    res = (int *)0x1;
    CHECK(extract_in_range(a, 6, 100, 200, &res, &rn) == 1 && res == NULL && rn == 0);

    CHECK(extract_in_range(a, 6, -10, 20, &res, &rn) == 1 && rn == 6 && res != NULL);
    free(res);

    CHECK(extract_in_range(a, 6, 10, 5, &res, &rn) == 0 && res == NULL && rn == 0);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-26',
    code: 'EX26',
    title: 'Sorted Linked List Insert via Node **',
    elo: 1300,
    tier: 'moderate',
    tags: ['Linked Lists', 'Double Pointers', 'Dynamic Memory'],
    estMinutes: 16,
    prompt:
      'Implement `void insert_sorted(Node **head, int val)` inserting a new heap `Node` into an ascending singly linked list so it stays sorted, and `void list_free(Node *head)` without use-after-free. Handle empty list, new smallest (replaces head), duplicates, and new largest.',
    constraints: 'Zero memory leaks. Try writing insert_sorted in ~8 lines using `Node **pp = head`!',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['empty-insert', 'head-and-tail', 'middle-and-duplicates', 'descending-stream']),
    hints: [
      'Walk `Node **pp = head; while (*pp != NULL && (*pp)->val < val) pp = &(*pp)->next;`.',
      'Allocate `Node *n = malloc(sizeof(*n)); n->val = val; n->next = *pp; *pp = n;`.',
      'Notice how `Node **pp` needs ZERO `if (*head == NULL)` or `prev` special cases!',
    ],
    catchTitle: 'Pointer-to-Pointer Unifies Head, Middle, and Tail Mutations',
    catchExplanation:
      'Tracking the address of the pointer slot (`Node **pp`) lets `*pp = new_node` update `head` OR `prev->next` with one identical line of code.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>

${CHECK_HEADER}

typedef struct Node {
    int val;
    struct Node *next;
} Node;

void insert_sorted(Node **head, int val) {
    // TODO
    (void)head; (void)val;
}

void list_free(Node *head) {
    // TODO
    (void)head;
}

static int matches(const Node *h, const int *exp, int n) {
    for (int i = 0; i < n; i++) {
        if (!h || h->val != exp[i]) return 0;
        h = h->next;
    }
    return h == NULL;
}

int main(void) {
    Node *h = NULL;
    insert_sorted(&h, 10);
    int e1[] = {10};
    CHECK(matches(h, e1, 1));

    insert_sorted(&h, 5);
    insert_sorted(&h, 20);
    int e2[] = {5, 10, 20};
    CHECK(matches(h, e2, 3));

    insert_sorted(&h, 10);
    insert_sorted(&h, 15);
    int e3[] = {5, 10, 10, 15, 20};
    CHECK(matches(h, e3, 5));
    list_free(h);

    Node *h2 = NULL;
    for (int v = 4; v >= 1; v--) insert_sorted(&h2, v);
    int e4[] = {1, 2, 3, 4};
    CHECK(matches(h2, e4, 4));
    list_free(h2);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-27',
    code: 'EX27',
    title: 'Rectangular Matrix Spiral Flatten',
    elo: 1300,
    tier: 'moderate',
    tags: ['Arrays & 2D', 'Control Flow'],
    estMinutes: 16,
    prompt:
      'Implement `void spiral_order(int rows, int cols, const int *m, int *out)` writing all `rows * cols` elements of row-major matrix `m` into `out` in clockwise spiral order. Must NOT repeat cells on `1×4`, `4×1`, or `2×5` rectangular grids!',
    constraints: '1 <= rows, cols <= 500.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['3x3-square', '2x4-wide', '1x4-single-row', '4x1-single-col']),
    hints: [
      'Maintain 4 inclusive bounds: `top = 0, bottom = rows - 1, left = 0, right = cols - 1`.',
      'After traversing the top row (`top++`) and right col (`right--`), you MUST check `if (top <= bottom)` before the bottom row, and `if (left <= right)` before the left col!',
      'Without those two mid-loop guards, a `1×4` matrix walks right AND then walks back left over the exact same row.',
    ],
    catchTitle: 'Re-Checking Boundaries Mid-Loop Prevents Rectangular Overwrites',
    catchExplanation:
      'Square matrices hide missing `if (top <= bottom)` / `if (left <= right)` guards because all 4 sides collapse together. Always test rectangular `1×N` and `N×1` shapes!',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>

${CHECK_HEADER}

static int eq(const int *a, const int *b, int n) {
    for (int i = 0; i < n; i++) if (a[i] != b[i]) return 0;
    return 1;
}

void spiral_order(int rows, int cols, const int *m, int *out) {
    // TODO
    (void)rows; (void)cols; (void)m; (void)out;
}

int main(void) {
    int out[16];
    int m1[] = {1,2,3, 4,5,6, 7,8,9}, e1[] = {1,2,3,6,9,8,7,4,5};
    spiral_order(3, 3, m1, out);
    CHECK(eq(out, e1, 9));

    int m2[] = {1,2,3,4, 5,6,7,8}, e2[] = {1,2,3,4,8,7,6,5};
    spiral_order(2, 4, m2, out);
    CHECK(eq(out, e2, 8));

    int m3[] = {10,20,30,40}, e3[] = {10,20,30,40};
    spiral_order(1, 4, m3, out);
    CHECK(eq(out, e3, 4));

    int m4[] = {10,20,30,40}, e4[] = {10,20,30,40};
    spiral_order(4, 1, m4, out);
    CHECK(eq(out, e4, 4));

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-28',
    code: 'EX28',
    title: 'Generic Callback reduce & filter_alloc',
    elo: 1350,
    tier: 'moderate',
    tags: ['Function Pointers', 'Dynamic Memory', 'Pointers'],
    estMinutes: 16,
    prompt:
      'Implement two Lecture 8 style higher-order functions: (1) `int reduce_int(const int *a, int n, int init, IntBinOp op)` folding `acc = op(acc, a[i])`; (2) `int *filter_alloc(const int *a, int n, IntPred pred, int *out_n)` returning a heap array of elements where `pred(a[i])` is non-zero (`NULL` and `*out_n = 0` if none).',
    constraints: 'Handle n == 0 and custom callbacks cleanly with zero leaks.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['reduce-sum-and-max', 'reduce-empty', 'filter-positive', 'filter-none']),
    hints: [
      'Start `int acc = init;` so `n == 0` naturally returns `init` without reading `a[0]`.',
      'Call the function pointer directly: `acc = op(acc, a[i]);` and `if (pred(a[i]))`.',
      'For `filter_alloc`, count matches first; if 0, set `*out_n = 0` and return `NULL`.',
    ],
    catchTitle: 'Seeding reduce With an Identity Avoids Empty-Array UB',
    catchExplanation:
      'Starting `acc = a[0]` crashes when `n == 0`! Passing an explicit `init` value (or `INT_MIN` for max) keeps generic higher-order functions total over empty slices.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

${CHECK_HEADER}

typedef int (*IntBinOp)(int, int);
typedef int (*IntPred)(int);

int reduce_int(const int *a, int n, int init, IntBinOp op) {
    // TODO
    (void)a; (void)n; (void)init; (void)op;
    return -1;
}

int *filter_alloc(const int *a, int n, IntPred pred, int *out_n) {
    // TODO
    (void)a; (void)n; (void)pred;
    *out_n = 0;
    return NULL;
}

static int op_add(int a, int b) { return a + b; }
static int op_max(int a, int b) { return a > b ? a : b; }
static int is_pos(int x) { return x > 0; }
static int is_gt100(int x) { return x > 100; }

int main(void) {
    int a[] = {-4, 7, -1, 12, 3};
    CHECK(reduce_int(a, 5, 0, op_add) == 17 && reduce_int(a, 5, INT_MIN, op_max) == 12);
    CHECK(reduce_int(a, 0, 99, op_add) == 99);

    int cnt = -1;
    int *pos = filter_alloc(a, 5, is_pos, &cnt);
    CHECK(pos != NULL && cnt == 3 && pos[0] == 7 && pos[1] == 12 && pos[2] == 3);
    free(pos);

    int *none = filter_alloc(a, 5, is_gt100, &cnt);
    CHECK(none == NULL && cnt == 0);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-29',
    code: 'EX29',
    title: 'Remove ALL Matching Nodes in a Linked List',
    elo: 1350,
    tier: 'moderate',
    tags: ['Linked Lists', 'Double Pointers', 'Dynamic Memory'],
    estMinutes: 16,
    prompt:
      'Implement `int remove_all(Node **head, int target)` removing AND freeing EVERY node whose `val == target`, returning how many nodes were removed. Must handle consecutive matches (including multiple at the head, or deleting the entire list!).',
    constraints: 'Zero leaks, zero use-after-free.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['consecutive-heads', 'consecutive-middle-tail', 'delete-entire-list', 'not-present']),
    hints: [
      'Use `Node **pp = head;` and loop `while (*pp != NULL)`.',
      'Inside the loop: if `(*pp)->val == target`, unlink & free `*pp` (`Node *v = *pp; *pp = v->next; free(v); removed++;`) and DO NOT advance `pp`!',
      'ONLY advance `pp = &(*pp)->next;` in the `else` branch! Advancing unconditionally skips every second consecutive match.',
    ],
    catchTitle: 'Advancing After Unlinking Skips Back-to-Back Matches',
    catchExplanation:
      'When `*pp = victim->next;`, `*pp` ALREADY points to the next unchecked node! Advancing `pp` after deletion skips consecutive duplicates like `5 -> 5 -> 3`.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>

${CHECK_HEADER}

typedef struct Node {
    int val;
    struct Node *next;
} Node;

static Node *make_list(const int *a, int n) {
    Node *h = NULL, **pp = &h;
    for (int i = 0; i < n; i++) {
        *pp = malloc(sizeof(Node));
        (*pp)->val = a[i];
        (*pp)->next = NULL;
        pp = &(*pp)->next;
    }
    return h;
}

static void free_list(Node *h) {
    while (h) { Node *nx = h->next; free(h); h = nx; }
}

static int eq_list(const Node *h, const int *exp, int n) {
    for (int i = 0; i < n; i++) { if (!h || h->val != exp[i]) return 0; h = h->next; }
    return h == NULL;
}

int remove_all(Node **head, int target) {
    // TODO
    (void)head; (void)target;
    return -1;
}

int main(void) {
    int a1[] = {5, 5, 1, 5, 2, 5, 5};
    Node *l1 = make_list(a1, 7);
    int e1[] = {1, 2};
    CHECK(remove_all(&l1, 5) == 5 && eq_list(l1, e1, 2));
    free_list(l1);

    int a2[] = {1, 9, 9, 2, 9};
    Node *l2 = make_list(a2, 5);
    int e2[] = {1, 2};
    CHECK(remove_all(&l2, 9) == 3 && eq_list(l2, e2, 2));
    free_list(l2);

    int a3[] = {7, 7, 7};
    Node *l3 = make_list(a3, 3);
    CHECK(remove_all(&l3, 7) == 3 && l3 == NULL);

    int a4[] = {1, 2};
    Node *l4 = make_list(a4, 2);
    CHECK(remove_all(&l4, 99) == 0 && eq_list(l4, a4, 2));
    free_list(l4);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-30',
    code: 'EX30',
    title: 'Timestamped Log Range Filter (stdin -> stdout)',
    elo: 1350,
    tier: 'moderate',
    tags: ['I/O & Parsing', 'Structs', 'Strings'],
    estMinutes: 18,
    prompt:
      'First line of `stdin` is a query window `HH:MM:SS HH:MM:SS` (inclusive). Following lines are logs `HH:MM:SS LEVEL MESSAGE...` (some lines may be malformed or have out-of-range times like `25:00:00` — silently ignore malformed lines!). Print each valid log whose timestamp falls within `[start, end]`, or `NONE` if zero matched.',
    constraints: 'Valid time: 0<=H<=23, 0<=M<=59, 0<=S<=59. Check sscanf return counts!',
    checkMode: 'io',
    maxScore: 100,
    tests: [
      {
        id: 't1',
        name: 'filter window + malformed skipped',
        stdin: '09:00:00 10:30:00\n08:59:59 INFO early\n09:00:00 WARN boot ok\n25:10:00 ERR bad time\ngarbage line\n10:30:00 INFO done\n',
        expectedStdout: '09:00:00 WARN boot ok\n10:30:00 INFO done',
        points: 35,
      },
      {
        id: 't2',
        name: 'no matches prints NONE',
        stdin: '12:00:00 13:00:00\n11:59:59 INFO before\n13:00:01 INFO after\n',
        expectedStdout: 'NONE',
        points: 35,
      },
      {
        id: 't3',
        name: 'exact single second window',
        stdin: '00:00:00 00:00:00\n00:00:00 ERR midnight\n00:00:01 INFO next\n',
        expectedStdout: '00:00:00 ERR midnight',
        points: 30,
      },
    ],
    hints: [
      'Convert valid `(h, m, s)` to total seconds `h * 3600 + m * 60 + s` so range comparison is a single integer check `lo <= t && t <= hi`!',
      'Strip `\\r\\n` from each line first, then parse `int h, m, s; char lvl[16];` with `sscanf(line, "%d:%d:%d %15s", &h, &m, &s, lvl) == 4`.',
      'Validate `0 <= h && h <= 23 && 0 <= m && m <= 59 && 0 <= s && s <= 59` before accepting the line.',
    ],
    catchTitle: 'Flatten Structured Time to Scalar Seconds & Validate Every Field',
    catchExplanation:
      'Nested `if (h1 < h2 || (h1 == h2 && ...))` chains are bug magnets. Converting `HH:MM:SS` to `int seconds` after validating ranges cuts 15 lines of brittle conditionals to one clean comparison.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <string.h>

static int to_sec(int h, int m, int s) {
    if (h < 0 || h > 23 || m < 0 || m > 59 || s < 0 || s > 59) return -1;
    return h * 3600 + m * 60 + s;
}

int main(void) {
    char line[512];
    if (!fgets(line, sizeof(line), stdin)) return 0;
    int h1, m1, s1, h2, m2, s2;
    if (sscanf(line, "%d:%d:%d %d:%d:%d", &h1, &m1, &s1, &h2, &m2, &s2) != 6) return 0;
    int lo = to_sec(h1, m1, s1), hi = to_sec(h2, m2, s2);
    if (lo < 0 || hi < 0) return 0;

    // TODO: read remaining log lines, validate time & level, print matches or NONE
    (void)lo; (void)hi;
    return 0;
}
`,
      },
    ],
  },
];
