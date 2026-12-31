import type { LessonChunk } from '../types';

export type LessonEnrichment = Pick<
  LessonChunk,
  | 'skillGoal'
  | 'prerequisites'
  | 'unlocks'
  | 'fastTrackForPython'
  | 'fastTrackNote'
  | 'whyItMatters'
  | 'walkthrough'
  | 'comparisonTable'
  | 'workedTrace'
  | 'pythonComparison'
  | 'codeFill'
  | 'microPractice'
  | 'bugAnatomy'
  | 'goDeeper'
  | 'cramSummary'
>;

/** Plain-English stepped lesson content for Modules 1, 2, and 3 */
export const CURRICULUM_ENRICH_A: Record<string, LessonEnrichment> = {
  'm1-c1': {
    skillGoal: 'Compile multi-file C projects and tell compiler errors apart from linker errors',
    prerequisites: ['Basic C file structure (`main`)'],
    unlocks: 'Building `main.c` + `q1.c` in Lab 4 and every VGU coding exam',
    whyItMatters:
      'On the VGU exam, the grader compiles its own `main.c` together with your `q1.c` using `q1.h`. Knowing which build stage failed (`undefined reference` vs syntax error) saves 15–20 minutes of guesswork.',
    walkthrough: [
      'Running `gcc -Wall -g main.c q1.c -o q1` executes three distinct stages in order:',
      '1. **Preprocessor (`gcc -E`)**: Processes every `#` line — pastes `q1.h` directly into both `.c` files and replaces `#define` macros as raw text to produce `.i` files.',
      '2. **Compiler (`gcc -c`)**: Compiles `main.c` → `main.o` and `q1.c` → `q1.o` independently. While compiling `main.c`, it trusts the prototypes in `q1.h` and marks `matrix_new` as an external symbol (`U`).',
      '3. **Linker (`gcc main.o q1.o -o q1`)**: Joins all `.o` files and C libraries (`libc`, `-lm`) into `./q1`. If you forget `q1.c`, the linker fails with `undefined reference to matrix_new`.',
    ],
    comparisonTable: {
      caption: 'GCC build stages & diagnostic flags you can test in the terminal',
      headers: ['Stage', 'Flag / Artifact', 'What fails here'],
      rows: [
        ['1. Preprocess', '`gcc -E main.c -o main.i`', 'Missing header file (`fatal error: q1.h: No such file`)'],
        ['2. Compile', '`gcc -S` (`.s`) / `gcc -c` (`.o`)', 'Syntax errors, type mismatches, undeclared variables'],
        ['3. Link', '`gcc main.o q1.o -o q1`', '`undefined reference` or `multiple definition of main`'],
      ],
    },
    workedTrace: {
      title: 'How gcc builds main.c and q1.c into ./q1',
      code: `/* q1.h */  int add(int a, int b);\n/* q1.c */  #include "q1.h"\n            int add(int a, int b) { return a + b; }\n/* main.c */#include "q1.h"\n            int main(void) { return add(2, 3) - 5; }`,
      steps: [
        { line: 1, code: 'Preprocessor', state: '`#include "q1.h"` pasted into both `.c` files', why: 'Gives both files the exact signature `int add(int, int);`.' },
        { line: 2, code: 'Compiler → `q1.o`', state: 'Symbol table: `T add` (defined)', why: 'Turns `add` into CPU machine code.' },
        { line: 4, code: 'Compiler → `main.o`', state: 'Symbol table: `T main`, `U add`', why: 'Accepts `add(2, 3)` because `q1.h` declared it.' },
        { line: 5, code: 'Linker → `./q1`', state: 'Matches `U add` → `T add`', why: 'Resolves every function call and writes `./q1`.' },
      ],
    },
    pythonComparison: {
      title: 'Python import vs C .h and .c Files',
      pythonCode: `# Python: one file, loaded at runtime\nimport q1\nprint(q1.add(2, 3))`,
      cCode: `/* C: .h lists signatures, .c holds implementations */\n/* Compile BOTH .c files together: */\n/* gcc -Wall -g main.c q1.c -o q1 */`,
      whatPythonHid:
        'Python resolves imports while the script runs. C splits declarations (`.h`) from code (`.c`) so `gcc` checks every argument type before the program starts.',
    },
    bugAnatomy: [
      {
        trap: 'Leaving a test `main()` inside `q1.c`',
        whatBreaks: 'The linker fails with `multiple definition of \'main\'` when graded against the official `main.c`, scoring 0.',
        fix: 'Keep `main()` only inside `main.c`. Test by running `gcc -Wall -g main.c q1.c -o q1`.',
      },
      {
        trap: 'Missing header guards (`#ifndef Q1_H` / `#define Q1_H` / `#endif`)',
        whatBreaks: 'Including a header twice triggers `redefinition of struct Matrix` compile errors.',
        fix: 'Wrap every `.h` file in `#ifndef NAME_H` ... `#endif`.',
      },
    ],
    goDeeper: {
      title: 'Inspecting .i, .s, .o, and .a static libraries right in the terminal',
      paragraphs: [
        'Running `gcc -c q1.c` stops before linking and emits a relocatable object file `q1.o`. Running `nm q1.o` lists its symbol table: `T` marks functions defined in that file (code text), while `U` marks unresolved external functions (`malloc`, `printf`) that the linker must supply later.',
        'You can bundle multiple `.o` files into a reusable static library archive using `ar rcs libq1.a q1.o helper.o`, and link against it later (`gcc main.c libq1.a -o q1`). This is how system libraries like `libm.a` (`-lm`) work.',
        'Marking helper functions inside `q1.c` as `static` changes their symbol visibility from global (`T`) to file-local (`t`), guaranteeing they can never collide with a function of the same name in the grader\'s `main.c`.',
      ],
      code: `$ gcc -c q1.c && nm q1.o\n0000000000000000 T matrix_new\n0000000000000040 t internal_helper  /* static -> private */\n                 U malloc           /* resolved by linker */`,
    },
    cramSummary: [
      'Three stages: Preprocessor (`#include`/`#define`) → Compiler (`.c` → `.o`) → Linker (`.o` → executable).',
      '`undefined reference` means the Linker is missing a `.c` file or `-lm`; `multiple definition` means two `main()` functions or a body inside `.h`.',
      'Mark private helpers inside `q1.c` as `static`.',
    ],
  },
  'm1-c2': {
    skillGoal: 'Pick safe integer widths and avoid overflow and unsigned wrap',
    prerequisites: ['Variables as fixed memory boxes'],
    unlocks: 'Passing Lab 1 `factorial(15)` / `fib(80)` and large `1000×1000` exam tests',
    whyItMatters:
      'Every number in C sits in a fixed register. If a factorial, sum, or index passes that limit, C does not raise an error — it silently flips negative or loops forever.',
    walkthrough: [
      'On 64-bit Linux (the VGU exam system), remember these sizes: `char` = 1 byte, `short` = 2 bytes, `int` = 4 bytes (`-2,147,483,648` to `+2,147,483,647`), `long` = 8 bytes (up to `~9.2 × 10^18`), `double` = 8 bytes, and any pointer = 8 bytes.',
      'Signed integers use Two\'s Complement: the leftmost bit carries a negative weight (`-128` in 8-bit, `-2^31` in 32-bit). Adding `1` to `127` (`01111111`) flips to `10000000`, which reads as `-128`.',
      'Unsigned types (`unsigned int`, `size_t`) have no sign bit, so `0u - 1u` wraps to the largest positive value (`SIZE_MAX`). Never count down with `for (size_t i = n - 1; i >= 0; i--)` because `i >= 0` stays true forever.',
    ],
    workedTrace: {
      title: 'Why (a + b) / 2 overflows while a + (b - a) / 2 stays safe',
      code: `int a = 2000000000, b = 2000000000;\nint bad_mid  = (a + b) / 2;\nint good_mid = a + (b - a) / 2;`,
      steps: [
        { line: 1, code: 'a = 2e9, b = 2e9', state: 'Both fit inside 32-bit `int`', why: 'Each number is below `INT_MAX` (`2.14e9`).' },
        { line: 2, code: '(a + b) / 2', state: '`a + b = 4e9 > INT_MAX` → overflow', why: 'The sum wraps negative before `/ 2`, giving `-147483648`.' },
        { line: 3, code: 'a + (b - a) / 2', state: '`b - a = 0`, `good_mid = 2000000000`', why: 'Never exceeds `b`, so it cannot overflow.' },
      ],
    },
    pythonComparison: {
      title: 'Python Big Integers vs Fixed C Types',
      pythonCode: `# Python: grows automatically\nf = 1\nfor i in range(1, 21):\n    f *= i  # 2432902008176640000 (no overflow)`,
      cCode: `/* C: pick 64-bit long (max ~9.2e18, fits 20!) */\nlong f = 1;\nfor (int i = 1; i <= 20; i++) {\n    f *= i; /* int would overflow at 13! */\n}`,
      whatPythonHid:
        'Python switches from machine integers to multi-word heap integers whenever numbers grow large. C stays inside one fixed CPU register, so you pick `int` vs `long` yourself.',
    },
    codeFill: {
      title: 'Fill 2 Lines: Overflow-Safe Midpoint & Type',
      prompt: 'Choose a 64-bit type for `fact` and write an overflow-safe midpoint for `lo` and `hi`.',
      templateLines: [
        '___0___ fact = 1; /* must hold 20! */',
        'int mid = ___1___;',
      ],
      blanks: [
        { id: 'b0', placeholder: 'wide int type', expected: 'long', accepted: ['long', 'long long'] },
        { id: 'b1', placeholder: 'midpoint formula', expected: 'lo + (hi - lo) / 2', accepted: ['lo + (hi - lo) / 2', 'lo+(hi-lo)/2'] },
      ],
      hint: 'Use `long` (8 bytes on 64-bit Linux) for `20!`, and compute `lo + (hi - lo) / 2`.',
      explanation: '`20!` is ~2.43 × 10^18, which fits in 64-bit `long`. `lo + (hi - lo) / 2` never adds two huge numbers together.',
    },
    bugAnatomy: [
      {
        trap: '`for (size_t i = n - 1; i >= 0; i--)`',
        whatBreaks: 'At `i == 0`, `i--` wraps to `18446744073709551615`, so `i >= 0` never turns false.',
        fix: 'Use signed `int` (`for (int i = n - 1; i >= 0; i--)`) or `for (size_t i = n; i-- > 0; )`.',
      },
      {
        trap: '`int idx = -1; if (idx < strlen(s))`',
        whatBreaks: 'C converts `-1` to unsigned `SIZE_MAX`, making `-1 < 5` evaluate to false.',
        fix: 'Check `idx >= 0 && (size_t)idx < strlen(s)`.',
      },
    ],
    goDeeper: {
      title: 'Why -INT_MIN overflows in Two\'s Complement — and how the ALU encodes negatives',
      paragraphs: [
        'In 32-bit Two\'s Complement, the top bit (bit 31) has weight `-2^31` (`-2,147,483,648`), while bits 0..30 add up to `+2^31 - 1` (`+2,147,483,647`). Because `0` takes one non-negative bit pattern (`0x00000000`), there is one extra negative number (`INT_MIN = 0x80000000`) with NO matching positive `int`!',
        'To negate any Two\'s Complement value, the CPU flips every bit and adds 1 (`~x + 1`). Try that on `INT_MIN` (`1000...0000`): flipping gives `0111...1111`, and adding `1` produces `1000...0000` — `INT_MIN` right back again! In C, `-INT_MIN` and `abs(INT_MIN)` are Undefined Behavior.',
        'Whenever an exercise asks for absolute value or distance between arbitrary integers, widen to 64-bit `long` first: `long mag = (x < 0) ? -(long)x : (long)x;`.',
      ],
      code: `int x = INT_MIN;                    /* -2147483648 */\n/* int bad = -x;                    // UB! */\nlong safe = (x < 0) ? -(long)x : x; /* +2147483648 cleanly */`,
    },
    cramSummary: [
      '64-bit Linux sizes: `char`=1B, `short`=2B, `int`=4B, `long`=8B, `double`=8B, any pointer=8B.',
      'Safe midpoint: `lo + (hi - lo) / 2`. Safe square check: `i <= n / i` or `(long)i * i <= n`.',
      'Signed overflow is Undefined Behavior; unsigned overflow wraps modulo 2^N.',
    ],
  },
  'm1-c3': {
    skillGoal: 'Do ASCII character arithmetic and cast before dividing',
    prerequisites: ['Integer types and widths'],
    unlocks: 'Hand-writing `my_atoi`, Caesar cipher, case conversion, and clean averages',
    fastTrackForPython: true,
    fastTrackNote: 'You already know characters and division from Python — focus on the Python ↔ C diff (`\'7\' - \'0\'`, integer `/`, and negative `%`).',
    whyItMatters:
      'Every `char` in C is just a 1-byte integer (`\'0\'` = 48, `\'A\'` = 65, `\'a\'` = 97). That makes digit parsing and letter conversion short and clean once you watch integer division and modulo.',
    walkthrough: [
      'Digits `\'0\'` through `\'9\'` sit next to each other in ASCII (`48..57`). Subtracting `\'0\'` from any digit character gives its integer value: `\'7\' - \'0\' == 7`.',
      'Uppercase letters (`\'A\'..\'Z\'`) and lowercase letters (`\'a\'..\'z\'`) are each contiguous too. Convert a lowercase letter `c` to uppercase with `c - \'a\' + \'A\'` instead of memorizing `32` or `97`.',
      'For math, `7 / 2` gives `3`, `-7 / 2` gives `-3`, and `-12 % 10` gives `-2`. To keep decimals in an average, cast one side before dividing: `(double)sum / n`.',
    ],
    workedTrace: {
      title: 'Converting "427" into the integer 427',
      code: `int acc = 0;\nconst char *s = "427";\nfor (int i = 0; s[i] != '\\0'; i++) {\n    acc = acc * 10 + (s[i] - '0');\n}`,
      steps: [
        { line: 1, code: 'acc = 0', state: '`acc = 0`', why: 'Starts the result at zero.' },
        { line: 4, code: 'i=0: s[0]=\'4\'', state: '`0 * 10 + (\'4\' - \'0\') = 4`', why: 'ASCII `52 - 48 = 4`.' },
        { line: 4, code: 'i=1: s[1]=\'2\'', state: '`4 * 10 + 2 = 42`', why: 'Shifts `4` left one decimal place and adds `2`.' },
        { line: 4, code: 'i=2: s[2]=\'7\'', state: '`42 * 10 + 7 = 427`', why: 'Next byte is `\'\\0\'`, so the loop finishes with `427`.' },
      ],
    },
    pythonComparison: {
      title: 'Python ord() & / vs Direct C char Math',
      pythonCode: `# Python\nval = ord('7') - ord('0')   # 7\navg = sum_val / n           # float automatically\nidx = -1 % 4                # 3`,
      cCode: `/* C */\nint val = '7' - '0';              /* 7 (no ord() needed) */\ndouble avg = (double)sum_val / n; /* cast BEFORE / */\nint idx = ((-1 % 4) + 4) % 4;     /* 3 (wrap negative %) */`,
      whatPythonHid:
        'Python treats a single character as a 1-letter string. In C, single quotes `\'A\'` mean the 1-byte number `65`, while double quotes `"A"` mean a 2-byte array `{\'A\', \'\\0\'}`.',
    },
    bugAnatomy: [
      {
        trap: 'Mixing up `\'0\'` (48) with `0` (null byte `\'\\0\'`)',
        whatBreaks: 'Writing `if (c == 0)` tests for end-of-string instead of the digit zero.',
        fix: 'Write `\'0\'` for the digit character and `\'\\0\'` for the string terminator.',
      },
      {
        trap: '`double avg = (double)(sum / n);`',
        whatBreaks: 'Parentheses force integer division first (`5 / 2 = 2`), then turn `2` into `2.0`.',
        fix: 'Cast one operand before dividing: `double avg = (double)sum / n;`.',
      },
    ],
    goDeeper: {
      title: 'Why <ctype.h> helpers require (unsigned char)c — and how lookup tables work',
      paragraphs: [
        'Functions like `isdigit(int c)`, `isalpha(int c)`, and `tolower(int c)` are implemented internally as fast array lookups (`__ctype_b[c]`) indexed by `0..255` plus `EOF` (`-1`).',
        'On x86-64 Linux, plain `char` is **signed** (`-128..127`). If a text file contains an accented UTF-8 byte like `0xC3` (`-61` as signed `char`), passing plain `c` directly into `isdigit(c)` indexes `-61` before the lookup table — Undefined Behavior!',
        'Casting `isdigit((unsigned char)c)` maps every byte cleanly into `0..255`, matching the exact contract documented in `man 3 isdigit`. For strict ASCII digits, `\'0\' <= c && c <= \'9\'` also avoids any locale surprise.',
      ],
      code: `/* Safe for all bytes (including UTF-8 text files) */\nif (isalpha((unsigned char)c)) {\n    c = (char)tolower((unsigned char)c);\n}`,
    },
    cramSummary: [
      '`\'A\'` is a 1-byte integer (`65`); `"A"` is a 2-byte string `{\'A\', \'\\0\'}`.',
      'Digit to int: `c - \'0\'`; lowercase to uppercase: `c - \'a\' + \'A\'`.',
      'Float division: `(double)sum / n`; safe wrap: `((k % n) + n) % n`.',
    ],
  },
  'm1-c4': {
    skillGoal: 'Use switch fall-through cleanly and protect pointers with left-to-right && guards',
    prerequisites: ['Basic `if`/`else` statements'],
    unlocks: 'Command dispatch, Lab 1.8 `days_in_month`, and NULL-safe pointer checks',
    fastTrackForPython: true,
    fastTrackNote: 'Skip the basic `if/else` mechanics — just verify C `switch` fall-through and `&&` short-circuit guard order.',
    whyItMatters:
      'Two small control-flow mistakes crash exam programs: omitting `break;` in a `switch` runs the next case too, and reversing `p != NULL && *p > 0` dereferences `NULL` before checking it.',
    walkthrough: [
      'When `switch (m)` matches a case, C jumps to that label and keeps running downward through later cases until it hits `break;` or `return;`. Grouping `case 4: case 6: case 9: case 11: return 30;` uses this on purpose.',
      'Logical `&&` and `||` stop as soon as the outcome is known (left to right). In `if (p != NULL && p->val > 0)`, if `p` is `NULL`, C never evaluates `p->val`.',
      'Inside nested loops, `break` leaves only the innermost loop or `switch`. `continue` jumps straight to the next round of the innermost loop.',
    ],
    workedTrace: {
      title: 'Why putting p != NULL on the left prevents a crash',
      code: `int *p = NULL;\nif (p != NULL && *p > 0) {\n    printf("positive\\n");\n} else {\n    printf("safe fallback\\n");\n}`,
      steps: [
        { line: 1, code: 'int *p = NULL;', state: '`p = 0x0`', why: 'Pointer is currently `NULL`.' },
        { line: 2, code: 'p != NULL', state: '`0` (false)', why: 'Left side of `&&` is false, so C stops checking the condition.' },
        { line: 2, code: '*p > 0 (skipped)', state: 'No crash', why: '`*p` never runs.' },
        { line: 5, code: 'printf("safe fallback\\n")', state: 'Output: `safe fallback`', why: 'Enters the `else` branch cleanly.' },
      ],
    },
    pythonComparison: {
      title: 'Python match/case vs C switch Fall-Through',
      pythonCode: `# Python match stops automatically\nmatch m:\n    case 4 | 6 | 9 | 11:\n        return 30\n    case 2:\n        return 28`,
      cCode: `/* C switch falls through until break or return */\nswitch (m) {\n    case 4: case 6: case 9: case 11:\n        return 30;\n    case 2:\n        return 28;\n    default: return 0;\n}`,
      whatPythonHid:
        'C `switch` labels act like jump targets rather than separate blocks, so execution flows straight down until a `break` or `return`.',
    },
    microPractice: {
      prompt: 'What is `x` after this `switch` (note the missing `break` on `case 1`)?',
      code: `int x = 0, k = 1;\nswitch (k) {\n    case 1: x += 10;\n    case 2: x += 5; break;\n    default: x += 1;\n}`,
      placeholder: 'Enter final value of x...',
      expectedAnswer: '15',
      hint: '`case 1` has no `break`, so execution continues into `case 2`.',
      explanation: '`k == 1` adds `10`, falls into `case 2` to add `5` (`x = 15`), and then stops at `break;`.',
    },
    bugAnatomy: [
      {
        trap: '`if (*p > 0 && p != NULL)` (guard on the right)',
        whatBreaks: 'C evaluates `*p` first and crashes with `SIGSEGV` whenever `p` is `NULL`.',
        fix: 'Put NULL and bounds checks on the left: `if (p != NULL && *p > 0)` and `if (i < n && a[i] == target)`.',
      },
    ],
    goDeeper: {
      title: 'Short-circuit order in array scans, division guards, and nested expressions',
      paragraphs: [
        'In C, `&&` and `||` are **sequence points**: the left operand is completely evaluated first, and the right operand only executes if the outcome is still undecided. That single guarantee protects three exam patterns simultaneously:',
        '1. **Pointer guards**: `if (p != NULL && p->next != NULL && p->next->val == key)` — every arrow is protected by the `!= NULL` check to its left.',
        '2. **Array bounds**: `while (i < n && a[i] != target)` — when `i == n`, `a[n]` is never touched. Flipping it to `a[i] != target && i < n` triggers an AddressSanitizer heap-buffer-overflow on the very last check.',
        '3. **Zero-divisor guards**: `if (n > 0 && sum / n >= 50)` — prevents hardware `SIGFPE` (divide-by-zero crash) whenever `n == 0`.',
      ],
      code: `/* All 3 guards MUST sit on the LEFT of && */\nif (n > 0 && i < n && a != NULL && a[i] == target) { ... }`,
    },
    cramSummary: [
      '`switch` falls through until `break;` or `return;`.',
      'Put `NULL` and bounds checks on the left of `&&`: `if (p != NULL && p->val > 0)`.',
      '`break` exits only the innermost loop or `switch`.',
    ],
  },
  'm1-c5': {
    skillGoal: 'Trace stack frames and choose iteration when recursion explodes',
    prerequisites: ['Functions and loops'],
    unlocks: 'Lab 1 `fib_loop(80)`, binary search, and BST recursion in Module 4',
    fastTrackForPython: true,
    fastTrackNote: 'Focus on the Call Stack Visualizer and why C crashes with `SIGSEGV` instead of Python\'s `RecursionError`.',
    whyItMatters:
      'Seeing how the Call Stack works explains two things at once: why `swap(int a, int b)` cannot edit the caller\'s variables, and why `fib_recursive(80)` times out while `fib_loop(80)` finishes instantly.',
    walkthrough: [
      'Each function call pushes a **stack frame** onto the Call Stack holding its parameters, local variables, and return address. When `return` runs, C pops that frame and frees its local slots.',
      'A recursive function calls itself, pushing a fresh frame with a smaller input each time. It stops safely only when a **base case** ends the chain and every call moves closer to that base case.',
      'Watch performance: `fact(n)` makes `n` calls (linear), while naive `fib_recursive(n)` splits into two calls at every step (`O(2^n)`). Rewriting Fibonacci with a loop drops it to `O(n)` time and `O(1)` stack space.',
    ],
    workedTrace: {
      title: 'How fact(3) grows and unwinds on the Call Stack',
      code: `long fact(int n) {\n    if (n <= 1) return 1;\n    return n * fact(n - 1);\n}`,
      steps: [
        { line: 1, code: 'fact(3) pushed', state: 'Stack: `[fact(3)]`', why: '`3 <= 1` is false, so it waits on `fact(2)`.' },
        { line: 3, code: 'fact(2) pushed', state: 'Stack: `[fact(3) → fact(2)]`', why: '`2 <= 1` is false, so it waits on `fact(1)`.' },
        { line: 2, code: 'fact(1) hits base case', state: 'Depth 3 → returns `1`', why: '`1 <= 1` is true; `fact(1)` pops and returns `1`.' },
        { line: 3, code: 'Unwinding', state: '`fact(2) → 2`, `fact(3) → 6`', why: 'Each waiting frame multiplies and pops.' },
      ],
    },
    pythonComparison: {
      title: 'Python RecursionError vs C 8 MB Hardware Stack',
      pythonCode: `# Python stops cleanly around depth 1000\ndef bad(n):\n    return bad(n - 1) # RecursionError`,
      cCode: `/* C has no depth counter — blows past ~8MB stack -> SIGSEGV */\nint bad(int n) {\n    return bad(n - 1); /* Segmentation fault */\n}`,
      whatPythonHid:
        'Python counts call depth in software and raises `RecursionError`. C uses the operating system\'s hardware stack (~8 MB on Linux) and crashes with `SIGSEGV` if recursion runs too deep.',
    },
    bugAnatomy: [
      {
        trap: 'Calling `fib_recursive(50)` or `fib_recursive(80)`',
        whatBreaks: 'Recomputes the same subproblems billions of times (`O(2^n)`) and exceeds the 1-second exam limit.',
        fix: 'Use a loop with two variables `a = 0, b = 1` (`O(n)` time, `O(1)` memory).',
      },
      {
        trap: 'Missing base case or calling `fact(-1)` when base is `n == 0`',
        whatBreaks: 'Never reaches `0` and overflows the stack (`SIGSEGV`).',
        fix: 'Guard with `if (n <= 1) return 1;`.',
      },
    ],
    goDeeper: {
      title: 'Tail recursion, stack frame bytes, and safe negative gcd(a, b)',
      paragraphs: [
        'Every recursive call reserves at least 16–48 bytes on the Linux call stack (return address, saved registers, local variables, 16-byte stack alignment). On an 8 MB Linux stack, a linear recursion of depth `300,000` blows the stack (`SIGSEGV`), while an equivalent `while` loop uses `O(1)` stack space.',
        'When writing Euclid\'s `gcd(a, b)` in C, remember that `%` keeps negative signs (`-12 % 5 == -2`). Convert both inputs to non-negative `long` values first so `gcd(-12, 8)` returns `+4` and `gcd(INT_MIN, 4)` never overflows `-INT_MIN`.',
        'With `-O2`, GCC can convert **tail recursion** (where the recursive call is the very last operation, like `return gcd(b, a % b);`) into a jump loop automatically — but exam grading may run with `-O0` (`-g`), so never rely on tail-call optimization for deep inputs.',
      ],
      code: `long gcd_safe(long a, long b) {\n    if (a < 0) a = -a;\n    if (b < 0) b = -b;\n    while (b != 0) { long r = a % b; a = b; b = r; }\n    return a;\n}`,
    },
    cramSummary: [
      'Each function call pushes a stack frame (parameters + locals + return address); `return` pops it.',
      'Arguments pass by value (copy); pass `&x` to edit caller variables.',
      'Prefer iteration over branching recursion (`fib_loop(80)` is `O(n)` vs `O(2^n)`).',
    ],
  },
  'm2-c1': {
    skillGoal: 'Use 1D arrays safely, account for pointer decay, and avoid off-by-one bugs',
    prerequisites: ['Loops and functions'],
    unlocks: 'Lab 2 (`array_ops`, `buggy.c`) and every array problem in the Bank',
    fastTrackForPython: true,
    fastTrackNote: 'Focus on why `sizeof(a)` returns `8` inside functions and why `mx = 0` breaks on negative arrays.',
    whyItMatters:
      'Two array mistakes appear in nearly every beginner submission: calling `sizeof(a)` inside a function (which gives `8`, not the length) and reading past `a[n - 1]`.',
    walkthrough: [
      'Writing `int a[5] = {10, 20, 30, 40, 50};` places 5 integers side by side across 20 bytes of RAM. Reading `a[i]` jumps straight to `base + i * 4` with no bounds check.',
      'Inside the function where `nums[5]` was declared, `sizeof(nums)` is `20`. Once you pass `nums` to `void inspect(int a[], int n)`, `a` decays to an `int *` pointer, so `sizeof(a)` becomes `8`. Always pass `int n` alongside `int a[]`.',
      'When scanning for a maximum or minimum, never start at `0`. On `{-9, -4, -12}`, starting `mx = 0` returns `0` even though `0` is not in the array. Start with `int mx = a[0];` after checking `n > 0`.',
    ],
    workedTrace: {
      title: 'Why reversing an array must stop at i < n / 2',
      code: `int a[4] = {1, 2, 3, 4}, n = 4;\nfor (int i = 0; i < n / 2; i++) {\n    int t = a[i]; a[i] = a[n - 1 - i]; a[n - 1 - i] = t;\n}`,
      steps: [
        { line: 2, code: 'i = 0 (0 < 2)', state: 'swap `a[0]` & `a[3]` → `{4, 2, 3, 1}`', why: 'Swaps the outer pair.' },
        { line: 2, code: 'i = 1 (1 < 2)', state: 'swap `a[1]` & `a[2]` → `{4, 3, 2, 1}`', why: 'Swaps the inner pair.' },
        { line: 2, code: 'i = 2 (2 < 2 false)', state: 'Stops with `{4, 3, 2, 1}`', why: 'Looping to `i < n` would swap every pair back to the original order.' },
      ],
    },
    pythonComparison: {
      title: 'Python len(a) vs C Explicit (a, n)',
      pythonCode: `# Python\ndef max_val(a):\n    return max(a)  # knows len(a), checks bounds`,
      cCode: `/* C: pass length n explicitly */\nint max_val(const int a[], int n) {\n    int mx = a[0]; /* never 0 (fails on negatives) */\n    for (int i = 1; i < n; i++) if (a[i] > mx) mx = a[i];\n    return mx;\n}`,
      whatPythonHid:
        'Python lists store their length beside the items and raise `IndexError` on bad indices. C arrays pass only a base address, so tracking `n` and staying inside `0..n-1` is up to you.',
    },
    codeFill: {
      title: 'Fill 2 Lines: Negative-Safe Maximum',
      prompt: 'Finish `max_val` so it works even when every number in `a` is negative.',
      templateLines: [
        'int max_val(const int a[], int n) {',
        '    int mx = ___0___;',
        '    for (int i = 1; ___1___; i++) {',
        '        if (a[i] > mx) mx = a[i];',
        '    }',
        '    return mx;',
        '}',
      ],
      blanks: [
        { id: 'b0', placeholder: 'initial max', expected: 'a[0]', accepted: ['a[0]'] },
        { id: 'b1', placeholder: 'loop guard', expected: 'i < n', accepted: ['i < n', 'i <= n - 1'] },
      ],
      hint: 'Start `mx` at `a[0]` and stop while `i < n`.',
      explanation: 'Initializing `mx = a[0]` handles all-negative arrays cleanly, and `i < n` prevents reading past `a[n - 1]`.',
    },
    bugAnatomy: [
      {
        trap: '`int mx = 0;` before scanning for maximum',
        whatBreaks: 'On `{-10, -3, -7}`, `0` stays larger than every element and returns `0`.',
        fix: 'Initialize `int mx = a[0];` and start the loop at `i = 1`.',
      },
      {
        trap: '`sizeof(a) / sizeof(a[0])` inside `void f(int a[])`',
        whatBreaks: '`a` decayed to `int *` (8 bytes), so `8 / 4` always returns `2`.',
        fix: 'Pass `int n` as a separate parameter.',
      },
    ],
    goDeeper: {
      title: 'const-correctness: const int *p vs int * const p',
      paragraphs: [
        'Writing `int sum(const int a[], int n)` (identical to `const int *a`) promises the caller and `gcc` that `sum` will never modify elements through `a`. If you accidentally type `a[i] = 0;` instead of `a[i] == 0`, compilation fails immediately instead of corrupting the array.',
        'Read pointer declarations **from right to left** to keep the two `const` placements straight: `const int *p` is a mutable pointer to read-only `int`s (you can advance `p++`, but cannot write `*p = 5`); `int * const p` is a fixed pointer to a mutable `int` (you can write `*p = 5`, but cannot move `p`).',
        'Notice that `qsort` comparators and `<string.h>` functions (`strlen`, `strcmp`, `memcpy`) use `const` on every read-only source pointer — matching that signature keeps `-Wall -Wextra` completely warning-free.',
      ],
      code: `const int *p = a; /* p++ allowed; *p = 0 rejected */\nint * const q = a; /* *q = 0 allowed; q++ rejected */`,
    },
    cramSummary: [
      '`a[i]` means `*(a + i)` with zero bounds checks.',
      'Array parameters decay to `T *` (`sizeof(a) == 8`); always pass `int n`.',
      'Initialize `min`/`max` to `a[0]`; stop in-place reversal at `i < n / 2`.',
    ],
  },
  'm2-c2': {
    skillGoal: 'Map 2D coordinates (r, c) to flat RAM and write fast row-first loops',
    prerequisites: ['1D arrays and nested loops'],
    unlocks: 'Lab 2 (`max_2d`, `matmul`) and Mock Exam 2D Matrix transforms (`rotate`, `submatrix`)',
    whyItMatters:
      'Memory is a flat 1D strip of bytes, not a 2D grid. Knowing `offset = r * COLS + c` explains why C requires `COLS` in `int m[][COLS]` and why row-first loops run far faster on `1000×1000` exam tests.',
    walkthrough: [
      'Declaring `int m[3][4]` stores row `0` (4 ints), then row `1` (4 ints), then row `2` (4 ints) in one continuous block. Element `m[r][c]` lives at flat index `r * 4 + c`.',
      'In `void f(int m[][4], int rows)`, the compiler needs the column count (`4`) to calculate `r * 4 + c`, which is why the second bracket cannot be left blank.',
      'Test rectangular matrices (`2×3` or `3×4`) on paper. Rotating a `3×4` matrix 90° clockwise produces `4` rows and `3` columns, moving cell `(r, c)` to `(c, rows - 1 - r)`.',
    ],
    workedTrace: {
      title: 'Finding m[2][1] inside int m[3][4]',
      code: `int m[3][4] = {\n  {10, 11, 12, 13}, /* row 0: flat 0..3 */\n  {20, 21, 22, 23}, /* row 1: flat 4..7 */\n  {30, 31, 32, 33}  /* row 2: flat 8..11 */\n};`,
      steps: [
        { line: 2, code: 'Skip 2 full rows', state: '`2 * 4 = 8` ints skipped', why: 'Each row holds `COLS = 4` integers.' },
        { line: 4, code: 'Add column `c = 1`', state: 'Flat index = `8 + 1 = 9`', why: 'Lands on `31` (`base + 36` bytes).' },
      ],
    },
    pythonComparison: {
      title: 'Python Nested Lists vs Flat C int m[R][C]',
      pythonCode: `# Python: list of pointers to separate row lists\ngrid = [[0] * 4 for _ in range(3)]\n# Careful: [[0]*4]*3 aliases all 3 rows!`,
      cCode: `/* C: one flat block of 12 contiguous ints (48 bytes) */\nint grid[3][4] = {0};\n/* Element (r, c) sits at offset r * 4 + c */`,
      whatPythonHid:
        'Python\'s `[[0]*4 for _ in range(3)]` resembles C\'s dynamic `int **` matrix (separate heap rows) rather than a flat `int[3][4]` block.',
    },
    bugAnatomy: [
      {
        trap: 'Forgetting to zero `C[i][j]` before `C[i][j] += A[i][k] * B[k][j]`',
        whatBreaks: 'Adds products on top of leftover stack garbage.',
        fix: 'Compute `int acc = 0;` per `(i, j)` cell, loop `k`, then write `C[i][j] = acc;`.',
      },
      {
        trap: 'Using old `rows` and `cols` after a 90° rotation',
        whatBreaks: 'Passes square `3×3` samples but crashes on rectangular `3×4` hidden tests.',
        fix: 'Check a `2×3` example on paper: `out_rows = m->cols`, `out_cols = m->rows`.',
      },
    ],
    goDeeper: {
      title: 'CPU cache lines: why row-first loops beat column-first by 5–10× at 1000×1000',
      paragraphs: [
        'Modern CPUs never fetch a single 4-byte `int` from RAM alone. Every RAM read pulls an entire **64-byte cache line** (16 neighboring `int`s) into L1 cache (~1 ns access vs ~80–100 ns for main RAM).',
        'When your inner loop moves across a row (`m[r][0], m[r][1], m[r][2], ...`), read `0` fetches all 16 `int`s at once, and reads `1..15` hit L1 cache immediately. When your inner loop moves down a column (`m[0][c], m[1][c], m[2][c]`), each step jumps `COLS * 4` bytes (4,000 bytes on a `1000×1000` matrix), missing L1 cache on **every single read**.',
        'For matrix multiplication `C[i][j] += A[i][k] * B[k][j]`, swapping the inner loops to `i → k → j` makes BOTH `B[k][j]` and `C[i][j]` stride sequentially by 4 bytes and speeds up `1000×1000` multiplication dramatically.',
      ],
      code: `/* Cache-friendly i-k-j order: sequential reads in B and writes in C */\nfor (int i = 0; i < N; i++)\n    for (int k = 0; k < N; k++) {\n        int aik = A[i][k];\n        for (int j = 0; j < N; j++) C[i][j] += aik * B[k][j];\n    }`,
    },
    cramSummary: [
      'Row-major flat offset: `index = r * COLS + c`.',
      '`axis=0` collapses rows (output length `COLS`); `axis=1` collapses columns (output length `ROWS`).',
      'Always test rectangular (`2×3`, `3×4`) inputs and traverse row by row.',
    ],
  },
  'm2-c3': {
    skillGoal: 'Handle `\'\\0\'`-terminated strings with `<string.h>` without overflowing buffers',
    prerequisites: ['1D `char` arrays and ASCII'],
    unlocks: 'Lab 2 string functions, Lab 4 `Student.name`, and exam command parsing',
    whyItMatters:
      'Forgetting the closing `\'\\0\'` byte or allocating `strlen(s)` without `+ 1` is one of the fastest ways to trigger a memory crash on a C exam.',
    walkthrough: [
      'A C string is a `char` array ending with `\'\\0\'` (numeric `0`). `"hello"` has `strlen == 5`, yet needs **6 bytes** (`h`, `e`, `l`, `l`, `o`, `\\0`).',
      'Because strings are arrays, `==` compares addresses instead of letters and `=` cannot copy them. Use `strcmp(a, b) == 0` to compare, `strlen(s)` for length, and `snprintf(dst, sizeof(dst), "%s", src)` for bounded copying.',
      'Watch out for `strncpy(dst, src, n)`: when `src` has length ≥ `n`, `strncpy` does **not** add `\'\\0\'`. Either write `dst[n - 1] = \'\\0\';` afterward or use `snprintf`.',
    ],
    workedTrace: {
      title: 'Bounded copy with snprintf into char dst[6]',
      code: `char dst[6];\nsnprintf(dst, sizeof(dst), "%s", "Programming");\nprintf("%s (%zu)\\n", dst, strlen(dst));`,
      steps: [
        { line: 1, code: 'char dst[6];', state: '6 bytes on stack', why: 'Room for up to 5 letters plus `\'\\0\'`.' },
        { line: 2, code: 'snprintf(dst, 6, ...)', state: '`dst = {\'P\',\'r\',\'o\',\'g\',\'r\',\'\\0\'}`', why: 'Copies 5 chars and always writes `\'\\0\'` at `dst[5]`.' },
        { line: 3, code: 'printf(...)', state: 'Output: `Progr (5)`', why: 'Cleanly truncated with no buffer overflow.' },
      ],
    },
    pythonComparison: {
      title: 'Python Immutable str vs C Mutable char[]',
      pythonCode: `# Python\nname = "Programming"[:5]   # "Progr"\nif name == "Progr":        # True`,
      cCode: `/* C */\nchar name[6];\nsnprintf(name, sizeof(name), "%s", "Programming");\nif (strcmp(name, "Progr") == 0) { /* true */ }`,
      whatPythonHid:
        'Python stores string length in an object header and allocates a new string on every edit. C strings scan for `\'\\0\'` and edit buffers in place.',
    },
    bugAnatomy: [
      {
        trap: '`char *copy = malloc(strlen(s)); strcpy(copy, s);`',
        whatBreaks: 'Writes `\'\\0\'` one byte past the heap allocation, triggering an ASan overflow error.',
        fix: 'Always allocate `strlen(s) + 1` bytes.',
      },
      {
        trap: '`for (int i = 0; i < (int)strlen(s); i++)` on a 100,000-character string',
        whatBreaks: 'Calls `strlen(s)` 100,000 times, turning `O(n)` into `O(n²)` and timing out.',
        fix: 'Check `s[i] != \'\\0\'` or save `size_t len = strlen(s);` once before the loop.',
      },
    ],
    goDeeper: {
      title: 'Why strcmp returns < 0, 0, or > 0 — and how to avoid O(n²) string loops',
      paragraphs: [
        'Internally, `strcmp(a, b)` walks both strings byte by byte until either the bytes differ or `\'\\0\'` is reached, then returns `(unsigned char)a[i] - (unsigned char)b[i]`. That means `strcmp("a", "d")` returns `-3` (not `-1`) on glibc, while another C library might return `-1`.',
        'Never test `strcmp(a, b) == -1` or `== 1` — always test against `0` (`< 0`, `== 0`, `> 0`). Notice also that `strcmp` works directly inside `qsort` comparators because `qsort` expects the exact same `< 0 / 0 / > 0` sign contract.',
        'Similarly, `strcat(dst, piece)` scans from `dst[0]` to `\'\\0\'` every time it is called. Appending 10,000 words with `strcat` in a loop takes `O(n²)` time; keeping a `size_t pos` cursor and using `snprintf(dst + pos, cap - pos, ...)` stays `O(n)`.',
      ],
      code: `/* Safe O(n) buffer appending using a running offset */\nsize_t pos = 0;\npos += (size_t)snprintf(buf + pos, sizeof(buf) - pos, "%s", "hello");`,
    },
    cramSummary: [
      'Every C string needs `strlen(s) + 1` bytes for `\'\\0\'`.',
      'Compare with `strcmp(a, b) == 0`; copy safely with `snprintf(dst, sizeof(dst), "%s", src)`.',
      'Never call `strlen(s)` inside a loop condition; check `s[i] != \'\\0\'` or cache `len`.',
    ],
  },
  'm2-c4': {
    skillGoal: 'Find C bugs fast with -Wall -Wextra, #ifdef DEBUG on stderr, ASan, and gdb',
    prerequisites: ['Multi-file gcc builds'],
    unlocks: 'Fixing `buggy.c`, `leaky.c`, and debugging calmly during timed exams',
    whyItMatters:
      'Staring at 80 lines of C hoping a bug jumps out burns exam time. Three concrete checks (`-Wall`, a tiny hand-traced case, and `stderr`/ASan/`gdb`) locate almost any bug in under two minutes.',
    walkthrough: [
      'Compile with `gcc -Wall -Wextra -g` and read every warning. GCC flags uninitialized variables, accidental `if (x = 5)`, mismatched `%d`/`%ld`, and missing `return` statements before you even run the code.',
      'Never leave debug `printf` lines writing to `stdout`, because the exam grader checks `stdout` with `diff`. Put temporary prints inside `#ifdef DEBUG` writing to `stderr` so normal builds compile them away.',
      'When a program crashes with `Segmentation fault`, compile with `-fsanitize=address` (or run `gdb` and type `bt`) to get the exact `.c` file and line number.',
    ],
    workedTrace: {
      title: 'Turning debug logs on and off with #ifdef DEBUG',
      code: `#ifdef DEBUG\n#define LOG(msg) fprintf(stderr, "[DBG] %s\\n", msg)\n#else\n#define LOG(msg)\n#endif\n/* gcc main.c -> LOG disappears completely */\n/* gcc -DDEBUG main.c -> logs to stderr */`,
      steps: [
        { line: 1, code: 'Normal build (`gcc main.c`)', state: '`DEBUG` not defined', why: '`LOG(...)` disappears completely, keeping `stdout` clean.' },
        { line: 2, code: 'Debug build (`gcc -DDEBUG main.c`)', state: '`DEBUG` defined', why: 'Prints messages to `stderr` without touching `stdout`.' },
      ],
    },
    pythonComparison: {
      title: 'Python Tracebacks vs GCC -g and ASan / gdb',
      pythonCode: `# Python always prints file + line + exception\n# IndexError: list index out of range (line 14)`,
      cCode: `/* C default: "Segmentation fault (core dumped)" (no line) */\n/* With -g -fsanitize=address: exact file, line & byte offset */`,
      whatPythonHid:
        'Python keeps an interpreter running to build tracebacks. C runs lean machine code, so you enable `-g` (line numbers) and `-fsanitize=address` (memory checks) while testing.',
    },
    microPractice: {
      prompt: 'You leave `printf("step 1\\n");` inside `q1.c` and your logic is otherwise correct. Do the exam tests pass or fail?',
      placeholder: 'pass or fail?',
      expectedAnswer: 'fail',
      acceptedAnswers: ['fail', 'all tests fail', 'fails', '0', 'diff fails'],
      hint: 'The grader compares `stdout` directly against `sample.out` using `diff -wB`.',
      explanation: 'Every test fails because the extra `stdout` line breaks `diff`. Route debug logs to `stderr` under `#ifdef DEBUG`, or remove them before submitting.',
    },
    bugAnatomy: [
      {
        trap: 'Ignoring the `-Wall` warning `format \'%d\' expects \'int\', got \'long\'`',
        whatBreaks: 'Values past `INT_MAX` lose their upper 32 bits and print wrong numbers.',
        fix: 'Use `%ld` for `long`, `%zu` for `size_t`, and `%p` for pointers.',
      },
    ],
    goDeeper: {
      title: 'Five gdb commands + AddressSanitizer flags that solve 95% of exam crashes',
      paragraphs: [
        'Compile with `gcc -Wall -Wextra -g -O0 main.c q1.c -o q1` (keeping `-O0` so `gcc` does not optimize local variables away) and run `gdb ./q1`. Five commands cover nearly every debugging session:',
        '1. `break matrix_rotate` — pause right at entry to a function. 2. `run < samples/b.in` — run the program feeding a sample file into `stdin`. 3. `next` (step over) / `step` (step into). 4. `print m->rows` or `print *m->a[0]@4` (prints 4 elements of row 0!). 5. `bt` (backtrace) — right after a segfault, shows the exact chain of callers and crashing line number.',
        'When you suspect memory corruption or leaks, compile with `-fsanitize=address,undefined` (ASan + UBSan). Unlike `gdb` alone, ASan adds redzones around every stack and heap array so even a silent 1-byte out-of-bounds write halts immediately with the exact source line.',
      ],
      code: `$ gcc -Wall -Wextra -g -fsanitize=address,undefined main.c q1.c -o q1\n$ ./q1 < samples/b.in\n/* Or inspect step-by-step in gdb: */\n(gdb) break matrix_remove\n(gdb) run < samples/d.in\n(gdb) print m->a[0][0]@m->cols`,
    },
    cramSummary: [
      'Compile with `gcc -Wall -Wextra -g` and clear every warning.',
      'Send debug prints to `stderr` inside `#ifdef DEBUG`, never to `stdout`.',
      'Use `-fsanitize=address` or `gdb` (`bt`, `print`) to locate crashes immediately.',
    ],
  },
  'm3-c1': {
    skillGoal: 'Use &, *, and NULL to read and update caller variables through pointers',
    prerequisites: ['Variables as numbered memory boxes'],
    unlocks: 'Swapping values, output parameters (`matrix_minmax`), and all Lab 3–4 pointer APIs',
    whyItMatters:
      'A pointer is just a variable that stores another variable\'s memory address. Every VGU exam uses pointers for output parameters (`int *out_min, int *out_max`) and heap structs (`Matrix *m`).',
    walkthrough: [
      'Keep `&` and `*` distinct: `&x` gets the address of `x` (such as `0x7ffd1000`), and `*p` opens the box at the address stored in `p`. In a declaration (`int *p`), `*` says `p` is a pointer; in a statement (`*p = 20;`), `*` follows it.',
      'Writing `void swap(int a, int b)` fails because `a` and `b` are copies. Writing `void swap(int *a, int *b)` and calling `swap(&x, &y)` hands `swap` the real addresses of `x` and `y`, so `*a = *b;` updates `main`\'s boxes directly.',
      'Set unused pointers to `NULL` (`0x0`), and check `if (p != NULL)` before writing or reading `*p`.',
    ],
    workedTrace: {
      title: 'Tracing swap(&x, &y) with memory addresses',
      code: `int x = 3, y = 9;\nvoid swap(int *a, int *b) {\n    int tmp = *a;\n    *a = *b;\n    *b = tmp;\n}`,
      steps: [
        { line: 1, code: 'main: x=3 (@0x1000), y=9 (@0x1004)', state: '`a = 0x1000`, `b = 0x1004`', why: '`swap(&x, &y)` passes both addresses.' },
        { line: 3, code: 'int tmp = *a;', state: '`tmp = 3`', why: 'Follows `0x1000` and reads `3` from `x`.' },
        { line: 4, code: '*a = *b;', state: '`x = 9`, `y = 9`', why: 'Reads `9` from `0x1004` and writes it into `x` (`0x1000`).' },
        { line: 5, code: '*b = tmp;', state: '`x = 9`, `y = 3`', why: 'Writes `3` into `y` (`0x1004`). Both caller variables are now swapped.' },
      ],
    },
    pythonComparison: {
      title: 'Python Tuple Returns vs C Output Pointers',
      pythonCode: `# Python returns multiple values in a tuple\ndef minmax(arr):\n    return min(arr), max(arr)\nlo, hi = minmax(nums)`,
      cCode: `/* C writes extra outputs through pointer parameters */\nvoid minmax(const int *a, int n, int *out_min, int *out_max) {\n    *out_min = *out_max = a[0];\n    /* ... */\n}\n/* Caller: minmax(nums, n, &lo, &hi); */`,
      whatPythonHid:
        'C functions return only one value and have no built-in tuples. Multi-output exam functions like `matrix_minmax` take pointers to the caller\'s variables and fill them directly.',
    },
    codeFill: {
      title: 'Fill 2 Lines: Update Caller Through a Pointer',
      prompt: 'Complete `set_double` so calling `set_double(&n)` doubles `n` in `main`.',
      templateLines: [
        'void set_double(int *p) {',
        '    if (p == NULL) return;',
        '    ___0___ = (*p) * 2;',
        '}',
        '/* In main: int n = 7; set_double(___1___); */',
      ],
      blanks: [
        { id: 'b0', placeholder: 'pointer target', expected: '*p', accepted: ['*p'] },
        { id: 'b1', placeholder: 'pointer arg', expected: '&n', accepted: ['&n'] },
      ],
      hint: 'Write to `*p` inside the function, and pass `&n` from `main`.',
      explanation: '`&n` passes `n`\'s address, and `*p = (*p) * 2;` updates `n` in place.',
    },
    bugAnatomy: [
      {
        trap: '`int* a, b;` assuming both `a` and `b` are pointers',
        whatBreaks: '`b` is a plain `int`, not `int *`, causing type errors when assigning `&y`.',
        fix: 'Put `*` next to each pointer name: `int *a, *b;` (or use separate lines).',
      },
      {
        trap: 'Dereferencing an uninitialized pointer: `int *p; *p = 5;`',
        whatBreaks: '`p` holds a garbage address, so `*p = 5` crashes or corrupts random memory.',
        fix: 'Point `p` at a valid object (`&x` or `malloc`) before using `*p`.',
      },
    ],
    goDeeper: {
      title: 'Why every pointer is 8 bytes on 64-bit Linux — and why its type still matters',
      paragraphs: [
        'On 64-bit Linux (x86-64 LP64), `sizeof(char *)`, `sizeof(int *)`, `sizeof(double *)`, and `sizeof(Matrix *)` are ALL exactly `8` bytes, because every virtual RAM address is a 64-bit integer.',
        'So why does C bother distinguishing `char *` from `int *`? The compiler uses the pointed-to type for two things at compile time: (1) how many bytes to load/store when you write `*p` (`1` byte for `char *`, `4` bytes for `int *`, `8` bytes for `double *`), and (2) the stride distance when you write `p + 1` (`+1`, `+4`, or `+8` bytes).',
        'That is also why `void *` (a generic address returned by `malloc` or passed into `qsort`) cannot be dereferenced directly: `gcc` would not know whether to read 1, 4, or 8 bytes until you assign or cast it to a typed pointer.',
      ],
      code: `printf("%zu %zu %zu\\n", sizeof(char *), sizeof(int *), sizeof(double *));\n/* Always prints: 8 8 8 on 64-bit Linux */`,
    },
    cramSummary: [
      '`&x` = address of `x`; `*p` = value stored at address `p`.',
      'Write `int *a, *b;`; initialize unused pointers to `NULL`.',
      'Every pointer is 8 bytes on 64-bit Linux; its type sets `*p` width and `p + 1` stride.',
    ],
  },
  'm3-c2': {
    skillGoal: 'Trace scaled pointer math (p + k, *(p++), *(++p), (*p)++) accurately',
    prerequisites: ['Pointers (`&`, `*`) and 1D arrays'],
    unlocks: 'Lab 3 pointer tasks, string scanning, and avoiding precedence bugs',
    whyItMatters:
      '`*(p++)`, `*(++p)`, and `(*p)++` look nearly identical, yet each does something different: one moves the pointer afterward, one moves it first, and one edits the number without moving the pointer.',
    walkthrough: [
      'Pointer addition scales automatically by element size. If `int *p` is `0x1000`, then `p + 1` is `0x1004` (`+4` bytes for `int`, `+8` for `double`, `+1` for `char`).',
      'Keep these three forms clear:\n- `*(p++)` (same as `*p++`): reads `*p` first, then advances `p`.\n- `*(++p)`: advances `p` first, then reads the new `*p`.\n- `(*p)++`: keeps `p` where it is and adds `1` to the number inside `*p`.',
      'Subtracting two pointers into the same array (`q - p`) gives the element distance between them, not the byte distance.',
    ],
    workedTrace: {
      title: 'Stepping {10, 20, 30, 40} through all three increment forms',
      code: `int a[] = {10, 20, 30, 40};\nint *p = a;\nint v1 = *(p++);\nint v2 = *(++p);\nint v3 = (*p)++;`,
      steps: [
        { line: 2, code: 'int *p = a;', state: '`p → a[0] (10)`', why: '`a` decays to `&a[0]`.' },
        { line: 3, code: 'v1 = *(p++);', state: '`v1 = 10`, `p → a[1] (20)`', why: 'Reads `10` first, then moves `p` to `a[1]`.' },
        { line: 4, code: 'v2 = *(++p);', state: '`p → a[2] (30)`, `v2 = 30`', why: 'Moves `p` to `a[2]` first (skipping `20`), then reads `30`.' },
        { line: 5, code: 'v3 = (*p)++;', state: '`v3 = 30`, `a[2] = 31`, `p` stays at `a[2]`', why: 'Increments `a[2]` from `30` to `31`; `p` never moves.' },
      ],
    },
    pythonComparison: {
      title: 'Python Slicing (Copies) vs C Pointer Offset (No Copy)',
      pythonCode: `# Python: allocates a new copied list\nsub = arr[2:]`,
      cCode: `/* C: copies nothing; shifts address by 2 * sizeof(int) */\nint *sub = arr + 2;`,
      whatPythonHid:
        'Python `arr[2:]` allocates memory and copies every element from index 2 onward (`O(n)`). In C, `arr + 2` is a single address addition (`O(1)`) sharing the same buffer.',
    },
    bugAnatomy: [
      {
        trap: 'Writing `*p++` when you meant to add 1 to the value at `*p`',
        whatBreaks: '`++` binds tighter than `*`, so `*p++` means `*(p++)` — it moves the pointer instead.',
        fix: 'Add parentheses: `(*p)++` increments the value.',
      },
      {
        trap: 'Reading `*(a + n)` (one past the end)',
        whatBreaks: 'Computing `a + n` for `p < a + n` is legal, but dereferencing `*(a + n)` reads out of bounds.',
        fix: 'Stop pointer loops at `p < a + n`.',
      },
    ],
    goDeeper: {
      title: 'Why standard C forbids arithmetic on void * — and how memcpy steps raw bytes',
      paragraphs: [
        'A `void *` pointer stores a raw address with no known element width (`sizeof(void)` is undefined in standard C11). Although GCC permits `vp + 1` as a 1-byte GNU extension, compiling with `-pedantic` flags it as non-standard.',
        'Generic memory utilities (`memcpy`, `memmove`, and custom `swap_bytes(void *a, void *b, size_t sz)`) cast `void *` to `unsigned char *` first, because the C standard guarantees `sizeof(unsigned char) == 1` on every platform ever built.',
        'Note also the subtle rule for pointer subtraction `q - p`: it is ONLY defined when `p` and `q` point into the **same array** (or one-past-the-end). Subtracting pointers to two unrelated `malloc` blocks is Undefined Behavior.',
      ],
      code: `void swap_generic(void *a, void *b, size_t sz) {\n    unsigned char *pa = a, *pb = b;\n    for (size_t i = 0; i < sz; i++) {\n        unsigned char t = pa[i]; pa[i] = pb[i]; pb[i] = t;\n    }\n}`,
    },
    cramSummary: [
      '`p + k` steps by `k * sizeof(*p)` bytes; `q - p` counts elements.',
      '`*(p++)` = read then move; `*(++p)` = move then read; `(*p)++` = increment value only.',
      '`a + n` is valid as a stop bound (`p < a + n`), never to dereference.',
    ],
  },
  'm3-c3': {
    skillGoal: 'Allocate, check, and free heap memory with zero leaks or dangling pointers',
    prerequisites: ['Pointers and stack frames'],
    unlocks: 'Lab 3 (`leaky.c`), dynamic matrices, linked lists, and all VGU exams',
    whyItMatters:
      'VGU exam graders run your `q1.c` under Valgrind or AddressSanitizer. Every byte you allocate with `malloc` or `calloc` must be freed cleanly with no leaks and no use-after-free.',
    walkthrough: [
      'Stack memory is small (~8 MB), fixed in size, and vanishes on `return`. **Heap memory** (`malloc` / `calloc`) can be sized at runtime from `stdin` and stays alive until you call `free(p)`.',
      '`malloc(n * sizeof(*p))` returns fast **uninitialized** bytes (leftover memory). `calloc(n, sizeof(*p))` returns **zeroed** bytes — ideal for `matrix_new` or count tables.',
      'Follow four habits every time: use `sizeof(*p)`, check `if (!p) return NULL;` right away, call `free(p)` on every exit path, and set `p = NULL;` afterward if `p` stays in scope.',
    ],
    workedTrace: {
      title: 'Heap lifecycle in copy_array (allocate → copy → caller frees)',
      code: `int *copy = malloc((size_t)n * sizeof(*copy));\nif (!copy) return NULL;\nmemcpy(copy, src, (size_t)n * sizeof(*copy));\nreturn copy;\n/* Caller later runs: free(copy); copy = NULL; */`,
      steps: [
        { line: 1, code: 'malloc(4 * 4)', state: 'Heap `0x55a0...` (16B live)', why: 'Reserves 4 `int` slots on the heap.' },
        { line: 2, code: 'if (!copy) ...', state: 'Non-NULL verified', why: 'Guards against out-of-memory failure.' },
        { line: 3, code: 'memcpy(...)', state: '16 bytes copied from `src`', why: 'Initializes every byte.' },
        { line: 4, code: 'return copy;', state: 'Caller now owns `copy`', why: 'Heap memory survives `return`; caller must `free(copy)`.' },
      ],
    },
    pythonComparison: {
      title: 'Python Garbage Collector vs C Manual free()',
      pythonCode: `# Python\ndef clone(a):\n    return list(a)  # auto-allocated, auto-freed later`,
      cCode: `/* C: explicit byte count + explicit caller free() */\nint *clone(const int *a, int n) {\n    int *c = malloc((size_t)n * sizeof(*c));\n    if (!c) return NULL;\n    memcpy(c, a, (size_t)n * sizeof(*c));\n    return c; /* Caller must call free(c) */\n}`,
      whatPythonHid:
        'Python counts references to every object and frees it when none remain. C keeps no reference counts — losing the last pointer to a heap block leaks it until the program exits.',
    },
    codeFill: {
      title: 'Fill 2 Lines: Safe Heap Allocation & Cleanup',
      prompt: 'Allocate `n` zeroed `int`s on the heap and avoid a dangling pointer after freeing.',
      templateLines: [
        'int *arr = ___0___((size_t)n, sizeof(*arr));',
        'if (!arr) return NULL;',
        '/* ... use arr ... */',
        'free(arr);',
        '___1___;',
      ],
      blanks: [
        { id: 'b0', placeholder: 'allocator function', expected: 'calloc', accepted: ['calloc'] },
        { id: 'b1', placeholder: 'pointer cleanup', expected: 'arr = NULL', accepted: ['arr = NULL', 'arr=NULL'] },
      ],
      hint: '`calloc(count, elem_size)` zeroes every byte, and setting `arr = NULL` clears the old address after `free`.',
      explanation: '`calloc` initializes all slots to `0`, and clearing `arr = NULL` makes accidental double-free harmless.',
    },
    bugAnatomy: [
      {
        trap: 'Calling `free(p)` twice (Double Free) or reading `*p` after `free(p)`',
        whatBreaks: 'Corrupts allocator metadata and crashes (`SIGABRT` / ASan error).',
        fix: 'Write `p = NULL;` right after `free(p);` (`free(NULL)` is always safe).',
      },
      {
        trap: 'Reassigning `p = malloc(...)` without freeing the old block first',
        whatBreaks: 'Overwrites the only pointer to the earlier allocation, leaking it immediately.',
        fix: 'Call `free(p)` before pointing `p` at a new block.',
      },
    ],
    goDeeper: {
      title: 'Heap chunk headers: why a 1-byte overflow often crashes 50 lines later inside free()',
      paragraphs: [
        'When you call `malloc(16)`, Linux\'s `glibc` allocator actually reserves extra hidden metadata (an 8-byte chunk header holding the chunk\'s size and in-use flags) sitting *immediately before* the pointer returned to you — and immediately before the *next* heap block after yours.',
        'If you allocate `malloc(strlen(s))` instead of `malloc(strlen(s) + 1)` and write `\'\\0\'` one byte past the end, you overwrite the neighboring chunk\'s size header. Your program does NOT crash on that `strcpy` line — it runs fine until a totally different `malloc()` or `free()` call reads that corrupted header and aborts with `free(): invalid next size` or `corrupted size vs. prev_size`!',
        'Compiling with `-fsanitize=address` surrounds every heap allocation with poisoned "redzone" bytes and tracks every read/write in shadow memory, catching that 1-byte overflow on the **exact line** it happens.',
      ],
      code: `/* Heap layout around malloc(16): */\n/* [ 8B size hdr ][ 16B your buffer ][ 8B NEXT chunk hdr ] */\n/* Writing byte 16 corrupts NEXT chunk hdr -> crashes later in free()! */`,
    },
    cramSummary: [
      '`malloc(n * sizeof(*p))` = uninitialized; `calloc(n, sizeof(*p))` = zeroed.',
      'Check `if (!p)`, free on every path, and set `p = NULL;` after `free(p)`.',
      '`free(NULL)` is a safe no-op; freeing the same block twice is Undefined Behavior.',
    ],
  },
  'm3-c4': {
    skillGoal: 'Resize heap arrays with a temp pointer on realloc and shift overlapping data with memmove',
    prerequisites: ['`malloc` and `free` basics'],
    unlocks: 'Lab 3 `push_back`, `lab03_io.c`, and Mock Exam Part d (`matrix_remove`)',
    whyItMatters:
      'Deleting an element in place (`matrix_remove`) and growing dynamic arrays (`push_back`) show up on almost every exam. Both combine `memmove` for overlapping shifts and a temporary pointer for `realloc`.',
    walkthrough: [
      'Deleting index `idx` from an array slides elements `idx+1 .. n-1` one slot left onto `idx .. n-2`. Because the source and destination overlap, `memcpy` is Undefined Behavior — always use `memmove(dst, src, bytes)`.',
      '`realloc(ptr, new_bytes)` resizes a heap block (or moves it to a larger block and frees the old one). Never write `p = realloc(p, sz);` directly: if `realloc` fails, it returns `NULL` while leaving the old block allocated, so overwriting `p` leaks it.',
      'Store the result in a temporary variable first: `int *tmp = realloc(p, sz); if (!tmp) return 0; p = tmp;`.',
    ],
    workedTrace: {
      title: 'Removing 20 (index 1) from {10, 20, 30, 40} in place',
      code: `memmove(&a[1], &a[2], (4 - 1 - 1) * sizeof(*a));\nint *tmp = realloc(a, 3 * sizeof(*a));\nif (tmp) a = tmp;\nn = 3;`,
      steps: [
        { line: 1, code: 'memmove(&a[1], &a[2], 8)', state: '`a` = `{10, 30, 40, 40}`', why: 'Shifts 2 `int`s (`8` bytes) left safely even though the ranges overlap.' },
        { line: 2, code: 'realloc(a, 12)', state: 'Heap shrinks 16B → 12B', why: 'Uses `tmp` so failure cannot leak `a`.' },
        { line: 3, code: 'if (tmp) a = tmp; n = 3;', state: '`a` = `{10, 30, 40}`, `n = 3`', why: 'Clean shrink with zero leaks.' },
      ],
    },
    pythonComparison: {
      title: 'Python list.append() & del a[i] vs C realloc + memmove',
      pythonCode: `# Python\narr.append(x)  # doubles capacity internally\ndel arr[idx]   # shifts elements left internally`,
      cCode: `/* C: same engine, driven explicitly */\nif (size == cap) {\n    int new_cap = cap ? cap * 2 : 4;\n    int *tmp = realloc(arr, (size_t)new_cap * sizeof(*arr));\n    if (!tmp) return 0;\n    arr = tmp; cap = new_cap;\n}\narr[size++] = x;`,
      whatPythonHid:
        'Python\'s `list.append()` runs this exact capacity-doubling `realloc` pattern in C, and `del arr[idx]` calls `memmove`.',
    },
    bugAnatomy: [
      {
        trap: '`memmove(&a[idx], &a[idx + 1], n - 1 - idx)` (missing `* sizeof(*a)`)',
        whatBreaks: 'Moves 2 bytes instead of 2 `int`s (8 bytes), cutting numbers in half.',
        fix: 'Multiply element counts by `sizeof(*a)` for `memcpy`, `memmove`, and `realloc`.',
      },
      {
        trap: '`p = realloc(p, new_size);` without a temp pointer',
        whatBreaks: 'If `realloc` returns `NULL`, overwriting `p` drops the only reference to the old block.',
        fix: 'Use `T *tmp = realloc(p, new_size); if (!tmp) { ... } p = tmp;`.',
      },
    ],
    goDeeper: {
      title: 'Amortized O(1) push_back — and why realloc can move your buffer in RAM',
      paragraphs: [
        'Growing a dynamic array by `+1` slot on every append forces `1 + 2 + ... + N = N(N+1)/2` element copies (`O(N²)`), which stalls on 100,000 numbers. Doubling capacity (`4 → 8 → 16 → 32 → ...`) copies at most `2N` elements total across `N` appends — amortized `O(1)` per append.',
        'Crucial pointer trap with `realloc`: if adjacent heap space is busy, `realloc` allocates a brand-new region elsewhere in RAM, copies your old bytes there, and **frees the old address**. That means ANY secondary pointer you kept pointing into the old array (like `int *cursor = &arr[2];`) instantly becomes a dangling pointer after `realloc`!',
        'Store integer **indices** (`int cursor_idx = 2`) instead of raw element pointers whenever an array can grow via `realloc`.',
      ],
      code: `/* DANGEROUS: int *p = &arr[0]; arr = realloc(arr, ...); *p = 5; // UAF! */\n/* SAFE:      size_t idx = 0;   tmp = realloc(arr, ...); arr[idx] = 5; */`,
    },
    cramSummary: [
      'Overlapping shift = `memmove`; non-overlapping copy = `memcpy`; always pass bytes (`count * sizeof(*p)`).',
      'Capture `realloc` in a `tmp` pointer first; never assign straight back to `p`.',
      'When shrinking to 0 elements, call `free(p); p = NULL;` instead of `realloc(p, 0)`.',
    ],
  },
  'm3-c5': {
    skillGoal: 'Allocate, roll back on failure, and reverse-free int ** dynamic 2D matrices',
    prerequisites: ['Pointers, `malloc`/`calloc`, and 2D arrays'],
    unlocks: 'The full VGU Mock Exam (`Matrix` with `int **a`) and double-pointer list APIs',
    whyItMatters:
      'The VGU exam centers on `struct Matrix { int rows, cols; int **a; };`. Building the 2-level pointer grid — and freeing it in strict reverse order — accounts for a huge share of exam points.',
    walkthrough: [
      'A dynamic `Matrix` uses three heap layers: (1) the `Matrix` struct, (2) the row spine `m->a` holding `rows` pointers (`int *`, 8 bytes each), and (3) `rows` separate row arrays `m->a[0] .. m->a[rows-1]`, each holding `cols` integers (`int`, 4 bytes each).',
      'Watch two common mistakes: allocating the spine with `sizeof(int)` instead of `sizeof(int *)` (half the bytes needed on 64-bit Linux), and freeing `m->a` before freeing each `m->a[i]` (leaking every row).',
      'If row `k` fails to allocate (or `fscanf` fails mid-read), roll back cleanly: free rows `0..k-1`, free `m->a`, free `m`, and return `NULL`.',
    ],
    workedTrace: {
      title: 'Allocating and reverse-freeing a 2×3 Matrix',
      code: `/* Allocate */\nMatrix *m = malloc(sizeof(*m));\nm->a = malloc(2 * sizeof(*m->a));\nm->a[0] = calloc(3, sizeof(int));\nm->a[1] = calloc(3, sizeof(int));\n/* Reverse Free */\nfree(m->a[0]); free(m->a[1]);\nfree(m->a);\nfree(m);`,
      steps: [
        { line: 2, code: 'malloc(sizeof(*m))', state: 'Layer 1: `Matrix` struct (16B)', why: 'Holds `rows`, `cols`, and pointer `a`.' },
        { line: 3, code: 'malloc(2 * sizeof(int *))', state: 'Layer 2: 2 row pointers (16B)', why: '`sizeof(*m->a)` is `8` bytes (`int *`).' },
        { line: 4, code: 'calloc(3, sizeof(int)) × 2', state: 'Layer 3: two 12B zeroed rows', why: '`m->a[r][c]` is now ready for `0<=r<2, 0<=c<3`.' },
        { line: 7, code: 'free rows → free spine → free struct', state: 'Heap: `0B` live', why: 'Freeing leaves first avoids reading through a freed spine.' },
      ],
    },
    pythonComparison: {
      title: 'Python List of Lists vs C int ** Matrix',
      pythonCode: `# Python\na = [[0] * cols for _ in range(rows)]\ndel a[r]  # drops row r and shifts remaining references`,
      cCode: `/* C: same 2-level layout, manual free & shift */\nfree(m->a[r]);\nmemmove(&m->a[r], &m->a[r + 1],\n        (size_t)(m->rows - 1 - r) * sizeof(*m->a));\n/* Moving row pointers is O(rows), not O(rows*cols) */`,
      whatPythonHid:
        'Because `m->a` stores row pointers (like Python\'s list of row lists), deleting row `r` frees only `m->a[r]` and shifts the remaining `int *` pointers up without copying row data.',
    },
    codeFill: {
      title: 'Fill 2 Lines: Correct Spine Size & Reverse Free',
      prompt: 'Allocate the row pointer spine safely and free `m` in the exact reverse order.',
      templateLines: [
        'm->a = malloc((size_t)rows * ___0___);',
        '/* ... later in matrix_free(Matrix *m): ... */',
        'for (int i = 0; i < m->rows; i++) free(m->a[i]);',
        'free(___1___);',
        'free(m);',
      ],
      blanks: [
        { id: 'b0', placeholder: 'element byte size', expected: 'sizeof(*m->a)', accepted: ['sizeof(*m->a)', 'sizeof(int *)', 'sizeof(int*)'] },
        { id: 'b1', placeholder: 'pointer to free', expected: 'm->a', accepted: ['m->a'] },
      ],
      hint: 'Each slot of `m->a` is an `int *` (`sizeof(*m->a)`), and you must free `m->a` after the rows and before `m`.',
      explanation: 'Using `sizeof(*m->a)` (8 bytes) prevents allocating a half-sized spine, and freeing rows → `m->a` → `m` leaks nothing.',
    },
    bugAnatomy: [
      {
        trap: '`m->a = malloc(rows * sizeof(int));`',
        whatBreaks: 'On 64-bit Linux, `sizeof(int)` is 4 while `sizeof(int *)` is 8 — allocates half the spine and crashes.',
        fix: 'Write `m->a = malloc((size_t)rows * sizeof(*m->a));`.',
      },
      {
        trap: '`free(m->a); for (int i = 0; i < m->rows; i++) free(m->a[i]);`',
        whatBreaks: 'Reads `m->a[i]` after `m->a` is already freed (Use-After-Free).',
        fix: 'Free children (`m->a[i]`) first, then `m->a`, then `m`.',
      },
    ],
    goDeeper: {
      title: 'The two distinct jobs of double pointers (T **): 2D grids vs mutating a caller\'s pointer',
      paragraphs: [
        'Students often confuse `int **` because the exact same C type plays two completely different roles:',
        '1. **Array of pointers (2D matrix / `char **argv`)**: `m->a` points to a contiguous array of `rows` pointers (`m->a[0]`, `m->a[1]`, ...), each pointing to its own heap row. Deleting row `r` only needs `free(m->a[r])` plus `memmove` on the `int *` spine — `O(rows)` instead of copying `rows * cols` ints!',
        '2. **Output pointer parameter (`Node **head`, `int **out_buf`)**: Passing `&p` lets a callee reassign the caller\'s pointer variable itself (`*pp = malloc(...)` or `*head = new_node`). Remember: single `*` edits the pointed-to value; double `**` edits the pointer itself.',
      ],
      code: `/* Role 2: callee allocates and hands back pointer via out-parameter */\nint alloc_buf(int **out, int n) {\n    *out = calloc((size_t)n, sizeof(int));\n    return *out != NULL;\n}`,
    },
    cramSummary: [
      'Spine size uses `sizeof(int *)` (8B), not `sizeof(int)` (4B) — write `sizeof(*m->a)`.',
      'Free in strict reverse order: (1) each `m->a[i]`, (2) `m->a`, (3) `m`.',
      'On partial allocation failure, free rows `0..i-1`, `m->a`, and `m` before returning `NULL`.',
    ],
  },
};
