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

export const EASY_EXERCISES: BankExercise[] = [
  {
    id: 'ex-01',
    code: 'EX01',
    title: 'Safe Digit Sum Including INT_MIN',
    elo: 800,
    tier: 'easy',
    tags: ['Types & Overflow', 'Control Flow'],
    estMinutes: 10,
    prompt:
      'Implement `int safe_digit_sum(int n)` returning the sum of decimal digits of `n` as a non-negative `int`. Your function MUST handle `n = 0`, negative numbers, AND `INT_MIN` (`-2147483648`) without signed integer overflow.',
    constraints: 'INT_MIN <= n <= INT_MAX. No undefined behavior under -fsanitize=address/undefined.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['zero', 'positive', 'negative', 'INT_MAX', 'INT_MIN']),
    hints: [
      'Doing `if (n < 0) n = -n;` overflows when `n == INT_MIN` because `+2147483648` does not fit in a 32-bit `int`.',
      'Option A: widen to `long long v = n; if (v < 0) v = -v;`.',
      'Option B (pure int): keep `n` negative or extract `int d = n % 10; sum += (d < 0 ? -d : d); n /= 10;`.',
    ],
    catchTitle: 'Negating INT_MIN is Signed Overflow (UB)',
    catchExplanation:
      'Two’s complement is asymmetric: 32-bit `int` ranges from `-2147483648` to `+2147483647`. Always widen to `long long` (or handle negative `%` remainders directly) before taking absolute values.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <limits.h>

${CHECK_HEADER}

int safe_digit_sum(int n) {
    // TODO: handle INT_MIN safely without signed overflow!
    (void)n;
    return -1;
}

int main(void) {
    CHECK(safe_digit_sum(0) == 0);
    CHECK(safe_digit_sum(12345) == 15);
    CHECK(safe_digit_sum(-908) == 17);
    CHECK(safe_digit_sum(INT_MAX) == 46);
    CHECK(safe_digit_sum(INT_MIN) == 47);
    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-02',
    code: 'EX02',
    title: 'Circular Index Wrap-Around',
    elo: 800,
    tier: 'easy',
    tags: ['Types & Overflow', 'Control Flow'],
    estMinutes: 10,
    prompt:
      'Implement `int wrap_index(int index, int len)` returning the canonical circular index in `[0, len - 1]` for any integer `index` (positive, zero, or arbitrarily negative, such as `-1` or `-1000000000`) assuming `len > 0`.',
    constraints: 'len >= 1, index may be negative up to -1e9.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['in-range', 'positive-wrap', 'minus-one', 'large-negative', 'len-one']),
    hints: [
      'In C, `-1 % 5` evaluates to `-1`, NOT `4` (unlike Python!).',
      'Compute `int r = index % len;`. If `r < 0`, add `len`.',
      'Equivalently: `((index % len) + len) % len` works cleanly without risking overflow of `index + len`.',
    ],
    catchTitle: 'C Modulo Keeps the Dividend’s Sign',
    catchExplanation:
      'Python’s `%` returns a non-negative remainder for positive divisors, whereas C’s `%` truncates toward zero so `-1 % 5 == -1`. Using `((i % n) + n) % n` prevents negative array indexing bugs (and powers circular rotation in exams!).',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>

${CHECK_HEADER}

int wrap_index(int index, int len) {
    // TODO
    (void)index; (void)len;
    return -1;
}

int main(void) {
    CHECK(wrap_index(2, 5) == 2);
    CHECK(wrap_index(12, 5) == 2);
    CHECK(wrap_index(-1, 5) == 4);
    CHECK(wrap_index(-1000000001, 4) == 3);
    CHECK(wrap_index(-7, 1) == 0);
    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-03',
    code: 'EX03',
    title: 'Overflow-Free Weighted Average',
    elo: 850,
    tier: 'easy',
    tags: ['Types & Overflow', 'Arrays & 2D'],
    estMinutes: 10,
    prompt:
      'Implement `double array_average_safe(const int a[], int n)` returning the exact arithmetic mean of `n >= 1` integers — even when individual elements are near `1,000,000,000` so an `int` sum would overflow!',
    constraints: '1 <= n <= 100000, elements in [-2e9, 2e9]. Accuracy within 1e-6.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['small-mixed', 'all-negative', 'large-positive-no-overflow', 'single-element']),
    hints: [
      'Accumulate the sum in a `long long` (or `double`) instead of `int`.',
      'Divide `(double)sum / n`, NOT `(double)(sum / n)`!',
      'Check `fabs(got - expected) < 1e-6` behavior for negative averages too.',
    ],
    catchTitle: 'Both Accumulator Overflow and Integer Division',
    catchExplanation:
      'Two silent C traps live in one 3-line function: summing large `int`s in an `int` overflows before the division even happens, and dividing before casting throws away the fractional part.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <math.h>

${CHECK_HEADER}

double array_average_safe(const int a[], int n) {
    // TODO
    (void)a; (void)n;
    return 0.0;
}

int main(void) {
    int a1[] = {1, 2, 3, 4};
    int a2[] = {-5, -3, -8};
    int a3[] = {2000000000, 2000000000, 2000000000};
    int a4[] = {-7};
    CHECK(fabs(array_average_safe(a1, 4) - 2.5) < 1e-6);
    CHECK(fabs(array_average_safe(a2, 3) - (-16.0 / 3.0)) < 1e-6);
    CHECK(fabs(array_average_safe(a3, 3) - 2000000000.0) < 1e-6);
    CHECK(fabs(array_average_safe(a4, 1) - (-7.0)) < 1e-6);
    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-04',
    code: 'EX04',
    title: 'Case-Preserving Caesar Shift',
    elo: 850,
    tier: 'easy',
    tags: ['Strings', 'Types & Overflow'],
    estMinutes: 12,
    prompt:
      'Implement `void caesar_shift(char s[], int shift)` to shift English letters in place by `shift` positions (`shift` may be negative or `> 26`), keeping uppercase uppercase, lowercase lowercase, and leaving digits/punctuation untouched.',
    constraints: 'shift in [-100000, 100000]. Do not overflow signed char.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['basic-forward', 'wrap-z', 'negative-shift', 'large-shift-symbols']),
    hints: [
      'Normalize `int k = ((shift % 26) + 26) % 26;` once at the start.',
      'For lowercase `\'a\' <= s[i] && s[i] <= \'z\'`, compute `(char)(\'a\' + (s[i] - \'a\' + k) % 26)`.',
      'Never do `s[i] + k` directly in a `char` before subtracting `\'a\'` — `\'z\' + 10` exceeds signed `char` max `127`!',
    ],
    catchTitle: 'Signed char Overflows Past 127',
    catchExplanation:
      'On x86-64 Linux, `char` is signed (`-128..127`), and `\'z\'` is `122`. Adding even `+10` to `\'z\'` wraps negative if stored in a `char`! Always normalize to `0..25` in `int` first.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <string.h>

${CHECK_HEADER}

void caesar_shift(char s[], int shift) {
    // TODO
    (void)s; (void)shift;
}

int main(void) {
    char s1[] = "Hello, VGU!";
    caesar_shift(s1, 3);
    CHECK(strcmp(s1, "Khoor, YJX!") == 0);

    char s2[] = "xyz XYZ";
    caesar_shift(s2, 5);
    CHECK(strcmp(s2, "cde CDE") == 0);

    char s3[] = "abc-123";
    caesar_shift(s3, -3);
    CHECK(strcmp(s3, "xyz-123") == 0);

    char s4[] = "Zz!09";
    caesar_shift(s4, -2601);
    CHECK(strcmp(s4, "Yy!09") == 0);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-05',
    code: 'EX05',
    title: 'In-Place Subarray Slice Reverse',
    elo: 900,
    tier: 'easy',
    tags: ['Arrays & 2D', 'Pointers'],
    estMinutes: 10,
    prompt:
      'Implement `void reverse_range(int *a, int lo, int hi)` that reverses elements `a[lo..hi]` inclusive in place. If `lo >= hi` (empty or single-element range), it must do nothing safely.',
    constraints: 'Assume lo and hi are valid indices whenever lo < hi.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['middle-slice', 'full-array', 'single-elem', 'inverted-range']),
    hints: [
      'Use two indices or pointers moving inward: `while (lo < hi) { swap; lo++; hi--; }`.',
      'Using `while (lo < hi)` automatically handles `lo == hi`, `lo > hi`, even lengths, and odd lengths!',
      'Be sure not to touch elements outside `[lo, hi]`.',
    ],
    catchTitle: 'Inward Two-Pointer Loop Eliminates Midpoint Off-By-One Bugs',
    catchExplanation:
      'Writing `while (lo < hi)` cleanly avoids double-swapping AND handles empty/single/inverted ranges automatically — and becomes the exact building block for array rotation (EX16).',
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

void reverse_range(int *a, int lo, int hi) {
    // TODO
    (void)a; (void)lo; (void)hi;
}

int main(void) {
    int a1[] = {1, 2, 3, 4, 5, 6}, e1[] = {1, 5, 4, 3, 2, 6};
    reverse_range(a1, 1, 4);
    CHECK(eq(a1, e1, 6));

    int a2[] = {10, 20, 30}, e2[] = {30, 20, 10};
    reverse_range(a2, 0, 2);
    CHECK(eq(a2, e2, 3));

    int a3[] = {7, 8, 9}, e3[] = {7, 8, 9};
    reverse_range(a3, 1, 1);
    CHECK(eq(a3, e3, 3));

    reverse_range(a3, 2, 0);
    CHECK(eq(a3, e3, 3));

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-06',
    code: 'EX06',
    title: 'Strict Second Largest (No Sentinel Trap)',
    elo: 900,
    tier: 'easy',
    tags: ['Arrays & 2D', 'Control Flow', 'Pointers'],
    estMinutes: 12,
    prompt:
      'Implement `int second_largest(const int a[], int n, int *out)` that finds the strictly second-largest DISTINCT value in `a[0..n-1]`, stores it in `*out`, and returns `1`. If fewer than 2 distinct values exist (e.g., `n < 2` or all elements equal), return `0` without relying on `INT_MIN` as a sentinel (since `INT_MIN` itself might be the true answer!).',
    constraints: 'Elements can be any int including INT_MIN and INT_MAX.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['normal', 'duplicates-of-max', 'all-equal', 'contains-INT_MIN', 'single-elem']),
    hints: [
      'Track `int max1 = a[0];` and a boolean flag `int has_max2 = 0, max2 = 0;`.',
      'When `a[i] > max1`, demote `max2 = max1; has_max2 = 1; max1 = a[i];`.',
      'When `a[i] < max1 && (!has_max2 || a[i] > max2)`, set `max2 = a[i]; has_max2 = 1;`.',
    ],
    catchTitle: 'Never Use INT_MIN as a "Not Found" Sentinel',
    catchExplanation:
      'If an array is `{5, INT_MIN}`, a sentinel `max2 = INT_MIN` falsely concludes "no second largest exists"! Always use a separate boolean `has_max2` flag.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <limits.h>

${CHECK_HEADER}

int second_largest(const int a[], int n, int *out) {
    // TODO
    (void)a; (void)n; (void)out;
    return 0;
}

int main(void) {
    int out = 0;
    int a1[] = {3, 9, 1, 7};
    CHECK(second_largest(a1, 4, &out) == 1 && out == 7);

    int a2[] = {9, 9, 4, 9};
    CHECK(second_largest(a2, 4, &out) == 1 && out == 4);

    int a3[] = {-5, -5, -5};
    CHECK(second_largest(a3, 3, &out) == 0);

    int a4[] = {5, INT_MIN};
    CHECK(second_largest(a4, 2, &out) == 1 && out == INT_MIN);

    int a5[] = {42};
    CHECK(second_largest(a5, 1, &out) == 0);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-07',
    code: 'EX07',
    title: 'In-Place Leading & Trailing Trim',
    elo: 900,
    tier: 'easy',
    tags: ['Strings', 'I/O & Parsing', 'Pointers'],
    estMinutes: 12,
    prompt:
      'Implement `void trim_inplace(char s[])` removing all leading and trailing whitespace (`\' \'`, `\'\\t\'`, `\'\\r\'`, `\'\\n\'`) while preserving internal spaces. Must work cleanly on empty and all-whitespace strings.',
    constraints: 'O(n) time, O(1) extra memory. Do not use strcpy on overlapping ranges (use memmove or a loop).',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['both-ends', 'internal-preserved', 'all-whitespace', 'empty-string']),
    hints: [
      'Find first non-whitespace index `start` using `isspace((unsigned char)s[start])`.',
      'If `s[start] == \'\\0\'`, set `s[0] = \'\\0\'` and return immediately!',
      'Find last non-whitespace index `end` from the back, compute `len = end - start + 1`, call `memmove(s, s + start, len)`, and set `s[len] = \'\\0\'`.',
    ],
    catchTitle: 'strcpy on Overlapping Memory is Undefined Behavior',
    catchExplanation:
      'Shifting `s + start` down into `s` overlaps! `strcpy(s, s + start)` is UB in C. Use `memmove` (or a manual forward byte loop) and always cast `char` to `(unsigned char)` before passing to `<ctype.h>` functions.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <string.h>
#include <ctype.h>

${CHECK_HEADER}

void trim_inplace(char s[]) {
    // TODO
    (void)s;
}

int main(void) {
    char s1[] = "  \\t hello world \\r\\n ";
    trim_inplace(s1);
    CHECK(strcmp(s1, "hello world") == 0);

    char s2[] = "a   b";
    trim_inplace(s2);
    CHECK(strcmp(s2, "a   b") == 0);

    char s3[] = "   \\t\\n  ";
    trim_inplace(s3);
    CHECK(strcmp(s3, "") == 0);

    char s4[] = "";
    trim_inplace(s4);
    CHECK(strcmp(s4, "") == 0);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-08',
    code: 'EX08',
    title: 'Reverse Search with size_t (No Underflow)',
    elo: 950,
    tier: 'easy',
    tags: ['Types & Overflow', 'Arrays & 2D', 'Control Flow'],
    estMinutes: 10,
    prompt:
      'Implement `ptrdiff_t find_last(const int *a, size_t n, int target)` returning the LAST index (`0 .. n-1`) where `a[i] == target`, or `-1` if not found (including `n == 0`). Traverse backwards safely without `size_t` underflow!',
    constraints: 'n may be 0. Do not use `for (size_t i = n - 1; i >= 0; i--)`.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['multiple-hits', 'only-at-zero', 'not-found', 'empty-array']),
    hints: [
      'A downward `size_t` loop `for (size_t i = n; i-- > 0; )` checks `i > 0` BEFORE decrementing, so it visits `n-1, n-2, ..., 0` and stops cleanly!',
      'Notice when `n == 0`, `i-- > 0` evaluates `0 > 0` (false) immediately and never underflows into the body.',
      'Return `(ptrdiff_t)i` on match, and `-1` after the loop.',
    ],
    catchTitle: 'The Classic size_t Countdown Infinite Loop',
    catchExplanation:
      'Because `size_t` is unsigned, `i >= 0` is ALWAYS true and `0 - 1` wraps to `SIZE_MAX` (crash on `a[SIZE_MAX]`). The idiom `for (size_t i = n; i-- > 0; )` cleanly walks `n-1` down to `0` even when `n == 0`.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stddef.h>

${CHECK_HEADER}

ptrdiff_t find_last(const int *a, size_t n, int target) {
    // TODO: scan backward safely using size_t
    (void)a; (void)n; (void)target;
    return -2;
}

int main(void) {
    int a[] = {5, 2, 5, 8, 2};
    CHECK(find_last(a, 5, 5) == 2);
    CHECK(find_last(a, 5, 8) == 3);
    CHECK(find_last(a, 5, 99) == -1);
    CHECK(find_last(a, 0, 5) == -1);
    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-09',
    code: 'EX09',
    title: 'Overflow-Safe Primality for INT_MAX',
    elo: 950,
    tier: 'easy',
    tags: ['Types & Overflow', 'Functions & Recursion', 'Control Flow'],
    estMinutes: 12,
    prompt:
      'Implement `int is_prime_safe(int n)` returning `1` if `n` is prime and `0` otherwise — including `n = INT_MAX` (`2147483647`, which is Mersenne prime 2^31 - 1!) and `n = 2147483646` without overflowing `i * i`.',
    constraints: 'INT_MIN <= n <= INT_MAX. Must finish well under 10ms.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['small-edge', 'composite-odd', 'INT_MAX-prime', 'near-INT_MAX-composite', 'negative']),
    hints: [
      'When `i = 46341`, `i * i = 2147488281` overflows 32-bit signed `int` and turns negative, making `i * i <= INT_MAX` loop forever!',
      'Write the loop condition as `i <= n / i` instead of `i * i <= n`!',
      'Handle `n < 2`, `n == 2`, even numbers, then step odd divisors `i = 3; i <= n / i; i += 2`.',
    ],
    catchTitle: 'i * i <= n Overflows Near INT_MAX',
    catchExplanation:
      'Writing `i <= n / i` (or `(long long)i * i <= n`) mathematically tests the exact same square-root bound while never overflowing `int`!',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <limits.h>

${CHECK_HEADER}

int is_prime_safe(int n) {
    // TODO: test divisors up to sqrt(n) without overflowing i * i
    (void)n;
    return -1;
}

int main(void) {
    CHECK(is_prime_safe(1) == 0 && is_prime_safe(2) == 1);
    CHECK(is_prime_safe(91) == 0 && is_prime_safe(97) == 1);
    CHECK(is_prime_safe(INT_MAX) == 1);
    CHECK(is_prime_safe(2147483645) == 0);
    CHECK(is_prime_safe(-17) == 0);
    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-10',
    code: 'EX10',
    title: 'Unsigned Bitset Flag Ops (32-Bit Safe)',
    elo: 1000,
    tier: 'easy',
    tags: ['Preprocessor & Bitwise', 'Types & Overflow'],
    estMinutes: 12,
    prompt:
      'Implement 4 bitwise helpers on a `uint32_t` mask: `bit_set(m, k)`, `bit_clear(m, k)`, `bit_toggle(m, k)`, and `bit_count(m)` (popcount). Must work cleanly for `k = 0` AND `k = 31` (top bit) without signed shift UB!',
    constraints: '0 <= k <= 31. Use unsigned literal `1u << k`.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['set-bit-31', 'clear-bit', 'toggle-bit', 'popcount']),
    hints: [
      'Use `1u << k` (unsigned!) instead of `1 << k`, because shifting signed `1` into bit 31 is Undefined Behavior in C11.',
      'Set: `m | (1u << k)`. Clear: `m & ~(1u << k)`. Toggle: `m ^ (1u << k)`.',
      'Kernighan popcount trick: `while (m) { m &= (m - 1); count++; }` clears the lowest 1-bit each iteration!',
    ],
    catchTitle: '1 << 31 is Signed Shift Undefined Behavior',
    catchExplanation:
      'An integer literal `1` has signed type `int`. Left-shifting `1` into the sign bit (`1 << 31`) is UB in C11. Always write `1u << k` (or `UINT32_C(1) << k`).',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdint.h>

${CHECK_HEADER}

uint32_t bit_set(uint32_t m, int k) { (void)m; (void)k; return 0; }
uint32_t bit_clear(uint32_t m, int k) { (void)m; (void)k; return 0; }
uint32_t bit_toggle(uint32_t m, int k) { (void)m; (void)k; return 0; }
int bit_count(uint32_t m) { (void)m; return -1; }

int main(void) {
    CHECK(bit_set(0u, 31) == 0x80000000u);
    CHECK(bit_clear(0xFFu, 3) == 0xF7u);
    CHECK(bit_toggle(0x05u, 0) == 0x04u && bit_toggle(0x04u, 0) == 0x05u);
    CHECK(bit_count(0x8000000Fu) == 5 && bit_count(0u) == 0);
    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-11',
    code: 'EX11',
    title: 'Run-Length Encoder (stdin -> stdout)',
    elo: 1000,
    tier: 'easy',
    tags: ['Strings', 'I/O & Parsing', 'Control Flow'],
    estMinutes: 15,
    prompt:
      'Read one line from `stdin` (max 1000 chars, strip trailing `\\r`/`\\n`) and print its run-length encoding as `<char><count>` pairs to `stdout` (e.g., `aaabbc` -> `a3b2c1`). If the line is empty, print `EMPTY`.',
    constraints: 'Line length 0..1000. Do not forget the final run at the end of the string.',
    checkMode: 'io',
    maxScore: 100,
    tests: [
      { id: 't1', name: 'standard runs', stdin: 'aaabbc\n', expectedStdout: 'a3b2c1', points: 25 },
      { id: 't2', name: 'single char', stdin: 'Z\n', expectedStdout: 'Z1', points: 25 },
      { id: 't3', name: 'all distinct', stdin: 'abcd\n', expectedStdout: 'a1b1c1d1', points: 25 },
      { id: 't4', name: 'empty line', stdin: '\n', expectedStdout: 'EMPTY', points: 25 },
    ],
    hints: [
      'Read with `fgets(buf, sizeof(buf), stdin)` and strip newline via `buf[strcspn(buf, "\\r\\n")] = \'\\0\';`.',
      'If `buf[0] == \'\\0\'`, print `EMPTY\\n` and return.',
      'Loop while `buf[i] != \'\\0\'`: count consecutive matches `while (buf[j] == buf[i]) j++;`, print `printf("%c%d", buf[i], j - i);`, and set `i = j`.',
    ],
    catchTitle: 'Flushing the Final Run Without Duplicate Code',
    catchExplanation:
      'Grouping inner-while runs (`int j = i; while (s[j] == s[i]) j++;`) naturally handles single characters and the final run at `\'\\0\'` without needing a separate flush step after the loop.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <string.h>

int main(void) {
    char buf[1024];
    if (!fgets(buf, sizeof(buf), stdin)) {
        printf("EMPTY\\n");
        return 0;
    }
    buf[strcspn(buf, "\\r\\n")] = '\\0';
    // TODO: print run-length encoding or EMPTY
    return 0;
}
`,
      },
    ],
  },
  {
    id: 'ex-12',
    code: 'EX12',
    title: 'Pointer-Only Even/Odd Partition',
    elo: 1000,
    tier: 'easy',
    tags: ['Pointers', 'Arrays & 2D', 'Control Flow'],
    estMinutes: 12,
    prompt:
      'Implement `int partition_evens(int *a, int n)` using two pointers so that all EVEN numbers appear before all ODD numbers in `a[0..n-1]`, and return the count of even numbers. Handle negative odd numbers like `-3` correctly (`-3 % 2 == -1 != 0`)!',
    constraints: 'O(n) time, O(1) extra space. Handle n = 0, all evens, all odds, and negatives.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['mixed-with-negatives', 'all-odds', 'all-evens', 'empty-array']),
    hints: [
      'NEVER test oddness with `x % 2 == 1` in C because `-3 % 2 == -1`! Test evenness with `x % 2 == 0`!',
      'Keep a write pointer `int *w = a;` and scan `int *r = a; r < a + n; r++`. Whenever `*r % 2 == 0`, swap `*w` and `*r`, and advance `w++`.',
      'Return `(int)(w - a)` — pointer subtraction automatically gives the count of evens!',
    ],
    catchTitle: 'Testing Oddness with x % 2 == 1 Fails on Negatives',
    catchExplanation:
      'Because `-3 % 2 == -1` in C, `x % 2 == 1` classifies `-3` as NOT odd! Always write `x % 2 == 0` (even) or `x % 2 != 0` (odd).',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>

${CHECK_HEADER}

static int valid_partition(const int *a, int n, int k) {
    for (int i = 0; i < k; i++) if (a[i] % 2 != 0) return 0;
    for (int i = k; i < n; i++) if (a[i] % 2 == 0) return 0;
    return 1;
}

int partition_evens(int *a, int n) {
    // TODO: move all evens before odds and return count of evens
    (void)a; (void)n;
    return -1;
}

int main(void) {
    int a1[] = {-3, 4, -2, 7, 0, -5};
    int k1 = partition_evens(a1, 6);
    CHECK(k1 == 3 && valid_partition(a1, 6, k1));

    int a2[] = {-1, 3, -7};
    int k2 = partition_evens(a2, 3);
    CHECK(k2 == 0 && valid_partition(a2, 3, k2));

    int a3[] = {2, -4, 6};
    int k3 = partition_evens(a3, 3);
    CHECK(k3 == 3 && valid_partition(a3, 3, k3));

    CHECK(partition_evens(a3, 0) == 0);
    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
];
