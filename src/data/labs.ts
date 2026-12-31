import type { LabExercise } from '../types';

const INK_DATA_18_EM_1 = `[\\sqrt 4 8]
2\t0\t119
0\t6\t122
0\t14\t128
0\t46\t155
0\t73\t187
0\t85\t152
0\t87\t149
0\t96\t146
0\t100\t132
0\t103\t112
0\t114\t105
0\t114\t97
0\t119\t91
0\t123\t73
0\t132\t64
0\t132\t59
0\t146\t46
0\t147\t40
0\t150\t27
0\t160\t18
0\t162\t13
0\t162\t10
0\t185\t5
0\t242\t5
0\t255\t0
0\t294\t-1
0\t392\t-7
0\t449\t-6
0\t436\t0
4\t433\t0
2\t210\t37
0\t201\t55
0\t195\t81
0\t196\t119
0\t187\t132
0\t182\t169
0\t182\t164
0\t231\t157
0\t247\t157
4\t278\t160
2\t251\t68
0\t256\t158
0\t255\t193
0\t260\t210
0\t264\t234
4\t264\t219
2\t333\t105
0\t324\t102
0\t326\t84
0\t333\t82
0\t339\t78
0\t346\t78
0\t349\t77
0\t353\t73
0\t387\t78
0\t401\t100
0\t395\t102
0\t389\t106
0\t374\t123
0\t324\t146
0\t319\t160
0\t313\t165
0\t313\t181
0\t319\t196
0\t337\t210
0\t366\t214
0\t370\t211
0\t396\t201
0\t406\t191
0\t410\t178
0\t411\t168
0\t409\t147
0\t399\t136
0\t370\t125
0\t327\t122
0\t324\t109
0\t316\t108
0\t314\t106
0\t314\t93
0\t316\t91
4\t333\t91
`;

export const OFFICIAL_LABS: LabExercise[] = [
  {
    id: 'lab01',
    labNumber: 'Lab 1',
    title: 'C Fundamentals',
    subtitle: 'lab01.c — Types, loops, recursion, primes, GCD, and switch',
    estMinutes: 45,
    syllabusTopics: ['Types & Overflow', 'Control Flow', 'Functions & Recursion'],
    description:
      'Implement all 8 functions in the official VGU Lab 1 starter until all 29 CHECK assertions pass. Pay close attention to `long` return types for `factorial(15)` and `fib_loop(80)`, negative inputs in `sum_digits`, and grouped `switch` cases in `days_in_month`.',
    briefing: {
      purpose:
        'Build fluency with C fundamentals from Lectures 1–2: choosing 64-bit `long` over 32-bit `int` to avoid silent overflow, writing clean loops vs recursion, and using `switch` fall-through for calendar rules.',
      providedFiles: [
        {
          name: 'lab01.c',
          role: 'Editable starter containing the `CHECK` test macro, 8 `TODO` function stubs (1.1–1.8), and a complete `main()` test runner at the bottom.',
        },
      ],
      tasks: [
        '1.1–1.2 `add(a, b)` & `sum_digits(n)`: warm up and handle negative numbers (`sum_digits(-12) == 3`).',
        '1.3–1.4 `factorial(n)`, `fib_recursive(n)`, `fib_loop(n)`: use `long` accumulators so `15!` and `fib_loop(80)` never overflow 32-bit `int`.',
        '1.5–1.6 `is_prime(n)` & `gcd(a, b)`: guard `n < 2`, stop divisors at `i <= n / i`, and use Euclid\'s loop for GCD.',
        '1.7–1.8 `is_leap_year(y)` & `days_in_month(m, y)`: group 31-day and 30-day months inside one `switch`, return `0` for invalid months.',
      ],
      verificationNote: '29 built-in `CHECK(...)` assertions inside `main()`. Compile with `gcc -Wall -Wextra lab01.c -o lab01 && ./lab01` in the terminal or click Run All Tests.',
    },
    compileFlags: [],
    checkMode: 'check-macro',
    totalChecks: 29,
    hints: [
      'For sum_digits(-12): if n < 0, negate it first (or handle n % 10 with abs) so the digit sum is positive.',
      'For factorial and fib_loop: use `long` for your accumulator variables so 15! and fib(80) do not overflow 32-bit int!',
      'For days_in_month: group cases 1,3,5,7,8,10,12 -> return 31; 4,6,9,11 -> return 30; 2 -> is_leap_year(year) ? 29 : 28; default -> return 0.',
    ],
    files: [
      {
        name: 'lab01.c',
        isEntry: true,
        code: `// Lab 1 — C Fundamentals
// Compile and run:  gcc -Wall -Wextra lab01.c -o lab01 && ./lab01
// Task: implement the functions marked TODO until all tests PASS.
#include <stdio.h>

// ---------------------------------------------------------------------------
// Simple test harness (no need to modify)
static int passed = 0, total = 0;
#define CHECK(expr)                                 \\
    do {                                            \\
        total++;                                    \\
        if (expr) {                                 \\
            passed++;                               \\
            printf("  PASS  %s\\n", #expr);          \\
        } else {                                    \\
            printf("  FAIL  %s\\n", #expr);          \\
        }                                           \\
    } while (0)
// ---------------------------------------------------------------------------

// 1.1 Sum of two numbers
int add(int a, int b) {
    // TODO
    (void)a; (void)b; // delete this line when implementing
    return -1; // TODO: fix the return value
}

// 1.2 Sum of the digits of n (n may be negative: sum_digits(-12) = 3)
int sum_digits(int n) {
    // TODO: use n % 10 to get the last digit, n / 10 to drop the last digit
    (void)n;
    return -1; // TODO: fix the return value
}

// 1.3 n! using a loop (0! = 1)
long factorial(int n) {
    // TODO
    (void)n;
    return -1; // TODO: fix the return value
}

// 1.4a Recursive Fibonacci: fib(0) = 0, fib(1) = 1, fib(n) = fib(n-1) + fib(n-2)
long fib_recursive(int n) {
    // TODO
    (void)n;
    return -1; // TODO: fix the return value
}

// 1.4b Iterative Fibonacci
long fib_loop(int n) {
    // TODO
    (void)n;
    return -1; // TODO: fix the return value
}

// 1.5 Return 1 if n is prime, otherwise 0 (numbers < 2 are not prime)
int is_prime(int n) {
    // TODO: only need to try divisors i with i * i <= n
    (void)n;
    return -1; // TODO: fix the return value
}

// 1.6 Greatest common divisor (Euclid's algorithm): gcd(a, b) = gcd(b, a % b), gcd(a, 0) = a
int gcd(int a, int b) {
    // TODO
    (void)a; (void)b;
    return -1; // TODO: fix the return value
}

// 1.7 Leap year
int is_leap_year(int y) {
    // TODO
    (void)y;
    return -1; // TODO: fix the return value
}

// 1.8 Number of days in a month. You MUST use switch, grouping cases with the same result.
// Return 0 if month is not in 1..12
int days_in_month(int month, int year) {
    // TODO
    (void)month; (void)year;
    return -1; // TODO: fix the return value
}

int main() {
    printf("1.1 add\\n");
    CHECK(add(2, 3) == 5);
    CHECK(add(-4, 4) == 0);

    printf("1.2 sum_digits\\n");
    CHECK(sum_digits(1234) == 10);
    CHECK(sum_digits(0) == 0);
    CHECK(sum_digits(-12) == 3);

    printf("1.3 factorial\\n");
    CHECK(factorial(0) == 1);
    CHECK(factorial(5) == 120);
    CHECK(factorial(15) == 1307674368000L);

    printf("1.4 fibonacci\\n");
    CHECK(fib_recursive(0) == 0);
    CHECK(fib_recursive(1) == 1);
    CHECK(fib_recursive(20) == 6765);
    CHECK(fib_loop(0) == 0);
    CHECK(fib_loop(20) == 6765);
    CHECK(fib_loop(80) == 23416728348467685L);

    printf("1.5 is_prime\\n");
    CHECK(is_prime(2) == 1);
    CHECK(is_prime(97) == 1);
    CHECK(is_prime(1) == 0);
    CHECK(is_prime(91) == 0);
    CHECK(is_prime(-7) == 0);

    printf("1.6 gcd\\n");
    CHECK(gcd(12, 18) == 6);
    CHECK(gcd(17, 5) == 1);
    CHECK(gcd(7, 0) == 7);

    printf("1.7 is_leap_year\\n");
    CHECK(is_leap_year(2024) == 1);
    CHECK(is_leap_year(2023) == 0);
    CHECK(is_leap_year(1900) == 0);
    CHECK(is_leap_year(2000) == 1);

    printf("1.8 days_in_month\\n");
    CHECK(days_in_month(1, 2023) == 31);
    CHECK(days_in_month(4, 2023) == 30);
    CHECK(days_in_month(2, 2023) == 28);
    CHECK(days_in_month(2, 2024) == 29);
    CHECK(days_in_month(13, 2024) == 0);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'lab02',
    labNumber: 'Lab 2A',
    title: 'Arrays & Strings',
    subtitle: 'lab02.c — 1D/2D arrays, matrix multiply, and manual string algorithms',
    estMinutes: 50,
    syllabusTopics: ['Arrays & 2D', 'Strings'],
    description:
      'Complete all 10 functions in the official Lab 2 starter: array reductions, axis max on 2D arrays, 2×3 × 3×2 matrix multiplication, manual `my_strlen`, `to_upper`, `is_palindrome`, and `count_words` (24 CHECKs total).',
    briefing: {
      purpose:
        'Master 1D/2D array traversal, pointer-decay length parameters, row-major 2D indexing (`a[][COLS]`), and manual `\'\\0\'`-terminated C string manipulation without relying on `<string.h>` shortcuts.',
      providedFiles: [
        {
          name: 'lab02.c',
          role: 'Editable starter containing `CHECK` macros, `#define COLS 3`, 10 `TODO` stubs (2.1–2.10), and a self-checking `main()`.',
        },
      ],
      tasks: [
        '2.1–2.4 `array_max`, `array_mean`, `reverse_array`, `count_value`: init max with `a[0]` (not `0`), cast before dividing, and stop reversal at `i < n / 2`.',
        '2.5–2.6 `max_2d` & `matmul`: compute per-column max (`axis = 0`) vs per-row max (`axis = 1`), and multiply `A[2][3] × B[3][2]` into zeroed cells.',
        '2.7–2.8 `my_strlen` & `to_upper`: scan until `\'\\0\'` without `<string.h>`, and shift lowercase `\'a\'..\'z\'` using ASCII offset `\'a\' - \'A\'`.',
        '2.9–2.10 `is_palindrome` & `count_words`: compare from both ends inward and handle leading, trailing, and repeated spaces.',
      ],
      verificationNote: '24 built-in `CHECK(...)` assertions. Test edge cases like all-negative arrays and multi-space strings cleanly.',
    },
    compileFlags: [],
    checkMode: 'check-macro',
    totalChecks: 24,
    hints: [
      'In array_max, start with `int mx = a[0];` (not 0) so all-negative arrays like `{-5, -3, -8}` return `-3`.',
      'In max_2d: for axis == 0 loop over each column c=0..COLS-1 and find max down rows r=0..rows-1. For axis == 1 loop over each row r and find max across c.',
      'In count_words: a new word starts at index i whenever `s[i] != \' \' && (i == 0 || s[i - 1] == \' \')`.',
    ],
    files: [
      {
        name: 'lab02.c',
        isEntry: true,
        code: `// Lab 2 — Arrays and Strings
// Compile and run:  gcc -Wall -Wextra -g lab02.c -o lab02 && ./lab02
// Task: implement the functions marked TODO until all tests PASS.
#include <stdio.h>
#include <string.h> // used only in main for testing

// ---------------------------------------------------------------------------
// Simple test harness (no need to modify)
static int passed = 0, total = 0;
#define CHECK(expr)                                 \\
    do {                                            \\
        total++;                                    \\
        if (expr) {                                 \\
            passed++;                               \\
            printf("  PASS  %s\\n", #expr);          \\
        } else {                                    \\
            printf("  FAIL  %s\\n", #expr);          \\
        }                                           \\
    } while (0)

static int same_array(const int a[], const int b[], int n) {
    for (int i = 0; i < n; i++)
        if (a[i] != b[i])
            return 0;
    return 1;
}
// ---------------------------------------------------------------------------

#define ROWS 3
#define COLS 4

// 2.1 Maximum value of the array (n >= 1)
int array_max(int a[], int n) {
    // TODO: note that the array may contain only negative numbers
    (void)a; (void)n;
    return -1;
}

// 2.2 Arithmetic mean (n >= 1)
double array_mean(int a[], int n) {
    // TODO: beware of integer division
    (void)a; (void)n;
    return -1;
}

// 2.3 Reverse the array in place: {1, 2, 3} -> {3, 2, 1}
void reverse_array(int a[], int n) {
    // TODO: swap a[i] and a[n - 1 - i]; only go up to the middle of the array
    (void)a; (void)n;
}

// 2.4 Number of occurrences of value in the array
int count_value(int a[], int n, int value) {
    // TODO
    (void)a; (void)n; (void)value;
    return -1;
}

// 2.5 Max along an axis (Lecture 3):
//   axis = 0: max of each COLUMN -> out has COLS elements
//   axis = 1: max of each ROW -> out has rows elements
void max_2d(int a[][COLS], int rows, int axis, int out[]) {
    // TODO
    (void)a; (void)rows; (void)axis; (void)out;
}

// 2.6 Matrix multiplication: C = A x B, where A is 2x3, B is 3x2, C is 2x2
void matmul(int A[2][3], int B[3][2], int C[2][2]) {
    // TODO: C[i][j] = sum over k of A[i][k] * B[k][j]
    (void)A; (void)B; (void)C;
}

// 2.7 Implement strlen yourself (do NOT use <string.h>)
int my_strlen(const char s[]) {
    // TODO: count until you reach '\\0'
    (void)s;
    return -1;
}

// 2.8 Convert lowercase letters to uppercase in place, leaving other characters unchanged
void to_upper(char s[]) {
    // TODO: 'a' - 'A' == 32 (ASCII table)
    (void)s;
}

// 2.9 Return 1 if s is a palindrome ("racecar", "abba", ""), otherwise 0
int is_palindrome(const char s[]) {
    // TODO
    (void)s;
    return -1;
}

// 2.10 Count words; words are separated by one or more spaces ' '
//      "  hello   world " -> 2
int count_words(const char s[]) {
    // TODO: count the "word starts": a non-' ' character preceded by ' ' (or the start of the string)
    (void)s;
    return -1;
}

int main() {
    printf("2.1 array_max\\n");
    int a1[] = {3, 9, -2, 7};
    int neg[] = {-5, -3, -8};
    CHECK(array_max(a1, 4) == 9);
    CHECK(array_max(neg, 3) == -3);

    printf("2.2 array_mean\\n");
    int a2[] = {1, 2, 3, 4};
    CHECK(array_mean(a2, 4) == 2.5);
    CHECK(array_mean(neg, 3) > -5.34 && array_mean(neg, 3) < -5.33);

    printf("2.3 reverse_array\\n");
    int r1[] = {1, 2, 3, 4, 5}, e1[] = {5, 4, 3, 2, 1};
    int r2[] = {1, 2, 3, 4}, e2[] = {4, 3, 2, 1};
    reverse_array(r1, 5);
    reverse_array(r2, 4);
    CHECK(same_array(r1, e1, 5));
    CHECK(same_array(r2, e2, 4));

    printf("2.4 count_value\\n");
    int a4[] = {1, 2, 1, 3, 1};
    CHECK(count_value(a4, 5, 1) == 3);
    CHECK(count_value(a4, 5, 9) == 0);

    printf("2.5 max_2d\\n");
    int m[ROWS][COLS] = {{1, 8, 3, 4}, {5, 2, 7, 0}, {9, 6, 1, 2}};
    int cols[COLS] = {0}, rows[ROWS] = {0};
    int ecols[] = {9, 8, 7, 4}, erows[] = {8, 7, 9};
    max_2d(m, ROWS, 0, cols);
    max_2d(m, ROWS, 1, rows);
    CHECK(same_array(cols, ecols, COLS));
    CHECK(same_array(rows, erows, ROWS));

    printf("2.6 matmul\\n");
    int A[2][3] = {{1, 2, 3}, {4, 5, 6}};
    int B[3][2] = {{7, 8}, {9, 10}, {11, 12}};
    int C[2][2] = {{0}};
    matmul(A, B, C);
    CHECK(C[0][0] == 58 && C[0][1] == 64);
    CHECK(C[1][0] == 139 && C[1][1] == 154);

    printf("2.7 my_strlen\\n");
    CHECK(my_strlen("") == 0);
    CHECK(my_strlen("hello") == 5);

    printf("2.8 to_upper\\n");
    char s8[] = "Hello, World 2024!";
    to_upper(s8);
    CHECK(strcmp(s8, "HELLO, WORLD 2024!") == 0);

    printf("2.9 is_palindrome\\n");
    CHECK(is_palindrome("racecar") == 1);
    CHECK(is_palindrome("abba") == 1);
    CHECK(is_palindrome("") == 1);
    CHECK(is_palindrome("abca") == 0);

    printf("2.10 count_words\\n");
    CHECK(count_words("hello world") == 2);
    CHECK(count_words("  hello   world ") == 2);
    CHECK(count_words("") == 0);
    CHECK(count_words("   ") == 0);
    CHECK(count_words("C") == 1);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'lab02-buggy',
    labNumber: 'Lab 2B',
    title: 'Bug Hunt: buggy.c',
    subtitle: 'Find and fix all 4 subtle logic bugs without rewriting main()',
    estMinutes: 15,
    syllabusTopics: ['Arrays & 2D', 'Types & Overflow', 'Control Flow'],
    description:
      'Official Lab 2 debugging drill: `buggy.c` compiles cleanly with zero warnings, yet produces 4 wrong answers. Spot every classic C logic bug (off-by-one start index, integer division, negative max init, double swap) until the output matches exactly.',
    briefing: {
      purpose:
        'Train systematic C debugging on code that compiles with zero warnings yet prints wrong results — the hardest kind of bug on a closed-book exam.',
      providedFiles: [
        {
          name: 'buggy.c',
          role: 'Editable program containing 4 helper functions (`sum_array`, `average`, `find_max`, `reverse_string`) and `main()`. Each helper hides one classic C bug.',
        },
      ],
      tasks: [
        'Inspect `sum_array` and fix the off-by-one starting index so `sum = 151` (not missing the first element).',
        'Inspect `average` and fix silent integer division so `average = 30.20` (not `30.00`).',
        'Inspect `find_max` so all-negative temperatures `{-5, -3, -8, -1, -9}` report `max temp = -1` (not `0`).',
        'Inspect `reverse_string` so `"hello"` reverses once to `olleh` instead of swapping back to `"hello"`.',
      ],
      verificationNote: 'Exact 5-line `stdout` comparison (`sum = 151`, `average = 30.20`, `max = 51`, `max temp = -1`, `reversed: olleh`). Keep `main()` intact.',
    },
    compileFlags: [],
    checkMode: 'stdout',
    expectedStdout: 'sum = 151\naverage = 30.20\nmax = 51\nmax temp = -1\nreversed: olleh',
    totalChecks: 5,
    isBugHunt: true,
    hints: [
      'Bug 1 & 2: Check `sum_array` starting index `i` (C arrays start at 0!) and integer division inside `average()`.',
      'Bug 3: `max = 0` fails when every element in `temps` is negative (`-5, -3, -8, -1, -9`).',
      'Bug 4: `reverse_string` runs `i < len`, swapping every character twice and restoring `"hello"`. Stop at `i < len / 2`.',
    ],
    files: [
      {
        name: 'buggy.c',
        isEntry: true,
        code: `// Lab 2 — Debugging exercise
// This program compiles but produces WRONG results. There are 4 bugs.
// Use gdb or VS Code (breakpoints, step, watch) to find them; do NOT add printf.
//
// Record the bugs you find:
//   Bug 1: line ..., symptom ..., fix ...
//   Bug 2:
//   Bug 3:
//   Bug 4:
#include <stdio.h>

#define N 5

int sum_array(int a[], int n) {
    int sum = 0;
    for (int i = 1; i < n; i++)
        sum += a[i];
    return sum;
}

double average(int a[], int n) {
    return sum_array(a, n) / n;
}

int max_array(int a[], int n) {
    int max = 0;
    for (int i = 0; i < n; i++)
        if (a[i] > max)
            max = a[i];
    return max;
}

void reverse_string(char s[], int len) {
    for (int i = 0; i < len; i++) {
        char tmp = s[i];
        s[i] = s[len - 1 - i];
        s[len - 1 - i] = tmp;
    }
}

int main() {
    int data[N] = {10, 20, 30, 40, 51};
    int temps[N] = {-5, -3, -8, -1, -9}; // winter temperatures

    printf("sum = %d\\n", sum_array(data, N));
    printf("average = %.2f\\n", average(data, N));
    printf("max = %d\\n", max_array(data, N));
    printf("max temp = %d\\n", max_array(temps, N));

    char word[] = "hello";
    reverse_string(word, 5);
    printf("reversed: %s\\n", word);

    return 0;
}
`,
      },
    ],
  },
  {
    id: 'lab03',
    labNumber: 'Lab 3A',
    title: 'Pointers & Dynamic Memory',
    subtitle: 'lab03.c — Pointer arithmetic, malloc/realloc, 2D int ** matrices, double pointers',
    estMinutes: 55,
    syllabusTopics: ['Pointers', 'Double Pointers', 'Dynamic Memory', 'Arrays & 2D'],
    description:
      'Implement all 9 official Lab 3 exercises (`swap`, `min_max`, `sum_pointer`, `copy_array`, `filter_even`, `my_strdup`, `push_back`, `alloc_matrix`/`free_matrix`, `allocate_int`). Turn on the ASan toggle to catch leaks and buffer overflows!',
    briefing: {
      purpose:
        'Build full command of pointers, pass-by-reference output parameters, dynamic heap allocation (`malloc`, `calloc`, `realloc`, `free`), `int **` 2D matrices, and double-pointer allocation — the exact core of VGU final exams.',
      providedFiles: [
        {
          name: 'lab03.c',
          role: 'Editable starter with 9 `TODO` exercises (3.1–3.9) and a `main()` suite that tests return values and frees every heap pointer you return.',
        },
      ],
      tasks: [
        '3.1–3.3 `swap`, `min_max`, `sum_pointer`: mutate caller boxes via pointers and sum an array using pointer arithmetic only (no `[]`).',
        '3.4–3.6 `copy_array`, `filter_even`, `my_strdup`: allocate exact heap copies (remember `strlen(s) + 1` for `\'\\0\'`) and write count into `*returnSize`.',
        '3.7 `push_back`: double `*capacity` with `realloc` whenever `*size == *capacity`, append `value`, and return the updated pointer.',
        '3.8–3.9 `alloc_matrix` / `free_matrix` & `allocate_int(int **p, int value)`: build/reverse-free an `int **` 2D grid and allocate through a double pointer.',
      ],
      verificationNote: '13 `CHECK(...)` assertions — compile with `-fsanitize=address` in the terminal (or toggle ASan) to verify zero leaks and zero out-of-bounds accesses.',
    },
    compileFlags: [],
    checkMode: 'check-macro',
    totalChecks: 13,
    allowAsan: true,
    hints: [
      'In filter_even: do two passes — first count how many even numbers exist, store in `*returnSize`, then `malloc(*returnSize * sizeof(int))` and copy them.',
      'In push_back: when `*size == *capacity`, compute `int new_cap = (*capacity == 0) ? 1 : (*capacity * 2);`, call `realloc(arr, new_cap * sizeof(int))`, update `*capacity`, append `arr[(*size)++] = value`, and return the new pointer.',
      'In allocate_int(int **p, int value): `*p = malloc(sizeof(int)); if (*p) **p = value;`.',
    ],
    files: [
      {
        name: 'lab03.c',
        isEntry: true,
        code: `// Lab 3 — Pointers and Dynamic Memory
// Compile and run:  gcc -Wall -Wextra -g lab03.c -o lab03 && ./lab03
// Check memory:     valgrind --leak-check=full ./lab03
// Task: implement the functions marked TODO until all tests PASS
//       and valgrind reports 0 errors and no leaks.
#include <stdio.h>
#include <stdlib.h>
#include <string.h> // used only in main for testing

// ---------------------------------------------------------------------------
// Simple test harness (no need to modify)
static int passed = 0, total = 0;
#define CHECK(expr)                                 \\
    do {                                            \\
        total++;                                    \\
        if (expr) {                                 \\
            passed++;                               \\
            printf("  PASS  %s\\n", #expr);          \\
        } else {                                    \\
            printf("  FAIL  %s\\n", #expr);          \\
        }                                           \\
    } while (0)

static int same_array(const int *a, const int *b, int n) {
    if (a == NULL || b == NULL)
        return 0;
    for (int i = 0; i < n; i++)
        if (a[i] != b[i])
            return 0;
    return 1;
}
// ---------------------------------------------------------------------------

// 3.1 Swap the values of two variables
void swap(int *a, int *b) {
    // TODO
    (void)a; (void)b;
}

// 3.2 Find the min and max of the array (n >= 1), returned through pointers
void min_max(const int *a, int n, int *min, int *max) {
    // TODO
    (void)a; (void)n; (void)min; (void)max;
}

// 3.3 Sum of the array. Do NOT use a[i]; use only *p and p++ (or *(a + i))
int sum_pointer(const int *a, int n) {
    // TODO
    (void)a; (void)n;
    return -1;
}

// 3.4 Return a copy of the array, allocated on the heap (the caller will free it)
int *copy_array(const int *a, int n) {
    // TODO: malloc(n * sizeof(int)), check for NULL, copy each element
    (void)a; (void)n;
    return NULL;
}

// 3.5 Return a new array containing only the even numbers of a (in the same order).
//     Store the number of elements of the result in *returnSize.
int *filter_even(const int *a, int n, int *returnSize) {
    // TODO
    (void)a; (void)n;
    *returnSize = 0;
    return NULL;
}

// 3.6 Implement strdup yourself: return a heap copy of the string s
char *my_strdup(const char *s) {
    // TODO: count the length, malloc(length + 1) - why +1?
    (void)s;
    return NULL;
}

// 3.7 Append value to the end of the dynamic array arr.
//     *size: current number of elements; *capacity: number of elements allocated.
//     If full (*size == *capacity): double the capacity using realloc
//     (if *capacity == 0, allocate 1 element).
//     Return a pointer to the array (it may have changed after realloc).
int *push_back(int *arr, int *size, int *capacity, int value) {
    // TODO
    (void)size; (void)capacity; (void)value;
    return arr;
}

// 3.8 Allocate a rows x cols matrix as int ** (Lecture 7), initialized to all 0
int **alloc_matrix(int rows, int cols) {
    // TODO: 1 malloc for the array of row pointers + rows calls to calloc, one per row
    (void)rows; (void)cols;
    return NULL;
}

// 3.8 Free the matrix: each row first, then the array of pointers
void free_matrix(int **m, int rows) {
    // TODO
    (void)m; (void)rows;
}

// 3.9 Allocate an int on the heap, set it to value, and "return" it through parameter p
//     (fixes the bug in out-of-scope-allocation_1.c)
void allocate_int(int **p, int value) {
    // TODO
    (void)p; (void)value;
}

int main() {
    printf("3.1 swap\\n");
    int x = 1, y = 2;
    swap(&x, &y);
    CHECK(x == 2 && y == 1);

    printf("3.2 min_max\\n");
    int a2[] = {4, -7, 9, 0, 3};
    int mn = 0, mx = 0;
    min_max(a2, 5, &mn, &mx);
    CHECK(mn == -7 && mx == 9);

    printf("3.3 sum_pointer\\n");
    CHECK(sum_pointer(a2, 5) == 9);
    CHECK(sum_pointer(a2, 0) == 0);

    printf("3.4 copy_array\\n");
    int *c = copy_array(a2, 5);
    CHECK(c != NULL && c != a2 && same_array(c, a2, 5));
    free(c);

    printf("3.5 filter_even\\n");
    int a5[] = {1, 2, 3, 4, 6, 7}, e5[] = {2, 4, 6};
    int n5 = -1;
    int *ev = filter_even(a5, 6, &n5);
    CHECK(n5 == 3 && same_array(ev, e5, 3));
    free(ev);

    printf("3.6 my_strdup\\n");
    const char *orig = "Programming 1";
    char *dup = my_strdup(orig);
    CHECK(dup != NULL && dup != orig && strcmp(dup, orig) == 0);
    free(dup);

    printf("3.7 push_back\\n");
    int *arr = NULL, size = 0, capacity = 0;
    for (int i = 1; i <= 10; i++)
        arr = push_back(arr, &size, &capacity, i * 10);
    int e7[] = {10, 20, 30, 40, 50, 60, 70, 80, 90, 100};
    CHECK(size == 10);
    CHECK(capacity == 16);
    CHECK(same_array(arr, e7, 10));
    free(arr);

    printf("3.8 alloc_matrix\\n");
    int **m = alloc_matrix(3, 4);
    int ok = m != NULL;
    for (int i = 0; ok && i < 3; i++)
        for (int j = 0; j < 4; j++)
            ok = ok && m[i][j] == 0;
    CHECK(ok);
    if (m != NULL) {
        m[2][3] = 42;
        CHECK(m[2][3] == 42);
        free_matrix(m, 3);
    }

    printf("3.9 allocate_int\\n");
    int *p = NULL;
    allocate_int(&p, 42);
    CHECK(p != NULL && *p == 42);
    free(p);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'lab03-leaky',
    labNumber: 'Lab 3B',
    title: 'Memory Bug Hunt: leaky.c',
    subtitle: 'Find & eliminate all 4 heap memory bugs (Buffer Overflow, Uninit, Leak, Use-After-Free)',
    estMinutes: 15,
    syllabusTopics: ['Dynamic Memory', 'Strings', 'Pointers'],
    description:
      'Official Lab 3 Valgrind/ASan exercise: `leaky.c` looks like it runs fine without sanitizers, but contains 4 severe heap memory bugs. Fix all 4 until output matches AND AddressSanitizer / Valgrind reports 0 errors and 0 leaks!',
    briefing: {
      purpose:
        'Practice diagnosing silent heap corruption — bugs that often appear to print "normal" text under bare `gcc` yet fail Valgrind / AddressSanitizer grading instantly.',
      providedFiles: [
        {
          name: 'leaky.c',
          role: 'Editable program with 4 intentional heap memory defects: 1-byte buffer overflow, uninitialized heap read, leaked allocation, and use-after-free.',
        },
      ],
      tasks: [
        'Run `gcc -Wall -g -fsanitize=address leaky.c -o leaky && ./leaky` in the terminal to watch ASan pinpoint the first heap overflow.',
        'Fix Bug 1 (heap overflow): allocate `strlen(s) + 1` bytes so `\'\\0\'` fits cleanly.',
        'Fix Bug 2 (uninitialized read): start `make_squares` at index `0` so `a[0]` is never left uninitialized.',
        'Fix Bugs 3 & 4 (leak + use-after-free): free `name` before exiting, and move `free(squares)` below the `printf` that reads `squares[1]`.',
      ],
      verificationNote: 'Must match exact 3-line `stdout` AND pass cleanly with AddressSanitizer enabled (0 leaks, 0 memory errors).',
    },
    compileFlags: [],
    checkMode: 'stdout',
    expectedStdout: 'name = Programming 1\nsum of squares = 30\nfirst square = 1',
    totalChecks: 3,
    allowAsan: true,
    isBugHunt: true,
    hints: [
      'Bug 1 (Heap buffer overflow): `malloc(strlen(s))` forgot `+ 1` for the null terminator `\'\\0\'`.',
      'Bug 2 (Uninitialized read): `make_squares` starts the loop at `i = 1`, leaving `a[0]` uninitialized! Start at `i = 0`.',
      'Bug 3 & 4 (Memory leak & Use-after-free): `name` is never freed (`free(name)`), and `squares[1]` is printed AFTER `free(squares)` — move `free(squares)` below the `printf`!',
    ],
    files: [
      {
        name: 'leaky.c',
        isEntry: true,
        code: `// Lab 3 — Valgrind exercise
// The program prints results that "look correct" but has 4 memory bugs.
//   gcc -Wall -g leaky.c -o leaky
//   valgrind --leak-check=full --track-origins=yes ./leaky
// Fix all the bugs until valgrind reports: 0 errors, no leaks.
//
// Record the bugs you find:
//   Bug 1: line ..., valgrind reports ..., fix ...
//   Bug 2:
//   Bug 3:
//   Bug 4:
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

// Create a copy of the string on the heap
char *copy_string(const char *s) {
    char *copy = malloc(strlen(s));
    strcpy(copy, s);
    return copy;
}

// Create an array of n elements: element i equals i * i
int *make_squares(int n) {
    int *a = malloc(n * sizeof(int));
    for (int i = 1; i < n; i++)
        a[i] = i * i;
    return a;
}

int main() {
    char *name = copy_string("Programming 1");
    printf("name = %s\\n", name);

    int *squares = make_squares(5);
    int sum = 0;
    for (int i = 0; i < 5; i++)
        sum += squares[i];
    if (sum > 0)
        printf("sum of squares = %d\\n", sum);

    free(squares);
    printf("first square = %d\\n", squares[1]);

    return 0;
}
`,
      },
    ],
  },
  {
    id: 'lab03-io',
    labNumber: 'Lab 3C',
    title: 'Formatted I/O & Handwritten Ink Renderer',
    subtitle: 'lab03_io.c + 18_em_1.txt — sprintf, sscanf, fopen/fgets/fprintf, dynamic Point array',
    estMinutes: 50,
    syllabusTopics: ['I/O & Parsing', 'Dynamic Memory', 'Structs', 'Strings'],
    description:
      'Official Lab 3 Part 5: implement `sprint_time`, `sprint_date`, `parse_time`, `read_ink`, `render_ink`, `free_canvas`, and `save_canvas` (24 CHECKs). The real dataset `18_em_1.txt` is embedded automatically so `fopen("18_em_1.txt", "r")` works live in your browser!',
    briefing: {
      purpose:
        'Apply `<stdio.h>` formatting, safe line parsing (`fgets` + `sscanf`), text file I/O (`fopen`/`fprintf`/`fclose`), and growable heap arrays on a real handwritten math tablet dataset (`18_em_1.txt` — 81 pen points drawing √48).',
      providedFiles: [
        {
          name: 'lab03_io.c',
          role: 'Editable starter containing `typedef struct { int attr, x, y; } Point;`, 6 `TODO` I/O functions (3.10–3.15), and `main()` which runs all checks plus renders `18_em_1.txt`.',
        },
        {
          name: '18_em_1.txt',
          role: 'Read-only dataset file: line 1 holds label `[\\sqrt 4 8]`, followed by 81 tab-separated `attr x y` stroke coordinates.',
        },
      ],
      tasks: [
        '3.10–3.12 `sprint_time`, `sprint_date`, `parse_time`: format zero-padded `"hh:mm:ss"` & `"Wed, 18/11/2026"` (`tm_mon + 1`, `tm_year + 1900`), and validate `sscanf` return count + range.',
        '3.13 `read_ink`: open `filename`, extract `[label]` safely within `label_size`, read `attr x y` rows into a `realloc`-grown `Point *` array, close the file, and write `*count`.',
        '3.14 `render_ink` & `free_canvas`: map pen `(x, y)` coordinates onto a heap `rows × (cols + 1)` character grid (`*` marks) with zero-span division guards.',
        '3.15 `save_canvas`: write every canvas row to a file with `fprintf` and return `-1` if `fopen` fails.',
      ],
      verificationNote: '26 built-in `CHECK(...)` assertions plus live ASCII canvas rendering of `18_em_1.txt`. Use `cat 18_em_1.txt` in the terminal to inspect raw input lines.',
    },
    compileFlags: [],
    checkMode: 'check-macro',
    totalChecks: 26,
    allowAsan: true,
    hints: [
      'In sprint_date: `tm_mon + 1` gives 1..12, `tm_year + 1900` gives full year, and `days[t->tm_wday]` maps 0..6 to `"Sun".."Sat"`.',
      'In read_ink: if `line[0] == \'[\'`, find `char *close = strchr(line + 1, \']\')`, compute `len = close - (line + 1)`, clamp to `label_size - 1`, copy and add `\'\\0\'`. Otherwise parse with `sscanf(line, "%d %d %d", ...)` and grow with `realloc`.',
      'In render_ink: compute `min_x, max_x, min_y, max_y` first, allocate `rows` strings of `cols + 1` bytes filled with spaces + `\'\\0\'`, and guard `max_x == min_x ? 0 : ...` against division by zero.',
    ],
    files: [
      {
        name: 'lab03_io.c',
        isEntry: true,
        code: `// Lab 3 (Part 5) — Input/output with <stdio.h>
//   sprintf / sscanf, command-line arguments, reading and writing text files
//
// Compile:       gcc -Wall -Wextra -g lab03_io.c -o lab03_io
// Run tests:     ./lab03_io
// Draw an ink:   ./lab03_io 18_em_1.txt              (draw to the screen)
//                ./lab03_io 18_em_1.txt ink.txt      (draw to the screen and save to ink.txt)
// Check memory:  valgrind --leak-check=full ./lab03_io 18_em_1.txt
//
// Task: implement the functions marked TODO until all tests PASS
//       and valgrind reports 0 errors and no leaks.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

// ---------------------------------------------------------------------------
// Simple test harness (no need to modify)
static int passed = 0, total = 0;
#define CHECK(expr)                                 \\
    do {                                            \\
        total++;                                    \\
        if (expr) {                                 \\
            passed++;                               \\
            printf("  PASS  %s\\n", #expr);          \\
        } else {                                    \\
            printf("  FAIL  %s\\n", #expr);          \\
        }                                           \\
    } while (0)

// Count the lines of a text file and copy its first line (without '\\n') into first.
// Returns -1 if the file cannot be opened.
static int read_back(const char *filename, char *first, int size) {
    FILE *f = fopen(filename, "r");
    if (f == NULL)
        return -1;
    char line[512];
    int lines = 0;
    first[0] = '\\0';
    while (fgets(line, sizeof(line), f) != NULL) {
        if (lines == 0) {
            line[strcspn(line, "\\n")] = '\\0';
            snprintf(first, size, "%s", line);
        }
        lines++;
    }
    fclose(f);
    return lines;
}
// ---------------------------------------------------------------------------

// One point of a handwritten trace ("ink"), read from a line "attr x y" of an ink file
typedef struct {
    int attr; // 2 = first point of a stroke (pen down), 0 = point inside a stroke,
              // 4 = last point of a stroke (pen up)
    int x;
    int y;
} Point;

// ===========================================================================
// A. Formatted output into a string: sprintf
// ===========================================================================

// 3.10 Write the time stored in *t into out as "hh:mm:ss" (for example "09:05:30").
//      The caller allocates out (at least 9 bytes). Hint: sprintf and %02d.
void sprint_time(char *out, const struct tm *t) {
    // TODO
    (void)t;
    out[0] = '\\0';
}

// 3.11 Write the date stored in *t into out as "Www, dd/mm/yyyy" (for example "Wed, 18/11/2026").
//      The caller allocates out (at least 16 bytes).
//      Careful: tm_mon counts from 0 (January = 0), tm_year counts years since 1900,
//      tm_wday is 0 for Sunday, 1 for Monday, ..., 6 for Saturday.
void sprint_date(char *out, const struct tm *t) {
    // TODO: const char *days[] = {"Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"};
    (void)t;
    out[0] = '\\0';
}

// ===========================================================================
// B. Formatted input from a string: sscanf
// ===========================================================================

// 3.12 Read a time written as "hh:mm:ss" from the string s into *h, *m and *sec.
//      Return 1 if s starts with 3 numbers separated by ':' and the time is valid
//      (0 <= h <= 23, 0 <= m <= 59, 0 <= sec <= 59); otherwise return 0.
//      Hint: sscanf returns the number of values it managed to read.
int parse_time(const char *s, int *h, int *m, int *sec) {
    // TODO
    (void)s; (void)h; (void)m; (void)sec;
    return 0;
}

// ===========================================================================
// C. Text files: fopen, fgets, fprintf, fclose
// ===========================================================================

// 3.13 Read an ink file (see 18_em_1.txt):
//          [\\sqrt 4 8]      <- a line starting with '[': the label, between '[' and ']'
//          2   0   119      <- every other line: attr x y (separated by tabs)
//          0   6   122
//          ...
//      - Copy the label (without the brackets) into label, at most label_size - 1 characters
//        plus '\\0' (never write past label[label_size - 1]).
//      - Return an array with all the points, allocated on the heap. The number of points
//        is not known in advance: grow the array with realloc, as in 3.7 push_back.
//      - Store the number of points in *count.
//      - If the file cannot be opened: return NULL and set *count = 0.
//      Read line by line: fgets into a char buffer, then sscanf(line, "%d %d %d", ...).
//      Do not forget fclose.
Point *read_ink(const char *filename, char *label, int label_size, int *count) {
    // TODO
    (void)filename; (void)label_size;
    label[0] = '\\0';
    *count = 0;
    return NULL;
}

// 3.14 Draw the points on a rows x cols "canvas" of characters.
//      - Allocate the canvas as char ** (like alloc_matrix in 3.8). Each row has cols + 1 chars:
//        cols spaces ' ' followed by '\\0', so that every row is a string.
//      - Scale the points so that they fill the whole canvas:
//            col = (x - min_x) * (cols - 1) / (max_x - min_x)
//            row = (y - min_y) * (rows - 1) / (max_y - min_y)
//        (integer division; use 0 when max == min to avoid dividing by 0),
//        then set canvas[row][col] = '*'.
//      Return the canvas, or NULL if n == 0.
char **render_ink(const Point *pts, int n, int rows, int cols) {
    // TODO
    (void)pts; (void)n; (void)rows; (void)cols;
    return NULL;
}

// 3.14 Free the canvas: each row first, then the array of row pointers.
void free_canvas(char **canvas, int rows) {
    // TODO
    (void)canvas; (void)rows;
}

// 3.15 Write the canvas to a text file, one row per line (fopen with "w", then fprintf or fputs).
//      Return 0 on success, -1 if the file cannot be opened.
int save_canvas(const char *filename, char **canvas, int rows) {
    // TODO
    (void)filename; (void)canvas; (void)rows;
    return -1;
}

// Print the canvas to the screen inside a frame (no need to modify)
void print_canvas(char **canvas, int rows, int cols) {
    printf("+");
    for (int j = 0; j < cols; j++)
        printf("-");
    printf("+\\n");
    for (int i = 0; i < rows; i++)
        printf("|%s|\\n", canvas[i]);
    printf("+");
    for (int j = 0; j < cols; j++)
        printf("-");
    printf("+\\n");
}

int main(int argc, char *argv[]) {
    char buf[64];
    struct tm t = {0};
    t.tm_hour = 9;
    t.tm_min = 5;
    t.tm_sec = 30;
    t.tm_mday = 18;
    t.tm_mon = 10;            // November
    t.tm_year = 2026 - 1900;
    t.tm_wday = 3;            // Wednesday

    printf("3.10 sprint_time\\n");
    sprint_time(buf, &t);
    CHECK(strcmp(buf, "09:05:30") == 0);
    t.tm_hour = 23;
    t.tm_min = 59;
    t.tm_sec = 0;
    sprint_time(buf, &t);
    CHECK(strcmp(buf, "23:59:00") == 0);

    printf("3.11 sprint_date\\n");
    sprint_date(buf, &t);
    CHECK(strcmp(buf, "Wed, 18/11/2026") == 0);
    t.tm_mday = 1;
    t.tm_mon = 0;             // January
    t.tm_year = 2023 - 1900;
    t.tm_wday = 0;            // Sunday
    sprint_date(buf, &t);
    CHECK(strcmp(buf, "Sun, 01/01/2023") == 0);

    printf("3.12 parse_time\\n");
    int h = -1, m = -1, s = -1;
    CHECK(parse_time("09:05:30", &h, &m, &s) == 1 && h == 9 && m == 5 && s == 30);
    CHECK(parse_time("23:59:59", &h, &m, &s) == 1 && h == 23 && m == 59 && s == 59);
    CHECK(parse_time("24:00:00", &h, &m, &s) == 0);
    CHECK(parse_time("12:60:00", &h, &m, &s) == 0);
    CHECK(parse_time("12:30", &h, &m, &s) == 0);
    CHECK(parse_time("hh:mm:ss", &h, &m, &s) == 0);
    // parse, then print again with sprint_time
    if (parse_time("7:8:9", &t.tm_hour, &t.tm_min, &t.tm_sec))
        sprint_time(buf, &t);
    CHECK(strcmp(buf, "07:08:09") == 0);

    printf("3.13 read_ink\\n");
    FILE *probe = fopen("18_em_1.txt", "r");
    if (probe == NULL)
        printf("  NOTE: 18_em_1.txt not found - run ./lab03_io from the labs/lab03 folder\\n");
    else
        fclose(probe);
    char label[100];
    int n = -1;
    Point *pts = read_ink("18_em_1.txt", label, sizeof(label), &n);
    CHECK(pts != NULL && n == 81);
    CHECK(strcmp(label, "\\\\sqrt 4 8") == 0);
    CHECK(pts != NULL && n == 81 && pts[0].attr == 2 && pts[0].x == 0 && pts[0].y == 119);
    CHECK(pts != NULL && n == 81 && pts[80].attr == 4 && pts[80].x == 333 && pts[80].y == 91);
    int strokes = 0;
    for (int i = 0; pts != NULL && i < n; i++)
        if (pts[i].attr == 2)
            strokes++;
    CHECK(strokes == 4);
    char short_label[5];
    int n_short = 0;
    free(read_ink("18_em_1.txt", short_label, sizeof(short_label), &n_short));
    CHECK(strcmp(short_label, "\\\\sqr") == 0); // the label is cut, not overflowed
    int n_missing = -1;
    CHECK(read_ink("no_such_file.txt", label, sizeof(label), &n_missing) == NULL && n_missing == 0);

    printf("3.14 render_ink\\n");
    Point corners[] = {{2, 0, 0}, {0, 10, 0}, {0, 0, 10}, {4, 10, 10}};
    char **c = render_ink(corners, 4, 3, 5);
    CHECK(c != NULL && strcmp(c[0], "*   *") == 0);
    CHECK(c != NULL && strcmp(c[1], "     ") == 0);
    CHECK(c != NULL && strcmp(c[2], "*   *") == 0);
    if (c != NULL)
        free_canvas(c, 3);
    char **canvas = render_ink(pts, n, 20, 60);
    CHECK(canvas != NULL && strlen(canvas[0]) == 60 && strlen(canvas[19]) == 60);
    CHECK(canvas != NULL && canvas[9][0] == '*'); // the first point (0, 119)

    printf("3.15 save_canvas\\n");
    char first[100];
    CHECK(canvas != NULL && save_canvas("lab03_io_test.txt", canvas, 20) == 0);
    CHECK(canvas != NULL && read_back("lab03_io_test.txt", first, sizeof(first)) == 20 &&
          strcmp(first, canvas[0]) == 0);
    remove("lab03_io_test.txt");
    CHECK(canvas != NULL && save_canvas("no_such_folder/out.txt", canvas, 20) == -1);
    if (canvas != NULL)
        free_canvas(canvas, 20);
    free(pts);

    printf("\\nResult: %d/%d PASS\\n", passed, total);

    // Demo 1: the current date and time, printed with your sprint_time and sprint_date
    time_t now = time(NULL);
    struct tm *info = localtime(&now);
    char when[64] = "";
    sprint_time(when, info);
    printf("\\nCurrent time is: %s\\n", when);
    sprint_date(when, info);
    printf("Today is: %s\\n", when);

    // Demo 2: command-line arguments   ./lab03_io <ink_file> [output_file]
    if (argc < 2) {
        printf("\\nDraw an ink file:  %s 18_em_1.txt [output.txt]\\n", argv[0]);
    } else {
        int rows = 20, cols = 60, count = 0;
        Point *ink = read_ink(argv[1], label, sizeof(label), &count);
        if (ink == NULL) {
            fprintf(stderr, "Cannot read the ink file \\"%s\\"\\n", argv[1]);
        } else {
            printf("\\n%s: label \\"%s\\", %d points\\n", argv[1], label, count);
            char **art = render_ink(ink, count, rows, cols);
            if (art != NULL) {
                print_canvas(art, rows, cols);
                if (argc >= 3) {
                    if (save_canvas(argv[2], art, rows) == 0)
                        printf("Saved to %s\\n", argv[2]);
                    else
                        fprintf(stderr, "Cannot write \\"%s\\"\\n", argv[2]);
                }
                free_canvas(art, rows);
            }
            free(ink);
        }
    }

    return passed == total ? 0 : 1;
}
`,
      },
      {
        name: '18_em_1.txt',
        readOnly: true,
        isDataFile: true,
        code: INK_DATA_18_EM_1,
      },
    ],
  },
  {
    id: 'lab04',
    labNumber: 'Lab 4',
    title: 'Multi-File Student Module',
    subtitle: 'student.h / student.c / test_student.c — Structs, linked lists, qsort & predicates',
    estMinutes: 60,
    syllabusTopics: ['Structs', 'Linked Lists', 'Function Pointers', 'Preprocessor & Bitwise'],
    description:
      'Official multi-file Lab 4: `student.h` and `test_student.c` are locked (just like the exam!). Implement all functions in `student.c` until all 17 CHECKs pass. Toggle `-DDEBUG` to see `DEBUG_PRINT` macro logs on `stderr`!',
    briefing: {
      purpose:
        'Mirror the exact VGU final-exam architecture: separate `.h` header interface, locked test driver `test_student.c`, and a single editable implementation file `student.c` combining `struct`, singly linked lists, `qsort`, function pointers, and `#ifdef DEBUG`.',
      providedFiles: [
        {
          name: 'student.h',
          role: 'Read-only public interface defining `Student`, `Node`, `StudentCompare`, `StudentPredicate`, `DEBUG_PRINT`, and all required function prototypes.',
        },
        {
          name: 'student.c',
          role: 'Editable implementation file where you complete all 4.1–4.3 `TODO` functions.',
        },
        {
          name: 'test_student.c',
          role: 'Read-only test driver containing `main()` and 19 `CHECK(...)` tests (replaced verbatim during grading).',
        },
      ],
      tasks: [
        '4.1 Struct: implement `make_student(id, name, gpa)` safely truncating overly long names with `\'\\0\'` termination.',
        '4.2 Linked list: implement `list_push_front`, `list_push_back`, `list_length`, `list_find` (returning writable `Student *`), `list_remove` (head/middle/tail + `free`), and `list_free`.',
        '4.3 Function pointers: implement `compare_by_name`, `compare_by_gpa_desc` (avoid float subtraction!), `list_to_array`, `sort_students` (via `qsort`), `is_excellent` (`gpa >= 3.6f`), and generic `count_if`.',
        '4.4 Debug build: test `gcc -Wall -Wextra -g -DDEBUG student.c test_student.c -o test_student && ./test_student` in the terminal to verify `DEBUG_PRINT` logs appear on `stderr`.',
      ],
      verificationNote: '19 `CHECK(...)` tests across multi-file compilation (`student.c` + `test_student.c`). Always inspect `student.h` first (`cat student.h`).',
    },
    compileFlags: [],
    checkMode: 'check-macro',
    totalChecks: 19,
    allowDebugToggle: true,
    allowAsan: true,
    hints: [
      'In make_student: `s.id = id; s.gpa = gpa; snprintf(s.name, MAX_NAME, "%s", name);` truncates cleanly and always null-terminates.',
      'In list_remove: if `head == NULL` return `NULL`; if `head->data.id == id`, save `Node *next = head->next; free(head); return next;`. Otherwise walk with `prev`/`cur` (or use `Node **pp`).',
      'In compare_by_gpa_desc: compare floats explicitly (`if (x->gpa < y->gpa) return 1; if (x->gpa > y->gpa) return -1; return 0;`), and pass `sizeof(Student)` to `qsort`.',
    ],
    files: [
      {
        name: 'student.c',
        code: `// Lab 4 — Student management module: IMPLEMENTATION
// Task: implement the functions marked TODO.
#include <stdlib.h>
#include <string.h>
#include "student.h"

// ===================== 4.1 Struct =====================

// Create a Student. Names longer than MAX_NAME - 1 characters are truncated
// (hint: strncpy then set '\\0' at the end yourself, or use snprintf).
Student make_student(int id, const char *name, float gpa) {
    Student s = {0};
    // TODO
    (void)id; (void)name; (void)gpa;
    return s;
}

// Print one line in the form:  "  1001  Nguyen Van An                  3.45"
void print_student(const Student *s) {
    printf("%6d  %-30s %.2f\\n", s->id, s->name, s->gpa);
}

// ===================== 4.2 Linked list =====================

// Insert at the front of the list, return the new head
Node *list_push_front(Node *head, Student s) {
    // TODO: malloc a Node, set data and next, return the new node
    (void)s;
    return head;
}

// Insert at the end of the list, return head (changes if the list was empty)
Node *list_push_back(Node *head, Student s) {
    // TODO
    (void)s;
    DEBUG_PRINT("push_back id=%d", s.id);
    return head;
}

// Number of elements
int list_length(const Node *head) {
    // TODO
    (void)head;
    return -1;
}

// Find by id; return a pointer to the Student in the list (so it can be modified), or NULL
Student *list_find(Node *head, int id) {
    // TODO
    (void)head; (void)id;
    return NULL;
}

// Remove the first node with the matching id (remember to free it), return the new head.
// If the id is not found, leave the list unchanged.
Node *list_remove(Node *head, int id) {
    // TODO: handle removing the head node as a special case
    (void)id;
    return head;
}

// Print the whole list
void list_print(const Node *head) {
    for (const Node *p = head; p != NULL; p = p->next)
        print_student(&p->data);
}

// Free the whole list
void list_free(Node *head) {
    // TODO: save next BEFORE freeing the current node
    (void)head;
}

// ===================== 4.3 Function pointers =====================

// Comparison functions for qsort: a, b are pointers to Student.
// Return < 0 if a comes before b, 0 if equal, > 0 if a comes after b.

int compare_by_id(const void *a, const void *b) {
    const Student *x = a, *y = b;
    return x->id - y->id; // example
}

int compare_by_name(const void *a, const void *b) {
    // TODO: use strcmp
    (void)a; (void)b;
    return 0;
}

// GPA in descending order (higher GPA first). Careful: gpa is a float, do not return x->gpa - y->gpa!
int compare_by_gpa_desc(const void *a, const void *b) {
    // TODO
    (void)a; (void)b;
    return 0;
}

// Copy at most max elements of the list into the array out, return the number copied
int list_to_array(const Node *head, Student out[], int max) {
    // TODO
    (void)head; (void)out; (void)max;
    return 0;
}

// Sort the array using the comparison function cmp
void sort_students(Student arr[], int n, StudentCompare cmp) {
    // TODO: call qsort
    (void)arr; (void)n; (void)cmp;
}

// Excellent student: gpa >= 3.6
int is_excellent(const Student *s) {
    // TODO
    (void)s;
    return 0;
}

// Count the students that satisfy pred
int count_if(const Node *head, StudentPredicate pred) {
    // TODO: call pred(&p->data) for each node
    (void)head; (void)pred;
    return -1;
}
`,
      },
      {
        name: 'student.h',
        readOnly: true,
        code: `// Lab 4 — Student management module: DECLARATIONS (interface)
// This file is complete; do NOT modify it. The implementation is in student.c.
#ifndef STUDENT_H
#define STUDENT_H

#include <stdio.h>

#define MAX_NAME 50

// Debug macro: prints only when compiled with -DDEBUG (make debug)
#ifdef DEBUG
#define DEBUG_PRINT(fmt, ...) \\
    fprintf(stderr, "[DEBUG] %s:%d: " fmt "\\n", __FILE__, __LINE__, ##__VA_ARGS__)
#else
#define DEBUG_PRINT(fmt, ...)
#endif

typedef struct Student {
    int id;
    char name[MAX_NAME];
    float gpa;
} Student;

// A node of a singly linked list
typedef struct Node {
    Student data;
    struct Node *next;
} Node;

// Function pointer type for comparison (same signature as qsort's comparator)
typedef int (*StudentCompare)(const void *, const void *);

// Function pointer type for filtering: returns 1 if the student meets the condition
typedef int (*StudentPredicate)(const Student *);

// ---- 4.1 Struct ----
Student make_student(int id, const char *name, float gpa);
void print_student(const Student *s);

// ---- 4.2 Linked list ----
// Functions that modify the list return the NEW head pointer:  head = list_push_front(head, s);
Node *list_push_front(Node *head, Student s);
Node *list_push_back(Node *head, Student s);
int list_length(const Node *head);
Student *list_find(Node *head, int id);
Node *list_remove(Node *head, int id);
void list_print(const Node *head);
void list_free(Node *head);

// ---- 4.3 Function pointers ----
int compare_by_id(const void *a, const void *b);
int compare_by_name(const void *a, const void *b);
int compare_by_gpa_desc(const void *a, const void *b);
int list_to_array(const Node *head, Student out[], int max);
void sort_students(Student arr[], int n, StudentCompare cmp);
int is_excellent(const Student *s);
int count_if(const Node *head, StudentPredicate pred);

#endif
`,
      },
      {
        name: 'test_student.c',
        readOnly: true,
        isEntry: true,
        code: `// Lab 4 — Tests for the student module (no need to modify)
#include <stdlib.h>
#include <string.h>
#include "student.h"

static int passed = 0, total = 0;
#define CHECK(expr)                                 \\
    do {                                            \\
        total++;                                    \\
        if (expr) {                                 \\
            passed++;                               \\
            printf("  PASS  %s\\n", #expr);          \\
        } else {                                    \\
            printf("  FAIL  %s\\n", #expr);          \\
        }                                           \\
    } while (0)

static int at_least_2(const Student *s) { return s->gpa >= 2.0f; }

int main() {
    printf("4.1 make_student\\n");
    Student an = make_student(1003, "Nguyen Van An", 3.45f);
    CHECK(an.id == 1003 && strcmp(an.name, "Nguyen Van An") == 0 && an.gpa == 3.45f);
    Student longname = make_student(1, "Very long name very long name very long name very long name", 2.0f);
    CHECK(strlen(longname.name) == MAX_NAME - 1);

    printf("4.2 linked list\\n");
    Node *list = NULL;
    CHECK(list_length(list) == 0);
    list = list_push_back(list, an);
    list = list_push_back(list, make_student(1001, "Tran Thi Binh", 3.80f));
    list = list_push_front(list, make_student(1005, "Le Van Cuong", 2.10f));
    list = list_push_back(list, make_student(1002, "Pham Thi Dung", 3.60f));
    list = list_push_back(list, make_student(1004, "Hoang Van Em", 1.90f));
    CHECK(list_length(list) == 5);
    CHECK(list != NULL && list->data.id == 1005);
    CHECK(list != NULL && list->next != NULL && list->next->data.id == 1003);

    Student *found = list_find(list, 1002);
    CHECK(found != NULL && strcmp(found->name, "Pham Thi Dung") == 0);
    CHECK(list_find(list, 9999) == NULL);
    if (found != NULL)
        found->gpa = 3.65f; // modify directly in the list
    CHECK(list_find(list, 1002) != NULL && list_find(list, 1002)->gpa == 3.65f);

    list = list_remove(list, 1005); // remove the head node
    list = list_remove(list, 1002); // remove a middle node
    list = list_remove(list, 1004); // remove the tail node
    list = list_remove(list, 9999); // not present
    CHECK(list_length(list) == 2);
    CHECK(list != NULL && list->data.id == 1003);
    CHECK(list_find(list, 1002) == NULL);

    list = list_push_back(list, make_student(1006, "Vo Thi Giang", 3.90f));
    list = list_push_back(list, make_student(1007, "Dang Van Hai", 2.50f));
    printf("\\nCurrent list:\\n");
    list_print(list);
    printf("\\n");

    printf("4.3 function pointers\\n");
    Student arr[10];
    int n = list_to_array(list, arr, 10);
    CHECK(n == 4);
    CHECK(list_to_array(list, arr, 2) == 2);
    n = list_to_array(list, arr, 10);

    sort_students(arr, n, compare_by_id);
    CHECK(n == 4 && arr[0].id == 1001 && arr[3].id == 1007);
    sort_students(arr, n, compare_by_name);
    CHECK(n == 4 && strcmp(arr[0].name, "Dang Van Hai") == 0 && strcmp(arr[3].name, "Vo Thi Giang") == 0);
    sort_students(arr, n, compare_by_gpa_desc);
    CHECK(n == 4 && arr[0].id == 1006 && arr[1].id == 1001 && arr[2].id == 1003 && arr[3].id == 1007);

    CHECK(count_if(list, is_excellent) == 2);
    CHECK(count_if(list, at_least_2) == 4);

    list_free(list);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
];
