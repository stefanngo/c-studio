import type { CurriculumModule } from '../types';

export const MODULE_0A_BEGINNER: CurriculumModule = {
  id: 'm0',
  order: 0,
  track: 'beginner',
  title: 'Starting From Zero in C',
  subtitle: 'Plain-language basics for students writing their very first programs',
  lectureRef: 'Beginner Track · Start Here',
  bigPictureGoal: 'Write, trace, and run small C programs before moving on to arrays, pointers, and exam labs.',
  optionalForPython: true,
  chunks: [
    {
      id: 'm0-c1',
      moduleId: 'm0',
      title: 'How Your C File Becomes a Running Program',
      estMinutes: 10,
      syllabusTopics: ['Types & Overflow'],
      skillGoal: 'Write a small C file, turn it into a program with gcc, and print clean lines',
      prerequisites: ['No coding experience needed'],
      unlocks: 'Building and running your own exam files on Linux',
      whyItMatters:
        'A computer cannot read English or C text directly. It only runs binary instructions made of 0s and 1s. A tool called `gcc` reads your `.c` file, checks your grammar, and builds a runnable program.',
      beginnerIntro:
        'You write your instructions in a plain text file ending in `.c`. When you run `gcc`, it translates the whole file once and saves a runnable program. Every C program begins at a function named `main`.',
      pythonBridge:
        'Python runs your script line by line through an interpreter. C compiles the whole `.c` file into native machine instructions before anything runs.',
      walkthrough: [
        'Every runnable C file is built from three fixed parts:',
        '1. `#include <stdio.h>` at the top loads the declarations for printing tools such as `printf` and input tools such as `scanf`.',
        '2. `int main(void) { ... }` marks the exact entry point where the operating system starts executing. Every statement inside ends with `;`, and `{ ... }` curly braces group lines into a block.',
        '3. `return 0;` at the bottom hands a status number back to Linux so it knows your program finished without errors. Inside `printf("Hello!\\n");`, the `\\n` starts a new line just like pressing Enter.',
      ],
      comparisonTable: {
        caption: 'Three building blocks inside every C file',
        headers: ['Part', 'Example', 'Job'],
        rows: [
          ['Header include', '`#include <stdio.h>`', 'Tells `gcc` what `printf` / `scanf` look like'],
          ['Entry function', '`int main(void) { ... }`', 'First line the CPU runs when you launch `./app`'],
          ['Exit code', '`return 0;`', 'Signals clean success back to Linux and exam scripts'],
        ],
      },
      corePoints: [
        'Execution always starts on the first line inside `int main(void)`.',
        'End every statement with `;` and wrap groups of lines in `{ ... }`.',
        '`printf` never adds spaces or line breaks unless you put them in the quotes (`\\n`).',
        '`return 0;` means the program finished cleanly.',
      ],
      codeExample: {
        caption: 'A minimal complete C program',
        code: `#include <stdio.h>\n\nint main(void) {\n    printf("Score: %d\\n", 10);\n    return 0;\n}`,
      },
      workedTrace: {
        title: 'Reading a C program from top to bottom',
        code: `#include <stdio.h>\nint main(void) {\n    printf("Line 1\\n");\n    printf("Line 2\\n");\n    return 0;\n}`,
        steps: [
          { line: 1, code: '#include <stdio.h>', state: 'Before the program runs', why: 'Loads the declaration for `printf` so `gcc` accepts it.' },
          { line: 2, code: 'int main(void) {', state: 'Program starts', why: 'The operating system enters at `main` first.' },
          { line: 3, code: 'printf("Line 1\\n");', state: 'Screen: Line 1 + new line', why: 'Prints `Line 1` and moves to the next line.' },
          { line: 4, code: 'printf("Line 2\\n");', state: 'Screen: Line 2 below Line 1', why: 'Prints the second line right underneath.' },
          { line: 5, code: 'return 0;', state: 'Program exits with 0', why: 'Reports a clean finish back to Linux.' },
        ],
      },
      codeFill: {
        title: 'Fill 2 Missing Pieces',
        prompt: 'Complete this small program so it prints `VGU` on one line and ends cleanly.',
        templateLines: [
          '#include <stdio.h>',
          'int main(void) {',
          '    printf("___0___");',
          '    ___1___',
          '}',
        ],
        blanks: [
          { id: 'b0', placeholder: 'output string', expected: 'VGU\\n', accepted: ['VGU\\n'] },
          { id: 'b1', placeholder: 'exit statement', expected: 'return 0;', accepted: ['return 0;'] },
        ],
        hint: 'Add `\\n` inside the quotes for a new line, and finish `main` with `return 0;`.',
        explanation: '`printf("VGU\\n");` prints `VGU` followed by a line break, and `return 0;` signals a clean exit.',
      },
      microPractice: {
        prompt: 'What appears on screen if you leave out `\\n` on the first line?',
        code: `printf("VGU");\nprintf("CS");`,
        placeholder: 'Type exact output...',
        expectedAnswer: 'VGUCS',
        hint: '`printf` does not insert spaces or line breaks on its own.',
        explanation: '`printf` outputs only the characters you type, so `"VGU"` and `"CS"` stick together as `VGUCS`.',
      },
      hardwareNote:
        'Your processor runs simple binary instructions directly from memory. Because `gcc` converts C straight into those native instructions, C loops run very fast without an interpreter in the middle.',
      pitfalls: [
        'Leaving out `#include <stdio.h>` causes compiler warnings because `gcc` does not know `printf` yet.',
        'Forgetting `\\n` joins two lines together, which makes automated exam output checks fail.',
      ],
      bugAnatomy: [
        {
          trap: 'Missing `;` after `printf("Hi\\n")`',
          whatBreaks: '`gcc` stops compiling and often points its error message at the line below (`return 0;`).',
          fix: 'When `gcc` reports a strange syntax error, check the line right above it for a missing `;`.',
        },
        {
          trap: 'Forgetting `\\n` between printed lines',
          whatBreaks: 'Numbers merge together (such as `1020` instead of `10` and `20`), failing exact output tests.',
          fix: 'End each line of output with `\\n`.',
        },
      ],
      goDeeper: {
        title: 'Why main returns a number to Linux — and how shells chain commands',
        paragraphs: [
          'On Linux, every process exits with an 8-bit status integer (`0..255`) stored in the CPU return register (`eax`/`rax`) when `main` finishes. Conventionally, `0` means success and any non-zero value (`1`, `2`, ...) means failure. Right after running `./app` in the terminal, typing `echo $?` prints that exact number.',
          'Shell operators rely on this exit code automatically: when you type `gcc main.c -o app && ./app`, the `&&` checks `gcc`\'s exit code and only launches `./app` if `gcc` returned `0`. If your code has a syntax error, `gcc` exits with `1` and skips running the stale binary.',
          'VGU exam graders check both your printed `stdout` AND your exit code. If your program crashes with a segfault, Linux reports exit code `139` (`128 + signal 11`) and the grader immediately fails the test even if partial output printed before the crash.',
        ],
        code: `/* Check exit status in Linux terminal */\n$ gcc -Wall -Wextra main.c -o app && ./app\n$ echo $?   /* 0 = clean success, 139 = SIGSEGV crash */`,
      },
      cramSummary: [
        'Every runnable C program starts at `int main(void)` and finishes with `return 0;`.',
        'End statements with `;`, group blocks with `{ ... }`, and include `<stdio.h>` for `printf`.',
        '`printf` only prints spaces and newlines when you write them explicitly.',
      ],
      quickCheck: {
        question: 'What does `return 0;` at the end of `main()` tell Linux?',
        options: [
          'Print the number zero on screen',
          'The program finished cleanly without errors',
          'The program used zero bytes of RAM',
          'Skip compiling the rest of the file',
        ],
        correctIndex: 1,
        explanation: 'On Linux, exit code `0` means success. Any other number signals an error.',
      },
    },
    {
      id: 'm0-c2',
      moduleId: 'm0',
      title: 'Variables as Labeled Memory Boxes',
      estMinutes: 12,
      syllabusTopics: ['Types & Overflow'],
      skillGoal: 'Create, copy, and update typed variables without reading leftover memory',
      prerequisites: ['Running a minimal C program'],
      unlocks: 'Understanding pointers, arrays, and function memory in later modules',
      whyItMatters:
        'A variable in C is not an abstract algebra letter. It is a physical box in memory with a fixed size. Knowing what fits inside each box prevents sudden wrong answers.',
      beginnerIntro:
        'Picture computer memory as a long row of numbered lockers. Writing `int score = 10;` claims a 4-byte locker, labels it `score`, and puts `10` inside. Writing `int copy = score;` copies `10` into a second locker, so editing `score` later never changes `copy`.',
      pythonBridge:
        'Python variables are labels pointing to flexible objects on the heap. A C variable is the fixed memory box itself.',
      walkthrough: [
        'Keep three core ideas straight whenever you declare a variable in C:',
        '1. **Declare its type first**: `int` holds whole numbers (4 bytes), `double` holds decimals (8 bytes), and `char` holds one byte/character (1 byte). Once chosen, that slot\'s type never changes.',
        '2. **Always initialize local boxes**: Writing `int total;` reserves 4 bytes on the stack without erasing whatever bits an earlier function left there. Always write `int total = 0;`.',
        '3. **Separate `=` from `==`**: Single `=` writes a new value into the box on the left (`a = 20;`); double `==` asks whether two values match (`a == 20`) and yields `1` (true) or `0` (false).',
      ],
      comparisonTable: {
        caption: 'Everyday C variable boxes (64-bit Linux)',
        headers: ['Type', 'Size', 'printf format', 'Example'],
        rows: [
          ['`char`', '1 byte', '`%c`', '`char grade = \'A\';`'],
          ['`int`', '4 bytes', '`%d`', '`int score = 10;`'],
          ['`long`', '8 bytes', '`%ld`', '`long fact = 1;`'],
          ['`double`', '8 bytes', '`%f` or `%.2f`', '`double gpa = 3.75;`'],
        ],
      },
      corePoints: [
        'Pick a variable\'s type once when you create it: `int`, `double`, or `char`.',
        'Always give local variables a starting value (`int sum = 0;`). C never sets them to zero for you.',
        'Writing `b = a;` copies the number into a separate box. Changing `a` later leaves `b` alone.',
      ],
      codeExample: {
        caption: 'Two separate boxes: editing a never changes b',
        code: `#include <stdio.h>\n\nint main(void) {\n    int a = 5;\n    int b = a + 3;  /* b gets 8; a is still 5 */\n    a = 20;         /* only box a changes */\n    printf("a=%d b=%d\\n", a, b);\n    return 0;\n}`,
      },
      workedTrace: {
        title: 'Tracing two boxes step by step',
        code: `int a = 5;\nint b = a + 3;\na = 20;\nprintf("a=%d b=%d\\n", a, b);`,
        steps: [
          { line: 1, code: 'int a = 5;', state: '`a = 5`', why: 'Claims a 4-byte box named `a` and puts `5` in it.' },
          { line: 2, code: 'int b = a + 3;', state: '`a = 5`, `b = 8`', why: 'Reads `5` from `a`, adds `3`, and stores `8` in a new box `b`.' },
          { line: 3, code: 'a = 20;', state: '`a = 20`, `b = 8`', why: 'Replaces the number in `a` with `20`. Box `b` still holds `8`.' },
          { line: 4, code: 'printf("a=%d b=%d\\n", a, b);', state: 'Output: `a=20 b=8`', why: 'Each `%d` prints one `int` in order.' },
        ],
      },
      codeFill: {
        title: 'Fill 2 Lines: Swap With a Temp Box',
        prompt: 'Finish swapping `a` and `b` using `tmp`, then print both numbers.',
        templateLines: [
          'int a = 4, b = 9;',
          'int tmp = a;',
          'a = ___0___;',
          'b = ___1___;',
          'printf("%d %d\\n", a, b);',
        ],
        blanks: [
          { id: 'b0', placeholder: 'variable', expected: 'b', accepted: ['b'] },
          { id: 'b1', placeholder: 'variable', expected: 'tmp', accepted: ['tmp'] },
        ],
        hint: 'Copy `b` into `a` first, then copy the saved value in `tmp` into `b`.',
        explanation: 'Without `tmp`, setting `a = b` would erase `a`\'s original value `4` before `b` could receive it.',
      },
      hardwareNote:
        'Local variables live on the **stack**, a temporary work area given to each function while it runs and reclaimed when it returns. C skips zeroing stack memory so function calls stay fast.',
      pitfalls: [
        'Writing `int sum;` and then `sum += x;` adds `x` onto random leftover memory.',
        'Writing `if (x = 5)` puts `5` into `x` instead of checking whether `x` equals `5`.',
      ],
      bugAnatomy: [
        {
          trap: '`int sum; for (int i = 0; i < 3; i++) sum += i;`',
          whatBreaks: '`sum` starts at whatever leftover number sat in memory (such as `32764`), producing a wrong total.',
          fix: 'Always initialize counters and totals: `int sum = 0;`.',
        },
        {
          trap: 'Printing a `double` with `%d` instead of `%f`',
          whatBreaks: '`printf` reads 8 decimal bytes as a 4-byte integer and prints nonsense.',
          fix: 'Match format codes to types: `%d` for `int`, `%ld` for `long`, `%f` or `%.2f` for `double`, `%c` for `char`.',
        },
      ],
      goDeeper: {
        title: 'How every variable lives at a real RAM address (and why endianness matters)',
        paragraphs: [
          'Every single byte in RAM has its own sequential street number (address), such as `0x7ffd1000`, `0x7ffd1001`, `0x7ffd1002`, `0x7ffd1003`. Declaring `int a = 5;` claims those 4 consecutive bytes; the variable\'s address (`&a`) is always the lowest byte address (`0x7ffd1000`).',
          'Keep two properties separate for every variable: its **value** (the number `5` stored inside) and its **address** (where the box sits, written `&a`). When you reach Module 3, a pointer `int *p = &a;` is literally just an 8-byte box whose value is `0x7ffd1000`.',
          'On x86-64 Linux (little-endian), the least-significant byte of a multi-byte integer is stored at the lowest address. So `int x = 0x12345678;` lays down bytes `78 56 34 12` in RAM. You rarely need to worry about byte order until inspecting raw bytes with `unsigned char *`.',
        ],
        code: `int a = 5;\nprintf("value = %d, address = %p, size = %zu bytes\\n", a, (void *)&a, sizeof(a));`,
      },
      cramSummary: [
        'Common sizes: `char` = 1 byte, `int` = 4 bytes, `double` = 8 bytes.',
        'Always initialize local variables (`int sum = 0;`); uninitialized boxes hold garbage.',
        '`=` stores a value; `==` compares two values.',
      ],
      primm: {
        id: 'primm-m0-c2',
        title: 'Trace Box Updates',
        predictPrompt: 'Trace `x`, `y`, and `tmp` line by line and predict the exact printed line.',
        code: `#include <stdio.h>\nint main(void) {\n    int x = 4, y = 10;\n    int tmp = x;\n    x = y - x;\n    y = tmp * 3;\n    printf("x=%d y=%d\\n", x, y);\n    return 0;\n}`,
        expectedOutput: 'x=6 y=12',
        investigatePrompt: 'Why did changing `x` on line 5 leave `tmp` untouched on line 6?',
        modifyPrompt: 'Change line 6 so `y` prints `10` using only `x` and `tmp`.',
      },
      quickCheck: {
        question: 'What sits inside `int total;` right after declaring it inside `main()`?',
        options: [
          'Always `0`',
          '`NULL`',
          'Unpredictable leftover bytes (garbage)',
          'A compile error in C11',
        ],
        correctIndex: 2,
        explanation: 'C never zeroes local stack variables automatically. Always write `int total = 0;`.',
      },
    },
    {
      id: 'm0-c3',
      moduleId: 'm0',
      title: 'Decisions, Loops & Tracing by Hand',
      estMinutes: 12,
      syllabusTopics: ['Control Flow'],
      skillGoal: 'Trace if/else, for, and while loops on paper before running code',
      prerequisites: ['Typed variables and assignment'],
      unlocks: 'Avoiding off-by-one bugs on arrays and matrices in Modules 2–6',
      whyItMatters:
        'Most loop bugs come from being off by one: running one step too many or stopping one step early. Tracing 3 rounds in a small table catches those mistakes in seconds.',
      beginnerIntro:
        'C makes choices with `if (...) { ... } else { ... }` and repeats steps with `for` or `while`. For conditions, C treats `0` as **false** and any other number (`1`, `42`, even `-3`) as **true**.',
      pythonBridge:
        'C puts conditions inside parentheses (`if (x > 0)`) and uses `{ ... }` braces instead of indentation. Spacing alone does not group lines in C.',
      walkthrough: [
        'Trace every `for` loop in three distinct phases:',
        '1. **Init (`int i = 0`)** runs exactly once before the loop begins.',
        '2. **Condition (`i < 4`)** runs **before** every round. If it evaluates to `0` (false), the loop exits immediately without running the body.',
        '3. **Step (`i++`)** runs **after** each round finishes, then jumps straight back to step 2.',
        'With `i = 0; i < 4; i++`, `i` visits `0, 1, 2, 3` (four rounds). Flipping `<` to `<=` adds a 5th round (`i = 4`), which is the classic off-by-one bug that steps past `a[3]`. Always wrap loop and `if` bodies in `{ ... }` braces — indentation alone has zero meaning to `gcc`.',
      ],
      corePoints: [
        'In C, `0` is false and every other integer (`1`, `-5`, `99`) is true.',
        'A `for (init; cond; step)` tests `cond` before each round and runs `step` after each round.',
        'Trace the first 2–3 rounds and the last round by hand to verify `<` vs `<=`.',
      ],
      codeExample: {
        caption: 'Adding even numbers from 2 to 6',
        code: `#include <stdio.h>\n\nint main(void) {\n    int sum = 0;\n    for (int i = 1; i <= 6; i++) {\n        if (i % 2 == 0) {\n            sum += i;\n        }\n    }\n    printf("sum=%d\\n", sum);\n    return 0;\n}`,
      },
      workedTrace: {
        title: 'Tracing sum and i through 4 rounds',
        code: `int sum = 0;\nfor (int i = 1; i <= 4; i++) {\n    if (i % 2 == 0) sum += i;\n}\nprintf("%d\\n", sum);`,
        steps: [
          { line: 1, code: 'int sum = 0;', state: '`sum = 0`', why: 'Starts `sum` cleanly at zero.' },
          { line: 2, code: 'Round 1: i = 1', state: '`i = 1`, `sum = 0`', why: '`1 % 2` is `1` (odd), so `sum` stays `0`.' },
          { line: 3, code: 'Round 2: i = 2', state: '`i = 2`, `sum = 2`', why: '`2 % 2 == 0` is true, so `sum` becomes `2`.' },
          { line: 3, code: 'Rounds 3–4: i = 3, 4', state: '`i = 4`, `sum = 6`', why: '`3` is skipped; `4` is added (`2 + 4 = 6`). Next `i` hits `5` and the loop stops.' },
        ],
      },
      codeFill: {
        title: 'Fill 2 Lines: Range Check and Loop Bound',
        prompt: 'Complete the loop so it prints `0 1 2 3` (4 numbers) and checks if `x` is between `1` and `10`.',
        templateLines: [
          'for (int i = 0; ___0___; i++) {',
          '    printf("%d ", i);',
          '}',
          'if (___1___) {',
          '    printf("in range\\n");',
          '}',
        ],
        blanks: [
          { id: 'b0', placeholder: 'loop condition', expected: 'i < 4', accepted: ['i < 4', 'i <= 3'] },
          { id: 'b1', placeholder: 'range condition', expected: '1 <= x && x <= 10', accepted: ['1 <= x && x <= 10', 'x >= 1 && x <= 10'] },
        ],
        hint: 'Use `i < 4` for 4 rounds (`0..3`), and combine two comparisons with `&&` instead of chaining `1 <= x <= 10`.',
        explanation: 'C evaluates `1 <= x <= 10` as `(1 <= x) <= 10`, which is always true. Always split range checks with `&&`.',
      },
      microPractice: {
        prompt: 'How many times does `"Hi"` print in this loop?',
        code: `for (int i = 0; i < 6; i += 2) {\n    printf("Hi\\n");\n}`,
        placeholder: 'Enter a number...',
        expectedAnswer: '3',
        acceptedAnswers: ['3', '3 times'],
        hint: 'List each value of `i` that passes `i < 6`: start at `0` and add `2` each round.',
        explanation: '`i` visits `0`, `2`, and `4` (3 times). When `i` reaches `6`, `6 < 6` is false and the loop stops.',
      },
      hardwareNote:
        'Each `if` or loop test turns into two processor instructions: a compare (`CMP`) followed by a jump to a different line if the test fails.',
      pitfalls: [
        'Putting a semicolon right after `for (int i = 0; i < 5; i++);` makes the loop body empty.',
        'Writing `0 <= x <= 10` does not test a range in C. Write `0 <= x && x <= 10` instead.',
      ],
      bugAnatomy: [
        {
          trap: '`if (0 <= x <= 10)`',
          whatBreaks:
            'C does not support chained math inequalities. Comparison operators (`<`, `<=`, `>`, `>=`) evaluate strictly **left to right**, so C groups this as `(0 <= x) <= 10`. Step 1: C evaluates the left comparison `0 <= x`, which produces the integer `1` (true) or `0` (false) — when `x = 999`, `(0 <= 999)` becomes `1`. Step 2: C compares that integer result against `10`: `1 <= 10` is `1` (true). Even when `x = -500`, `(0 <= -500)` is `0`, and `0 <= 10` is STILL `1` (true) — so the condition wrongly passes for EVERY integer!',
          fix: 'Split range checks into two separate comparisons joined by logical AND (`&&`): `if (0 <= x && x <= 10)`.',
        },
        {
          trap: '`for (int i = 0; i < 5; i++); printf("hi");`',
          whatBreaks:
            'A lone `;` counts as a complete empty statement in C. Placing it right after the `for (...)` header makes the loop spin 5 times doing nothing at all; once `i` reaches `5`, execution moves on and runs `printf("hi");` just once.',
          fix: 'Never put `;` immediately after `if (...)`, `for (...)`, or `while (...)` — open `{` directly instead.',
        },
      ],
      goDeeper: {
        title: 'Choosing between for, while, and do-while — plus loop scope in C99/C11',
        paragraphs: [
          'Every C loop compiles to the exact same conditional jump instructions at the CPU level, so pick the form that communicates your stopping rule most clearly:',
          'Use `for (int i = 0; i < n; i++)` when the counter has a known start, bound, and step. Declaring `int i` inside the `for` header scopes `i` strictly to that loop so it cannot accidentally leak into later code. Use `while (cond)` when you repeat until an external condition changes (like `fgets(...) != NULL` reading lines until EOF).',
          'Use `do { ... } while (cond);` (note the required trailing `;`) when the body MUST run at least once before checking `cond` — for example, counting digits of an integer `n` so that `n = 0` still counts `1` digit instead of `0`.',
        ],
        code: `/* do-while handles n == 0 cleanly without a special case */\nint digits = 0, n = 0;\ndo {\n    digits++;\n    n /= 10;\n} while (n > 0);  /* digits == 1 */`,
      },
      cramSummary: [
        '`0` is false; every other number (including negative numbers) is true.',
        'Never chain inequalities (`0 <= x <= 10`); write `0 <= x && x <= 10`.',
        'Use `{ ... }` braces and avoid stray `;` right after a loop header.',
      ],
      quickCheck: {
        question: 'In C, what does `if (-3)` evaluate to?',
        options: [
          'False, because negative numbers are false',
          'True, because every non-zero value is true',
          'A compile error because `-3` is not a boolean',
          'Undefined behavior',
        ],
        correctIndex: 1,
        explanation: 'In C, `0` is false and any non-zero number — including `-3` — is true.',
      },
    },
    {
      id: 'm0-c4',
      moduleId: 'm0',
      title: 'Splitting Code Into Small Functions',
      estMinutes: 12,
      syllabusTopics: ['Functions & Recursion'],
      skillGoal: 'Write helper functions with clear inputs, return values, and private local boxes',
      prerequisites: ['Variables, decisions, and loops'],
      unlocks: 'Writing the 4–6 separate functions tested on every VGU exam (`q1.c`)',
      whyItMatters:
        'On the VGU exam, you never write one giant `main()`. Instead, the exam asks you to implement 4–6 focused functions. Testing each small function on its own keeps bugs small and easy to spot.',
      beginnerIntro:
        'A function is a small machine with inputs and one output. You hand it input values (parameters), it works with its own private boxes (local variables), and it hands back a result with `return`.',
      pythonBridge:
        'C asks you to name the return type and every parameter type up front (`int clamp(int val, int lo, int hi)`), and calling a function sends copies of its inputs.',
      walkthrough: [
        'Read `int clamp(int val, int lo, int hi)` from left to right. The first `int` says what type comes back; `clamp` is the function name; the list inside `(...)` names the three input boxes.',
        'Parameters receive **copies** of the caller\'s values. When `main` calls `clamp(score, 0, 100)`, changing `val` inside `clamp` never touches `score` back in `main`.',
        'C reads your file from top to bottom. Put helper functions above `main`, or place a one-line header prototype at the top so `gcc` knows the function\'s types before `main` calls it.',
      ],
      corePoints: [
        'Give each helper function one clear job (such as `is_prime`, `clamp`, or `gcd`).',
        'Every branch inside a function that returns a value must hit a `return` statement.',
        'Local variables live only while their function runs and vanish on `return`.',
      ],
      codeExample: {
        caption: 'A helper function called inside a loop',
        code: `#include <stdio.h>\n\nint clamp(int val, int lo, int hi) {\n    if (val < lo) return lo;\n    if (val > hi) return hi;\n    return val;\n}\n\nint main(void) {\n    for (int i = -1; i <= 4; i++) {\n        printf("%d -> %d\\n", i, clamp(i, 0, 3));\n    }\n    return 0;\n}`,
      },
      workedTrace: {
        title: 'Tracing two calls to clamp from main',
        code: `int r1 = clamp(-2, 0, 10);\nint r2 = clamp(7, 0, 10);`,
        steps: [
          { line: 1, code: 'clamp(-2, 0, 10)', state: 'Inside clamp: `val=-2, lo=0, hi=10`', why: '`-2 < 0` is true, so `clamp` returns `0` immediately.' },
          { line: 1, code: 'int r1 = 0;', state: 'Back in main: `r1 = 0`', why: '`clamp`\'s local boxes disappear; `0` lands in `r1`.' },
          { line: 2, code: 'clamp(7, 0, 10)', state: 'Inside clamp: `val=7, lo=0, hi=10`', why: '`7` is between `0` and `10`, so `clamp` returns `7`.' },
          { line: 2, code: 'int r2 = 7;', state: 'Back in main: `r1 = 0, r2 = 7`', why: '`7` lands in `r2`.' },
        ],
      },
      codeFill: {
        title: 'Fill 2 Lines: Write a Helper Function',
        prompt: 'Complete `max2` so it returns the larger of `a` and `b`.',
        templateLines: [
          'int max2(int a, int b) {',
          '    if (___0___) return a;',
          '    ___1___',
          '}',
        ],
        blanks: [
          { id: 'b0', placeholder: 'comparison', expected: 'a > b', accepted: ['a > b', 'a >= b'] },
          { id: 'b1', placeholder: 'fallback return', expected: 'return b;', accepted: ['return b;'] },
        ],
        hint: 'Return `a` when `a > b`, otherwise return `b`.',
        explanation: 'Every branch of an `int` function must return an integer value.',
      },
      microPractice: {
        prompt: 'What does `main` print? Remember that parameters receive copies.',
        code: `void add_ten(int x) {\n    x = x + 10;\n}\nint main(void) {\n    int n = 5;\n    add_ten(n);\n    printf("%d\\n", n);\n}`,
        placeholder: 'Type printed number...',
        expectedAnswer: '5',
        hint: '`add_ten` updates its own copy `x`, not `main`\'s `n`.',
        explanation: 'C passes `int` arguments by value (copy). `x` becomes `15` inside `add_ten` and disappears on return, leaving `n` at `5`.',
      },
      hardwareNote:
        'Each function call claims a fresh slice of stack memory for its parameters and local variables, then releases it as soon as `return` runs.',
      pitfalls: [
        'Forgetting `return` on one branch of a non-`void` function returns garbage.',
        'Calling a function before declaring it above causes compile errors or warnings.',
      ],
      bugAnatomy: [
        {
          trap: 'Missing `return` in the `else` branch of an `int` function',
          whatBreaks: '`gcc -Wall` warns `control reaches end of non-void function`, and the program returns random register data.',
          fix: 'Make sure every path hits a `return` statement.',
        },
      ],
      goDeeper: {
        title: 'Two meanings of void — and why int f() differs from int f(void) in C',
        paragraphs: [
          'In `void print_line(void)`, the two `void` keywords play different roles: the return type `void` says "returns no value" (so callers cannot write `int x = print_line();`), while `(void)` inside the parameter list tells `gcc` the function accepts **strictly zero arguments**.',
          'In C11 (unlike C++), leaving empty parentheses `int f();` declares a function with an *unspecified* parameter list — meaning `gcc` will silently allow you to call `f(1, 2, 3)` by mistake! Writing `int f(void)` lets the compiler catch accidental extra arguments immediately.',
          'Notice also why prototypes matter: C compiles each file in a single top-to-bottom pass. Placing `int clamp(int val, int lo, int hi);` in a `.h` header lets `main.c` verify the exact argument count and types even though `clamp`\'s body lives in another `.c` file.',
        ],
        code: `int strict_fn(void);  /* gcc rejects strict_fn(42) */\nint loose_fn();       /* old C: allows accidental args without error */`,
      },
      cramSummary: [
        'Format: `ReturnType name(Type1 p1, Type2 p2) { ... }`.',
        'Arguments are copied; changing a parameter never changes the caller\'s variable.',
        'Define helpers above `main` or list their prototypes at the top of the file.',
      ],
      quickCheck: {
        question: 'If `void double_it(int x) { x = x * 2; }` is called with `int a = 6; double_it(a);`, what is `a` afterward?',
        options: ['`12`', '`6`', '`0`', 'Compile error'],
        correctIndex: 1,
        explanation: '`x` is only a local copy of `6`. To change `a`, either return the new `int` or pass a pointer `int *x`.',
      },
    },
  ],
};

export const MODULE_0B_PYTHON: CurriculumModule = {
  id: 'm0b',
  order: 0,
  track: 'python',
  title: 'Python → C Bridge',
  subtitle: 'Drop the 4 Python habits that silently break C code',
  lectureRef: 'Python Track · Start Here',
  bigPictureGoal: 'Retire Python assumptions (object labels, infinite ints, safe lists/strings, auto GC) before diving into pointers and labs.',
  chunks: [
    {
      id: 'm0b-c1',
      moduleId: 'm0b',
      title: 'Variables Are Memory Boxes, Not Labels',
      estMinutes: 10,
      syllabusTopics: ['Types & Overflow', 'Pointers'],
      skillGoal: 'Switch from Python object references to C fixed memory boxes',
      prerequisites: ['Python variables and functions'],
      unlocks: 'Clear pointer (`&`, `*`) and struct intuition in Modules 3–4',
      whyItMatters:
        'In Python, `a = 10` puts a label on a heap object managed for you. In C, `int a = 10;` is a raw 4-byte slot on the stack. Seeing that difference early makes pointers and `malloc` much simpler.',
      beginnerIntro:
        'Declaring `int x = 10;` reserves 4 bytes in RAM holding binary `10`. Assignment copies those bits into another box.',
      pythonBridge:
        'In Python, `x = 10; x = "hi"` moves a label to a new object. In C, `int x = 10;` locks a 4-byte integer slot permanently, and writing `int x;` without a value leaves leftover garbage inside.',
      walkthrough: [
        'Drop three Python habits right away when declaring and passing C variables:',
        '- **Assignment copies raw bytes, not references**: In Python, `b = a` on a list aliases the same list, so `b.append(9)` mutates `a`. In C, `b = a` on an `int`, `double`, or `struct` duplicates the bytes into a brand-new stack box.',
        '- **No `NameError` safety net**: Python refuses to read an unassigned name. C lets `int sum; sum += 5;` compile and quietly adds `5` to leftover stack garbage.',
        '- **Stack arrays vanish on `return`**: Python lists live on the heap, so returning a local list works. In C, `int buf[10]` lives inside the function\'s stack frame and disappears on `return`, turning `return buf;` into a dangling pointer.',
      ],
      comparisonTable: {
        caption: 'Python labels vs C memory boxes at a glance',
        headers: ['Action', 'Python behavior', 'C behavior'],
        rows: [
          ['`b = a` (mutable/struct)', 'Both names point to one heap object', 'Copies raw bytes into an independent box'],
          ['Read before init', 'Raises `NameError` / `UnboundLocalError`', 'Silently reads leftover stack garbage (UB)'],
          ['Return local array', 'Safe — list stays alive on heap', 'Dangling pointer — stack frame is popped'],
          ['Mutate caller scalar', 'Return a tuple (`x, y = swap(x, y)`)', 'Pass address (`&x`) into pointer (`int *p`)'],
        ],
      },
      corePoints: [
        'C variables are fixed-size typed memory boxes, not rebindable labels.',
        'Uninitialized local variables (`int x;`) hold garbage — never assume `0`.',
        'To edit a caller\'s variable inside a function, pass its address explicitly with `&x` and `int *p`.',
      ],
      pythonComparison: {
        title: 'Python Labels vs C Stack Boxes',
        pythonCode: `# Python: labels on heap objects\nx = 10\nx = "ten"        # rebinds label\ntotal = 0        # missing -> NameError\n\ndef make_list():\n    a = [1, 2, 3]\n    return a     # GC keeps it alive`,
        cCode: `/* C: fixed stack boxes */\nint x = 10;\n/* x = "ten";    // compile error */\nint total;       /* holds garbage */\n\nint *bad_array(void) {\n    int a[3] = {1, 2, 3};\n    return a;    /* BUG: stack freed */\n}`,
        whatPythonHid:
          'Every Python variable is a C pointer (`PyObject *`) behind the scenes. C skips that wrapper and hands you a raw stack box unless you ask for heap memory with `malloc`.',
      },
      workedTrace: {
        title: 'Value copy vs pointer alias in C',
        code: `int a = 10;\nint b = a;\nb = 99;\nint *p = &a;\n*p = 42;`,
        steps: [
          { line: 1, code: 'int a = 10;', state: '`a` (`0x1000`) = `10`', why: 'Claims 4-byte box `a` on the stack.' },
          { line: 2, code: 'int b = a;', state: '`a` = `10`, `b` (`0x1004`) = `10`', why: 'Copies `10` into a separate box `b`.' },
          { line: 3, code: 'b = 99;', state: '`a` = `10`, `b` = `99`', why: 'Editing `b` never changes `a`.' },
          { line: 4, code: 'int *p = &a;', state: '`p` = `0x1000` (points to `a`)', why: 'Creates an explicit pointer to `a`.' },
          { line: 5, code: '*p = 42;', state: '`a` = `42`, `b` = `99`', why: 'Writing `*p` changes box `a` directly.' },
        ],
      },
      hardwareNote:
        'A Python integer takes about 28 bytes on the heap (`PyLongObject`). A C `int` takes 4 raw bytes on the stack with no reference count or type header.',
      pitfalls: [
        'Assuming `int count;` starts at `0` or triggers an error — it silently uses garbage bytes.',
        'Returning a local array (`char buf[64]; return buf;`). Use `malloc` or fill a buffer passed by the caller.',
      ],
      bugAnatomy: [
        {
          trap: 'Returning a pointer to a local array (`int buf[10]; return buf;`)',
          whatBreaks: 'The stack frame disappears on `return`, so the caller reads corrupted memory or crashes.',
          fix: 'Allocate on the heap with `malloc` (caller frees it) or have the caller pass an output array.',
        },
      ],
      goDeeper: {
        title: 'How CPython actually stores x = 10 in C under the hood',
        paragraphs: [
          'Standard Python (CPython) is written in C. When you execute `x = 10` in Python, `x` is not a 4-byte integer — it is a C pointer (`PyObject *`) pointing to a heap-allocated `PyLongObject` struct containing a reference counter (`ob_refcnt`, 8B), a type pointer (`ob_type`, 8B), a digit count (`ob_size`, 8B), and the actual integer payload (at least 4B) — **28 bytes minimum**!',
          'That extra indirection is why Python lets you rebind `x = "hello"` (it just swaps the `PyObject *` pointer to a `PyUnicodeObject` and decrements the old refcount) and why Python loops over 10 million integers run 30–80× slower than C.',
          'C strips away the `PyObject` wrapper entirely. `int x = 10;` sits directly in 4 raw bytes on the stack (or inside a single CPU register like `eax`), giving zero overhead in exchange for manual types and lifetimes.',
        ],
        code: `/* Simplified view of what Python hides behind every int */\ntypedef struct {\n    long ob_refcnt;   /* 8B garbage collection counter */\n    void *ob_type;    /* 8B pointer to <class 'int'> */\n    long ob_size;     /* 8B number of big-int digits */\n    unsigned int digits[1];\n} PyLongObject;       /* ~28+ bytes vs 4 bytes for C int */`,
      },
      cramSummary: [
        'C variables are fixed-type RAM boxes, not dynamic labels.',
        'Initialize every local variable (`int sum = 0;`).',
        'Never return the address of a local stack variable or array.',
      ],
      primm: {
        id: 'primm-m0b-c1',
        title: 'Copy vs Explicit Pointer',
        predictPrompt: 'Predict `a`, `b`, and `*p` after updating copy `b` and pointer `*p`.',
        code: `#include <stdio.h>\nint main(void) {\n    int a = 5;\n    int b = a;\n    int *p = &a;\n    b = 20;\n    *p = 30;\n    printf("a=%d b=%d *p=%d\\n", a, b, *p);\n    return 0;\n}`,
        expectedOutput: 'a=30 b=20 *p=30',
        investigatePrompt: 'Which variable acted like a Python alias to `a`, and which acted as an independent copy?',
        modifyPrompt: 'Point `p` at `&b` before `*p = 30;` and predict the new output.',
      },
      quickCheck: {
        question: 'Why does returning `int arr[5]` from a C function fail even though returning `[1, 2, 3, 4, 5]` works in Python?',
        options: [
          'C functions cannot return pointers',
          'Local C arrays live on the stack, which is reclaimed as soon as the function returns',
          'C arrays can only hold `char` values',
          'Python compiles arrays into CPU registers',
        ],
        correctIndex: 1,
        explanation: 'Python allocates lists on the heap. A local C array lives on the stack and vanishes when the function returns.',
      },
    },
    {
      id: 'm0b-c2',
      moduleId: 'm0b',
      title: 'Fixed-Width Math, `/` Division & `%` Sign Rules',
      estMinutes: 10,
      syllabusTopics: ['Types & Overflow'],
      skillGoal: 'Avoid the 4 silent arithmetic bugs Python developers hit in C',
      prerequisites: ['Python arithmetic (`//`, `/`, `%`)'],
      unlocks: 'Bug-free Lab 1 (`factorial(15)`, `fib(80)`) and Mock Exam rotation (`k % 4`)',
      whyItMatters:
        'C math can look identical to Python, compile with zero warnings, and still fail half your tests. Four rules work differently: integer limits, `/`, `%` on negatives, and signed-vs-unsigned comparisons.',
      beginnerIntro:
        'C numbers have a fixed size in memory, and dividing two integers drops the decimal part.',
      pythonBridge:
        'Watch four differences from Python: `int` overflows past `2,147,483,647`, `5 / 2` is `2`, `-1 % 4` is `-1`, and `-1 < strlen("hi")` is false.',
      walkthrough: [
        'Four arithmetic rules differ silently between Python and C — all four compile cleanly without warnings:',
        '- **Fixed integer ceiling**: A 32-bit C `int` caps at `2,147,483,647`, so even `13!` (`6.22 × 10^9`) overflows silently. Use 64-bit `long` (up to `~9.2 × 10^18`) for factorials, Fibonacci, and large sums.',
        '- **Integer `/` drops decimals**: C has no `//` operator. Dividing two integers (`5 / 2`) truncates toward zero to `2`. Cast one operand *before* dividing: `(double)5 / 2` gives `2.5`.',
        '- **Negative `%` stays negative**: In Python, `-1 % 4` wraps cleanly to `3`. In C, `-1 % 4` evaluates to `-1` (which reads out of bounds in `arr[-1]`). Always wrap indices with `((k % n) + n) % n`.',
        '- **Unsigned conversion trap**: `strlen(s)` and `sizeof(...)` return unsigned `size_t`. In `-1 < strlen("abc")`, C converts `-1` to `18446744073709551615`, making `-1 < 3` evaluate to **false**.',
      ],
      comparisonTable: {
        caption: 'Four silent arithmetic differences (Python vs C)',
        headers: ['Expression', 'Python result', 'C result', 'Safe C version'],
        rows: [
          ['`5 / 2`', '`2.5`', '`2` (truncated)', '`(double)5 / 2`'],
          ['`-1 % 4`', '`3`', '`-1` (negative!)', '`((-1 % 4) + 4) % 4`'],
          ['`15!` in `int`', '`1307674368000`', 'Signed overflow (UB)', 'Use `long` (64-bit)'],
          ['`-1 < len("abc")`', '`True`', '`0` (false!)', '`idx >= 0 && (size_t)idx < strlen(s)`'],
        ],
      },
      corePoints: [
        'Use `long` whenever totals or products can pass `2 × 10^9`.',
        'Cast before dividing: `(double)sum / n`, never `(double)(sum / n)`.',
        'Wrap negative remainders with `((k % n) + n) % n`.',
        'Never compare signed `int` directly against unsigned `strlen(s)` when the `int` can be negative.',
      ],
      pythonComparison: {
        title: 'Four Silent Math Differences',
        pythonCode: `# Python\n5 / 2               # 2.5\n-1 % 4              # 3 (safe index)\n15 * 14 * ... * 1   # 1307674368000 (auto big-int)\n-1 < len("abc")     # True`,
        cCode: `/* C */\n5 / 2               /* 2 (use (double)5 / 2 for 2.5) */\n-1 % 4              /* -1 (use ((-1 % 4) + 4) % 4 -> 3) */\n/* 15! in int -> OVERFLOW! Use long */\n-1 < strlen("abc")  /* 0 (FALSE! -1 turns into SIZE_MAX) */`,
        whatPythonHid:
          'Python checks every operation for overflow, converts `/` to float, and shifts `%` to stay positive. C maps `/`, `%`, and `+` straight to single CPU instructions with no hidden checks.',
      },
      workedTrace: {
        title: 'How ((k % 4) + 4) % 4 wraps negative rotations safely',
        code: `int k = -1;\nint r1 = k % 4;\nint r2 = r1 + 4;\nint r3 = r2 % 4;`,
        steps: [
          { line: 1, code: 'int k = -1;', state: '`k = -1`', why: 'Start with a negative rotation count.' },
          { line: 2, code: 'int r1 = k % 4;', state: '`r1 = -1`', why: 'C keeps the minus sign, giving a value in `-3..3`.' },
          { line: 3, code: 'int r2 = r1 + 4;', state: '`r2 = 3`', why: 'Adding `4` shifts the range up to `1..7` (positive).' },
          { line: 4, code: 'int r3 = r2 % 4;', state: '`r3 = 3`', why: 'Final `% 4` maps everything cleanly into `0..3`.' },
        ],
      },
      codeFill: {
        title: 'Fill 2 Lines: Safe Average & Safe Wrap',
        prompt: 'Fix both lines so `avg` equals `2.5` and `idx` wraps `-1` into `0..3` (`3`).',
        templateLines: [
          'int sum = 5, n = 2, k = -1;',
          'double avg = ___0___ / n;',
          'int idx = ___1___;',
        ],
        blanks: [
          { id: 'b0', placeholder: 'float cast', expected: '(double)sum', accepted: ['(double)sum', '(double) sum'] },
          { id: 'b1', placeholder: 'non-negative mod 4', expected: '((k % 4) + 4) % 4', accepted: ['((k % 4) + 4) % 4', '(k % 4 + 4) % 4'] },
        ],
        hint: 'Cast `sum` to `(double)` before dividing, and wrap `k` with `((k % 4) + 4) % 4`.',
        explanation: 'Casting before `/` forces floating-point division (`2.5`), and adding `4` before the second `% 4` turns `-1` into `3`.',
      },
      hardwareNote:
        'CPU integer division (`IDIV`) produces both quotient and remainder in one step and truncates toward zero. C matches that hardware behavior directly.',
      pitfalls: [
        'Writing `double avg = sum / n;` truncates the fraction before assigning to `avg`.',
        'Writing `for (size_t i = n - 1; i >= 0; i--)` loops forever because unsigned `0 - 1` wraps to `SIZE_MAX`.',
      ],
      bugAnatomy: [
        {
          trap: '`int mid = (lo + hi) / 2;` on large indices',
          whatBreaks: 'If `lo + hi` exceeds `2,147,483,647`, signed overflow makes `mid` negative.',
          fix: 'Write `int mid = lo + (hi - lo) / 2;` so the sum never passes `hi`.',
        },
        {
          trap: '`if (idx < strlen(s))` when `idx` can be `-1`',
          whatBreaks: '`-1` converts to unsigned `18446744073709551615`, skipping the branch.',
          fix: 'Write `if (idx >= 0 && (size_t)idx < strlen(s))`.',
        },
      ],
      goDeeper: {
        title: 'Why signed overflow is Undefined Behavior while unsigned wraps cleanly',
        paragraphs: [
          'The C standard guarantees that unsigned types (`unsigned int`, `size_t`) wrap modulo 2^N on every architecture. Signed types (`int`, `long`) do NOT have that guarantee — signed overflow is Undefined Behavior (UB).',
          'Why does UB matter with `gcc -O2`? Because the optimizer is allowed to assume UB never occurs. If you write `if (x + 1 < x)` to detect signed overflow, `gcc -O2` can legally delete the entire `if` check as "mathematically impossible"!',
          'Always test bounds *before* the arithmetic can overflow: write `i <= n / i` instead of `i * i <= n`, write `lo + (hi - lo) / 2` instead of `(lo + hi) / 2`, or widen operands to `long` first.',
        ],
        code: `/* Safe pre-check before multiplying */\nif (b > 0 && a > INT_MAX / b) {\n    /* would overflow int */\n}`,
      },
      cramSummary: [
        '32-bit `int` maxes at ~2.14 × 10^9; use `long` (64-bit) for big totals and factorials.',
        'Cast before `/`: `(double)sum / n`. Wrap `%`: `((k % n) + n) % n`.',
        'Watch signed `int` compared against unsigned `size_t` (`strlen`, `sizeof`).',
      ],
      visualizerId: 'bits-types',
      quickCheck: {
        question: 'In C, what does `int x = 5 / 2; int y = -1 % 4;` set `x` and `y` to?',
        options: ['`x = 2.5`, `y = 3`', '`x = 2`, `y = 3`', '`x = 2`, `y = -1`', '`x = 3`, `y = -1`'],
        correctIndex: 2,
        explanation: 'Integer division gives `5 / 2 = 2`, and C remainder keeps the sign of `-1`, giving `-1`.',
      },
    },
    {
      id: 'm0b-c3',
      moduleId: 'm0b',
      title: 'Raw Arrays & `\'\\0\'` Strings',
      estMinutes: 12,
      syllabusTopics: ['Arrays & 2D', 'Strings'],
      skillGoal: 'Pass array lengths manually and handle `\'\\0\'`-terminated C strings safely',
      prerequisites: ['Python lists and strings'],
      unlocks: 'Lab 2 (`array_ops`, string helpers) and crash-free exam parsing',
      whyItMatters:
        'Python lists and strings track their own length, check bounds, and support `==` and `a[-1]`. A C array is just a bare strip of bytes in memory with none of those safeguards.',
      beginnerIntro:
        'A C array places elements side by side in RAM. A C string is a `char` array ending with the sentinel byte `\'\\0\'`.',
      pythonBridge:
        'Drop five Python habits here: pass `int n` with every array, compare strings with `strcmp(s1, s2) == 0`, allocate `strlen(s) + 1` bytes for `\'\\0\'`, never use `a[-1]`, and guard every index yourself.',
      walkthrough: [
        'Keep these three memory rules in mind whenever you move from Python lists/strings to C arrays:',
        '- **Hidden `\'\\0\'` byte in every string**: `char word[] = "cat";` occupies **4 bytes** (`\'c\'`, `\'a\'`, `\'t\'`, `\'\\0\'`), not 3. Functions like `printf("%s")`, `strlen`, and `strcmp` keep scanning RAM until they hit that zero byte.',
        '- **Functions never know array length**: Passing `nums` into `int sum(int a[], int n)` hands over only the base address `&nums[0]`. Inside `sum`, `sizeof(a)` returns `8` (the size of a pointer), not the array\'s byte length — so always pass `int n`.',
        '- **No negative indexing or bounds checks**: `a[-1]` does NOT fetch the last element; it steps 4 bytes *before* `a[0]` into neighboring stack memory. Always index the last element as `a[n - 1]`.',
      ],
      comparisonTable: {
        caption: 'Python list / str vs C array / char[]',
        headers: ['Task', 'Python', 'C equivalent'],
        rows: [
          ['Last element', '`a[-1]`', '`a[n - 1]` (never `a[-1]`)'],
          ['Length in function', '`len(a)`', 'Pass `int n` explicitly'],
          ['String equality', '`s1 == s2`', '`strcmp(s1, s2) == 0`'],
          ['Allocate string copy', '`copy = s[:]`', '`malloc(strlen(s) + 1)` + `strcpy`'],
        ],
      },
      corePoints: [
        'Always pass `(int a[], int n)` together because functions cannot read an array\'s length.',
        'Compare strings with `strcmp(s1, s2) == 0`, never `s1 == s2`.',
        'Reserve `strlen(s) + 1` bytes for any string copy so `\'\\0\'` fits.',
        'Never index with `a[-1]`; use `a[n - 1]` for the last element.',
      ],
      pythonComparison: {
        title: 'Python List & Str vs C Array & Char Buffer',
        pythonCode: `# Python\nnums = [10, 20, 30]\nlast = nums[-1]        # 30\n\ns1 = "vgu"\ns2 = "vgu"\nif s1 == s2:           # True (compares text)\n    copy = s1 + "!"    # creates new str`,
        cCode: `/* C */\nint nums[3] = {10, 20, 30};\nint last = nums[3 - 1]; /* NEVER nums[-1] */\n\nchar s1[] = "vgu", s2[] = "vgu";\nif (strcmp(s1, s2) == 0) { /* NEVER s1 == s2 */\n    char copy[16];\n    snprintf(copy, sizeof(copy), "%s!", s1);\n}`,
        whatPythonHid:
          'A Python list stores `(length, capacity, pointer)` and checks every index at runtime. C turns `nums[i]` into a single direct memory read with no bounds check.',
      },
      workedTrace: {
        title: 'What "hi" puts in RAM (3 bytes, not 2)',
        code: `char s[4] = "hi";\ns[2] = '!';\ns[3] = '\\0';\nprintf("%s (%zu)\\n", s, strlen(s));`,
        steps: [
          { line: 1, code: 'char s[4] = "hi";', state: '`s = {\'h\', \'i\', \'\\0\', \'\\0\'}`', why: 'Stores `h`, `i`, and the automatic `\'\\0\'` terminator.' },
          { line: 2, code: 's[2] = \'!\';', state: '`s = {\'h\', \'i\', \'!\', \'\\0\'}`', why: 'Replaces the old terminator at index `2` with `\'!\'`.' },
          { line: 3, code: 's[3] = \'\\0\';', state: '`s = {\'h\', \'i\', \'!\', \'\\0\'}`', why: 'Writes the closing `\'\\0\'` explicitly.' },
          { line: 4, code: 'printf(...)', state: 'Output: `hi! (3)`', why: '`strlen` counts characters before `\'\\0\'` (`3`).' },
        ],
      },
      codeFill: {
        title: 'Fill 2 Lines: Compare & Allocate a C String',
        prompt: 'Check if `cmd` equals `"QUIT"`, and allocate enough heap bytes to hold a copy of `src`.',
        templateLines: [
          'if (___0___ == 0) return 0;',
          'char *copy = malloc(___1___);',
        ],
        blanks: [
          { id: 'b0', placeholder: 'string comparison', expected: 'strcmp(cmd, "QUIT")', accepted: ['strcmp(cmd, "QUIT")', 'strcmp("QUIT", cmd)'] },
          { id: 'b1', placeholder: 'byte count', expected: 'strlen(src) + 1', accepted: ['strlen(src) + 1', 'strlen(src)+1'] },
        ],
        hint: 'Use `strcmp(cmd, "QUIT") == 0` for equality, and add `+ 1` to `strlen(src)` for `\'\\0\'`.',
        explanation: '`strcmp` returns `0` on equal strings, and `strlen(src) + 1` leaves space for the trailing null byte.',
      },
      hardwareNote:
        'Because C strings store no length field, calling `strlen(s)` inside `for (int i = 0; i < strlen(s); i++)` rescans the entire string every round — turning O(n) into O(n²). Check `s[i] != \'\\0\'` or save `size_t len = strlen(s);` once before the loop.',
      pitfalls: [
        'Writing `if (cmd == "ROTATE")` compares two memory addresses and is almost always false.',
        'Calling `malloc(strlen(s))` instead of `malloc(strlen(s) + 1)` writes `\'\\0\'` one byte past the end.',
      ],
      bugAnatomy: [
        {
          trap: '`if (cmd == "ROTATE")`',
          whatBreaks: '`cmd` sits on the stack while `"ROTATE"` sits in read-only memory, so their addresses differ.',
          fix: 'Write `if (strcmp(cmd, "ROTATE") == 0)`.',
        },
        {
          trap: '`char *s = "hello"; s[0] = \'H\';`',
          whatBreaks: 'String literals live in read-only memory, so writing to `s[0]` crashes (`SIGSEGV`).',
          fix: 'Copy into a writable array: `char s[] = "hello";`.',
        },
      ],
      goDeeper: {
        title: 'Why a[i] and *(a + i) compile to the exact same machine instruction',
        paragraphs: [
          'The C standard literally defines the bracket operator `a[i]` as syntactic sugar for `*(a + i)`: take base address `a`, add `i * sizeof(*a)` bytes, and dereference that memory slot.',
          'Because addition is commutative (`a + i == i + a`), `3[a]` is actually valid C equivalent to `a[3]`! (Never write `3[a]` in real code, of course — it just proves that brackets in C are pure address math, not an object method like Python\'s `__getitem__`.)',
          'This also explains why C has zero runtime bounds checks: the CPU simply computes one base+index load instruction (`mov eax, [rdi + rsi*4]`) in a single cycle without ever knowing where the array ends.',
        ],
        code: `int a[4] = {10, 20, 30, 40};\n/* All three evaluate to 30: */\nint x = a[2];\nint y = *(a + 2);\nint z = *(&a[0] + 2);`,
      },
      cramSummary: [
        'Pass `int n` alongside every array `int a[]` (`sizeof(a)` is `8` inside functions).',
        'Strings end with `\'\\0\'`; always allocate `strlen(s) + 1` bytes.',
        'Compare strings with `strcmp(a, b) == 0`; never use `a == b` or `a[-1]`.',
      ],
      primm: {
        id: 'primm-m0b-c3',
        title: 'Why == Fails on C Strings',
        predictPrompt: 'Both `a` and `b` hold `"exam"`. Predict the two integers printed.',
        code: `#include <stdio.h>\n#include <string.h>\nint main(void) {\n    char a[] = "exam";\n    char b[] = "exam";\n    printf("eq=%d cmp=%d\\n", a == b, strcmp(a, b) == 0);\n    return 0;\n}`,
        expectedOutput: 'eq=0 cmp=1',
        investigatePrompt: 'Why did `a == b` give `0` even though every letter matches?',
        modifyPrompt: 'Change `b` to `"exan"` and print raw `strcmp(a, b)` to see its negative result.',
      },
      quickCheck: {
        question: 'Which statement correctly checks if `char cmd[16]` equals `"SUB"`?',
        options: ['`if (cmd == "SUB")`', '`if (strcmp(cmd, "SUB") == 0)`', '`if (strcmp(cmd, "SUB"))`', '`if (cmd.equals("SUB"))`'],
        correctIndex: 1,
        explanation: '`strcmp` returns `0` when strings match. Writing `if (strcmp(cmd, "SUB"))` is true only when they differ.',
      },
    },
    {
      id: 'm0b-c4',
      moduleId: 'm0b',
      title: 'Manual Heap Memory & `scanf` Addresses',
      estMinutes: 12,
      syllabusTopics: ['Dynamic Memory', 'I/O & Parsing', 'Pointers'],
      skillGoal: 'Translate Python `input()`, resizable lists, and garbage collection into `scanf`, `malloc`, and `free`',
      prerequisites: ['Variables as boxes and raw arrays'],
      unlocks: 'Heap matrices, structs, linked lists, and file reading in Modules 3–4',
      whyItMatters:
        'Python manages input parsing, list resizing, and cleanup automatically. In C, you pass `&x` to `scanf`, request dynamic arrays with `malloc` or `calloc`, and release every allocation yourself with `free`.',
      beginnerIntro:
        'When an array size is only known while the program runs, C requests heap memory with `malloc` or `calloc` and returns it later with `free`.',
      pythonBridge:
        'Python\'s `n = int(input())` returns a value and `arr = [0] * n` frees itself later. In C, `scanf("%d", &n)` needs the address `&n`, `calloc(n, sizeof(int))` claims `n` zeroed ints on the heap, and you must call `free(arr)` before exiting.',
      walkthrough: [
        'Every time you replace Python `input()`, dynamic lists, and garbage collection with C, follow three steps:',
        '1. **Pass `&x` to `scanf` and check its return count**: Because C passes values by copy, `scanf("%d", n)` cannot store into `n`. Pass `&n` and check `if (scanf("%d", &n) != 1) return 1;` so malformed input never leaves garbage in `n`.',
        '2. **Multiply count by `sizeof(*arr)` on the heap**: Request runtime-sized arrays with `int *arr = calloc((size_t)n, sizeof(*arr));` and check `if (!arr) return 1;`. Forgetting `sizeof(*arr)` allocates `n` bytes instead of `n` integers.',
        '3. **Free on every exit path**: Every `malloc` or `calloc` needs one matching `free(arr)` — not only at the bottom of the function, but also before every early error `return` inside loops or guards.',
      ],
      comparisonTable: {
        caption: 'Input & dynamic memory lifecycle (Python vs C)',
        headers: ['Step', 'Python', 'C'],
        rows: [
          ['Read int', '`n = int(input())`', '`if (scanf("%d", &n) != 1) return 1;`'],
          ['Zeroed array of size `n`', '`arr = [0] * n`', '`int *arr = calloc((size_t)n, sizeof(*arr));`'],
          ['Out-of-memory check', 'Raises `MemoryError`', '`if (!arr) return 1;`'],
          ['Cleanup on normal or error exit', 'Automatic GC', '`free(arr);` on EVERY exit path'],
        ],
      },
      corePoints: [
        'Pass `&x` to `scanf` for scalars (`int`, `double`, `char`) and check the returned item count.',
        'Allocate dynamic arrays with `calloc((size_t)n, sizeof(*arr))` or `malloc((size_t)n * sizeof(*arr))` and check for `NULL`.',
        'Call `free()` on every path — both normal returns and early error returns.',
      ],
      pythonComparison: {
        title: '6 Lines of Python Translated to Leak-Free C',
        pythonCode: `# Python\nn = int(input())\narr = [0] * n\nfor i in range(n):\n    arr[i] = int(input())\nprint(sum(arr))\n# GC frees arr automatically`,
        cCode: `/* C (leak-free equivalent) */\nint n = 0;\nif (scanf("%d", &n) != 1 || n <= 0) return 1;\nint *arr = calloc((size_t)n, sizeof(*arr));\nif (!arr) return 1;\nlong total = 0;\nfor (int i = 0; i < n; i++) {\n    if (scanf("%d", &arr[i]) != 1) { free(arr); return 1; }\n    total += arr[i];\n}\nprintf("%ld\\n", total);\nfree(arr);`,
        whatPythonHid:
          'Look at the early return inside the loop: if the 3rd `scanf` fails, you must call `free(arr)` before returning. Python cleans up on exceptions automatically; C does not.',
      },
      workedTrace: {
        title: 'Tracking heap memory across normal and error paths',
        code: `int *a = malloc(4 * sizeof(*a));\nif (!a) return -1;\nif (bad_input) { free(a); return -1; }\n/* use a */\nfree(a);\na = NULL;`,
        steps: [
          { line: 1, code: 'malloc(4 * sizeof(*a))', state: 'Heap: `16B` live', why: 'Reserves 4 `int` slots (`4 * 4 = 16` bytes) on the heap.' },
          { line: 2, code: 'if (!a) return -1;', state: 'Checked non-NULL', why: 'If allocation failed, nothing needs to be freed.' },
          { line: 3, code: 'if (bad_input) { free(a); ... }', state: 'Error exit: `0B` leaked', why: 'Frees `a` before leaving early.' },
          { line: 5, code: 'free(a); a = NULL;', state: 'Normal exit: `0B` leaked', why: 'Releases the block and clears `a` so it cannot be reused by mistake.' },
        ],
      },
      hardwareNote:
        'Python\'s `list.append()` stays fast because CPython keeps a `size` and `capacity` in C and calls `realloc()` to double capacity when full — the same pattern you will write in Lab 3.',
      pitfalls: [
        'Forgetting `&` in `scanf("%d", n)` treats `n`\'s value as an address and crashes immediately.',
        'Forgetting `free(arr)` before an early `return NULL;` leaks memory on invalid-input tests.',
      ],
      bugAnatomy: [
        {
          trap: '`int *a = malloc(n);` (missing `* sizeof(*a)`)',
          whatBreaks: 'Allocates `n` bytes instead of `n` integers (4 times too small), causing a heap buffer overflow.',
          fix: 'Multiply by element size: `malloc((size_t)n * sizeof(*a))` or use `calloc((size_t)n, sizeof(*a))`.',
        },
        {
          trap: 'Skipping `free(arr)` on an early error return',
          whatBreaks: 'Normal tests pass, but malformed-input tests fail the leak check.',
          fix: 'Inspect every `return` statement inside functions that call `malloc`, `calloc`, or `fopen`.',
        },
      ],
      goDeeper: {
        title: 'How to pace Modules 1–6 — and how Valgrind spots leaked bytes',
        paragraphs: [
          'In Modules 1 and 2, basic control-flow lessons carry a **Fast-Track** note so you can jump straight to the Python ↔ C diff, exam traps, and Quick Check without re-learning loops from scratch.',
          'Spend 70% of your study hours on Modules 3–6: pointers (`&`, `*`), `int **` dynamic matrices, `realloc`/`memmove`, structs, `Node **` linked lists, and timed mock exams in Exam Arena.',
          'When VGU graders run `valgrind --leak-check=full ./q1`, Valgrind intercepts every `malloc`, `calloc`, `realloc`, and `free` call. At exit, it expects `All heap blocks were freed -- no leaks are possible` and `0 errors from 0 contexts`. Practicing with `-fsanitize=address` in our terminal catches the exact same leaks and out-of-bounds reads immediately.',
        ],
        code: `/* Compile with AddressSanitizer in C Studio terminal */\ngcc -Wall -Wextra -g -fsanitize=address main.c q1.c -o q1 && ./q1`,
      },
      cramSummary: [
        '`scanf("%d", &x)` needs `&` and a return-count check (`== 1`).',
        'Allocate with `calloc((size_t)n, sizeof(*p))` or `malloc((size_t)n * sizeof(*p))` and check for `NULL`.',
        'Match every heap allocation with `free()` on both normal and error exits.',
      ],
      visualizerId: 'memory-pointers',
      quickCheck: {
        question: 'You write `int *p = malloc(10);` hoping to store 10 `int` values on 64-bit Linux. What happens?',
        options: [
          'It allocates 10 `int`s (40 bytes) safely',
          'It allocates only 10 bytes (room for 2.5 `int`s), overflowing the heap when you write `p[3]..p[9]`',
          'It allocates 10 pointers (80 bytes)',
          'Compile error because `malloc` requires `sizeof`',
        ],
        correctIndex: 1,
        explanation: '`malloc` counts bytes, not elements. Write `malloc(10 * sizeof(*p))` (40 bytes).',
      },
    },
  ],
};
