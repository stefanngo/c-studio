import type { LessonEnrichment } from './curriculumEnrichA';

/** Plain-English stepped lesson content for Modules 4, 5, and 6 */
export const CURRICULUM_ENRICH_B: Record<string, LessonEnrichment> = {
  'm4-c1': {
    skillGoal: 'Parse lines safely with fgets + sscanf and avoid newline and buffer bugs',
    prerequisites: ['C strings (`\'\\0\'`) and pointers (`&`)'],
    unlocks: 'Reading commands in `main.c` (`ROTATE`, `SUB`, `REMOVE`) and `lab03_io.c`',
    whyItMatters:
      'Many C crashes happen during input parsing before the algorithm even runs. Mixing `scanf` with `fgets` leaves stray `\'\\n\'` characters in `stdin`, and skipping `sscanf` return checks lets bad input become garbage.',
    walkthrough: [
      'Use two clean steps for line input: first read one whole line into a fixed buffer with `fgets(line, sizeof(line), in)`, then extract fields with `sscanf(line, "%15s %d %d", cmd, &a, &b)`.',
      '`fgets` keeps the trailing `\'\\n\'` inside `line`; strip it with `line[strcspn(line, "\\r\\n")] = \'\\0\';`. Always check `sscanf`\'s return value (`if (got != 3)`) before trusting `a` and `b`.',
      'Put a width cap like `%15s` for `char cmd[16]` so long inputs stop at 15 characters and leave room for `\'\\0\'`.',
    ],
    workedTrace: {
      title: 'Parsing "SUB 1 2 3 4\\n" with fgets and sscanf',
      code: `char line[64], cmd[16];\nint r1 = 0, c1 = 0;\nfgets(line, sizeof(line), stdin);\nint got = sscanf(line, "%15s %d %d", cmd, &r1, &c1);`,
      steps: [
        { line: 3, code: 'fgets(...)', state: '`line = "SUB 1 2 3 4\\n"`', why: 'Reads up to 63 chars + `\'\\0\'` and consumes the newline.' },
        { line: 4, code: 'sscanf(...)', state: '`got = 3`, `cmd = "SUB"`, `r1 = 1`, `c1 = 2`', why: 'Returns `3` so we know all 3 fields parsed cleanly.' },
      ],
    },
    pythonComparison: {
      title: 'Python input().split() vs C fgets + sscanf',
      pythonCode: `# Python: strips newline, arbitrary length\nparts = input().split()\ncmd, a, b = parts[0], int(parts[1]), int(parts[2])`,
      cCode: `/* C: bounded buffer + return-count check */\nchar line[128], cmd[16];\nint a = 0, b = 0;\nif (fgets(line, sizeof(line), stdin) &&\n    sscanf(line, "%15s %d %d", cmd, &a, &b) == 3) { ... }`,
      whatPythonHid:
        'Python hides `stdin` buffering and auto-resizes strings. C exposes the raw byte stream, so leaving `\'\\n\'` behind with `scanf("%d")` causes the next `fgets` to read an empty line.',
    },
    codeFill: {
      title: 'Fill 2 Lines: Strip Newline & Safe Width Cap',
      prompt: 'Strip the trailing newline from `line`, then parse up to 15 chars into `char cmd[16]` plus one `int`.',
      templateLines: [
        'char line[128], cmd[16];',
        'int k = 0;',
        'line[___0___(line, "\\r\\n")] = \'\\0\';',
        'if (sscanf(line, "___1___ %d", cmd, &k) == 2) { /* ok */ }',
      ],
      blanks: [
        { id: 'b0', placeholder: 'index helper', expected: 'strcspn', accepted: ['strcspn'] },
        { id: 'b1', placeholder: 'bounded format', expected: '%15s', accepted: ['%15s'] },
      ],
      hint: '`strcspn(line, "\\r\\n")` finds the index of the first newline, and `%15s` leaves 1 byte for `\'\\0\'` inside `cmd[16]`.',
      explanation: '`strcspn` safely strips both Unix `\\n` and Windows `\\r\\n`, and `%15s` prevents overflowing `cmd[16]`.',
    },
    bugAnatomy: [
      {
        trap: '`scanf("%d", &n); fgets(name, sizeof(name), stdin);`',
        whatBreaks: '`scanf` leaves `\'\\n\'` in `stdin`, so `fgets` immediately reads `""` and skips `name`.',
        fix: 'Read every line with `fgets`, then parse `n` using `sscanf(line, "%d", &n)`.',
      },
      {
        trap: '`scanf("%d", x)` (missing `&` on scalar `x`)',
        whatBreaks: 'Treats `x`\'s integer value as a memory address and crashes (`SIGSEGV`).',
        fix: 'Pass `&x` for scalars (`int`, `double`, `char`) and plain `buf` (no `&`) for `char buf[]` with `%s`.',
      },
    ],
    goDeeper: {
      title: 'Why snprintf beats sprintf — and how snprintf detects truncation',
      paragraphs: [
        '`sprintf(buf, "%s:%d", name, id)` has no idea how big `buf` is: if `name` is longer than expected, it silently smashes the stack frame (a classic buffer-overflow vulnerability). `snprintf(buf, sizeof(buf), ...)` guarantees it writes at most `sizeof(buf) - 1` characters and ALWAYS places `\'\\0\'` at the end.',
        'Better yet, `snprintf` returns the number of characters it *wanted* to write (excluding `\'\\0\'`). Checking `int n = snprintf(buf, sizeof(buf), ...); if (n < 0 || (size_t)n >= sizeof(buf))` tells you immediately if truncation happened — or even lets you compute the exact heap size with `snprintf(NULL, 0, ...)` before calling `malloc(n + 1)`!',
      ],
      code: `/* Exact dynamic string formatting with zero guesswork */\nint need = snprintf(NULL, 0, "%s (%d)", name, score);\nchar *msg = malloc((size_t)need + 1);\nif (msg) snprintf(msg, (size_t)need + 1, "%s (%d)", name, score);`,
    },
    cramSummary: [
      'Use `fgets` + `sscanf` instead of mixing `scanf` and `fgets`.',
      'Check `scanf`/`fscanf`/`sscanf` return counts against the expected field count.',
      'Cap string widths (`%15s` for `char buf[16]`) and strip newlines with `strcspn(line, "\\r\\n")`.',
    ],
  },
  'm4-c2': {
    skillGoal: 'Open text files, loop on read calls cleanly, and close every FILE * handle',
    prerequisites: ['`fgets` / `sscanf` and heap cleanup'],
    unlocks: 'Lab 3C (`lab03_io.c`) and `FILE *in` readers on exams',
    whyItMatters:
      'Exam functions like `matrix_read(FILE *in)` read from a `FILE *` stream (either `stdin` or a file from `fopen`). Looping with `while (!feof(f))` silently reads the last line twice and breaks row counts.',
    walkthrough: [
      'Open a file with `FILE *f = fopen(path, "r");` and check `if (!f) return NULL;` right away. Passing `NULL` to `fgets` or `fclose` crashes immediately.',
      'Loop directly on the read call: `while (fgets(line, sizeof(line), f) != NULL)` or `while (fscanf(f, "%d", &x) == 1)`. Never use `while (!feof(f))`, because `feof(f)` turns true only *after* a read has already failed past the end.',
      'Call `fclose(f)` on every exit path — normal returns and early error returns — so neither the OS file handle nor its 4 KB `libc` buffer leaks.',
    ],
    workedTrace: {
      title: 'Why while (fscanf(...) == 1) stops cleanly at EOF',
      code: `/* File contains: "10 20" */\nint x = 0;\nwhile (fscanf(f, "%d", &x) == 1) {\n    printf("%d ", x);\n}`,
      steps: [
        { line: 3, code: 'Read 1: `fscanf` reads `10`', state: 'returns `1`, `x = 10`', why: 'Prints `10`.' },
        { line: 3, code: 'Read 2: `fscanf` reads `20`', state: 'returns `1`, `x = 20`', why: 'Prints `20`. Note that EOF is not flagged yet.' },
        { line: 3, code: 'Read 3: hits EOF', state: 'returns `EOF (-1)` != `1`', why: 'Exits cleanly (`while (!feof)` would enter a 3rd time and reuse `x = 20`).' },
      ],
    },
    pythonComparison: {
      title: 'Python with open(...) vs C fopen + Manual fclose',
      pythonCode: `# Python closes automatically even on early return\nwith open("18_em_1.txt") as f:\n    for line in f:\n        process(line)`,
      cCode: `/* C: check NULL, loop on fgets, fclose on every exit */\nFILE *f = fopen("18_em_1.txt", "r");\nif (!f) return -1;\nchar line[256];\nwhile (fgets(line, sizeof(line), f) != NULL) {\n    if (!process(line)) { fclose(f); return -1; }\n}\nfclose(f);`,
      whatPythonHid:
        'Python\'s `with` block runs `f.close()` automatically on exit or error. In C, returning early inside a file loop without `fclose(f)` leaks both the file descriptor and its heap buffer.',
    },
    microPractice: {
      prompt: 'A file has 3 lines. What final value does `count` get in `while (!feof(f)) { fgets(buf, sizeof(buf), f); count++; }`?',
      placeholder: 'Enter number...',
      expectedAnswer: '4',
      acceptedAnswers: ['4', 'counts 4', '4 lines', 'runs 4 times', 'off by one'],
      hint: '`feof(f)` stays false right after line 3, so the loop enters a 4th time before `fgets` returns `NULL`.',
      explanation: '`count` becomes `4` instead of `3`. Always write `while (fgets(buf, sizeof(buf), f) != NULL) { count++; }`.',
    },
    bugAnatomy: [
      {
        trap: 'Calling `fclose(f)` when `f == NULL`',
        whatBreaks: 'Unlike `free(NULL)` (which is safe), `fclose(NULL)` is Undefined Behavior and crashes.',
        fix: 'Return right away if `!f` so `fclose` runs only on open handles.',
      },
    ],
    goDeeper: {
      title: 'Command-line arguments (argc, argv) & safe integer parsing with strtol',
      paragraphs: [
        'Running `./prog input.txt 42` passes `argc == 3` and `argv = {"./prog", "input.txt", "42", NULL}` into `int main(int argc, char *argv[])`. Always guard `if (argc < 3)` before touching `argv[2]` so missing arguments never dereference `NULL`.',
        'Why prefer `strtol` over `atoi` when parsing user or exam input? `atoi("abc")` silently returns `0` — identical to `atoi("0")` — and overflows silently on huge numbers. `strtol(arg, &end, 10)` sets `end` to the first unparsed character so you can verify `*end == \'\\0\' && end != arg` and detect bad tokens reliably.',
      ],
      code: `char *end = NULL;\nlong val = strtol(argv[2], &end, 10);\nif (end == argv[2] || *end != '\\0') {\n    fprintf(stderr, "Invalid integer: %s\\n", argv[2]);\n    return 1;\n}`,
    },
    cramSummary: [
      'Check `if (!f)` after `fopen`; never call `fclose(NULL)`.',
      'Loop on `fgets(...) != NULL` or `fscanf(...) == k`, never `while (!feof(f))`.',
      'Call `fclose(f)` on both normal and error exits.',
    ],
  },
  'm4-c3': {
    skillGoal: 'Use struct values (.) and pointers (->) cleanly and avoid alignment padding traps',
    prerequisites: ['Data types (`sizeof`) and pointers'],
    unlocks: 'Lab 4 (`Student`), `Matrix`, linked lists (`Node`), and trees (`TreeNode`)',
    whyItMatters:
      'Every larger C program groups fields into a `struct`. Knowing when to use `.` vs `->` — and why reordering three fields can cut memory use by a third — helps on both Lab 4 and hardware questions.',
    walkthrough: [
      'A `struct` places fields in sequence in RAM. Use a dot on a struct value (`s.gpa`), and an arrow on a struct pointer (`p->gpa`, shorthand for `(*p).gpa`).',
      'Passing a 64-byte `Student` by value copies all 64 bytes on every call. Passing `const Student *s` copies only an 8-byte pointer while blocking accidental edits.',
      'CPUs read 4-byte `int`s fastest at offsets divisible by 4, and 8-byte `double`s or pointers at offsets divisible by 8. The compiler inserts hidden **padding bytes** to align each field. Ordering fields from largest to smallest shrinks that wasted space.',
    ],
    workedTrace: {
      title: 'Why { char a; double b; char c; } takes 24 bytes instead of 10',
      code: `struct Bad  { char a; double b; char c; }; /* 24B */\nstruct Good { double b; char a; char c; }; /* 16B */`,
      steps: [
        { line: 1, code: 'Bad: `char a` at byte 0', state: 'Byte `0` used; bytes `1..7` padding', why: '`double b` requires 8-byte alignment, so it starts at byte `8`.' },
        { line: 1, code: 'Bad: `b` (8..15), `c` (16)', state: 'Bytes `17..23` trailing padding → 24B', why: 'Total struct size rounds up to a multiple of `8`.' },
        { line: 2, code: 'Good: `b` (0..7), `a` (8), `c` (9)', state: 'Bytes `10..15` trailing padding → 16B', why: 'Saves 8 bytes per struct (8 MB across 1 million records).' },
      ],
    },
    pythonComparison: {
      title: 'Python @dataclass vs C struct',
      pythonCode: `# Python: heap object with class link and methods\n@dataclass\nclass Student:\n    id: int; gpa: float`,
      cCode: `/* C: flat bytes only, no methods inside struct */\ntypedef struct {\n    int id;\n    float gpa;\n} Student; /* 8 bytes total */`,
      whatPythonHid:
        'A Python instance carries a class pointer, reference count, and attribute storage (56–150+ bytes). A C `struct` holds only its fields plus alignment padding.',
    },
    bugAnatomy: [
      {
        trap: 'Comparing two structs with `memcmp(&s1, &s2, sizeof(Student)) == 0`',
        whatBreaks: 'Hidden padding bytes can hold random stack garbage, making identical structs compare unequal.',
        fix: 'Compare fields explicitly (`s1.id == s2.id && s1.gpa == s2.gpa`), or zero-init structs with `Student s = {0};`.',
      },
      {
        trap: 'Writing `p.rows` on `Matrix *p` (or `s->gpa` on value `Student s`)',
        whatBreaks: 'Compile error: `.` works on struct values, `->` works on struct pointers.',
        fix: 'Check whether the variable is a pointer (`->`) or a direct value (`.`).',
      },
    ],
    goDeeper: {
      title: 'Inspecting exact alignment & offsets with offsetof and _Alignof',
      paragraphs: [
        'Every C type has a natural alignment requirement equal to its width on x86-64 (`char` = 1, `short` = 2, `int` = 4, `double` / pointers = 8). The compiler follows two strict rules when laying out a `struct`: (1) every field starts at an offset divisible by its own alignment, and (2) the total `sizeof(struct)` rounds up to a multiple of its largest field alignment so arrays `Student arr[100]` keep every element aligned.',
        'Include `<stddef.h>` and print `offsetof(struct Bad, b)` to verify the exact byte gaps GCC inserted. Ordering fields from largest (`double`, pointers) down to smallest (`int`, `short`, `char`) eliminates internal gaps without sacrificing CPU speed.',
      ],
      code: `#include <stddef.h>\nprintf("a@%zu  b@%zu  c@%zu  total=%zu\\n",\n       offsetof(struct Bad, a), offsetof(struct Bad, b),\n       offsetof(struct Bad, c), sizeof(struct Bad));\n/* Output: a@0  b@8  c@16  total=24 */`,
    },
    cramSummary: [
      'Use `s.field` on struct values and `p->field` on struct pointers.',
      'Pass large structs as `const MyStruct *p` (8-byte pointer, read-only).',
      'Order fields largest to smallest to reduce padding; never `memcmp` padded structs.',
    ],
  },
  'm4-c4': {
    skillGoal: 'Insert, delete, reverse, and free linked lists safely with Node **',
    prerequisites: ['Structs, heap `malloc`/`free`, and double pointers'],
    unlocks: 'Lab 4 (`StudentNode` list) and Step-Up Exam E3 (Linked List Ledger)',
    whyItMatters:
      'Linked lists test pointer rewiring, `->`, and zero-leak freeing all at once. Using `Node **pp` handles head, middle, and tail deletions with one clean loop and no special head case.',
    walkthrough: [
      'Each node holds `data` and `struct Node *next` (or `NULL` at the tail). Order matters: overwriting `cur->next` or calling `free(cur)` before saving `Node *nx = cur->next;` loses the rest of the list.',
      'Standard deletion feels messy because removing the **head** changes `head`, while removing another node changes `prev->next`.',
      'Using `Node **pp = &head;` removes that special case: `pp` points to the pointer slot holding the current node. Advance with `pp = &(*pp)->next;`. When `*pp` matches, `*pp = victim->next; free(victim);` works identically for head, middle, and tail.',
    ],
    workedTrace: {
      title: 'Deleting head node 10 from 10 → 20 → NULL using Node **pp',
      code: `Node **pp = &head;\nwhile (*pp != NULL) {\n    if ((*pp)->val == 10) {\n        Node *victim = *pp;\n        *pp = victim->next;\n        free(victim);\n        break;\n    }\n    pp = &(*pp)->next;\n}`,
      steps: [
        { line: 1, code: 'Node **pp = &head;', state: '`pp` holds `&head`; `*pp` is `Node(10)`', why: '`pp` points directly at the `head` pointer variable.' },
        { line: 4, code: 'Node *victim = *pp;', state: '`victim = Node(10)`', why: 'Saves `Node(10)` so we can free it after unlinking.' },
        { line: 5, code: '*pp = victim->next;', state: '`head` now points to `Node(20)`', why: 'Writing `*pp` updates `head` directly with no `if (prev == NULL)`.' },
        { line: 6, code: 'free(victim);', state: '`Node(10)` freed; list is `20 → NULL`', why: 'No memory leak and no use-after-free.' },
      ],
    },
    pythonComparison: {
      title: 'Python list.remove() vs C Node ** Unlinking',
      pythonCode: `# Python: dynamic array shifts later items left\nitems = [10, 20, 30]\nitems.remove(10)  # [20, 30]`,
      cCode: `/* C linked list: O(1) pointer splice, no shifting */\nNode *victim = *pp;\n*pp = victim->next;\nfree(victim);`,
      whatPythonHid:
        'Python\'s `list` is a contiguous array, so deleting index 0 shifts `N` items. A linked list updates one pointer in `O(1)` once positioned, at the cost of manual `malloc` and `free` per node.',
    },
    codeFill: {
      title: 'Fill 2 Lines: Free a Linked List Without Use-After-Free',
      prompt: 'Save the next node before freeing `cur`, then move `cur` forward.',
      templateLines: [
        'void list_free(Node *head) {',
        '    Node *cur = head;',
        '    while (cur != NULL) {',
        '        Node *nx = ___0___;',
        '        free(cur);',
        '        cur = ___1___;',
        '    }',
        '}',
      ],
      blanks: [
        { id: 'b0', placeholder: 'next link', expected: 'cur->next', accepted: ['cur->next'] },
        { id: 'b1', placeholder: 'saved pointer', expected: 'nx', accepted: ['nx'] },
      ],
      hint: 'Store `cur->next` in `nx` BEFORE `free(cur);`, then set `cur = nx;`.',
      explanation: 'Reading `cur->next` after `free(cur)` is a Use-After-Free bug. Saving `nx` first avoids touching freed memory.',
    },
    bugAnatomy: [
      {
        trap: '`for (Node *p = head; p; p = p->next) free(p);`',
        whatBreaks: 'The update step `p = p->next` reads memory inside `p` after `free(p)` already released it (Use-After-Free).',
        fix: 'Save `Node *nx = p->next;` before `free(p);` inside a `while (p)` loop.',
      },
      {
        trap: 'Reversing a list without saving `nx = cur->next` first',
        whatBreaks: 'Setting `cur->next = prev` erases your only link to the rest of the list.',
        fix: 'Follow the exact 4-step order: `nx = cur->next; cur->next = prev; prev = cur; cur = nx;`.',
      },
    ],
    goDeeper: {
      title: 'Deleting ALL matching nodes with Node **pp (why advancing unconditionally skips adjacent matches)',
      paragraphs: [
        'Suppose your list is `5 → 5 → 9 → NULL` and you want to delete **every** `5`. When `*pp` points to the first `5` and you run `*pp = victim->next; free(victim);`, `*pp` IMMEDIATELY points to the second `5`!',
        'If you then run `pp = &(*pp)->next;` unconditionally at the bottom of the loop, you jump right over the second `5` and leave it behind! Putting `pp = &(*pp)->next;` inside the `else` branch handles consecutive duplicates, head matches, and all-matching lists cleanly in 8 lines.',
      ],
      code: `void remove_all(Node **head, int target) {\n    Node **pp = head;\n    while (*pp != NULL) {\n        if ((*pp)->val == target) {\n            Node *victim = *pp;\n            *pp = victim->next;\n            free(victim);\n        } else {\n            pp = &(*pp)->next; /* advance ONLY when not deleted */\n        }\n    }\n}`,
    },
    cramSummary: [
      'Test four list cases: empty (`NULL`), 1 node, head, and tail.',
      'Free safely by saving `Node *nx = p->next;` before `free(p)`.',
      '`Node **pp = &head;` handles head, middle, and tail removal identically.',
    ],
  },
  'm4-c5': {
    skillGoal: 'Traverse, validate with ancestor bounds, and post-order free Binary Search Trees',
    prerequisites: ['Recursion and heap structs'],
    unlocks: 'Exam E6 (Recursive BST & Grid Explorer) and tree exercises',
    whyItMatters:
      'BSTs combine recursion with heap pointers. Two common bugs trip up students: freeing `root` before its children (Use-After-Free), and checking only direct children when validating a BST.',
    walkthrough: [
      'A BST invariant applies to entire subtrees: every key under `root->left` is `< root->val`, and every key under `root->right` is `> root->val`.',
      'Each recursive order fits a different task:\n- **In-order (`Left → Self → Right`)**: visits keys in sorted order.\n- **Pre-order (`Self → Left → Right`)**: visits the parent first (useful for copying).\n- **Post-order (`Left → Right → Self`)**: visits children first and parent last — required for `bst_free(root)` so `root->left` and `root->right` stay valid while you read them.',
      'To delete a node with two children, replace its value with its in-order successor (the leftmost node of `root->right`), then delete that successor from `root->right`.',
    ],
    workedTrace: {
      title: 'How post-order bst_free avoids Use-After-Free on 10 → (5, 15)',
      code: `void bst_free(TreeNode *r) {\n    if (!r) return;\n    bst_free(r->left);\n    bst_free(r->right);\n    free(r);\n}`,
      steps: [
        { line: 3, code: 'bst_free(10->left)', state: 'Visits and frees `5`', why: '`10` is still alive while reading `10->left`.' },
        { line: 4, code: 'bst_free(10->right)', state: 'Visits and frees `15`', why: '`10` is still alive while reading `10->right`.' },
        { line: 5, code: 'free(10)', state: 'All 3 nodes freed, 0 UAF', why: 'Both children are already gone, so freeing `10` is safe.' },
      ],
    },
    pythonComparison: {
      title: 'Python root = None vs C Post-Order bst_free',
      pythonCode: `# Python: dropping the root lets GC free the tree\nroot = None`,
      cCode: `/* C: setting root = NULL leaks every node; post-order free first */\nbst_free(root);\nroot = NULL;`,
      whatPythonHid:
        'Setting `root = None` in Python drops reference counts and cleans up every child automatically. In C, `root = NULL` orphans every node on the heap.',
    },
    bugAnatomy: [
      {
        trap: '`free(r); bst_free(r->left); bst_free(r->right);` (pre-order free)',
        whatBreaks: 'Reads `r->left` and `r->right` after `free(r)` — immediate Use-After-Free.',
        fix: 'Put `free(r);` last (post-order).',
      },
      {
        trap: 'Checking only `r->left->val < r->val && r->right->val > r->val`',
        whatBreaks: 'Accepts an invalid tree where root is `10`, left child is `5`, and `5`\'s right child is `12` (`12 > 10`).',
        fix: 'Pass `(lo, hi)` bounds down: `is_bst(r->left, lo, r->val)` and `is_bst(r->right, r->val, hi)`.',
      },
    ],
    goDeeper: {
      title: 'Handling INT_MIN and INT_MAX in BST validation — plus balanced vs skewed height',
      paragraphs: [
        'If a BST can store `INT_MIN` (`-2147483648`) or `INT_MAX` (`2147483647`), initializing `lo = INT_MIN, hi = INT_MAX` with strict `r->val <= lo || r->val >= hi` wrongly rejects valid nodes holding `INT_MIN` or `INT_MAX`! Two clean fixes exist: pass wider `long` bounds (`LONG_MIN`, `LONG_MAX`), OR pass `const TreeNode *lo_node, const TreeNode *hi_node` starting at `(NULL, NULL)`.',
        'Watch worst-case shape too: inserting already-sorted keys `1, 2, 3, ..., N` into a plain BST creates a linked list of height `N`, turning search/insert from `O(log N)` into `O(N)` — and recursive `bst_free` into depth `N` stack frames.',
      ],
      code: `int is_bst(const TreeNode *r, const TreeNode *lo, const TreeNode *hi) {\n    if (!r) return 1;\n    if ((lo && r->val <= lo->val) || (hi && r->val >= hi->val)) return 0;\n    return is_bst(r->left, lo, r) && is_bst(r->right, r, hi);\n}`,
    },
    cramSummary: [
      'In-order (`L, N, R`) = sorted order; Post-order (`L, R, N`) = safe `bst_free`.',
      'Validate BSTs with ancestor `(lo, hi)` bounds, not just direct children.',
      '2-child delete = copy leftmost node of right subtree, then delete that successor.',
    ],
  },
  'm5-c1': {
    skillGoal: 'Write clean function-pointer typedefs and bug-free qsort comparators',
    prerequisites: ['Pointers and `const void *`'],
    unlocks: 'Lab 4 `sort_students`, generic `reduce`/`map`, and Exam E2/E4 sorting',
    whyItMatters:
      'Writing a `qsort` comparator cleanly earns fast exam marks, whereas `return x->gpa - y->gpa;` truncates `0.4` to `0` and leaves structs unsorted.',
    walkthrough: [
      'A function\'s name decays to its code address. Defining `typedef int (*BinOp)(int, int);` gives that pointer type a readable name so you can pass `add` or `max_int` as an argument.',
      'In `qsort(base, nmemb, size, cmp)`, `qsort` passes `const void *a, const void *b` pointing to **two elements inside `base`**. Cast them back inside `cmp`: `const Student *x = (const Student *)a;`.',
      'Return `< 0` when `a` comes before `b`, `0` on ties, and `> 0` when `a` comes after `b`. Avoid subtraction (`*a - *b` overflows huge ints, and `(int)(a - b)` truncates floats); use `(x > y) - (x < y)` or clear `if` branches.',
    ],
    workedTrace: {
      title: 'Sorting Student arr[] by GPA descending, then ID ascending',
      code: `int cmp_student(const void *a, const void *b) {\n    const Student *x = (const Student *)a;\n    const Student *y = (const Student *)b;\n    if (x->gpa < y->gpa) return 1;\n    if (x->gpa > y->gpa) return -1;\n    return (x->id > y->id) - (x->id < y->id);\n}`,
      steps: [
        { line: 2, code: 'Cast `const void *`', state: '`x → {id:2, gpa:3.5}`, `y → {id:1, gpa:3.5}`', why: 'Restores typed access to both structs.' },
        { line: 4, code: 'Compare GPAs', state: '`3.5 == 3.5` (tie)', why: 'Avoids float truncation and moves to the tie-breaker.' },
        { line: 6, code: 'Compare IDs', state: '`(2 > 1) - (2 < 1)` = `+1`', why: 'Positive puts `id 2` after `id 1` (ascending).' },
      ],
    },
    pythonComparison: {
      title: 'Python sorted(items, key=...) vs C qsort',
      pythonCode: `# Python: pass a key lambda\nstudents.sort(key=lambda s: (-s.gpa, s.id))`,
      cCode: `/* C: pass comparator taking pointers to elements */\nqsort(students, n, sizeof(students[0]), cmp_student);`,
      whatPythonHid:
        'Python knows object types at runtime. C\'s `qsort` moves raw byte chunks of size `sizeof(arr[0])` and relies entirely on your `cmp(const void *, const void *)` function for ordering.',
    },
    bugAnatomy: [
      {
        trap: 'Casting `const char *sa = (const char *)a;` when sorting `char *words[]`',
        whatBreaks: 'Each element of `words` is a `char *`, so `a` is a `char **`. Casting directly to `char *` reads pointer bytes as characters.',
        fix: 'Dereference once: `const char *sa = *(const char * const *)a;`.',
      },
      {
        trap: '`return (int)(y->gpa - x->gpa);` for floats',
        whatBreaks: '`3.8f - 3.4f = 0.4f`, which truncates to `0`, telling `qsort` they are equal.',
        fix: 'Use explicit `<` and `>` checks.',
      },
    ],
    goDeeper: {
      title: 'Pairing qsort with bsearch — and why qsort is NOT guaranteed to be stable',
      paragraphs: [
        'Right beside `qsort` in `<stdlib.h>` sits `bsearch(key_ptr, base, nmemb, size, cmp)`, which finds a matching element in a sorted array in `O(log n)` time using the exact same comparator. Note that `key_ptr` must have the same type as the elements passed to `cmp` (for a `Student` array, pass `&dummy_student` with the target key field filled in).',
        'Also note an exam trap: C\'s `qsort` is **not guaranteed to preserve the original relative order of ties** (it is unstable). Whenever an exam asks for deterministic order on tied scores/GPAs, include an explicit secondary tie-breaker (like `id` or `strcmp(name)`) inside `cmp` instead of assuming input order stays intact.',
      ],
      code: `Student key = { .id = 1042 };\nStudent *found = bsearch(&key, arr, n, sizeof(arr[0]), cmp_by_id);\nif (found) printf("Found: %s\\n", found->name);`,
    },
    cramSummary: [
      'Use `typedef` for function pointers: `typedef int (*Op)(int, int);`.',
      'In `qsort`, `a` and `b` point to elements of `arr` (`char *arr[]` receives `char **`).',
      'Avoid subtraction in comparators; use explicit `<` / `>` or `(a > b) - (a < b)`.',
    ],
  },
  'm5-c2': {
    skillGoal: 'Convert N-D coordinates to flat indices with Horner\'s rule and reverse them back',
    prerequisites: ['2D row-major layout and structs'],
    unlocks: 'Exam E5 (Flat N-D Tensor Pipeline) and Lecture 8 `MultiArray`',
    whyItMatters:
      'NumPy and PyTorch store N-dimensional tensors in one flat 1D heap block (`data`) plus a `shape` array and `ndim`. Two short loops convert coordinates forward and backward for any dimension count.',
    walkthrough: [
      'Think of a 3D shape `(2, 3, 4)` like digits on a clock where each position rolls over at its dimension size. Each step in dim 0 skips `3 × 4 = 12` slots, dim 1 skips `4`, and dim 2 skips `1`.',
      '**Forward (Horner\'s rule)**: start `flat = 0`, and for `d = 0 .. ndim - 1`, run `flat = flat * shape[d] + idx[d]`.',
      '**Reverse (flat index → coordinates)**: walk from the last dimension down to `0`, running `idx[d] = flat % shape[d]; flat /= shape[d];` — just like peeling off base-10 digits.',
    ],
    workedTrace: {
      title: 'Forward and reverse indexing for (1, 2, 1) in shape (2, 3, 4)',
      code: `size_t flat = 0;\nfor (int d = 0; d < 3; d++) flat = flat * shape[d] + idx[d];\n/* Reverse: */\nfor (int d = 2; d >= 0; d--) { out[d] = flat % shape[d]; flat /= shape[d]; }`,
      steps: [
        { line: 2, code: 'd=0 (`shape=2, idx=1`)', state: '`flat = 0*2 + 1 = 1`', why: 'Picks slice `1`.' },
        { line: 2, code: 'd=1 (`shape=3, idx=2`)', state: '`flat = 1*3 + 2 = 5`', why: '5 full rows of length 4 precede this slot.' },
        { line: 2, code: 'd=2 (`shape=4, idx=1`)', state: '`flat = 5*4 + 1 = 21`', why: 'Flat index `21` (`1*12 + 2*4 + 1`).' },
        { line: 4, code: 'Reverse `21`', state: '`21%4=1`, `5%3=2`, `1%2=1`', why: 'Recovers `(1, 2, 1)`.' },
      ],
    },
    pythonComparison: {
      title: 'NumPy ndarray Uses This Exact C Layout',
      pythonCode: `# Python / NumPy\narr = np.zeros((2, 3, 4), dtype=np.float64)\narr[1, 2, 1] = 9.5`,
      cCode: `/* C: matching flat layout */\ntypedef struct { int ndim; int *shape; double *data; } Tensor;\nsize_t idx = flat_index(t->shape, (int[]){1, 2, 1}, 3);\nt->data[idx] = 9.5;`,
      whatPythonHid:
        'NumPy\'s `reshape((6, 4))` runs in `O(1)` without copying data because `data` is already one flat 1D C array — only `shape[]` changes.',
    },
    microPractice: {
      prompt: 'For shape `(2, 3, 4)`, what 3D coordinate `(i0, i1, i2)` matches flat index `14`? (Write like `1,0,2`)',
      placeholder: 'e.g. 1,0,2',
      expectedAnswer: '1,0,2',
      acceptedAnswers: ['1,0,2', '(1, 0, 2)', '1, 0, 2', '(1,0,2)'],
      hint: 'Work right to left: `14 % 4 = 2` (`14 / 4 = 3`); `3 % 3 = 0` (`3 / 3 = 1`); `1 % 2 = 1`.',
      explanation: '`i2 = 14 % 4 = 2`, `i1 = 3 % 3 = 0`, `i0 = 1 % 2 = 1`. Check: `1*12 + 0*4 + 2 = 14`.',
    },
    bugAnatomy: [
      {
        trap: 'Multiplying dimensions in 32-bit `int` (`int total = 1; total *= shape[d];`)',
        whatBreaks: 'Large shapes can overflow `int` before `malloc`.',
        fix: 'Compute total elements in `size_t` and verify every `shape[d] > 0`.',
      },
    ],
    goDeeper: {
      title: 'Why flat contiguous tensors beat int *** in both speed and memory safety',
      paragraphs: [
        'Consider a 3D tensor of shape `(100, 100, 100)` (1 million doubles = 8 MB). Building it as a nested `double ***` requires `1 + 100 + 10,000 = 10,101` separate `malloc` calls, 10,101 heap headers (~160 KB overhead), 3 pointer hops per element lookup, and deeply nested rollback/free loops.',
        'Storing the exact same tensor as one flat `double *data = calloc(1000000, sizeof(double))` plus `int *shape` takes **2 allocations**, **2 `free()` calls**, zero pointer chasing, and lets `reshape` change dimensions in `O(1)` without moving a single byte — the exact design behind NumPy and PyTorch.',
      ],
      code: `/* Freeing a 1,000,000-element flat N-D Tensor takes 3 lines: */\nvoid tensor_free(Tensor *t) {\n    if (!t) return;\n    free(t->data); free(t->shape); free(t);\n}`,
    },
    cramSummary: [
      'Forward (Horner): `flat = flat * shape[d] + idx[d]` for `d = 0..ndim-1`.',
      'Reverse: `idx[d] = flat % shape[d]; flat /= shape[d];` for `d = ndim-1..0`.',
      'Two heap buffers total (`data` and `shape`) simplify cleanup and speed up loops.',
    ],
  },
  'm5-c3': {
    skillGoal: 'Avoid macro precedence/side-effect traps and use unsigned bitwise idioms cleanly',
    prerequisites: ['Binary numbers and the preprocessor stage'],
    unlocks: 'Header guards, `DEBUG_PRINT`, bitmask flags, and bitwise exercises',
    whyItMatters:
      'Macros are plain text substitution before compiling: one missing pair of parentheses turns `DOUBLE(3) * 2` into `9` instead of `12`, and passing `i++` increments `i` twice.',
    walkthrough: [
      '`#define` runs like Find-and-Replace before `gcc` checks math order. With `#define SQR(x) x * x`, `SQR(1 + 2)` expands to `1 + 2 * 1 + 2 == 5`. Always wrap every parameter and the whole body: `#define SQR(x) ((x) * (x))`.',
      'Even with parentheses, `SQR(i++)` expands to `((i++) * (i++))` and evaluates `i++` twice. Use a `static inline` function whenever arguments might have side effects.',
      'Four bitwise patterns (always use unsigned `1u`, never signed `1 << 31`):\n- Test bit `k`: `(x >> k) & 1u`\n- Set bit `k`: `x | (1u << k)`\n- Clear bit `k`: `x & ~(1u << k)`\n- Toggle bit `k`: `x ^ (1u << k)`\n- Power of two: `n > 0 && (n & (n - 1)) == 0`.',
    ],
    workedTrace: {
      title: 'Why n & (n - 1) clears the lowest 1 bit',
      code: `unsigned n = 12;    /* 1100 */\nunsigned m = n - 1; /* 1011 */\nunsigned r = n & m; /* 1000 (8) */`,
      steps: [
        { line: 1, code: 'n = 12', state: '`1100` (two `1` bits)', why: 'Not a power of 2.' },
        { line: 2, code: 'n - 1 = 11', state: '`1011`', why: 'Borrowing flips the lowest `1` to `0` and trailing `0`s to `1`.' },
        { line: 3, code: 'n & (n - 1)', state: '`1000` (non-zero)', why: 'Only powers of 2 (like `8 = 1000`) drop all the way to `0`.' },
      ],
    },
    pythonComparison: {
      title: 'Python Bitwise Ops vs C Unsigned Shifts',
      pythonCode: `# Python: 1 << 31 is positive 2147483648\nmask = 1 << 31`,
      cCode: `/* C: 1 << 31 on signed 32-bit int is Undefined Behavior */\nunsigned int mask = 1u << 31; /* always suffix with u */`,
      whatPythonHid:
        'Python has no preprocessor macros and arbitrary-width integers never hit a sign bit. In C, suffix masks with `u` (`1u << k`) to stay well-defined.',
    },
    microPractice: {
      prompt: 'Given `unsigned x = 5` (binary `0101`), what decimal number does `x | (1u << 1)` produce?',
      placeholder: 'Enter decimal value...',
      expectedAnswer: '7',
      hint: '`1u << 1` is `2` (`0010`). Combining `0101 | 0010` gives `0111`.',
      explanation: 'Setting bit 1 adds `2` to `5`, producing `7`.',
    },
    bugAnatomy: [
      {
        trap: '`#define MAX 100;` (trailing semicolon)',
        whatBreaks: '`int a[MAX];` expands to `int a[100;];` and fails to compile.',
        fix: 'Leave `;` off `#define` constants.',
      },
      {
        trap: '`x & 1 == 0` expecting `(x & 1) == 0`',
        whatBreaks: '`==` binds tighter than `&`, so C parses `x & (1 == 0)` which is always `0`.',
        fix: 'Parenthesize bitwise expressions before comparing: `if ((x & 1u) == 0)`.',
      },
    ],
    goDeeper: {
      title: 'Why multi-statement macros wrap inside do { ... } while (0) — and when to use static inline',
      paragraphs: [
        'Suppose you write `#define CHECK(cond) { if (!(cond)) fail(); }` and someone calls it inside an `if / else`: `if (ready) CHECK(x > 0); else log_wait();`. After preprocessing (`gcc -E`), that expands to `if (ready) { if (!(x > 0)) fail(); }; else log_wait();` — the `;` right after `}` terminates the `if`, leaving `else` orphaned with a syntax error!',
        'Wrapping multi-statement macros in `do { ... } while (0)` (with NO trailing semicolon inside the macro) forces the caller\'s `;` to close the `while (0)` cleanly, runs the body exactly once, and works inside any `if / else`.',
        'For math helpers (`min`, `max`, `sqr`), prefer `static inline int sqr(int x) { return x * x; }` over `#define SQR(x)` — `gcc` inlines it to the exact same machine code while checking types and evaluating `i++` strictly once.',
      ],
      code: `#define SAFE_FREE(p) do { free(p); (p) = NULL; } while (0)\n/* Safe even inside unbraced if/else! */`,
    },
    cramSummary: [
      'Wrap every macro parameter and the full body `((a) * (b))`, omit trailing `;`, and avoid passing `i++`.',
      'Parenthesize bitwise checks (`(x & 1u) == 0`) and use unsigned `1u << k`.',
      'Power of 2 test: `n > 0 && (n & (n - 1)) == 0`.',
    ],
  },
  'm6-c1': {
    skillGoal: 'Run a steady 60-minute exam workflow from Part a through Part d without breaking compilation',
    prerequisites: ['Modules 1–5'],
    unlocks: 'Reliable scores across all 6 Mock Exams and the real final',
    whyItMatters:
      'Strong students lose exam marks mostly from workflow mistakes: editing `q1.h`, leaving a half-typed Part `d` that fails to compile at minute 59 (scoring 0), or looping `k = 2,000,000,000` times instead of `k % 4`.',
    walkthrough: [
      'Spend minutes 0–5 reading `q1.h` and `main.c` before writing code. They specify every signature, return code, and who calls `free()`.',
      'Only your last submission counts, and a compile error scores **0/10**. Finish Part `a`, compile with `gcc -Wall -Wextra -g main.c q1.c -o q1`, diff against `samples/a.out`, and submit before moving to Part `b`.',
      'Check time complexity against `1000 × 1000` (1 million cells, 1-second limit). Keep passes `O(R × C)` and reduce large `k` with `((k % 4) + 4) % 4`.',
    ],
    workedTrace: {
      title: '60-minute checkpoint pace',
      code: `/* 00–05m: Read q1.h & main.c (ownership + contracts) */\n/* 05–18m: Part a -> compile -> diff a.out -> SUBMIT  */\n/* 18–33m: Part b -> compile -> diff b.out -> SUBMIT  */\n/* 33–46m: Part c -> compile -> diff c.out -> SUBMIT  */\n/* 46–57m: Part d -> compile -> diff d.out -> valgrind*/\n/* 57–60m: Freeze edits, re-run all samples, submit   */`,
      steps: [
        { line: 2, code: 'Part `a` solid first', state: '3.0/10 pts banked', why: 'Parts `b`, `c`, and `d` all depend on `read`, `new`, and `free`.' },
        { line: 3, code: 'Parts `b` and `c` step by step', state: '8.0/10 pts banked', why: 'Compile and submit after every finished part.' },
        { line: 6, code: 'Last 3 minutes: freeze edits', state: 'Zero last-second syntax errors', why: 'Re-run all samples, remove debug prints, and submit cleanly.' },
      ],
    },
    pythonComparison: {
      title: 'Python Scripts vs Whole-File C Compilation',
      pythonCode: `# Python: an error in an unused function does not block other functions`,
      cCode: `/* C Exam: one typo in Part d stops Part a from compiling too */\n/* Keep helpers 'static' inside q1.c; never edit q1.h or main.c */`,
      whatPythonHid:
        'Because `gcc` compiles all of `q1.c` before producing `./q1`, a single syntax error inside Part `d` turns an 8/10 solution into 0/10.',
    },
    bugAnatomy: [
      {
        trap: 'Adding a helper prototype or struct field to `q1.h`',
        whatBreaks: 'The grader replaces `q1.h` and `main.c` with the originals, so your `q1.c` fails to compile (0 pts).',
        fix: 'Put all private helpers as `static` functions inside `q1.c`.',
      },
    ],
    goDeeper: {
      title: 'The 60-second paper checklist before coding Part b or Part d',
      paragraphs: [
        'Under exam pressure, rushing straight into code on Part `b` (rotation/submatrix) or Part `d` (in-place removal) causes 90% of wasted debugging time. Spend 60 seconds on paper checking three concrete things first:',
        '1. **Invalid-input contract**: What exact return value (`NULL`, `0`, `-1`) does `q1.h` expect for `NULL` pointers, `0` dimensions, out-of-range coordinates, or `1×N` matrices?',
        '2. **Non-square trace (`2×3`)**: Write down a tiny `2×3` example with values `1..6` and verify the exact output dimensions (`3×2`) and index formula `(r, c) → (c, rows - 1 - r)` on at least two corner cells.',
        '3. **Ownership & rollback**: Who frees the returned pointer (`main.c` or your helper)? If `malloc` or `fscanf` fails halfway through, does every earlier allocation get freed before returning?',
      ],
    },
    cramSummary: [
      'Read `q1.h` and `main.c` first; never edit them (only `q1.c` is graded).',
      'Build, test with `-Wall -g`, and submit one part at a time.',
      'Keep matrix passes `O(R × C)` for `1000×1000` inputs and reduce large `k` with modulo.',
    ],
  },
  'm6-c2': {
    skillGoal: 'Verify ownership, partial rollback, and hidden edge cases before submitting',
    prerequisites: ['Dynamic memory and double pointers'],
    unlocks: 'Zero leak deductions and passing hidden corner tests',
    whyItMatters:
      'Sample files (`samples/a.in`) only test normal inputs. Hidden grading tests target `1×1`, `1×5`, `5×1`, all-negative values, ties, invalid indices, and truncated EOF input under a memory checker.',
    walkthrough: [
      'Before writing any allocating or mutating function, ask: *"If this fails halfway through, is anything leaked or half-changed?"*',
      'In readers like `matrix_read`, if `fscanf` fails on cell `(2, 1)` after allocating `m`, call `matrix_free(m); return NULL;` instead of leaving `m` on the heap.',
      'In mutators like `matrix_remove`, check **every** rule (`!m`, `rows <= 1`, `cols <= 1`, `r` in range, `c` in range) before calling `free` or `memmove` on anything. That guarantees invalid calls leave `m` untouched.',
    ],
    workedTrace: {
      title: 'Validating every condition first in matrix_remove(m, r, c)',
      code: `int matrix_remove(Matrix *m, int r, int c) {\n    if (!m || m->rows <= 1 || m->cols <= 1) return 0;\n    if (r < 0 || r >= m->rows || c < 0 || c >= m->cols) return 0;\n    /* Only now free(m->a[r]) and shrink */\n}`,
      steps: [
        { line: 2, code: 'Dimension guard', state: 'Rejects `1×5` or `5×1`', why: 'Removing a row or column cannot leave a 0-row or 0-col matrix.' },
        { line: 3, code: 'Bounds guard (both `r` and `c`)', state: 'Rejects `(r=0, c=99)` untouched', why: 'Freeing row `0` before checking `c` would have corrupted `m`.' },
      ],
    },
    pythonComparison: {
      title: 'Python Exceptions vs C Upfront Guards & Manual Rollback',
      pythonCode: `# Python: raising an exception lets GC clean partial objects`,
      cCode: `/* C: validate upfront and free partial allocations on error */\nif (fscanf(in, "%d", &m->a[i][j]) != 1) {\n    matrix_free(m);\n    return NULL;\n}`,
      whatPythonHid:
        'Without exceptions or garbage collection, checking all inputs before mutating and freeing partial allocations on error paths are your safety net.',
    },
    microPractice: {
      prompt: 'In `matrix_minmax`, two cells tie for max: `(0, 3)` and `(2, 1)`. The spec asks for the FIRST in row-major order. Should you update `best` on `>` or `>=`?',
      placeholder: 'Type > or >=',
      expectedAnswer: '>',
      acceptedAnswers: ['>', 'strict >', 'greater than'],
      hint: '`>=` would replace `(0, 3)` with the later cell `(2, 1)`.',
      explanation: 'Use strict `>` (and strict `<` for min) so the first matching cell in row-major order stays.',
    },
    bugAnatomy: [
      {
        trap: 'Missing `if (!m) return;` at the top of `matrix_free(Matrix *m)`',
        whatBreaks: 'Calling `matrix_free(NULL)` reads `m->rows` and crashes (`SIGSEGV`).',
        fix: 'Start every custom `*_free` function with `if (!m) return;`.',
      },
    ],
    goDeeper: {
      title: 'The 7 hidden corner cases VGU exam suites almost always include',
      paragraphs: [
        'Public `samples/*.in` files check happy-path logic. Hidden grading suites specifically hunt for boundary bugs across seven categories — run at least a quick mental check on all seven before your final submit:',
        '1. **Minimum sizes**: `1×1` matrix, `0`-length string `""`, empty linked list (`NULL`), single-node list. 2. **Rectangular & thin shapes**: `2×4`, `4×2`, `1×5`, `5×1` (catches `rows`/`cols` swaps). 3. **All-negative numbers**: `{-9, -2, -5}` (catches `best = 0`). 4. **Ties**: two identical min/max cells or tied GPAs (catches `>=` vs `>`).',
        '5. **Huge counts**: `k = 2000000000` rotations or `1000×1000` matrices (catches `O(k)` loops and `int` overflow). 6. **Invalid inputs & truncated EOF**: out-of-bounds indices or missing numbers halfway through input (catches partial-allocation leaks). 7. **Duplicate calls**: calling `matrix_free(NULL)` or removing until `1×1` then attempting one more removal.',
      ],
    },
    cramSummary: [
      'Validate every bound before mutating in place.',
      'Free partial heap allocations before every early `return NULL;`.',
      'Start every `*_free(T *p)` with `if (!p) return;` and use strict `<` / `>` for first-tie selection.',
    ],
  },
  'm6-c3': {
    skillGoal: 'Look up exact <string.h> and <stdlib.h> prototypes in man 3 and protect your final submission',
    prerequisites: ['Using C standard library functions'],
    unlocks: 'Fast, accurate closed-book lookup in the Linux terminal',
    whyItMatters:
      'Closed-book does not mean memorizing every argument order. Linux `man 3` is permitted during the exam and shows the exact `#include`, parameter order, and failure behavior of `memmove`, `qsort`, `realloc`, and `snprintf`.',
    walkthrough: [
      'Remember one argument rule across `<string.h>`: **destination comes first** (`memcpy(dst, src, n)`, `memmove(dst, src, n)`, `strcpy(dst, src)`, `snprintf(dst, sz, fmt, ...)`), matching `dst = src`.',
      'Whenever you are unsure of parameter order or edge behavior, run `man 3 realloc` in Linux (or open the `man 3` drawer right inside Exam Arena).',
      'Before your final submit: strip any debug `printf`, compile cleanly with `gcc -Wall -Wextra -g main.c q1.c -o q1`, and re-run every sample diff. Never submit an untested last-second edit.',
    ],
    workedTrace: {
      title: 'Reading a man 3 Synopsis in 5 seconds',
      code: `/* man 3 memmove -> */\n#include <string.h>\nvoid *memmove(void *dest, const void *src, size_t n);`,
      steps: [
        { line: 2, code: '#include <string.h>', state: 'Header confirmed', why: 'Prevents implicit declaration warnings.' },
        { line: 3, code: 'dest, src, n (bytes)', state: '`const` marks `src` read-only', why: 'Immediately confirms which parameter is source vs destination.' },
      ],
    },
    pythonComparison: {
      title: 'Python help(fn) vs Linux man 3 fn',
      pythonCode: `# Python interactive help\nhelp(sorted)`,
      cCode: `/* Linux exam terminal (offline and allowed) */\nman 3 qsort\nman 3 memmove\nman 3 snprintf`,
      whatPythonHid:
        'Section 3 of `man` (`man 3`) documents C standard library functions offline in the terminal. Press `/` to search and `q` to quit.',
    },
    bugAnatomy: [
      {
        trap: 'Making a quick cleanup edit with 20 seconds left without recompiling',
        whatBreaks: 'One stray typo causes a compile error, dropping the entire exam to 0/10.',
        fix: 'Stop editing after your last passing compile and sample test run.',
      },
    ],
    goDeeper: {
      title: 'The 5 standard headers to open q1.c with — and fast man 3 navigation keys',
      paragraphs: [
        'Starting `q1.c` with `#include <stdio.h>`, `#include <stdlib.h>`, `#include <string.h>`, `#include <limits.h>`, and `#include <ctype.h>` gives you clean access to I/O, `malloc`/`calloc`/`realloc`/`qsort`, `memmove`/`strcmp`/`strcspn`, `INT_MIN`/`INT_MAX`, and character helpers without hunting for missing includes later.',
        'In the Linux exam terminal, `man 3 <func>` opens inside the `less` pager: type `/RETURN` + Enter to jump straight to the Return Value section (press `n` for next match), `g` to jump to the Synopsis at the top, and `q` to return to your shell instantly.',
      ],
      code: `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include <limits.h>\n#include <ctype.h>`,
    },
    cramSummary: [
      'Destination comes first (`dst, src, n`); `const` marks `src` in `man 3`.',
      'Use `man 3 <func>` freely for exact headers and signatures.',
      'Freeze code after your last green compile and diff; never submit untested edits.',
    ],
  },
};
