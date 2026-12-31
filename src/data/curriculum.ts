import type { CurriculumModule } from '../types';
import { MODULE_0A_BEGINNER, MODULE_0B_PYTHON } from './curriculumBoarding';
import { CURRICULUM_ENRICH_A } from './curriculumEnrichA';
import { CURRICULUM_ENRICH_B } from './curriculumEnrichB';

const CORE_MODULES: CurriculumModule[] = [
  {
    id: 'm1',
    order: 1,
    track: 'all',
    title: 'Build Pipeline, Types & Control Flow',
    subtitle: 'Lectures 1 & 2 — gcc compilation, binary types, ASCII, branching, and recursion',
    lectureRef: 'Lectures 1 & 2',
    bigPictureGoal: 'Compile multi-file C cleanly, pick overflow-safe numeric types, and trace call-stack frames.',
    chunks: [
      {
        id: 'm1-c1',
        moduleId: 'm1',
        title: 'Preprocess → Compile → Link & Header Files',
        estMinutes: 12,
        syllabusTopics: ['Preprocessor & Bitwise', 'Functions & Recursion'],
        beginnerIntro:
          'When you run `gcc -Wall -g main.c q1.c -o q1`, gcc runs a 3-stage factory: (1) Preprocessor pastes `#include` headers and expands `#define` macros; (2) Compiler turns each `.c` file independently into an object file (`.o`); (3) Linker stitches `.o` files and standard libraries into one executable.',
        pythonBridge:
          'Python `import` loads modules dynamically at runtime. C splits every module into two files: a `.h` header (the public menu of function prototypes) and a `.c` file (the kitchen that implements them).',
        corePoints: [
          'Headers (`.h`) hold function declarations, `struct` definitions, and `#define` constants — NEVER function bodies (except `static inline`).',
          'Header guards (`#ifndef Q1_H` / `#define Q1_H` / `#endif`) prevent duplicate-type errors when a header is included twice.',
          'On the VGU exam, `main.c` and `q1.h` are read-only and replaced at grading; if `q1.c` fails to compile or defines a duplicate `main()`, you score 0.',
        ],
        codeExample: {
          caption: 'The VGU multi-file exam compilation command',
          code: `/* Compile with warnings and debug symbols */\ngcc -Wall -Wextra -g main.c q1.c -o q1\n\n/* Run and compare output exactly like the grader */\n./q1 < samples/a.in | diff -wB - samples/a.out`,
        },
        hardwareNote:
          'Each `.o` object file contains real CPU machine code plus a symbol table listing functions it defines (`T matrix_new`) and external functions it needs (`U malloc`). "Undefined reference" is a linker error, not a syntax error!',
        pitfalls: [
          'Writing a `main()` inside `q1.c` causes a linker error: "multiple definition of main".',
          'Forgetting to compile a helper `.c` file (e.g. `gcc main.c` without `q1.c`) causes "undefined reference" linker errors.',
        ],
        visualizerId: 'build-pipeline',
        quickCheck: {
          question: 'You run `gcc main.c -o q1` (forgetting `q1.c`) and get `undefined reference to matrix_new`. Which stage failed?',
          options: ['Preprocessor', 'Compiler (syntax/type check)', 'Linker', 'Runtime loader'],
          correctIndex: 2,
          explanation: 'The compiler saw `matrix_new` declared in `q1.h`, so compiling `main.c` succeeded. The Linker failed because no `.o` file provided the implementation of `matrix_new`.',
        },
      },
      {
        id: 'm1-c2',
        moduleId: 'm1',
        title: 'Integer Types, sizeof, Two’s Complement & Overflow',
        estMinutes: 14,
        syllabusTopics: ['Types & Overflow', 'Preprocessor & Bitwise'],
        beginnerIntro:
          'Every C numeric type occupies an exact number of bytes (`char`=1, `short`=2, `int`=4, `long`=8 on 64-bit Linux). Because bits are finite, numbers have a ceiling — exceeding it overflows!',
        pythonBridge:
          'Python `int` grows to arbitrary precision automatically (`10**100` just works). C `int` caps at `2,147,483,647` (`INT_MAX`). Computing `15!` in an `int` silently overflows, which is why Lab 1 uses `long`!',
        corePoints: [
          'On 64-bit Linux (LP64 — the VGU exam environment): `char`=1B, `short`=2B, `int`=4B, `long`=8B, `long long`=8B, `double`=8B, any pointer=8B.',
          'Signed integers use Two’s Complement: `INT_MIN = -2^31 = -2147483648` has NO positive counterpart in 32-bit `int` (`-INT_MIN` overflows!).',
          'Unsigned overflow wraps modulo 2^N cleanly; signed overflow is Undefined Behavior (UB) — the compiler may optimize assuming it never happens.',
          'Hexadecimal (`0x2A`) maps 1 hex digit directly to 4 binary bits, ideal for masks and addresses.',
        ],
        codeExample: {
          caption: 'Why Lab 1 factorial(15) needs long (and why mid = lo + (hi - lo)/2 matters)',
          code: `#include <stdio.h>\n#include <limits.h>\n\nint main(void) {\n    printf("sizeof(int)=%zu, sizeof(long)=%zu\\n", sizeof(int), sizeof(long));\n    int a = 2000000000, b = 2000000000;\n    /* (a + b) / 2 would overflow int! Use: */\n    int mid = a + (b - a) / 2;\n    printf("safe mid = %d, INT_MAX = %d\\n", mid, INT_MAX);\n    return 0;\n}`,
        },
        hardwareNote:
          'CPU ALUs perform addition in fixed 32- or 64-bit registers. When `0x7FFFFFFF + 1` flips the sign bit to `0x80000000`, the hardware bit pattern becomes `-2147483648`. Always check `i <= n / i` or cast `(long)i * i <= n` instead of `i * i <= n` when `n` is large.',
        pitfalls: [
          'Comparing signed `int` with unsigned `size_t` (e.g., `int i = -1; i < strlen(s)`): `-1` converts to `18446744073709551615`, so `-1 < 5` becomes FALSE!',
          'Looping downward with `size_t`: `for (size_t i = n - 1; i >= 0; i--)` loops FOREVER because unsigned `0 - 1` wraps to `SIZE_MAX`.',
        ],
        visualizerId: 'bits-types',
        primm: {
          id: 'primm-m1-c2',
          title: 'Signed vs Unsigned Trap',
          predictPrompt: 'Will this program print "less" or "greater or equal"? Think about C’s usual arithmetic conversions.',
          code: `#include <stdio.h>\n#include <string.h>\nint main(void) {\n    int idx = -1;\n    if (idx < (int)strlen("abc")) printf("casted: less\\n");\n    if (idx < strlen("abc")) printf("uncasted: less\\n");\n    else printf("uncasted: NOT less!\\n");\n    return 0;\n}`,
          expectedOutput: 'casted: less\nuncasted: NOT less!',
          investigatePrompt: 'What type does `strlen` return? Why did `-1 < 3` become false without the cast?',
          modifyPrompt: 'Print `(unsigned long)idx` with `%lu` to see the exact value C compared against 3.',
        },
        quickCheck: {
          question: 'Why does `for (unsigned int i = 3; i >= 0; i--)` cause an infinite loop?',
          options: [
            'C forbids decrementing unsigned integers',
            'When i is 0, i-- wraps around to UINT_MAX, which is still >= 0',
            'The compiler removes the loop condition',
            'unsigned int starts at 1, not 0',
          ],
          correctIndex: 1,
          explanation: 'An unsigned value can never be negative, so `i >= 0` is always true and `0u - 1u` wraps to `UINT_MAX`.',
        },
      },
      {
        id: 'm1-c3',
        moduleId: 'm1',
        title: 'char & ASCII Math, Integer Division & Explicit Casting',
        estMinutes: 12,
        syllabusTopics: ['Types & Overflow', 'Strings'],
        beginnerIntro:
          'In C, a `char` is simply a tiny 1-byte integer holding an ASCII code: `\'0\'` is 48, `\'A\'` is 65, `\'a\'` is 97. That means you can convert a digit character `c` to its integer value with `c - \'0\'`, and lowercase to uppercase with `c - \'a\' + \'A\'`.',
        pythonBridge:
          'In Python you write `ord(c) - ord("0")` and `5 / 2 == 2.5` (float division). In C, `\'5\' - \'0\'` works directly without `ord()`, and `5 / 2` is **integer division** (`2`, truncating toward zero)!',
        corePoints: [
          'Integer division truncates toward zero: `7 / 2 == 3` and `-7 / 2 == -3`.',
          'For negative numbers in C, `%` keeps the sign of the dividend: `-12 % 10 == -2` (unlike Python’s `+8`!).',
          'To get a floating-point average, cast BEFORE dividing: `(double)sum / n`, NOT `(double)(sum / n)`.',
          'Prefer `\'a\' <= c && c <= \'z\'` over magic ASCII numbers like `97` and `122`.',
        ],
        codeExample: {
          caption: 'Hand-written ASCII to integer (my_atoi core) and safe float average',
          code: `#include <stdio.h>\n\nint main(void) {\n    int sum = 5, n = 2;\n    printf("wrong: %.2f, right: %.2f\\n", (double)(sum / n), (double)sum / n);\n    char digit = '7';\n    printf("digit value = %d, negative mod = %d\\n", digit - '0', -12 % 10);\n    return 0;\n}`,
        },
        hardwareNote:
          'Single quotes (`\'A\'`) produce a 1-byte integer value (`65`), whereas double quotes (`"A"`) allocate a 2-byte array in read-only memory: `{\'A\', \'\\0\'}`.',
        pitfalls: [
          'Assuming `-1 % 4 == 3` like in Python! For circular wrap-around in C, always write `((k % 4) + 4) % 4`.',
          'Writing `double avg = sum / n;` performs integer division first and then converts the truncated integer to `double`.',
        ],
        primm: {
          id: 'primm-m1-c3',
          title: 'C Modulo vs Python Modulo',
          predictPrompt: 'Predict the two integers printed. Remember how C handles negative `%`.',
          code: `#include <stdio.h>\nint main(void) {\n    int a = -1 % 4;\n    int b = ((-1 % 4) + 4) % 4;\n    printf("raw=%d wrapped=%d\\n", a, b);\n    return 0;\n}`,
          expectedOutput: 'raw=-1 wrapped=3',
          investigatePrompt: 'Why would using `raw` directly as an array index `arr[k % n]` crash when `k` is negative?',
          modifyPrompt: 'Test with `k = -9` and `n = 4` to verify `((k % n) + n) % n` always lands in `0..n-1`.',
        },
        quickCheck: {
          question: 'If `int sum = 7, n = 2;`, what does `(double)(sum / n)` evaluate to?',
          options: ['3.5', '3.0', '4.0', 'Compile error'],
          correctIndex: 1,
          explanation: '`sum / n` runs integer division first (`3`), and only then casts `3` to `3.0`. Cast one operand before dividing: `(double)sum / n`.',
        },
      },
      {
        id: 'm1-c4',
        moduleId: 'm1',
        title: 'Control Flow: switch Fall-Through, break & continue',
        estMinutes: 10,
        syllabusTopics: ['Control Flow'],
        beginnerIntro:
          '`switch` jumps directly to the matching integer/`char` case. Crucially, execution **falls through** into the next cases until it hits `break;` or `return;` — which is great for grouping months with 31 days (Lab 1.8), and a classic bug when forgotten!',
        pythonBridge:
          'Unlike Python’s `match/case`, C `switch` only accepts integer/character/enum expressions and does NOT automatically stop at the end of a `case` block.',
        corePoints: [
          'Group cases intentionally when they share one result (`case 4: case 6: case 9: case 11: return 30;`).',
          '`break` exits only the **innermost** loop or `switch`; `continue` jumps straight to the next iteration.',
          'Logical `&&` and `||` short-circuit left to right — vital for safe pointer guards like `if (p != NULL && p->val > 0)`.',
        ],
        codeExample: {
          caption: 'Grouped switch cases + short-circuit safety',
          code: `int days_in_month(int m, int y) {\n    switch (m) {\n        case 1: case 3: case 5: case 7:\n        case 8: case 10: case 12:\n            return 31;\n        case 4: case 6: case 9: case 11:\n            return 30;\n        case 2:\n            return (y % 400 == 0 || (y % 4 == 0 && y % 100 != 0)) ? 29 : 28;\n        default:\n            return 0;\n    }\n}`,
        },
        hardwareNote:
          'Compilers often turn dense `switch` statements into an O(1) jump table in machine code — faster than a long `if / else if` chain.',
        pitfalls: [
          'Forgetting `break;` in a `switch` causes unintended fall-through into the next branch.',
          'Writing `if (p->val > 0 && p != NULL)` crashes on `NULL` because the left side runs first!',
        ],
        quickCheck: {
          question: 'Which condition safely checks whether pointer `p` is non-NULL and points to a positive `int`?',
          options: [
            'if (*p > 0 && p != NULL)',
            'if (p != NULL && *p > 0)',
            'if (p != NULL || *p > 0)',
            'if (&p != NULL && *p > 0)',
          ],
          correctIndex: 1,
          explanation: 'Short-circuit `&&` evaluates `p != NULL` first; if false, `*p` is never dereferenced.',
        },
      },
      {
        id: 'm1-c5',
        moduleId: 'm1',
        title: 'Functions, Call Stack Frames & Recursion vs Iteration',
        estMinutes: 12,
        syllabusTopics: ['Functions & Recursion'],
        beginnerIntro:
          'Every time a function is called, C pushes a fresh frame onto the Call Stack holding its parameters and local variables. When the function returns, that frame is popped immediately.',
        pythonBridge:
          'Just like Python, C passes arguments **by value** — a function receives a copy of every argument. Changing `x` inside `void f(int x)` never changes the caller’s variable (to modify the caller’s variable, you pass a pointer!).',
        corePoints: [
          'Every recursive function needs (1) a base case that stops recursion and (2) a recursive step that moves strictly closer to the base case.',
          'Naive recursive Fibonacci does O(2^n) repeated work; iterative Fibonacci does O(n) time and O(1) stack space (required for `fib_loop(80)` in Lab 1).',
          'Deep recursion (e.g., 200,000 stack frames) overflows the ~8 MB Linux call stack (`SIGSEGV`).',
        ],
        codeExample: {
          caption: 'Iterative Euclid GCD vs Recursive GCD',
          code: `int gcd(int a, int b) {\n    if (a < 0) a = -a;\n    if (b < 0) b = -b;\n    while (b != 0) {\n        int r = a % b;\n        a = b;\n        b = r;\n    }\n    return a;\n}`,
        },
        hardwareNote:
          'Each recursive call consumes stack memory (typically 32–64 bytes per frame for saved registers, return address, and locals). That is why embedded C and large-grid exam inputs prefer iteration or bounded recursion.',
        pitfalls: [
          'Calling `fib_recursive(80)` will hang for centuries due to exponential branching.',
          'Missing a return statement on one branch of a non-`void` function causes undefined behavior.',
        ],
        visualizerId: 'call-stack',
        primm: {
          id: 'primm-m1-c5',
          title: 'Pass-by-Value Check',
          predictPrompt: 'What does `main` print after calling `bump(n)`?',
          code: `#include <stdio.h>\nvoid bump(int n) { n = n + 10; }\nint main(void) {\n    int n = 5;\n    bump(n);\n    printf("n=%d\\n", n);\n    return 0;\n}`,
          expectedOutput: 'n=5',
          investigatePrompt: 'Where did the value `15` go when `bump` returned?',
          modifyPrompt: 'Change `bump` to return the new `int` (or take `int *n`) so `main` prints `n=15`.',
        },
        quickCheck: {
          question: 'Why does `fib_loop(80)` finish instantly in Lab 1 while `fib_recursive(80)` times out?',
          options: [
            'C forbids recursion for numbers above 50',
            'Iterative Fibonacci computes each term once in O(n), while naive recursion recomputes subproblems in O(2^n)',
            '`long` only works inside loops',
            'The compiler disables caching for recursive functions',
          ],
          correctIndex: 1,
          explanation: 'Naive recursion makes ~2^80 calls, whereas a single loop takes 80 iterations.',
        },
      },
    ],
  },
  {
    id: 'm2',
    order: 2,
    track: 'all',
    title: 'Arrays, Strings & Systematic Debugging',
    subtitle: 'Lectures 3, 7 & 8 — contiguous memory, 2D row-major layout, C strings, and gdb',
    lectureRef: 'Lectures 3, 7 & 8',
    bigPictureGoal: 'Manage 1D/2D contiguous buffers and null-terminated strings safely while debugging with `-Wall`, ASan, and `gdb`.',
    chunks: [
      {
        id: 'm2-c1',
        moduleId: 'm2',
        title: '1D Arrays, Pointer Decay & Bounds Responsibility',
        estMinutes: 12,
        syllabusTopics: ['Arrays & 2D', 'Pointers'],
        beginnerIntro:
          'An array `int a[5]` lays 5 integers side by side in RAM with zero gaps between them. Indexing `a[i]` simply jumps to `base_address + i * sizeof(int)` — C does NOT check whether `i` is inside `0..4`!',
        pythonBridge:
          'Python lists know their own `len(lst)` and raise `IndexError` on out-of-bounds access. C arrays forget their length when passed to a function, so you MUST pass `int n` alongside `int a[]`!',
        corePoints: [
          'Inside `void f(int a[], int n)`, `a` has decayed into an `int *` pointer — `sizeof(a)` returns 8 (pointer size), NOT the array size!',
          'Writing past `a[n - 1]` or before `a[0]` silently corrupts neighboring variables or crashes with `SIGSEGV`.',
          'To find `max` of an array that may hold negative numbers, initialize `int mx = a[0];` — NEVER `0` (classic Bug 3 in `buggy.c`).',
        ],
        codeExample: {
          caption: 'Array parameter decay trap vs correct length passing',
          code: `#include <stdio.h>\n\nvoid inspect(int a[], int n) {\n    /* sizeof(a) here is 8 bytes (sizeof(int*)), NOT 20! */\n    printf("inside func: n=%d, first=%d, last=%d\\n", n, a[0], a[n - 1]);\n}\n\nint main(void) {\n    int nums[5] = {10, 20, 30, 40, 50};\n    int n = (int)(sizeof(nums) / sizeof(nums[0]));\n    inspect(nums, n);\n    return 0;\n}`,
        },
        hardwareNote:
          'Because array elements are contiguous, `a[i]` is literally defined by the C standard as `*(a + i)`. The CPU calculates the address in a single instruction.',
        pitfalls: [
          'Reversing an array with `for (int i = 0; i < n; i++)` swaps every pair TWICE and leaves the array unchanged! Stop at `i < n / 2` (Bug 4 in `buggy.c`).',
          'Using `sizeof(a) / sizeof(a[0])` inside a function parameter `int a[]` gives the wrong count (always 2 on 64-bit Linux for `int`).',
        ],
        visualizerId: 'array-memory',
        primm: {
          id: 'primm-m2-c1',
          title: 'The Double-Swap Bug',
          predictPrompt: 'What will `arr` contain after running the buggy loop from `0` to `n`?',
          code: `#include <stdio.h>\nint main(void) {\n    int a[] = {1, 2, 3, 4, 5}, n = 5;\n    for (int i = 0; i < n; i++) {\n        int t = a[i]; a[i] = a[n - 1 - i]; a[n - 1 - i] = t;\n    }\n    for (int i = 0; i < n; i++) printf("%d ", a[i]);\n    printf("\\n");\n    return 0;\n}`,
          expectedOutput: '1 2 3 4 5',
          investigatePrompt: 'Why did element 0 get swapped back to its original position when `i == 4`?',
          modifyPrompt: 'Fix the loop condition to `i < n / 2` and verify it prints `5 4 3 2 1`.',
        },
        quickCheck: {
          question: 'Inside `int sum(int a[], int n)`, what does `sizeof(a)` evaluate to on 64-bit Linux?',
          options: [
            'n * 4 bytes',
            '4 bytes',
            '8 bytes (the size of an int* pointer)',
            'Compile error',
          ],
          correctIndex: 2,
          explanation: 'Array parameters decay to pointers (`int *`), whose size is 8 bytes on 64-bit Linux regardless of `n`.',
        },
      },
      {
        id: 'm2-c2',
        moduleId: 'm2',
        title: '2D Arrays, Row-Major Layout & CPU Cache Locality',
        estMinutes: 12,
        syllabusTopics: ['Arrays & 2D'],
        beginnerIntro:
          'RAM is a 1D line of bytes, not a 2D grid. C stores a fixed 2D array `int m[ROWS][COLS]` in **row-major order**: all of row 0 first, then all of row 1, and so on. Element `m[r][c]` lives at offset `r * COLS + c`.',
        pythonBridge:
          'Python nested lists (`[[1,2],[3,4]]`) are lists of pointers to separate row objects. A C 2D array `int m[3][4]` is one flat block of 12 contiguous ints — that is why functions taking `int m[][COLS]` MUST know `COLS` at compile time!',
        corePoints: [
          'Formula for row-major flat offset: `index = r * cols + c`.',
          'In Lab 2.5 `max_2d`: `axis = 0` collapses rows to compute the max of each **column** (`out` has `COLS` elements); `axis = 1` collapses columns to compute the max of each **row** (`out` has `rows` elements).',
          'Iterating row-by-row (`for r` outer, `for c` inner) walks RAM sequentially and hits the CPU L1 cache; column-by-column jumps across strides and runs much slower on 1000×1000 matrices.',
        ],
        codeExample: {
          caption: 'Cache-friendly row-major traversal vs axis reduction',
          code: `#define COLS 4\nvoid row_maxes(int m[][COLS], int rows, int out[]) {\n    for (int r = 0; r < rows; r++) {\n        int best = m[r][0];\n        for (int c = 1; c < COLS; c++) {\n            if (m[r][c] > best) best = m[r][c];\n        }\n        out[r] = best;\n    }\n}`,
        },
        hardwareNote:
          'When the CPU reads `m[r][0]`, it automatically fetches an entire 64-byte cache line (16 `int`s) into L1 cache. Reading `m[r][1]..m[r][15]` next takes ~1 nanosecond instead of ~100 nanoseconds from main RAM.',
        pitfalls: [
          'Mixing up `rows` and `cols` on non-square matrices (e.g., 3×4 rotated to 4×3 — always test rectangular matrices!).',
          'Forgetting to initialize `C[i][j] = 0` before accumulating `C[i][j] += A[i][k] * B[k][j]` in matrix multiplication.',
        ],
        visualizerId: 'array-memory',
        quickCheck: {
          question: 'In a 3×4 C array `int m[3][4]`, which linear offset holds `m[2][1]`?',
          options: ['2 * 3 + 1 = 7', '2 * 4 + 1 = 9', '1 * 4 + 2 = 6', '2 + 1 = 3'],
          correctIndex: 1,
          explanation: 'Row-major offset is `row * COLS + col = 2 * 4 + 1 = 9`.',
        },
      },
      {
        id: 'm2-c3',
        moduleId: 'm2',
        title: 'Null-Terminated Strings & <string.h> Contracts',
        estMinutes: 14,
        syllabusTopics: ['Strings', 'Arrays & 2D'],
        beginnerIntro:
          'C has no built-in `string` type. A C string is simply a `char` array ending with the invisible sentinel byte `\'\\0\'` (numeric value 0). A 5-letter word `"hello"` needs **6 bytes** of storage!',
        pythonBridge:
          'You cannot compare strings with `s1 == s2` (that compares memory addresses!) and you cannot assign with `dst = src`. Use `strcmp(s1, s2) == 0` to compare and `strcpy`/`snprintf` to copy.',
        corePoints: [
          'Always allocate `strlen(s) + 1` bytes so there is room for the trailing `\'\\0\'`.',
          '`strcmp(a, b)` returns `0` if equal, `< 0` if `a < b`, `> 0` if `a > b`. Never assume it returns `-1` or `+1` specifically!',
          'String literals (`const char *p = "hi";`) live in read-only memory — modifying `p[0] = \'H\'` crashes! Use `char buf[] = "hi";` for mutable strings.',
          'Safe bounded copy: `snprintf(dst, dst_size, "%s", src);` ALWAYS null-terminates, unlike `strncpy` which omits `\'\\0\'` when truncated!',
        ],
        codeExample: {
          caption: 'Safe bounded copy and O(n) string walk',
          code: `#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char dst[6];\n    snprintf(dst, sizeof(dst), "%s", "Programming");\n    /* Guaranteed null-terminated: "Progr" */\n    printf("dst=\\"%s\\" len=%zu\\n", dst, strlen(dst));\n    return 0;\n}`,
        },
        hardwareNote:
          'Because C strings don’t store their length, `strlen(s)` scans byte by byte until `0x00` — O(n)! Putting `strlen(s)` inside a `for (int i = 0; i < strlen(s); i++)` condition turns an O(n) loop into O(n²) unless cached or tested with `s[i] != \'\\0\'`.',
        pitfalls: [
          'Using `strncpy(dst, src, N)` without setting `dst[N - 1] = \'\\0\'` leaves an unterminated string that reads garbage memory.',
          'Calling `strlen` on a `char` array missing `\'\\0\'` walks right off the end of memory until hitting a random 0 byte or crashing.',
        ],
        primm: {
          id: 'primm-m2-c3',
          title: 'Address Comparison vs strcmp',
          predictPrompt: 'Will `a == b` be true or false? What about `strcmp(a, b) == 0`?',
          code: `#include <stdio.h>\n#include <string.h>\nint main(void) {\n    char a[] = "vgu";\n    char b[] = "vgu";\n    printf("== : %d\\n", a == b);\n    printf("strcmp: %d\\n", strcmp(a, b) == 0);\n    return 0;\n}`,
          expectedOutput: '== : 0\nstrcmp: 1',
          investigatePrompt: 'Why is `a == b` 0 even though both arrays hold identical letters?',
          modifyPrompt: 'Try changing `a[0] = \'V\';` and print `strcmp(a, b) < 0` (ASCII `\'V\'` vs `\'v\'`).',
        },
        quickCheck: {
          question: 'How many bytes must you `malloc` to store a copy of string `s`?',
          options: ['strlen(s)', 'strlen(s) + 1', 'sizeof(s)', 'strlen(s) * 2'],
          correctIndex: 1,
          explanation: '`strlen(s)` excludes the terminating `\'\\0\'` byte, so you must always allocate `strlen(s) + 1` bytes.',
        },
      },
      {
        id: 'm2-c4',
        moduleId: 'm2',
        title: 'Systematic Debugging: Warnings, Assertions & #ifdef DEBUG',
        estMinutes: 10,
        syllabusTopics: ['Preprocessor & Bitwise', 'Control Flow'],
        beginnerIntro:
          'Never guess randomly when C output looks wrong. Follow a 3-step loop: (1) Compile with `-Wall -Wextra` and read EVERY warning; (2) Test a tiny 2×2 or 3-element case by hand; (3) Inspect intermediate values with `gdb` or `#ifdef DEBUG` prints to `stderr`.',
        pythonBridge:
          'Python gives you a crisp traceback naming the exact line and exception. C often prints nothing or says `Segmentation fault (core dumped)`. Compiling with `-g` and `-fsanitize=address` gives you Python-like line numbers for memory crashes!',
        corePoints: [
          'Always compile with `gcc -Wall -Wextra -g` — warnings catch uninitialized variables, bad `printf` formats, and `=` inside `if`.',
          'Send debug logs to `stderr` wrapped in `#ifdef DEBUG` so they NEVER pollute `stdout` when graded with `diff`!',
          'In `gdb`: `break func`, `run < samples/a.in`, `next` (step over), `step` (step into), `print var`, `backtrace` (after crash).',
        ],
        codeExample: {
          caption: 'Zero-pollution debug macro (used verbatim in Lab 4 student.h)',
          code: `#ifdef DEBUG\n#define DEBUG_PRINT(fmt, ...) \\\n    fprintf(stderr, "[DEBUG] %s:%d: " fmt "\\n", __FILE__, __LINE__, ##__VA_ARGS__)\n#else\n#define DEBUG_PRINT(fmt, ...)\n#endif`,
        },
        hardwareNote:
          '`-g` embeds DWARF debug tables mapping machine-code instruction addresses back to `.c` filenames, line numbers, and local variable offsets — with zero runtime slowdown.',
        pitfalls: [
          'Leaving a `printf("debug...")` in `q1.c` causes EVERY `diff` test in the final exam to fail!',
          'Ignoring compiler warnings like "control reaches end of non-void function" or "format `%d` expects `int`".',
        ],
        quickCheck: {
          question: 'Why does `DEBUG_PRINT` write to `stderr` instead of `stdout`?',
          options: [
            'printf cannot print inside macros',
            'Automated graders compare stdout against expected .out files, so stderr keeps stdout clean',
            'stderr is faster than stdout',
            'stdout does not support line numbers',
          ],
          correctIndex: 1,
          explanation: 'Writing debug logs to `stderr` (and guarding with `#ifdef DEBUG`) ensures `stdout` matches the grading diff.',
        },
      },
    ],
  },
  {
    id: 'm3',
    order: 3,
    track: 'all',
    title: 'Pointers, Heap & Memory Safety',
    subtitle: 'Lectures 3 & 7 — addresses, pointer arithmetic, malloc/realloc/free, and int **',
    lectureRef: 'Lectures 3 & 7',
    bigPictureGoal: 'Master addresses, pointer arithmetic, `malloc`/`realloc`/`memmove`, and zero-leak `int **` matrices.',
    chunks: [
      {
        id: 'm3-c1',
        moduleId: 'm3',
        title: 'Pointers (&, *, NULL) & Call-by-Reference',
        estMinutes: 14,
        syllabusTopics: ['Pointers'],
        beginnerIntro:
          'A pointer is just a variable whose value is the **memory address** of another variable. `&x` means "give me x’s address"; `*p` means "follow the address in p to read or write the box it points to".',
        pythonBridge:
          'Python cannot swap two caller `int` variables inside `swap(a, b)` because ints are immutable and passed by object reference. In C, passing `&x, &y` into `void swap(int *a, int *b)` gives the function direct keys to the caller’s stack boxes!',
        corePoints: [
          'Declaration `int *p = &x;` means `p` holds an address of an `int`, and `*p` IS `x`.',
          'Always initialize unused pointers to `NULL` and check `if (p != NULL)` before dereferencing.',
          'Output parameters (`void min_max(..., int *min, int *max)`) let a C function return multiple results cleanly.',
        ],
        codeExample: {
          caption: 'Swapping two caller variables through pointers',
          code: `void swap(int *a, int *b) {\n    int tmp = *a;\n    *a = *b;\n    *b = tmp;\n}\n/* Caller: swap(&x, &y); */`,
        },
        hardwareNote:
          'On 64-bit Linux, EVERY pointer (`char *`, `int *`, `double *`, `struct Node *`) is 8 bytes wide. The type tells the compiler how many bytes to read on `*p` and how far to step on `p + 1`.',
        pitfalls: [
          'Writing `int *a, b;` declares `a` as `int *` and `b` as a plain `int`! Attach `*` to the variable name (`int *a, *b;`).',
          'Dereferencing a `NULL` or uninitialized ("wild") pointer immediately triggers `SIGSEGV` or corrupts random memory.',
        ],
        visualizerId: 'memory-pointers',
        primm: {
          id: 'primm-m3-c1',
          title: 'Aliasing Through Two Pointers',
          predictPrompt: 'Both `p` and `q` point to `x`. Predict the printed values of `x`, `*p`, and `*q`.',
          code: `#include <stdio.h>\nint main(void) {\n    int x = 10;\n    int *p = &x, *q = &x;\n    *p += 5;\n    *q *= 2;\n    printf("x=%d *p=%d *q=%d\\n", x, *p, *q);\n    return 0;\n}`,
          expectedOutput: 'x=30 *p=30 *q=30',
          investigatePrompt: 'Why did modifying `*q` change `*p` as well?',
          modifyPrompt: 'Point `q` at a second variable `int y = 7;` before `*q *= 2;` and observe the difference.',
        },
        quickCheck: {
          question: 'What is the type of `b` in `int* a, b;`?',
          options: ['int *', 'int', 'int **', 'Compile error'],
          correctIndex: 1,
          explanation: 'In C declaration syntax, `*` binds to the declarator (`a`), not the base type (`int`). So `b` is a plain `int`.',
        },
      },
      {
        id: 'm3-c2',
        moduleId: 'm3',
        title: 'Pointer Arithmetic: p + k, *(++p) vs *(p++)',
        estMinutes: 12,
        syllabusTopics: ['Pointers', 'Arrays & 2D'],
        beginnerIntro:
          'Adding `1` to an `int *p` does NOT add 1 byte — it advances by `1 * sizeof(int) = 4` bytes to the very next integer! Subtracting two pointers in the same array `q - p` returns the number of elements between them.',
        pythonBridge:
          'Python slices (`arr[2:]`) allocate and copy a new list. In C, `arr + 2` shifts an address directly to the 3rd element of the same buffer without copying.',
        corePoints: [
          '`p + k` computes `(char *)p + k * sizeof(*p)`.',
          '`*(p++)` dereferences the CURRENT position first, then advances `p` to the next element.',
          '`*(++p)` advances `p` FIRST, then dereferences the NEW position.',
          '`(*p)++` increments the VALUE stored at `*p` without moving the pointer `p`.',
        ],
        codeExample: {
          caption: 'Walking an array with pure pointer arithmetic (Lab 3.3)',
          code: `int sum_pointer(const int *a, int n) {\n    int total = 0;\n    for (const int *p = a; p < a + n; p++) {\n        total += *p;\n    }\n    return total;\n}`,
        },
        hardwareNote:
          'One-past-the-end pointer `a + n` is legal to compute and compare against (`p < a + n`), as long as you never dereference `*(a + n)`.',
        pitfalls: [
          'Confusing `*p++` (which means `*(p++)`, moving the pointer) with `(*p)++` (incrementing the pointed-to value).',
          'Returning the address of a local stack array (`int buf[10]; return buf;`) — the stack frame disappears immediately on return (dangling pointer)!',
        ],
        visualizerId: 'memory-pointers',
        primm: {
          id: 'primm-m3-c2',
          title: 'The Lecture 3 Quiz: *(++p) vs *(p++)',
          predictPrompt: 'Trace `p` step by step over `{10, 20, 30, 40}` and predict all three printed numbers.',
          code: `#include <stdio.h>\nint main(void) {\n    int a[] = {10, 20, 30, 40};\n    int *p = a;\n    int v1 = *(p++);\n    int v2 = *(++p);\n    int v3 = (*p)++;\n    printf("%d %d %d (a[2]=%d)\\n", v1, v2, v3, a[2]);\n    return 0;\n}`,
          expectedOutput: '10 30 30 (a[2]=31)',
          investigatePrompt: 'Why did `v2` skip `20` and why is `a[2]` now `31`?',
          modifyPrompt: 'Trace what happens if you print `*p` right after `v3`.',
        },
        quickCheck: {
          question: 'Given `int a[] = {5, 10, 15}; int *p = a;`, what does `*(++p)` evaluate to?',
          options: ['5', '6', '10', '15'],
          correctIndex: 2,
          explanation: '`++p` moves `p` from `&a[0]` to `&a[1]` first, then `*` reads `a[1]` which is `10`.',
        },
      },
      {
        id: 'm3-c3',
        moduleId: 'm3',
        title: 'Stack vs Heap & malloc / calloc / free',
        estMinutes: 14,
        syllabusTopics: ['Dynamic Memory', 'Pointers'],
        beginnerIntro:
          'Stack memory is fast and automatic, but its size is fixed and it vanishes when a function returns. Heap memory (`malloc` / `calloc`) lets you ask the OS for ANY size at runtime, and it stays alive until you explicitly call `free()`.',
        pythonBridge:
          'Python’s garbage collector frees unused objects automatically. In C, YOU are the garbage collector: every single `malloc` or `calloc` must have a matching `free()` on every execution path — including error paths!',
        corePoints: [
          '`malloc(n * sizeof(*p))` allocates uninitialized bytes; `calloc(n, sizeof(*p))` allocates AND zero-initializes every byte (great for `matrix_new`!).',
          'Always check `if (p == NULL)` right after `malloc`/`calloc`.',
          '`free(NULL)` is guaranteed safe (a no-op) by the C standard; `free(p)` twice (double free) is UB and crashes.',
          'Always set `p = NULL;` after `free(p)` if the pointer stays in scope so you cannot accidentally use-after-free.',
        ],
        codeExample: {
          caption: 'Clean heap allocation pattern (notice sizeof(*arr))',
          code: `int *copy_array(const int *a, int n) {\n    if (n <= 0) return NULL;\n    int *copy = malloc((size_t)n * sizeof(*copy));\n    if (!copy) return NULL;\n    memcpy(copy, a, (size_t)n * sizeof(*copy));\n    return copy; /* Caller owns and must free() */\n}`,
        },
        hardwareNote:
          'The heap allocator (`glibc malloc`) stores a hidden metadata header (~8–16 bytes) right before the pointer it returns to you. Writing even 1 byte past your allocated size (`malloc(strlen(s))` instead of `+1`) can overwrite that header and crash later inside `free()`!',
        pitfalls: [
          'Forgetting `* sizeof(int)` — `malloc(10)` allocates 10 BYTES (only 2.5 ints), not 10 ints!',
          'Reading a `malloc`’d buffer before initializing it (Bug 2 in `leaky.c`: `a[0]` was skipped).',
        ],
        visualizerId: 'memory-pointers',
        quickCheck: {
          question: 'What is the difference between `malloc(n * sizeof(int))` and `calloc(n, sizeof(int))`?',
          options: [
            'calloc allocates on the stack while malloc uses the heap',
            'calloc zero-initializes all allocated bytes; malloc leaves them uninitialized',
            'calloc does not need to be freed',
            'malloc cannot allocate arrays',
          ],
          correctIndex: 1,
          explanation: '`calloc` guarantees zero-filled memory (and checks multiplication overflow), while `malloc` leaves old heap bytes untouched.',
        },
      },
      {
        id: 'm3-c4',
        moduleId: 'm3',
        title: 'Safe realloc, memcpy vs memmove & Memory Bugs',
        estMinutes: 14,
        syllabusTopics: ['Dynamic Memory', 'Pointers'],
        beginnerIntro:
          '`realloc(ptr, new_bytes)` resizes an existing heap block — either expanding/shrinking in place or moving your data to a fresh region and freeing the old block. `memmove` safely copies overlapping memory ranges (like deleting an element in place).',
        pythonBridge:
          'Python’s `list.append()` works under the hood exactly like C’s `push_back` (Lab 3.7): double capacity with `realloc` whenever `size == capacity` for O(1) amortized growth!',
        corePoints: [
          '**NEVER write `p = realloc(p, sz);`!** If `realloc` fails and returns `NULL`, overwriting `p` leaks the original block. Always assign to a temporary `tmp`: `int *tmp = realloc(p, sz); if (!tmp) { ... } p = tmp;`.',
          'Use `memcpy(dst, src, bytes)` ONLY when `dst` and `src` do NOT overlap. Use `memmove(dst, src, bytes)` whenever regions MAY overlap (required in Mock Exam Part d `matrix_remove`!).',
          'The 4 classic memory bugs tested by Valgrind/ASan: (1) Heap buffer overflow, (2) Uninitialized read, (3) Memory leak, (4) Use-after-free / Double free.',
        ],
        codeExample: {
          caption: 'Exam-grade in-place delete using memmove + safe realloc',
          code: `/* Remove element at index idx from arr[0..n-1] */\nmemmove(&arr[idx], &arr[idx + 1], (size_t)(n - 1 - idx) * sizeof(*arr));\nint *shrunk = realloc(arr, (size_t)(n - 1) * sizeof(*arr));\nif (shrunk != NULL) {\n    arr = shrunk;\n}\nn--;`,
        },
        hardwareNote:
          '`memmove` checks whether `dst > src` and copies backward from the end if so, preventing overwriting bytes before they are read. `memcpy` assumes non-overlap and may copy in SIMD chunks in any order.',
        pitfalls: [
          'Passing element count `n` instead of byte count `n * sizeof(int)` to `memcpy` or `memmove`!',
          'Calling `realloc(p, 0)` — behavior varies across platforms; when shrinking to 0 elements, call `free(p); p = NULL;` explicitly.',
        ],
        primm: {
          id: 'primm-m3-c4',
          title: 'Shifting Elements Left with memmove',
          predictPrompt: 'We delete index 1 (`20`) from `{10, 20, 30, 40}` using `memmove`. Predict the 3 printed elements.',
          code: `#include <stdio.h>\n#include <string.h>\nint main(void) {\n    int a[4] = {10, 20, 30, 40};\n    int n = 4, idx = 1;\n    memmove(&a[idx], &a[idx + 1], (size_t)(n - 1 - idx) * sizeof(int));\n    n--;\n    for (int i = 0; i < n; i++) printf("%d ", a[i]);\n    printf("\\n");\n    return 0;\n}`,
          expectedOutput: '10 30 40',
          investigatePrompt: 'How many bytes were moved when `idx = 1` and `n = 4`? What if `idx = 3` (the last element)?',
          modifyPrompt: 'Change `idx = 3` to verify moving `0` bytes is safe and prints `10 20 30`.',
        },
        quickCheck: {
          question: 'Why is `p = realloc(p, new_size);` considered dangerous?',
          options: [
            'realloc does not preserve existing data',
            'If realloc returns NULL on failure, overwriting p destroys the only pointer to the old block, leaking it',
            'realloc can only shrink memory',
            'realloc requires calling free(p) beforehand',
          ],
          correctIndex: 1,
          explanation: 'On failure, `realloc` leaves the original block allocated and returns `NULL`. Always store the result in a `tmp` pointer first.',
        },
      },
      {
        id: 'm3-c5',
        moduleId: 'm3',
        title: 'Double Pointers (int **) & Dynamic 2D Matrices',
        estMinutes: 14,
        syllabusTopics: ['Double Pointers', 'Dynamic Memory', 'Arrays & 2D'],
        beginnerIntro:
          'A double pointer `int **` is simply a pointer to a pointer. It appears in TWO essential places in VGU Programming 1: (1) letting a function modify a caller’s pointer (`allocate_int(int **p, int val)` or linked-list head insertion), and (2) representing a dynamic `rows × cols` matrix as an array of row pointers!',
        pythonBridge:
          'In Python you write `grid = [[0]*cols for _ in range(rows)]`. In C, you allocate the spine `int **a = malloc(rows * sizeof(int *))`, and then allocate each row `a[i] = calloc(cols, sizeof(int))` — and free in the EXACT reverse order!',
        corePoints: [
          'Allocation order for `int **a`: (1) `Matrix *m`, (2) `m->a` (array of `rows` pointers), (3) each `m->a[i]` (array of `cols` ints).',
          'Deallocation order MUST be the exact reverse: (1) loop `free(m->a[i])`, (2) `free(m->a)`, (3) `free(m)`.',
          'If allocating row `k` fails partway through, free rows `0..k-1`, free `m->a`, free `m`, and return `NULL` so there are zero leaks even on OOM!',
          'When passing `&p` to `void allocate_int(int **p, int val)`, `*p = malloc(sizeof(int)); **p = val;` updates the caller’s `p`.',
        ],
        codeExample: {
          caption: 'Exact Mock Exam matrix_new and matrix_free skeleton',
          code: `int **alloc_matrix(int rows, int cols) {\n    int **a = malloc((size_t)rows * sizeof(*a));\n    if (!a) return NULL;\n    for (int i = 0; i < rows; i++) {\n        a[i] = calloc((size_t)cols, sizeof(*a[i]));\n        if (!a[i]) {\n            for (int j = 0; j < i; j++) free(a[j]);\n            free(a);\n            return NULL;\n        }\n    }\n    return a;\n}`,
        },
        hardwareNote:
          'Notice `int **a` is NOT contiguous across rows like `int m[R][C]`! Each `a[i]` is an independent heap block. That makes deleting row `r` fast (`free(a[r])` + `memmove` pointers), which is why Mock Exam Part d uses `int **a`.',
        pitfalls: [
          'Calling `free(m->a)` BEFORE freeing each `m->a[i]` leaks every single row and causes use-after-free if you loop afterward!',
          'Allocating `malloc(rows * sizeof(int))` instead of `malloc(rows * sizeof(int *))` allocates half the required bytes on 64-bit Linux (4B vs 8B) and crashes immediately!',
        ],
        quickCheck: {
          question: 'In `int **a = malloc(rows * sizeof(???));`, what must replace `???` on 64-bit Linux?',
          options: ['int', 'int *', 'int **', 'char'],
          correctIndex: 1,
          explanation: 'Each element of `a` is an `int *` (8 bytes on 64-bit Linux), NOT an `int` (4 bytes). Writing `sizeof(*a)` avoids this mistake automatically.',
        },
      },
    ],
  },
  {
    id: 'm4',
    order: 4,
    track: 'all',
    title: 'I/O, Files, Structs, Linked Lists & Trees',
    subtitle: 'Lectures 3, 7 & 8 — parsing streams safely, structs & padding, linked lists, and BSTs',
    lectureRef: 'Lectures 3, 7 & 8',
    bigPictureGoal: 'Parse files safely, pack structs without padding traps, and manipulate `Node **` linked lists and BSTs.',
    chunks: [
      {
        id: 'm4-c1',
        moduleId: 'm4',
        title: 'Formatted I/O (fgets, sscanf, sprintf) & The Newline Trap',
        estMinutes: 12,
        syllabusTopics: ['I/O & Parsing', 'Strings'],
        beginnerIntro:
          'The golden rule of C input parsing: read whole lines with `fgets(buf, sizeof(buf), in)`, then parse fields from `buf` with `sscanf`! Always check the return value of `scanf`/`sscanf` — it returns how many items were actually parsed.',
        pythonBridge:
          'Python’s `input().split()` automatically strips newlines and handles any line length. In C, `fgets` keeps the trailing `\'\\n\'` in the buffer (strip it with `buf[strcspn(buf, "\\r\\n")] = \'\\0\';`), and `scanf("%d")` leaves `\'\\n\'` sitting in `stdin`!',
        corePoints: [
          'Never mix bare `scanf("%d", &n)` followed directly by `fgets(...)` — `fgets` immediately reads the leftover `\'\\n\'` as an empty line!',
          'Always check `scanf`/`fscanf`/`sscanf` return count: `if (fscanf(in, "%d %d", &r, &c) != 2) return NULL;`.',
          'Prevent buffer overflows in `scanf`/`sscanf` with width limits: `%15s` for a `char cmd[16]` buffer.',
          '`sprintf` / `snprintf` format values into a string buffer (`%02d` zero-pads to width 2, e.g., `"09:05:30"` in Lab 3.10).',
        ],
        codeExample: {
          caption: 'Safely parsing a command line (exactly how Mock Exam main.c works)',
          code: `char line[128], cmd[16] = "";\nint a = 0, b = 0;\nif (fgets(line, sizeof(line), stdin)) {\n    line[strcspn(line, "\\r\\n")] = '\\0';\n    int got = sscanf(line, "%15s %d %d", cmd, &a, &b);\n    printf("got=%d cmd=%s a=%d b=%d\\n", got, cmd, a, b);\n}`,
        },
        hardwareNote:
          '`stdin` and `stdout` are buffered byte streams managed by `libc` (`FILE *`). `fgets` guarantees never writing past `size - 1` bytes, preventing stack buffer overflows.',
        pitfalls: [
          'Forgetting `&` in `scanf("%d", x)` passes the integer value as a memory address → instant crash!',
          'Passing `&buf` instead of `buf` for `%s`, or forgetting to subtract 1 for `\'\\0\'` in `%Ns`.',
        ],
        primm: {
          id: 'primm-m4-c1',
          title: 'Checking sscanf Return Values',
          predictPrompt: 'What return value does `sscanf` give for `"12:30"` when expecting `"%d:%d:%d"`?',
          code: `#include <stdio.h>\nint main(void) {\n    int h = -1, m = -1, s = -1;\n    int r1 = sscanf("09:05:30", "%d:%d:%d", &h, &m, &s);\n    int r2 = sscanf("12:30", "%d:%d:%d", &h, &m, &s);\n    printf("r1=%d r2=%d\\n", r1, r2);\n    return 0;\n}`,
          expectedOutput: 'r1=3 r2=2',
          investigatePrompt: 'Why is checking `r == 3` essential before trusting `h`, `m`, and `s`?',
          modifyPrompt: 'Test `"hh:mm:ss"` and see what `sscanf` returns.',
        },
        quickCheck: {
          question: 'Why does `fgets` return an empty line right after `scanf("%d", &n)`?',
          options: [
            'fgets does not work on stdin',
            'scanf leaves the trailing newline character in stdin, which fgets reads immediately',
            'scanf closes stdin after reading an int',
            'fgets skips the first line by design',
          ],
          correctIndex: 1,
          explanation: '`scanf("%d")` stops before the `\'\\n\'` after the digits. The next `fgets` sees that `\'\\n\'` and finishes an empty line.',
        },
      },
      {
        id: 'm4-c2',
        moduleId: 'm4',
        title: 'Text Files (fopen/fclose) & Command-Line Arguments (argc/argv)',
        estMinutes: 10,
        syllabusTopics: ['I/O & Parsing'],
        beginnerIntro:
          'Files in C use the exact same `FILE *` handle as `stdin`/`stdout`! Open with `fopen(path, "r")` or `"w"`, check for `NULL`, read/write with `fgets`/`fscanf`/`fprintf`, and always close with `fclose(f)`.',
        pythonBridge:
          'Python’s `with open(...) as f:` closes the file automatically even on errors. C has no `with` statement — you must call `fclose(f)` on EVERY exit path (including error returns!).',
        corePoints: [
          'Always check `FILE *f = fopen(filename, "r"); if (!f) return NULL;`.',
          'In `int main(int argc, char *argv[])`, `argv[0]` is the program name, `argv[1]` is the first argument, and `argc` is the total count.',
          'Remember `lab03_io.c`: reading unknown line counts into a `Point *` array combines `fgets` + `sscanf` + `realloc` doubling!',
        ],
        codeExample: {
          caption: 'Idiomatic line-by-line file reader',
          code: `FILE *f = fopen(filename, "r");\nif (!f) return -1;\nchar line[256];\nwhile (fgets(line, sizeof(line), f) != NULL) {\n    /* parse line with sscanf */\n}\nfclose(f);`,
        },
        hardwareNote:
          'Every open `FILE *` consumes an OS file descriptor (limited per process, often 1024) plus a heap I/O buffer (~4 KB). Forgetting `fclose` leaks both memory (reported by Valgrind!) and descriptors.',
        pitfalls: [
          'Using `while (!feof(f))` — it loops ONE EXTRA TIME after the last line! Always loop on `while (fgets(...) != NULL)` or `while (fscanf(...) == k)`.',
          'Writing `fopen(path, "w")` when you meant `"r"` truncates and erases the file!',
        ],
        quickCheck: {
          question: 'Why should you NEVER write `while (!feof(f))` to read a file?',
          options: [
            'feof is deprecated in C11',
            'feof only becomes true AFTER a read attempt fails past EOF, causing the last line to be processed twice',
            'feof closes the file automatically',
            'feof only works on binary files',
          ],
          correctIndex: 1,
          explanation: 'Loop directly on the return value of `fgets(...) != NULL` or `fscanf(...) == expected_count`.',
        },
      },
      {
        id: 'm4-c3',
        moduleId: 'm4',
        title: 'Structs, typedef, . vs -> & Hardware Alignment Padding',
        estMinutes: 12,
        syllabusTopics: ['Structs', 'Pointers'],
        beginnerIntro:
          'A `struct` bundles related fields of different types into one contiguous memory record (like `Student { int id; char name[50]; float gpa; }`). Use `s.id` when `s` is a struct value, and `p->id` (shorthand for `(*p).id`) when `p` is a pointer to a struct.',
        pythonBridge:
          'Think of a `struct` as a Python `@dataclass` with fixed slots and no methods attached. Passing a large struct by value copies ALL its bytes — pass `const Student *s` to avoid copying while forbidding modification!',
        corePoints: [
          '`typedef struct Node { ... } Node;` lets you write `Node *` instead of `struct Node *` (inside the struct body itself, self-referential links still use `struct Node *next;`).',
          'Zero-initialize a struct cleanly with `Student s = {0};` so padding bytes and unset fields start at zero.',
          'The CPU aligns fields to multiples of their size (e.g., 4-byte `int` at offset 4, 8-byte pointer at offset 8), inserting invisible **padding bytes** — so `sizeof(struct)` can be LARGER than the sum of its fields!',
        ],
        codeExample: {
          caption: 'Struct ordering affects sizeof because of hardware alignment',
          code: `struct Padded { char a; int b; char c; };  /* 12 bytes (6 bytes padding!) */\nstruct Packed { int b; char a; char c; };  /*  8 bytes (2 bytes padding)  */`,
        },
        hardwareNote:
          'CPUs read memory in aligned 4- or 8-byte words. An unaligned `int` spanning two words would require two bus fetches. Therefore, C inserts padding bytes — NEVER compare two structs with `memcmp` because padding bytes may contain garbage!',
        pitfalls: [
          'Using `.` on a pointer (`p.gpa`) or `->` on a value (`s->gpa`).',
          'Assuming `sizeof(struct { char c; int x; }) == 5` — it is `8` due to 3 padding bytes after `c`.',
        ],
        visualizerId: 'struct-list',
        quickCheck: {
          question: 'On 64-bit Linux, what is `sizeof(struct { char a; int b; char c; })`?',
          options: ['6 bytes', '8 bytes', '12 bytes', '16 bytes'],
          correctIndex: 2,
          explanation: '`a` at offset 0 (+3 padding), `b` at offset 4..7, `c` at offset 8 (+3 trailing padding to align total size to 4) = 12 bytes.',
        },
      },
      {
        id: 'm4-c4',
        moduleId: 'm4',
        title: 'Singly Linked Lists & Double-Pointer Head Mutations',
        estMinutes: 14,
        syllabusTopics: ['Linked Lists', 'Double Pointers', 'Dynamic Memory'],
        beginnerIntro:
          'A linked list chains heap-allocated `Node` structs where each node holds `data` and a `next` pointer to the next node (or `NULL` at the tail). Insertion and deletion at the head are O(1), with no shifting needed!',
        pythonBridge:
          'Python’s `list` is a contiguous dynamic array; linked lists are rarely written by hand in Python. In C exams, linked lists are prime territory for testing pointer rewiring and zero-leak freeing!',
        corePoints: [
          'Always handle the 4 edge cases: empty list (`head == NULL`), single-node list, removing/inserting at head, removing/inserting at tail.',
          '**Freeing a list**: save `Node *next = cur->next;` BEFORE calling `free(cur)`! Never read `cur->next` after `free(cur)`.',
          '**Double-pointer trick (`Node **pp = &head`)**: lets you insert or delete ANY node (head, middle, or tail) in one clean loop with ZERO special cases for the head!',
        ],
        codeExample: {
          caption: 'The Linus Torvalds double-pointer list removal (zero head special case!)',
          code: `void remove_by_id(Node **head, int id) {\n    Node **pp = head;\n    while (*pp != NULL) {\n        if ((*pp)->data.id == id) {\n            Node *victim = *pp;\n            *pp = victim->next;\n            free(victim);\n            return;\n        }\n        pp = &(*pp)->next;\n    }\n}`,
        },
        hardwareNote:
          'Unlike arrays, linked-list nodes are scattered across the heap, causing more CPU cache misses during traversal — the classic trade-off between O(1) splicing and cache locality.',
        pitfalls: [
          'Writing `for (Node *p = head; p; p = p->next) free(p);` — reads `p->next` AFTER freeing `p` (Use-After-Free)!',
          'Forgetting to return the new `head` when pushing/removing at the front in a `Node *fn(Node *head)` API.',
        ],
        visualizerId: 'struct-list',
        primm: {
          id: 'primm-m4-c4',
          title: 'Safe List Reversal in 3 Pointers',
          predictPrompt: 'Trace `prev`, `cur`, `next` on `1 -> 2 -> 3 -> NULL`. What prints?',
          code: `#include <stdio.h>\ntypedef struct Node { int v; struct Node *next; } Node;\nint main(void) {\n    Node n3 = {3, NULL}, n2 = {2, &n3}, n1 = {1, &n2};\n    Node *prev = NULL, *cur = &n1;\n    while (cur) { Node *nx = cur->next; cur->next = prev; prev = cur; cur = nx; }\n    for (Node *p = prev; p; p = p->next) printf("%d ", p->v);\n    printf("\\n");\n    return 0;\n}`,
          expectedOutput: '3 2 1',
          investigatePrompt: 'Why must `nx = cur->next` happen BEFORE `cur->next = prev`?',
          modifyPrompt: 'Trace what happens when the list has 0 nodes (`cur = NULL`) or 1 node.',
        },
        quickCheck: {
          question: 'What bug lurks in `for (Node *p = head; p != NULL; p = p->next) { free(p); }`?',
          options: [
            'Memory leak of the head node',
            'Use-after-free: p->next is read after free(p) already freed p',
            'Infinite loop',
            'Double free of the tail node',
          ],
          correctIndex: 1,
          explanation: 'The loop step `p = p->next` runs AFTER the body `free(p)`. Save `Node *next = p->next;` before `free(p)`.',
        },
      },
      {
        id: 'm4-c5',
        moduleId: 'm4',
        title: 'Binary Search Trees & Post-Order Deallocation',
        estMinutes: 12,
        syllabusTopics: ['Structs', 'Functions & Recursion', 'Dynamic Memory'],
        beginnerIntro:
          'A Binary Search Tree (BST) node holds a value plus `left` and `right` child pointers, obeying the invariant: every key in `left` < node’s key < every key in `right`. In-order traversal (`left → self → right`) visits keys in sorted ascending order!',
        pythonBridge:
          'Tree recursion looks almost identical to Python, except every node lives on the heap via `malloc` and MUST be freed in **post-order** (`free left`, `free right`, then `free root`)!',
        corePoints: [
          'In-order (`L, N, R`) prints sorted order; Pre-order (`N, L, R`) copies structure; **Post-order (`L, R, N`) frees memory safely**.',
          'BST deletion has 3 cases: (1) Leaf (just free), (2) 1 child (replace with child), (3) 2 children (copy in-order successor — leftmost node of right subtree — then delete that successor).',
          'BST validation CANNOT only check `left->val < root->val`: every node must stay within `(min_bound, max_bound)` propagated from ancestors!',
        ],
        codeExample: {
          caption: 'Post-order BST deallocation (zero leaks, zero UAF)',
          code: `void bst_free(TreeNode *root) {\n    if (!root) return;\n    bst_free(root->left);\n    bst_free(root->right);\n    free(root); /* MUST be last! */\n}`,
        },
        hardwareNote:
          'A balanced BST of 1,000,000 nodes has height ~20 (tiny stack depth); a skewed BST inserted in sorted order degenerates into a linked list of height 1,000,000.',
        pitfalls: [
          'Freeing `root` BEFORE recursing into `root->left` and `root->right` causes immediate Use-After-Free!',
          'Checking only `root->left->val < root->val` falsely accepts invalid trees where a grandchild in the left subtree exceeds the root.',
        ],
        visualizerId: 'struct-list',
        quickCheck: {
          question: 'Which traversal order MUST be used to `free()` every node of a binary tree without saving children externally?',
          options: ['Pre-order (Node, Left, Right)', 'In-order (Left, Node, Right)', 'Post-order (Left, Right, Node)', 'Any order is safe'],
          correctIndex: 2,
          explanation: 'Post-order frees both subtrees while `root->left` and `root->right` are still valid, then frees `root` last.',
        },
      },
    ],
  },
  {
    id: 'm5',
    order: 5,
    track: 'all',
    title: 'Function Pointers, Flat N-D Arrays & Modules',
    subtitle: 'Lecture 8 — generic callbacks, qsort, NumPy-style flat tensors, and preprocessor',
    lectureRef: 'Lecture 8',
    bigPictureGoal: 'Write bug-free `qsort` comparators, index flat N-D tensors with Horner’s rule, and tame macros & bits.',
    chunks: [
      {
        id: 'm5-c1',
        moduleId: 'm5',
        title: 'Function Pointers, Generic reduce & qsort Comparators',
        estMinutes: 14,
        syllabusTopics: ['Function Pointers', 'Pointers'],
        beginnerIntro:
          'Just like variables live at memory addresses, compiled functions live at code addresses too! A function pointer lets you pass **behavior** (like `add`, `max`, or a sorting rule) as a parameter to another function.',
        pythonBridge:
          'In Python you pass functions freely (`sorted(items, key=...)`). C requires declaring the exact signature — `typedef int (*Op)(int, int);` keeps it clean and readable!',
        corePoints: [
          'Use `typedef` for function pointers: `typedef int (*CompareFn)(const void *, const void *);`.',
          '`qsort(arr, n, sizeof(arr[0]), cmp)` receives `const void *a, const void *b` pointing to TWO ELEMENTS of `arr`. Cast them to `const MyType *` inside `cmp`.',
          '**Comparator overflow/float trap**: NEVER write `return x->gpa - y->gpa;` (truncates `0.4` to `0`!) or `return *a - *b;` when ints can overflow. Always use `(a > b) - (a < b)`!',
        ],
        codeExample: {
          caption: 'Overflow-safe, float-safe qsort comparator (Lab 4.3)',
          code: `int compare_by_gpa_desc(const void *a, const void *b) {\n    const Student *x = (const Student *)a;\n    const Student *y = (const Student *)b;\n    if (x->gpa < y->gpa) return 1;\n    if (x->gpa > y->gpa) return -1;\n    return 0;\n}`,
        },
        hardwareNote:
          'Calling a function pointer executes an indirect CPU jump (`CALL RAX`) to the target function’s entry address in the `.text` code segment. This is the exact mechanism behind C++ virtual tables and OS drivers.',
        pitfalls: [
          'In `qsort` on an array of strings `char *arr[]`, `a` and `b` are `char **`, NOT `char *`! You must dereference once: `const char *sa = *(const char * const *)a;`.',
          'Returning `a - b` on `INT_MIN` and `+1` overflows signed `int` and breaks sorting order!',
        ],
        primm: {
          id: 'primm-m5-c1',
          title: 'The Float Comparator Bug',
          predictPrompt: 'Why does `return (int)(x - y)` fail to distinguish `3.8f` and `3.4f`? Predict the broken output.',
          code: `#include <stdio.h>\nint bad_cmp(float a, float b) { return (int)(b - a); }\nint good_cmp(float a, float b) { return (a < b) - (a > b); }\nint main(void) {\n    printf("bad=%d good=%d\\n", bad_cmp(3.4f, 3.8f), good_cmp(3.4f, 3.8f));\n    return 0;\n}`,
          expectedOutput: 'bad=0 good=1',
          investigatePrompt: 'What did `(int)(3.8f - 3.4f)` truncate to?',
          modifyPrompt: 'Test `good_cmp(3.9f, 3.2f)` and `good_cmp(3.5f, 3.5f)`.',
        },
        quickCheck: {
          question: 'When sorting `char *words[10]` with `qsort(words, 10, sizeof(char *), cmp)`, what actual type do `const void *a, *b` point to?',
          options: ['char', 'char *', 'char **', 'int'],
          correctIndex: 1,
          explanation: '`a` and `b` are pointers to elements of `words`. Since each element is a `char *`, `a` points to a `char *` — so you cast `a` to `const char * const *` and dereference it to get the `const char *` string.',
        },
      },
      {
        id: 'm5-c2',
        moduleId: 'm5',
        title: 'Flat Multi-Dimensional Arrays (struct MultiArray & Strides)',
        estMinutes: 12,
        syllabusTopics: ['Arrays & 2D', 'Structs', 'Dynamic Memory'],
        beginnerIntro:
          'How do NumPy and PyTorch store an arbitrary N-dimensional tensor without N levels of pointers? They store ONE flat 1D array `data`, plus a `shape[]` array and `ndim`! To index `(i_0, i_1, ..., i_{d-1})`, you compute one flat offset using strides.',
        pythonBridge:
          'This IS how `numpy.ndarray` works in C under the hood! `arr.shape` is `int *shape`, `arr.ndim` is `int ndim`, and `arr.data` is one single contiguous `malloc` block.',
        corePoints: [
          'For 3D shape `(D0, D1, D2)`: `flat = i0 * (D1 * D2) + i1 * D2 + i2`.',
          'General Horner’s rule for any `ndim`: start `flat = 0`; for `d = 0..ndim-1`, `flat = flat * shape[d] + idx[d]`.',
          'Inverse mapping (flat index → coordinates): iterate from the LAST dimension backward using `idx[d] = flat % shape[d]; flat /= shape[d];`.',
          'Only two heap allocations total (`data` and `shape`), which keeps reads cache-friendly and cleanup simple.',
        ],
        codeExample: {
          caption: 'Lecture 8 flat index via Horner’s rule (works for any ndim!)',
          code: `size_t flat_index(const int *shape, const int *idx, int ndim) {\n    size_t flat = 0;\n    for (int d = 0; d < ndim; d++) {\n        flat = flat * (size_t)shape[d] + (size_t)idx[d];\n    }\n    return flat;\n}`,
        },
        hardwareNote:
          'Storing an entire 3D/4D tensor in one contiguous `malloc` block means zero pointer-chasing indirection and optimal hardware prefetching.',
        pitfalls: [
          'Applying Horner’s rule in reverse order (column-major instead of row-major).',
          'Overflowing `int` when multiplying large dimensions (`1000 * 1000 * 1000`) — compute total element count in `size_t`.',
        ],
        quickCheck: {
          question: 'For a 3D flat array with shape `(2, 3, 4)`, what is the flat index of `(1, 2, 1)`?',
          options: ['1*12 + 2*4 + 1 = 21', '1*6 + 2*2 + 1 = 11', '1 + 2 + 1 = 4', '1*4 + 2*3 + 1 = 11'],
          correctIndex: 0,
          explanation: 'Stride 0 = 3*4 = 12, Stride 1 = 4, Stride 2 = 1 → `1*12 + 2*4 + 1 = 21`.',
        },
      },
      {
        id: 'm5-c3',
        moduleId: 'm5',
        title: 'Preprocessor Macros, Side-Effect Traps & Bitwise Ops',
        estMinutes: 12,
        syllabusTopics: ['Preprocessor & Bitwise'],
        beginnerIntro:
          'The preprocessor performs pure text substitution BEFORE the compiler even sees your code. That makes `#define` powerful for constants, header guards, and Debug/Release flags — and dangerous if you forget parentheses or pass `i++`!',
        pythonBridge:
          'Python has no preprocessor. Think of `#define` as a dumb Find-and-Replace that runs right before compiling.',
        corePoints: [
          'Always wrap EVERY macro parameter AND the entire macro body in parentheses: `#define SQR(x) ((x) * (x))`.',
          'Even with parentheses, `SQR(i++)` expands to `((i++) * (i++))` — double-evaluating `i++` (Undefined Behavior)! Prefer `static inline` functions when side effects might occur.',
          'Wrap multi-statement macros in `do { ... } while (0)` (like `CHECK(expr)` in Labs 1–4) so they behave cleanly inside `if (...) CHECK(...); else ...`.',
          'Bitwise essentials: test bit `k` with `(x >> k) & 1`, set bit with `x | (1u << k)`, clear bit with `x & ~(1u << k)`, check power of two with `n > 0 && (n & (n - 1)) == 0`.',
        ],
        codeExample: {
          caption: 'Why parentheses in macros are mandatory',
          code: `#define BAD_MUL(a, b) a * b\n#define GOOD_MUL(a, b) ((a) * (b))\n/* BAD_MUL(1 + 2, 3 + 4) expands to 1 + 2 * 3 + 4 = 11! */\n/* GOOD_MUL(1 + 2, 3 + 4) expands to ((1 + 2) * (3 + 4)) = 21 */`,
        },
        hardwareNote:
          'Bitwise shifts on unsigned integers (`1u << k`) map directly to single-cycle CPU shift instructions. Left-shifting a signed `int` into the sign bit (`1 << 31`) is Undefined Behavior — always use `1u << k`!',
        pitfalls: [
          'Ending a `#define MAX 100;` with a semicolon! That pastes `;` right into expressions like `int a[MAX];` → syntax error.',
          'Confusing bitwise `&` / `|` with logical `&&` / `||` (`2 & 1` is `0`, while `2 && 1` is `1`).',
        ],
        quickCheck: {
          question: 'Given `#define DOUBLE(x) x + x`, what does `DOUBLE(3) * 2` evaluate to?',
          options: ['12', '9', '6', '10'],
          correctIndex: 1,
          explanation: 'Text substitution produces `3 + 3 * 2`, and by operator precedence `*` runs first: `3 + 6 = 9`!',
        },
      },
    ],
  },
  {
    id: 'm6',
    order: 6,
    track: 'all',
    title: 'Exam Strategy & Closed-Book Mastery',
    subtitle: 'VGU Final Exam Playbook — time management, ownership contracts, and zero-mistake checklists',
    lectureRef: 'Final Exam Playbook',
    bigPictureGoal: 'Ship compiling, leak-free 4-part VGU exam solutions under 60-minute closed-book pressure.',
    chunks: [
      {
        id: 'm6-c1',
        moduleId: 'm6',
        title: 'Decomposing a 4-Part VGU Coding Exam Under Time Pressure',
        estMinutes: 10,
        syllabusTopics: ['Functions & Recursion', 'I/O & Parsing'],
        beginnerIntro:
          'Every VGU exam gives you read-only `q1.h` and `main.c` plus a stubbed `q1.c` split into parts `a` through `d`. Part `a` (reading, allocating, and freeing) unlocks every later part, so verify part `a` thoroughly first.',
        pythonBridge:
          'In Python you often write one big script and iterate. On the C exam, treat `q1.h` as your contract: implement one function at a time, compile after EVERY function, and submit each completed part so you always have a high-scoring compiling backup!',
        corePoints: [
          'Minute 0–5: Read `q1.h` and `main.c` first! They reveal exact return types, `NULL`/error conventions, and who calls `free()`.',
          'Rule #1: **Never leave `q1.c` uncompilable** — remember ONLY your last submission counts, and a compile error scores 0.',
          'Build a 1-part-at-a-time rhythm: implement part `a` → compile `-Wall -g` → diff `samples/a.in` → test edge cases → submit → move to `b`.',
          'Performance check: hidden tests can be `1000 × 1000` (10^6 cells). Keep operations O(R·C) and avoid O(k·R·C) loops (e.g., `k % 4` for rotation!).',
        ],
        codeExample: {
          caption: 'The 15-second exam verification ritual before every submit',
          code: `gcc -Wall -Wextra -g main.c q1.c -o q1\n./q1 < samples/a.in | diff -wB - samples/a.out\n./q1 < samples/b.in | diff -wB - samples/b.out\nvalgrind --leak-check=full ./q1 < samples/a.in`,
        },
        hardwareNote:
          'A `1000 × 1000` matrix of `int` uses `4 MB` of RAM — easily within the 256 MB limit, unless you leak matrices inside a loop or copy needlessly O(N) times.',
        pitfalls: [
          'Spending 45 minutes perfecting part `d` while part `a` still has an edge-case crash on invalid input.',
          'Editing `main.c` or `q1.h` to add helpers — both files are overwritten by the grader!',
        ],
        quickCheck: {
          question: 'Why must you NOT add helper struct fields in `q1.h` or helper functions in `main.c` during the exam?',
          options: [
            'gcc cannot compile modified headers',
            'Only q1.c is graded; main.c and q1.h are replaced by the original copies during grading',
            'main.c is compiled in Python',
            'Adding helpers causes memory leaks',
          ],
          correctIndex: 1,
          explanation: 'Keep all your helpers as `static` functions strictly inside `q1.c`.',
        },
      },
      {
        id: 'm6-c2',
        moduleId: 'm6',
        title: 'Memory Ownership & Edge-Case Checklist',
        estMinutes: 10,
        syllabusTopics: ['Dynamic Memory', 'Double Pointers'],
        beginnerIntro:
          'Before writing any heap-allocating function, answer one question: **"Who owns the pointer I am allocating, and where is it freed?"**',
        pythonBridge:
          'In Python you never track ownership. In C, writing a 1-line mental note (`caller frees`, `mutates in place`, `does not modify src`) eliminates 90% of leaks and double frees.',
        corePoints: [
          'Invalid input (`R <= 0`, `C <= 0`, EOF mid-read): free everything allocated SO FAR, then return `NULL`.',
          'In-place failure (`matrix_remove` on 1×N or N×1 or out-of-bounds): validate ALL conditions FIRST before freeing or mutating anything, then return `0` untouched!',
          'Edge cases to invent and test yourself: `1×1` matrix, `1×5` and `5×1` matrices, all-negative numbers, duplicate min/max ties, `k = 0` and `k = 2000000000`, empty string `""`.',
        ],
        codeExample: {
          caption: 'Validate first so failure leaves original state 100% intact',
          code: `int matrix_remove(Matrix *m, int r, int c) {\n    if (!m || m->rows <= 1 || m->cols <= 1) return 0;\n    if (r < 0 || r >= m->rows || c < 0 || c >= m->cols) return 0;\n    /* Now safe to mutate in place */\n}`,
        },
        hardwareNote:
          'Validating bounds before allocating/mutating guarantees strong exception-like safety with zero cleanup headaches.',
        pitfalls: [
          'Freeing row `r` before checking whether `c` is valid — if `c` is invalid, you already destroyed `m`!',
          'Forgetting `if (m == NULL) return;` at the top of `matrix_free(Matrix *m)`.',
        ],
        quickCheck: {
          question: 'When `matrix_read` succeeds on `3 4` and reads 5 ints, then hits EOF on the 6th int, what must it do?',
          options: [
            'Return the partially filled matrix',
            'Return NULL immediately without freeing',
            'Call matrix_free(m) to free the allocated matrix, then return NULL',
            'Exit the program with exit(1)',
          ],
          correctIndex: 2,
          explanation: 'Free the partially allocated matrix before returning `NULL` so invalid input never leaks memory.',
        },
      },
      {
        id: 'm6-c3',
        moduleId: 'm6',
        title: 'Closed-Book Survival: Using man 3 & Avoiding Zero-Score Traps',
        estMinutes: 8,
        syllabusTopics: ['I/O & Parsing', 'Strings'],
        beginnerIntro:
          'Closed-book does NOT mean you have to memorize every parameter order! On the Linux exam machine, `man 3 memmove`, `man 3 qsort`, `man 3 realloc`, and `man 3 snprintf` are allowed and give exact prototypes and headers.',
        pythonBridge:
          'Think of Linux `man 3 <func>` as your built-in offline `help()`. Practice looking up prototypes in C Studio’s `man 3` tab so checking an argument order takes a few seconds on exam day.',
        corePoints: [
          'Top 5 headers to include at the top of `q1.c`: `<stdio.h>`, `<stdlib.h>`, `<string.h>`, `<limits.h>`, `<ctype.h>`.',
          'Check `man 3` whenever unsure of argument order (e.g., `memmove(dest, src, n)` vs `qsort(base, nmemb, size, compar)`).',
          'Before final submission: remove any `printf` debug lines, verify zero compiler errors with `-Wall -Wextra`, and re-run ALL sample tests.',
        ],
        codeExample: {
          caption: 'Quick Linux terminal lookup commands allowed on exam day',
          code: `man 3 memmove    # check dest vs src order and <string.h>\nman 3 qsort      # check comparator signature\nman 3 realloc    # check NULL failure behavior`,
        },
        hardwareNote:
          'Manual section 3 (`man 3`) documents C standard library functions; section 2 (`man 2`) documents Linux kernel system calls.',
        pitfalls: [
          'Mixing up `memcpy(dst, src, n)` argument order — destination ALWAYS comes FIRST in C (`dst = src`).',
          'Submitting in the final 30 seconds after a "quick untested tweak" that introduces a missing semicolon → 0 points!',
        ],
        quickCheck: {
          question: 'In C standard library functions (`strcpy`, `memcpy`, `memmove`, `sprintf`), which argument comes first?',
          options: ['The source buffer', 'The destination buffer', 'The byte length', 'It varies between memcpy and strcpy'],
          correctIndex: 1,
          explanation: 'Consistent C convention (mirroring `dst = src`): the destination buffer is ALWAYS the first parameter.',
        },
      },
    ],
  },
];

const ALL_ENRICHMENTS = {
  ...CURRICULUM_ENRICH_A,
  ...CURRICULUM_ENRICH_B,
};

const ENRICHED_CORE_MODULES: CurriculumModule[] = CORE_MODULES.map((mod) => ({
  ...mod,
  chunks: mod.chunks.map((chunk) => ({
    ...chunk,
    ...(ALL_ENRICHMENTS[chunk.id] ?? {}),
  })),
}));

export const CURRICULUM_MODULES: CurriculumModule[] = [
  MODULE_0A_BEGINNER,
  MODULE_0B_PYTHON,
  ...ENRICHED_CORE_MODULES,
];

