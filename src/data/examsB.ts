import type { ExamProblem } from '../types';

const COMMON_EXAM_RULES = [
  'Write your solution ONLY in q1.c — q1.h and main.c are read-only and replaced at grading.',
  'Do NOT define main() in q1.c. Keep helper functions static inside q1.c.',
  'If q1.c fails to compile, you score 0. Compile and diff frequently!',
  'Unlimited submissions are allowed; your LAST submission score counts (just like VGU finals).',
  'Output must match exactly except trailing spaces per line and trailing blank lines at EOF.',
  'Free all heap memory you allocate (zero leaks, zero invalid reads/writes).',
];

export const EXAMS_PART_B: ExamProblem[] = [
  {
    id: 'e4',
    code: 'E4',
    title: 'Dynamic Text & Log Engine',
    tier: 'step-up',
    recommendedOrder: 4,
    durationMinutes: 90,
    totalPoints: 10,
    summary:
      'Step-up dynamic string & `char **` exam: read arbitrary-length lines via `realloc`, filter tagged log lines, replace every occurrence of a substring (shorter or longer) with exact-size `malloc`, and sort + deduplicate `char **` in place with `qsort` and zero leaks.',
    whenToTake:
      'Take after E1/E2 to sharpen dynamic strings (`char **`), `realloc`, `qsort` over string pointers, and leak-free replacement.',
    syllabusTopics: ['Strings', 'Dynamic Memory', 'Double Pointers', 'Function Pointers', 'I/O & Parsing'],
    rules: COMMON_EXAM_RULES,
    parts: [
      {
        letter: 'a',
        title: 'Arbitrary-Length Line Reader & Stats (STATS)',
        points: 2.5,
        description:
          'Implement `doc_read(FILE *in)` reading all remaining lines of ANY length (strip `\\r`/`\\n`) into `Doc { char **lines; int count; }`, `doc_free`, and `doc_longest_len` (0 if empty).',
        sampleInput: 'STATS\n[INFO] boot\n[ERR] disk full now\n[INFO] ok',
        sampleOutput: 'Lines: 3\nLongest: 19',
      },
      {
        letter: 'b',
        title: 'Filter by Tag Prefix (TAG name)',
        points: 2.5,
        description:
          'Implement `doc_filter_tag(const Doc *d, const char *tag)` returning a NEW `Doc` containing deep copies of lines starting with `"[<tag>]"` (exact match).',
        sampleInput: 'TAG ERR\n[INFO] boot\n[ERR] timeout\n[ERROR] skip\n[ERR] retry',
        sampleOutput: '[ERR] timeout\n[ERR] retry',
      },
      {
        letter: 'c',
        title: 'Exact-Size Substring Replace All (REPLACE old new)',
        points: 2.5,
        description:
          'Implement `doc_replace_all(Doc *d, const char *old_s, const char *new_s)` replacing every non-overlapping `old_s` with `new_s` in every line (freeing each old heap string!). Guard empty `old_s`!',
        sampleInput: 'REPLACE foo BAR123\nfoo and foo\nno match\nfoofoo',
        sampleOutput: 'BAR123 and BAR123\nno match\nBAR123BAR123',
      },
      {
        letter: 'd',
        title: 'Sort & Deduplicate In Place (UNIQUE)',
        points: 2.5,
        description:
          'Implement `int doc_sort_unique(Doc *d)` sorting `d->lines` lexicographically via `qsort`, removing duplicate lines IN PLACE (calling `free()` on discarded duplicates!), and returning count removed.',
        sampleInput: 'UNIQUE\nzeta\nalpha\nzeta\nbeta\nalpha',
        sampleOutput: 'Removed: 2\nalpha\nbeta\nzeta',
      },
    ],
    hints: [
      'In doc_read: read each line using `fgetc(in)` stored in `int ch` with a doubling `char *buf` so lines > 500 chars never truncate!',
      'In doc_filter_tag: build `prefix` as `"[<tag>]"` and match with `strncmp(line, prefix, plen) == 0` so `[ERR]` does NOT falsely match `[ERROR]`!',
      'In doc_sort_unique: remember `qsort` passes `const char * const *` to your comparator! Cast and dereference `*(const char * const *)a`.',
    ],
    files: [
      {
        name: 'q1.c',
        code: `/* q1.c - YOUR SOLUTION for Exam E4: Dynamic Text & Log Engine. Only this file is graded. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "q1.h"

/* ---------- a ---------- */
Doc *doc_read(FILE *in) {
    (void)in;
    return NULL; /* TODO */
}

void doc_free(Doc *d) {
    (void)d; /* TODO */
}

size_t doc_longest_len(const Doc *d) {
    (void)d;
    return 0; /* TODO */
}

/* ---------- b ---------- */
Doc *doc_filter_tag(const Doc *d, const char *tag) {
    (void)d; (void)tag;
    return NULL; /* TODO */
}

/* ---------- c ---------- */
void doc_replace_all(Doc *d, const char *old_s, const char *new_s) {
    (void)d; (void)old_s; (void)new_s; /* TODO */
}

/* ---------- d ---------- */
int doc_sort_unique(Doc *d) {
    (void)d;
    return 0; /* TODO */
}
`,
      },
      {
        name: 'q1.h',
        readOnly: true,
        code: `/* q1.h - Exam E4: Dynamic Text & Log Engine. DO NOT EDIT. */
#ifndef Q1_H
#define Q1_H
#include <stdio.h>
#include <stddef.h>

typedef struct {
    char **lines;
    int count;
} Doc;

/* a */
Doc   *doc_read(FILE *in);
void   doc_free(Doc *d);
size_t doc_longest_len(const Doc *d);

/* given in main.c */
void   doc_print(const Doc *d);

/* b */
Doc   *doc_filter_tag(const Doc *d, const char *tag);

/* c */
void   doc_replace_all(Doc *d, const char *old_s, const char *new_s);

/* d */
int    doc_sort_unique(Doc *d);
#endif
`,
      },
      {
        name: 'main.c',
        readOnly: true,
        isEntry: true,
        code: `/* main.c - Exam E4 driver. DO NOT EDIT. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "q1.h"

void doc_print(const Doc *d) {
    if (!d || d->count == 0) { printf("(empty)\\n"); return; }
    for (int i = 0; i < d->count; i++) printf("%s\\n", d->lines[i]);
}

int main(void) {
    char line[256], cmd[24] = "", a1[64] = "", a2[64] = "";
    if (!fgets(line, sizeof line, stdin) || sscanf(line, "%23s %63s %63s", cmd, a1, a2) < 1) {
        printf("Invalid input\\n");
        return 0;
    }
    Doc *d = doc_read(stdin);
    if (!d) { printf("Invalid input\\n"); return 0; }

    if (strcmp(cmd, "STATS") == 0) {
        printf("Lines: %d\\nLongest: %zu\\n", d->count, doc_longest_len(d));
    } else if (strcmp(cmd, "TAG") == 0) {
        Doc *f = doc_filter_tag(d, a1);
        doc_print(f);
        doc_free(f);
    } else if (strcmp(cmd, "REPLACE") == 0) {
        doc_replace_all(d, a1, a2);
        doc_print(d);
    } else if (strcmp(cmd, "UNIQUE") == 0) {
        int rem = doc_sort_unique(d);
        printf("Removed: %d\\n", rem);
        doc_print(d);
    } else {
        printf("Unknown command\\n");
    }
    doc_free(d);
    return 0;
}
`,
      },
    ],
    tests: [
      {
        id: 'e4-a1',
        name: 'Sample a: STATS',
        part: 'a',
        stdin: 'STATS\n[INFO] boot\n[ERR] disk full now\n[INFO] ok\n',
        expectedStdout: 'Lines: 3\nLongest: 19',
        points: 1.5,
      },
      {
        id: 'e4-a2',
        name: 'Hidden a: Empty document',
        part: 'a',
        hidden: true,
        stdin: 'STATS\n',
        expectedStdout: 'Lines: 0\nLongest: 0',
        points: 1.0,
      },
      {
        id: 'e4-b1',
        name: 'Sample b: TAG exact bracket match',
        part: 'b',
        stdin: 'TAG ERR\n[INFO] boot\n[ERR] timeout\n[ERROR] skip\n[ERR] retry\n',
        expectedStdout: '[ERR] timeout\n[ERR] retry',
        points: 1.5,
      },
      {
        id: 'e4-b2',
        name: 'Hidden b: TAG no matches',
        part: 'b',
        hidden: true,
        stdin: 'TAG WARN\n[INFO] hi\n[ERR] bye\n',
        expectedStdout: '(empty)',
        points: 1.0,
      },
      {
        id: 'e4-c1',
        name: 'Sample c: REPLACE longer string',
        part: 'c',
        stdin: 'REPLACE foo BAR123\nfoo and foo\nno match\nfoofoo\n',
        expectedStdout: 'BAR123 and BAR123\nno match\nBAR123BAR123',
        points: 1.5,
      },
      {
        id: 'e4-c2',
        name: 'Hidden c: REPLACE shorter string',
        part: 'c',
        hidden: true,
        stdin: 'REPLACE longword x\nlongword-longword\n',
        expectedStdout: 'x-x',
        points: 1.0,
      },
      {
        id: 'e4-d1',
        name: 'Sample d: UNIQUE sort + dedup',
        part: 'd',
        stdin: 'UNIQUE\nzeta\nalpha\nzeta\nbeta\nalpha\n',
        expectedStdout: 'Removed: 2\nalpha\nbeta\nzeta',
        points: 1.5,
      },
      {
        id: 'e4-d2',
        name: 'Hidden d: UNIQUE all identical',
        part: 'd',
        hidden: true,
        stdin: 'UNIQUE\nsame\nsame\nsame\n',
        expectedStdout: 'Removed: 2\nsame',
        points: 1.0,
      },
    ],
  },
  {
    id: 'e5',
    code: 'E5',
    title: 'N-D Tensor & Callback Pipeline',
    tier: 'mixed',
    recommendedOrder: 5,
    durationMinutes: 120,
    totalPoints: 10,
    summary:
      'Mixed comprehensive 120-min dress rehearsal synthesizing Lecture 8 flat `struct Tensor` indexing, arbitrary axis reduction via function pointers (`sum`/`max`/`min`), axis-0 sub-tensor slicing, and 2D 3×3 zero-padded convolution.',
    whenToTake:
      'Run in Closed-Book 120-min Mode during your final 48 hours to rehearse flat N-D arrays, callbacks, and numerical kernels together.',
    syllabusTopics: ['Arrays & 2D', 'Structs', 'Function Pointers', 'Dynamic Memory', 'Preprocessor & Bitwise'],
    rules: COMMON_EXAM_RULES,
    parts: [
      {
        letter: 'a',
        title: 'Allocate, Read, Free & Horner Flat Indexing (GET)',
        points: 2.5,
        description:
          'Implement `tensor_new(int ndim, const int *shape)`, `tensor_read(FILE *in)` (reads `ndim`, `ndim` dims, then `total` ints), `tensor_free`, and `tensor_offset(const Tensor *t, const int *idx)` returning flat index (or `-1` if out of bounds).',
        sampleInput: 'GET 1 2 1\n3 2 3 4\n0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23',
        sampleOutput: 'Offset: 21\nValue: 21',
      },
      {
        letter: 'b',
        title: 'Axis Reduction with Callback (REDUCE axis op)',
        points: 2.5,
        description:
          'Implement `Tensor *tensor_reduce(const Tensor *t, int axis, ReduceOp op)` reducing dimension `axis` (`0 <= axis < ndim`) using callback `op` (`sum`/`max`/`min`). For a 1D tensor, return a 1D shape `{1}` tensor.',
        sampleInput: 'REDUCE 1 sum\n2 2 3\n1 2 3\n4 5 6',
        sampleOutput: 'Shape: 2\n6 15',
      },
      {
        letter: 'c',
        title: 'Axis-0 Sub-Tensor Slice (SLICE k)',
        points: 2.5,
        description:
          'Implement `Tensor *tensor_slice0(const Tensor *t, int k)` returning a NEW `(ndim - 1)`-D tensor at `idx[0] == k`, or `NULL` if `ndim < 2` or `k` out of range.',
        sampleInput: 'SLICE 1\n3 2 2 3\n1 2 3 4 5 6 7 8 9 10 11 12',
        sampleOutput: 'Shape: 2x3\n7 8 9 10 11 12',
      },
      {
        letter: 'd',
        title: '2D 3×3 Convolution Kernel (CONV)',
        points: 2.5,
        description:
          'Implement `Tensor *tensor_conv3x3(const Tensor *t, const int kernel[9])` returning a NEW `R × C` tensor applying a 3×3 kernel with zero-padding to a 2D tensor (`NULL` if `t->ndim != 2`).',
        sampleInput: 'CONV\n2 3 3\n1 2 3 4 5 6 7 8 9\n0 1 0 1 -4 1 0 1 0',
        sampleOutput: 'Shape: 3x3\n2 1 -4 -3 0 -9 -16 -17 -22',
      },
    ],
    hints: [
      'In tensor_offset: check `idx[d] < 0 || idx[d] >= t->shape[d]` for every `d`, returning `-1` on invalid index.',
      'In tensor_reduce: decompose into `outer = prod(shape[0..axis-1])`, `ax = shape[axis]`, `inner = prod(shape[axis+1..ndim-1])`, and build `new_shape` skipping `axis` (or `{1}` when `ndim == 1`).',
      'In tensor_conv3x3: `sum += img[rr * C + cc] * kernel[kr * 3 + kc]` whenever `0 <= rr < R && 0 <= cc < C`.',
    ],
    files: [
      {
        name: 'q1.c',
        code: `/* q1.c - YOUR SOLUTION for Exam E5: N-D Tensor & Callback Pipeline. Only this file is graded. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "q1.h"

/* ---------- a ---------- */
Tensor *tensor_new(int ndim, const int *shape) {
    (void)ndim; (void)shape;
    return NULL; /* TODO */
}

Tensor *tensor_read(FILE *in) {
    (void)in;
    return NULL; /* TODO */
}

void tensor_free(Tensor *t) {
    (void)t; /* TODO */
}

long long tensor_offset(const Tensor *t, const int *idx) {
    (void)t; (void)idx;
    return -1; /* TODO */
}

/* ---------- b ---------- */
Tensor *tensor_reduce(const Tensor *t, int axis, ReduceOp op) {
    (void)t; (void)axis; (void)op;
    return NULL; /* TODO */
}

/* ---------- c ---------- */
Tensor *tensor_slice0(const Tensor *t, int k) {
    (void)t; (void)k;
    return NULL; /* TODO */
}

/* ---------- d ---------- */
Tensor *tensor_conv3x3(const Tensor *t, const int kernel[9]) {
    (void)t; (void)kernel;
    return NULL; /* TODO */
}
`,
      },
      {
        name: 'q1.h',
        readOnly: true,
        code: `/* q1.h - Exam E5: N-D Tensor & Callback Pipeline. DO NOT EDIT. */
#ifndef Q1_H
#define Q1_H
#include <stdio.h>
#include <stddef.h>

typedef struct {
    int ndim;
    int *shape;
    int *data;
    size_t total;
} Tensor;

typedef int (*ReduceOp)(int a, int b);

/* a */
Tensor   *tensor_new(int ndim, const int *shape);
Tensor   *tensor_read(FILE *in);
void      tensor_free(Tensor *t);
long long tensor_offset(const Tensor *t, const int *idx);

/* given in main.c */
void      tensor_print(const Tensor *t);

/* b */
Tensor   *tensor_reduce(const Tensor *t, int axis, ReduceOp op);

/* c */
Tensor   *tensor_slice0(const Tensor *t, int k);

/* d */
Tensor   *tensor_conv3x3(const Tensor *t, const int kernel[9]);
#endif
`,
      },
      {
        name: 'main.c',
        readOnly: true,
        isEntry: true,
        code: `/* main.c - Exam E5 driver. DO NOT EDIT. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "q1.h"

static int op_sum(int a, int b) { return a + b; }
static int op_max(int a, int b) { return a > b ? a : b; }
static int op_min(int a, int b) { return a < b ? a : b; }

void tensor_print(const Tensor *t) {
    printf("Shape: ");
    for (int d = 0; d < t->ndim; d++) printf("%s%d", d ? "x" : "", t->shape[d]);
    printf("\\n");
    for (size_t i = 0; i < t->total; i++) printf("%s%d", i ? " " : "", t->data[i]);
    printf("\\n");
}

int main(void) {
    char line[256], cmd[24] = "", op_name[16] = "";
    int args[8] = {0};
    if (!fgets(line, sizeof line, stdin) || sscanf(line, "%23s", cmd) != 1) {
        printf("Invalid input\\n");
        return 0;
    }
    Tensor *t = tensor_read(stdin);
    if (!t) { printf("Invalid input\\n"); return 0; }

    if (strcmp(cmd, "GET") == 0) {
        int got = sscanf(line, "%23s %d %d %d %d", cmd, &args[0], &args[1], &args[2], &args[3]) - 1;
        if (got != t->ndim) { printf("Invalid index\\n"); }
        else {
            long long off = tensor_offset(t, args);
            if (off < 0 || (size_t)off >= t->total) printf("Invalid index\\n");
            else printf("Offset: %lld\\nValue: %d\\n", off, t->data[off]);
        }
    } else if (strcmp(cmd, "REDUCE") == 0) {
        int axis = 0;
        sscanf(line, "%23s %d %15s", cmd, &axis, op_name);
        ReduceOp fn = strcmp(op_name, "max") == 0 ? op_max : strcmp(op_name, "min") == 0 ? op_min : op_sum;
        Tensor *r = tensor_reduce(t, axis, fn);
        if (r) { tensor_print(r); tensor_free(r); }
        else printf("Invalid axis\\n");
    } else if (strcmp(cmd, "SLICE") == 0) {
        int k = 0;
        sscanf(line, "%23s %d", cmd, &k);
        Tensor *s = tensor_slice0(t, k);
        if (s) { tensor_print(s); tensor_free(s); }
        else printf("Invalid slice\\n");
    } else if (strcmp(cmd, "CONV") == 0) {
        int ker[9];
        for (int i = 0; i < 9; i++) if (fscanf(stdin, "%d", &ker[i]) != 1) { printf("Invalid kernel\\n"); tensor_free(t); return 0; }
        Tensor *c = tensor_conv3x3(t, ker);
        if (c) { tensor_print(c); tensor_free(c); }
        else printf("Invalid conv\\n");
    } else {
        printf("Unknown command\\n");
    }
    tensor_free(t);
    return 0;
}
`,
      },
    ],
    tests: [
      {
        id: 'e5-a1',
        name: 'Sample a: GET 3D offset & value',
        part: 'a',
        stdin: 'GET 1 2 1\n3 2 3 4\n0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23\n',
        expectedStdout: 'Offset: 21\nValue: 21',
        points: 1.5,
      },
      {
        id: 'e5-a2',
        name: 'Hidden a: GET out-of-bounds index',
        part: 'a',
        hidden: true,
        stdin: 'GET 2 0 0\n3 2 2 2\n1 2 3 4 5 6 7 8\n',
        expectedStdout: 'Invalid index',
        points: 1.0,
      },
      {
        id: 'e5-b1',
        name: 'Sample b: REDUCE axis 1 sum',
        part: 'b',
        stdin: 'REDUCE 1 sum\n2 2 3\n1 2 3\n4 5 6\n',
        expectedStdout: 'Shape: 2\n6 15',
        points: 1.5,
      },
      {
        id: 'e5-b2',
        name: 'Hidden b: REDUCE 3D axis 0 max',
        part: 'b',
        hidden: true,
        stdin: 'REDUCE 0 max\n3 2 2 2\n1 9 3 4 5 2 8 1\n',
        expectedStdout: 'Shape: 2x2\n5 9 8 4',
        points: 1.0,
      },
      {
        id: 'e5-c1',
        name: 'Sample c: SLICE 3D -> 2D',
        part: 'c',
        stdin: 'SLICE 1\n3 2 2 3\n1 2 3 4 5 6 7 8 9 10 11 12\n',
        expectedStdout: 'Shape: 2x3\n7 8 9 10 11 12',
        points: 1.5,
      },
      {
        id: 'e5-c2',
        name: 'Hidden c: SLICE on 1D tensor returns Invalid slice',
        part: 'c',
        hidden: true,
        stdin: 'SLICE 0\n1 4\n10 20 30 40\n',
        expectedStdout: 'Invalid slice',
        points: 1.0,
      },
      {
        id: 'e5-d1',
        name: 'Sample d: CONV 3x3 Laplacian',
        part: 'd',
        stdin: 'CONV\n2 3 3\n1 2 3 4 5 6 7 8 9\n0 1 0 1 -4 1 0 1 0\n',
        expectedStdout: 'Shape: 3x3\n2 1 -4 -3 0 -9 -16 -17 -22',
        points: 1.5,
      },
      {
        id: 'e5-d2',
        name: 'Hidden d: CONV identity on 2x4 rect',
        part: 'd',
        hidden: true,
        stdin: 'CONV\n2 2 4\n5 -1 2 7 0 3 -4 9\n0 0 0 0 1 0 0 0 0\n',
        expectedStdout: 'Shape: 2x4\n5 -1 2 7 0 3 -4 9',
        points: 1.0,
      },
    ],
  },
  {
    id: 'e6',
    code: 'E6',
    title: 'Recursive BST & Grid Explorer',
    tier: 'mixed',
    recommendedOrder: 6,
    durationMinutes: 120,
    totalPoints: 10,
    summary:
      'Mixed comprehensive 120-min capstone combining recursive Binary Search Trees (insert, height, k-th smallest, 2-child delete, post-order free) AND recursive dynamic `char **` 2D grid flood-fill & connected component analysis.',
    whenToTake:
      'Take as your final full-length closed-book dress rehearsal before exam day, then upsolve every missed edge case!',
    syllabusTopics: ['Functions & Recursion', 'Structs', 'Dynamic Memory', 'Arrays & 2D', 'Double Pointers'],
    rules: COMMON_EXAM_RULES,
    parts: [
      {
        letter: 'a',
        title: 'BST Insert, Height & In-Order Dump (BST_BUILD)',
        points: 2.5,
        description:
          'Implement `bst_insert` (ignore duplicates), `bst_height` (empty = 0, single node = 1), `bst_inorder_print` (space-separated sorted keys), and `bst_free` (post-order!).',
        sampleInput: 'BST_BUILD\n6\n10 5 15 3 7 15',
        sampleOutput: 'Height: 3\nInorder: 3 5 7 10 15',
      },
      {
        letter: 'b',
        title: 'BST K-th Smallest & Full 3-Case Delete (BST_DEL key k)',
        points: 2.5,
        description:
          'Implement `bst_delete(BSTNode *root, int key)` (0/1/2 children via in-order successor) and `bst_kth(const BSTNode *root, int k, int *out)` returning 1 if valid 1-based `k`, else 0.',
        sampleInput: 'BST_DEL 10 3\n6\n10 5 15 3 7 12',
        sampleOutput: 'Inorder: 3 5 7 12 15\nKth: 7',
      },
      {
        letter: 'c',
        title: 'Dynamic char ** Grid Flood Fill (FLOOD r c fill_char)',
        points: 2.5,
        description:
          'Implement `grid_read`, `grid_free`, and `grid_flood(Grid *g, int r, int c, char ch)` recursively filling the 4-connected region starting at `(r, c)` with `ch`, returning number of cells changed (0 if out of bounds or already `ch`!).',
        sampleInput: 'FLOOD 0 0 X\n3 4\n##..\n#.#.\n..##',
        sampleOutput: 'Filled: 3\nXX..\nX.#.\n..##',
      },
      {
        letter: 'd',
        title: 'Count Islands & Max Island Area (ISLANDS)',
        points: 2.5,
        description:
          'Implement `grid_islands(const Grid *g, int *out_count, int *out_max_area)` counting all 4-connected `#` islands and finding the largest island area without modifying `g`!',
        sampleInput: 'ISLANDS\n3 5\n##..#\n#...#\n..###',
        sampleOutput: 'Islands: 2\nMaxArea: 5',
      },
    ],
    hints: [
      'In bst_inorder_print: pass an `int *first` flag to a recursive helper so you print `printf("%s%d", *first ? "" : " ", node->key); *first = 0;` with NO trailing space!',
      'In grid_flood: check `if (old == ch) return 0;` immediately so filling with the same character cannot infinitely recurse!',
      'In grid_islands: allocate a `R * C` `visited` byte array with `calloc` (free it before returning!) so `const Grid *g` stays unmodified.',
    ],
    files: [
      {
        name: 'q1.c',
        code: `/* q1.c - YOUR SOLUTION for Exam E6: Recursive BST & Grid Explorer. Only this file is graded. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "q1.h"

/* ---------- a ---------- */
BSTNode *bst_insert(BSTNode *root, int key) {
    (void)key;
    return root; /* TODO */
}

int bst_height(const BSTNode *root) {
    (void)root;
    return 0; /* TODO */
}

void bst_inorder_print(const BSTNode *root) {
    (void)root; /* TODO */
}

void bst_free(BSTNode *root) {
    (void)root; /* TODO */
}

/* ---------- b ---------- */
BSTNode *bst_delete(BSTNode *root, int key) {
    (void)key;
    return root; /* TODO */
}

int bst_kth(const BSTNode *root, int k, int *out) {
    (void)root; (void)k; (void)out;
    return 0; /* TODO */
}

/* ---------- c ---------- */
Grid *grid_read(FILE *in) {
    (void)in;
    return NULL; /* TODO */
}

void grid_free(Grid *g) {
    (void)g; /* TODO */
}

int grid_flood(Grid *g, int r, int c, char ch) {
    (void)g; (void)r; (void)c; (void)ch;
    return 0; /* TODO */
}

/* ---------- d ---------- */
void grid_islands(const Grid *g, int *out_count, int *out_max_area) {
    (void)g;
    *out_count = 0;
    *out_max_area = 0; /* TODO */
}
`,
      },
      {
        name: 'q1.h',
        readOnly: true,
        code: `/* q1.h - Exam E6: Recursive BST & Grid Explorer. DO NOT EDIT. */
#ifndef Q1_H
#define Q1_H
#include <stdio.h>

typedef struct BSTNode {
    int key;
    struct BSTNode *left;
    struct BSTNode *right;
} BSTNode;

typedef struct {
    int rows, cols;
    char **cells; /* rows strings, each cols + 1 bytes */
} Grid;

/* a */
BSTNode *bst_insert(BSTNode *root, int key);
int      bst_height(const BSTNode *root);
void     bst_inorder_print(const BSTNode *root);
void     bst_free(BSTNode *root);

/* b */
BSTNode *bst_delete(BSTNode *root, int key);
int      bst_kth(const BSTNode *root, int k, int *out);

/* c */
Grid    *grid_read(FILE *in);
void     grid_free(Grid *g);
int      grid_flood(Grid *g, int r, int c, char ch);

/* given in main.c */
void     grid_print(const Grid *g);

/* d */
void     grid_islands(const Grid *g, int *out_count, int *out_max_area);
#endif
`,
      },
      {
        name: 'main.c',
        readOnly: true,
        isEntry: true,
        code: `/* main.c - Exam E6 driver. DO NOT EDIT. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "q1.h"

void grid_print(const Grid *g) {
    for (int i = 0; i < g->rows; i++) printf("%s\\n", g->cells[i]);
}

int main(void) {
    char line[128], cmd[24] = "", ch = 'X';
    int a = 0, b = 0;
    if (!fgets(line, sizeof line, stdin) || sscanf(line, "%23s", cmd) != 1) {
        printf("Invalid input\\n");
        return 0;
    }

    if (strcmp(cmd, "BST_BUILD") == 0 || strcmp(cmd, "BST_DEL") == 0) {
        sscanf(line, "%23s %d %d", cmd, &a, &b);
        int n = 0;
        if (fscanf(stdin, "%d", &n) != 1 || n < 0) { printf("Invalid input\\n"); return 0; }
        BSTNode *root = NULL;
        for (int i = 0; i < n; i++) {
            int v;
            if (fscanf(stdin, "%d", &v) != 1) break;
            root = bst_insert(root, v);
        }
        if (strcmp(cmd, "BST_BUILD") == 0) {
            printf("Height: %d\\nInorder: ", bst_height(root));
            bst_inorder_print(root);
            printf("\\n");
        } else {
            root = bst_delete(root, a);
            printf("Inorder: ");
            bst_inorder_print(root);
            printf("\\n");
            int val = 0;
            if (bst_kth(root, b, &val)) printf("Kth: %d\\n", val);
            else printf("Kth: NONE\\n");
        }
        bst_free(root);
    } else if (strcmp(cmd, "FLOOD") == 0 || strcmp(cmd, "ISLANDS") == 0) {
        if (strcmp(cmd, "FLOOD") == 0) sscanf(line, "%23s %d %d %c", cmd, &a, &b, &ch);
        Grid *g = grid_read(stdin);
        if (!g) { printf("Invalid input\\n"); return 0; }
        if (strcmp(cmd, "FLOOD") == 0) {
            int filled = grid_flood(g, a, b, ch);
            printf("Filled: %d\\n", filled);
            grid_print(g);
        } else {
            int cnt = 0, mx = 0;
            grid_islands(g, &cnt, &mx);
            printf("Islands: %d\\nMaxArea: %d\\n", cnt, mx);
        }
        grid_free(g);
    } else {
        printf("Unknown command\\n");
    }
    return 0;
}
`,
      },
    ],
    tests: [
      {
        id: 'e6-a1',
        name: 'Sample a: BST_BUILD',
        part: 'a',
        stdin: 'BST_BUILD\n6\n10 5 15 3 7 15\n',
        expectedStdout: 'Height: 3\nInorder: 3 5 7 10 15',
        points: 1.5,
      },
      {
        id: 'e6-a2',
        name: 'Hidden a: Skewed BST height',
        part: 'a',
        hidden: true,
        stdin: 'BST_BUILD\n4\n1 2 3 4\n',
        expectedStdout: 'Height: 4\nInorder: 1 2 3 4',
        points: 1.0,
      },
      {
        id: 'e6-b1',
        name: 'Sample b: BST_DEL root + Kth',
        part: 'b',
        stdin: 'BST_DEL 10 3\n6\n10 5 15 3 7 12\n',
        expectedStdout: 'Inorder: 3 5 7 12 15\nKth: 7',
        points: 1.5,
      },
      {
        id: 'e6-b2',
        name: 'Hidden b: BST_DEL Kth out of range',
        part: 'b',
        hidden: true,
        stdin: 'BST_DEL 5 10\n3\n5 2 8\n',
        expectedStdout: 'Inorder: 2 8\nKth: NONE',
        points: 1.0,
      },
      {
        id: 'e6-c1',
        name: 'Sample c: FLOOD region',
        part: 'c',
        stdin: 'FLOOD 0 0 X\n3 4\n##..\n#.#.\n..##\n',
        expectedStdout: 'Filled: 3\nXX..\nX.#.\n..##',
        points: 1.5,
      },
      {
        id: 'e6-c2',
        name: 'Hidden c: FLOOD same character no-op',
        part: 'c',
        hidden: true,
        stdin: 'FLOOD 0 0 #\n2 2\n##\n..\n',
        expectedStdout: 'Filled: 0\n##\n..',
        points: 1.0,
      },
      {
        id: 'e6-d1',
        name: 'Sample d: ISLANDS count + max area',
        part: 'd',
        stdin: 'ISLANDS\n3 5\n##..#\n#...#\n..###\n',
        expectedStdout: 'Islands: 2\nMaxArea: 5',
        points: 1.5,
      },
      {
        id: 'e6-d2',
        name: 'Hidden d: ISLANDS zero islands',
        part: 'd',
        hidden: true,
        stdin: 'ISLANDS\n2 3\n...\n...\n',
        expectedStdout: 'Islands: 0\nMaxArea: 0',
        points: 1.0,
      },
    ],
  },
];
