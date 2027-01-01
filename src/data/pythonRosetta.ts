export type RosettaCategory =
  | 'Types & Functions'
  | 'Math & Control'
  | 'Arrays & Strings'
  | 'Memory & Structs'
  | 'I/O & Sorting';

export interface RosettaEntry {
  id: string;
  task: string;
  category: RosettaCategory;
  python: string;
  c: string;
  watchOut: string;
}

export const ROSETTA_GRAND_SCHEME: {
  concept: string;
  pythonModel: string;
  cModel: string;
  examRule: string;
}[] = [
  {
    concept: 'Variables',
    pythonModel: 'A name refers to an object. Reassign the name and it can refer to a different type of object.',
    cModel: 'A variable has a declared type that determines how its value is stored.',
    examRule: 'Set a local variable before reading it. For example, `int sum = 0;` starts the total at zero.',
  },
  {
    concept: 'Lists & Arrays',
    pythonModel: 'Resizable list that knows its own `len(a)` and allows `a[-1]`',
    cModel: 'Elements sit next to each other. A function receiving a pointer to the first element needs the length too.',
    examRule: 'Pass `int n` with `int *a`. Before using an index, check `0 <= i && i < n`.',
  },
  {
    concept: 'Strings',
    pythonModel: 'Immutable `str` objects compared with `==` and joined with `+`',
    cModel: '`char` array ending in `\'\\0\'`; needs `strcmp`, `strcpy`, `snprintf`',
    examRule: 'Allocate `strlen(s) + 1` bytes so the closing null byte `\'\\0\'` fits.',
  },
  {
    concept: 'Memory',
    pythonModel: 'Garbage collector allocates and frees objects automatically',
    cModel: 'Local storage ends when you leave its block, including on `return`. Manage heap storage with `malloc`, `realloc`, and `free`.',
    examRule: 'Check for `NULL` after `malloc` or `calloc`. Call `free` when you finish using the allocation.',
  },
  {
    concept: 'Mutation in Functions',
    pythonModel: 'Mutating a list inside a function affects caller; `return a, b` returns a tuple',
    cModel: 'A function receives copies of its arguments. Pass `&x` to a parameter such as `int *p` to let it change x.',
    examRule: 'To change a list’s `head` pointer in the caller, pass its address to a parameter such as `Node **head`.',
  },
  {
    concept: 'Errors & Missing Values',
    pythonModel: 'Raises exceptions (`IndexError`, `ValueError`); `None` for missing values',
    cModel: 'Functions report errors through return values such as `-1`, `0`, or `NULL`. Invalid memory access causes undefined behavior.',
    examRule: 'Check what `malloc`, `fopen`, `fgets`, and `scanf` return before using their results.',
  },
];

export const PYTHON_TO_C_ROSETTA: RosettaEntry[] = [
  {
    id: 'ros-types',
    task: 'Variables, types & default values',
    category: 'Types & Functions',
    python: `count = 0\nratio = 3.5\nflag = True`,
    c: `#include <stdbool.h>\nint count = 0;\ndouble ratio = 3.5;\nbool flag = true;`,
    watchOut: 'Writing `int count;` without `= 0` leaves random stack bytes inside `count`.',
  },
  {
    id: 'ros-none',
    task: 'Null / missing pointer check',
    category: 'Types & Functions',
    python: `node = None\nif node is not None:\n    use(node)`,
    c: `Node *node = NULL;\nif (node != NULL) {\n    use(node);\n}`,
    watchOut: 'Dereferencing a `NULL` pointer (`node->val`) crashes immediately with a segfault.',
  },
  {
    id: 'ros-outparam',
    task: 'Modify a variable inside a function (or return 2 values)',
    category: 'Types & Functions',
    python: `def swap(a, b):\n    return b, a\nx, y = swap(x, y)`,
    c: `void swap(int *a, int *b) {\n    int tmp = *a;\n    *a = *b;\n    *b = tmp;\n}\nswap(&x, &y);`,
    watchOut: 'Passing `x, y` without `&` copies values into the function and leaves the caller untouched.',
  },
  {
    id: 'ros-div',
    task: 'Float division & safe modulo wrap',
    category: 'Math & Control',
    python: `avg = total / n\nidx = (k % 4)   # -1 % 4 == 3`,
    c: `double avg = (double)total / n;\nint idx = ((k % 4) + 4) % 4;`,
    watchOut: '`5 / 2` evaluates to `2` in C, and `-1 % 4` is `-1` (negative). Cast before `/` and add `n` before the second `% n`.',
  },
  {
    id: 'ros-range',
    task: 'Range check & counting loops',
    category: 'Math & Control',
    python: `if 0 <= x < n:\n    for i in range(n):\n        work(i)`,
    c: `if (0 <= x && x < n) {\n    for (int i = 0; i < n; i++) {\n        work(i);\n    }\n}`,
    watchOut: 'Never write `0 <= x < n` in C — it evaluates `(0 <= x)` as `0` or `1`, then compares that to `n`.',
  },
  {
    id: 'ros-switch',
    task: 'Multi-branch dispatch (`elif` / `match` → `switch`)',
    category: 'Math & Control',
    python: `if op == '+': r = a + b\nelif op == '-': r = a - b\nelse: r = 0`,
    c: `switch (op) {\n    case '+': r = a + b; break;\n    case '-': r = a - b; break;\n    default:  r = 0;     break;\n}`,
    watchOut: 'Forgetting `break;` falls straight through into the next `case` silently.',
  },
  {
    id: 'ros-len',
    task: 'Array length & last element',
    category: 'Arrays & Strings',
    python: `n = len(a)\nlast = a[-1]`,
    c: `/* Pass int n into functions */\nint last = a[n - 1];\n/* Local array only:\n   sizeof(a) / sizeof(a[0]) */`,
    watchOut: '`a[-1]` reads memory before `a[0]` (Undefined Behavior), and `sizeof(a)` inside a function returns `8` (pointer size).',
  },
  {
    id: 'ros-strcmp',
    task: 'Compare two strings',
    category: 'Arrays & Strings',
    python: `if s1 == s2:\n    ...\nif s1 < s2:\n    ...`,
    c: `#include <string.h>\nif (strcmp(s1, s2) == 0) { ... }\nif (strcmp(s1, s2) < 0)  { ... }`,
    watchOut: '`s1 == s2` compares memory addresses, not characters. `strcmp` returns `0` when strings match.',
  },
  {
    id: 'ros-strcopy',
    task: 'Format or duplicate a string safely',
    category: 'Arrays & Strings',
    python: `msg = f"{name}: {score}"\ncopy = s[:]`,
    c: `char msg[64];\nsnprintf(msg, sizeof(msg),\n         "%s: %d", name, score);\nchar *copy = malloc(strlen(s) + 1);\nif (copy) strcpy(copy, s);`,
    watchOut: 'Always allocate `strlen(s) + 1` bytes so the closing `\'\\0\'` fits.',
  },
  {
    id: 'ros-slice',
    task: 'Substring slice (`s[start:end]`)',
    category: 'Arrays & Strings',
    python: `sub = s[start:end]`,
    c: `size_t len = (size_t)(end - start);\nchar *sub = malloc(len + 1);\nif (sub) {\n    memcpy(sub, s + start, len);\n    sub[len] = '\\0';\n}`,
    watchOut: '`memcpy` does not add `\'\\0\'` — forgetting `sub[len] = \'\\0\'` makes `printf("%s", sub)` read past the buffer.',
  },
  {
    id: 'ros-ctype',
    task: 'Character checks (`isdigit`, `lower`)',
    category: 'Arrays & Strings',
    python: `if c.isdigit(): ...\nlow = c.lower()`,
    c: `#include <ctype.h>\nif (isdigit((unsigned char)c)) { ... }\nchar low = (char)tolower((unsigned char)c);`,
    watchOut: 'Cast `char` to `(unsigned char)` before calling `<ctype.h>` helpers so negative signed bytes cannot trigger UB.',
  },
  {
    id: 'ros-append',
    task: 'Growable dynamic list (`list.append`)',
    category: 'Memory & Structs',
    python: `arr = []\narr.append(val)`,
    c: `if (size == cap) {\n    int nc = cap ? cap * 2 : 4;\n    int *t = realloc(\n        arr, (size_t)nc * sizeof(*arr));\n    if (!t) return 0;\n    arr = t; cap = nc;\n}\narr[size++] = val;`,
    watchOut: 'Never write `arr = realloc(arr, ...)` directly; if `realloc` returns `NULL`, you lose the old pointer and leak it.',
  },
  {
    id: 'ros-del',
    task: 'Delete element at index in place (`del arr[idx]`)',
    category: 'Memory & Structs',
    python: `del arr[idx]`,
    c: `#include <string.h>\nmemmove(&arr[idx], &arr[idx + 1],\n        (size_t)(n - 1 - idx) * sizeof(*arr));\nn--;`,
    watchOut: 'Use `memmove` (not `memcpy`) for overlapping memory regions, and always multiply count by `sizeof(*arr)`.',
  },
  {
    id: 'ros-2d',
    task: 'Dynamic 2D matrix (`R × C`)',
    category: 'Memory & Structs',
    python: `a = [[0] * C for _ in range(R)]`,
    c: `int **a = malloc((size_t)R * sizeof(*a));\nfor (int i = 0; i < R; i++)\n    a[i] = calloc((size_t)C, sizeof(int));\n/* Free each a[i] first, then free(a) */`,
    watchOut: 'Spine allocates `sizeof(*a)` (`sizeof(int *)` = 8B on 64-bit Linux), never `sizeof(int)`.',
  },
  {
    id: 'ros-dataclass',
    task: 'Structured record (`@dataclass` → `struct`)',
    category: 'Memory & Structs',
    python: `@dataclass\nclass Student:\n    id: int\n    gpa: float`,
    c: `typedef struct {\n    int id;\n    float gpa;\n} Student;\n/* Value: s.gpa   Pointer: p->gpa */`,
    watchOut: 'Pass large structs as `const Student *p` to avoid copying all their bytes on every call.',
  },
  {
    id: 'ros-listfree',
    task: 'Freeing a linked list safely',
    category: 'Memory & Structs',
    python: `# GC collects unreachable nodes\nhead = None`,
    c: `while (head != NULL) {\n    Node *next = head->next;\n    free(head);\n    head = next;\n}`,
    watchOut: 'Save `head->next` BEFORE calling `free(head)` — reading `head->next` after `free` is Use-After-Free.',
  },
  {
    id: 'ros-input',
    task: 'Read a line and parse tokens (`input().split()`)',
    category: 'I/O & Sorting',
    python: `cmd, a, b = input().split()\na, b = int(a), int(b)`,
    c: `char line[128], cmd[16];\nint a = 0, b = 0;\nif (fgets(line, sizeof(line), stdin) &&\n    sscanf(line, "%15s %d %d",\n           cmd, &a, &b) == 3) { ... }`,
    watchOut: 'Do not mix bare `scanf("%d")` with `fgets` — `scanf` leaves the trailing `\'\\n\'` in `stdin`.',
  },
  {
    id: 'ros-file',
    task: 'Open, read lines, and close a file (`with open`)',
    category: 'I/O & Sorting',
    python: `with open(path) as f:\n    for line in f:\n        handle(line)`,
    c: `FILE *f = fopen(path, "r");\nif (!f) return -1;\nchar line[256];\nwhile (fgets(line, sizeof(line), f)) {\n    handle(line);\n}\nfclose(f);`,
    watchOut: 'Always check `if (!f)`, never loop on `while (!feof(f))`, and close `f` on every exit path.',
  },
  {
    id: 'ros-sort',
    task: 'Sort structs with multi-key tie-break (`sort(key=...)`)',
    category: 'I/O & Sorting',
    python: `items.sort(key=lambda s: (-s.gpa, s.id))`,
    c: `int cmp(const void *a, const void *b) {\n    const Student *x = a, *y = b;\n    if (x->gpa < y->gpa) return 1;\n    if (x->gpa > y->gpa) return -1;\n    return (x->id > y->id)\n         - (x->id < y->id);\n}\nqsort(items, n, sizeof(items[0]), cmp);`,
    watchOut: 'Never write `return x->gpa - y->gpa;` — subtracting floats truncates `0.4` to `0` and breaks sort order.',
  },
  {
    id: 'ros-fnptr',
    task: 'Pass a callback function (`def apply(fn, x)`)',
    category: 'I/O & Sorting',
    python: `def apply(fn, x):\n    return fn(x)`,
    c: `int apply(int (*fn)(int), int x) {\n    return fn(x);\n}`,
    watchOut: 'Parentheses around `(*fn)` are mandatory — `int *fn(int)` declares a function returning `int *`, not a function pointer.',
  },
];
