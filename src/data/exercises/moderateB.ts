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

export const MODERATE_B_EXERCISES: BankExercise[] = [
  {
    id: 'ex-31',
    code: 'EX31',
    title: 'Exact-Size Heap Substring Replace',
    elo: 1400,
    tier: 'moderate',
    tags: ['Strings', 'Dynamic Memory', 'Pointers'],
    estMinutes: 20,
    prompt:
      'Implement `char *replace_all(const char *s, const char *old_sub, const char *new_sub)` returning a freshly `malloc`’d string where every non-overlapping occurrence of `old_sub` is replaced by `new_sub` (which may be SHORTER, LONGER, or `""`). If `old_sub` is empty `""`, return a fresh copy of `s` without infinite looping!',
    constraints: 'Caller frees result. Zero leaks and exact null-termination.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['longer-replacement', 'shorter-or-delete', 'non-overlapping-aaa', 'empty-pattern-guard']),
    hints: [
      'Check `size_t olen = strlen(old_sub);` FIRST! If `olen == 0`, return a plain heap copy of `s`.',
      'Pass 1: count non-overlapping occurrences using `while ((pos = strstr(p, old_sub)) != NULL) { count++; p = pos + olen; }`.',
      'Exact output length is `strlen(s) + count * (new_len - old_len)` (compute carefully with `size_t` / signed delta so shrinking never underflows!).',
    ],
    catchTitle: 'Empty Needle Infinite Loop & Unsigned Subtraction Underflow',
    catchExplanation:
      '`strstr(p, "")` always returns `p`, looping forever unless you guard `old_len == 0`! Also, when `new_len < old_len`, `new_len - old_len` underflows unsigned `size_t` — write `s_len + count * new_len - count * old_len` instead.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

${CHECK_HEADER}

char *replace_all(const char *s, const char *old_sub, const char *new_sub) {
    // TODO
    (void)s; (void)old_sub; (void)new_sub;
    return NULL;
}

int main(void) {
    char *r1 = replace_all("a-b-a", "a", "XYZ");
    CHECK(r1 != NULL && strcmp(r1, "XYZ-b-XYZ") == 0);
    free(r1);

    char *r2 = replace_all("hello world hello", "hello", "");
    CHECK(r2 != NULL && strcmp(r2, " world ") == 0);
    free(r2);

    char *r3 = replace_all("aaaa", "aa", "b");
    CHECK(r3 != NULL && strcmp(r3, "bb") == 0);
    free(r3);

    char *r4 = replace_all("keep", "", "X");
    CHECK(r4 != NULL && strcmp(r4, "keep") == 0);
    free(r4);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-32',
    code: 'EX32',
    title: 'In-Place Linked List Sublist Reverse [L..R]',
    elo: 1400,
    tier: 'moderate',
    tags: ['Linked Lists', 'Pointers', 'Double Pointers'],
    estMinutes: 20,
    prompt:
      'Implement `Node *reverse_between(Node *head, int left, int right)` reversing nodes at 1-based positions `left..right` IN PLACE without reallocating nodes. Handle `left == 1` (replaces head!), `left == right`, and invalid bounds safely.',
    constraints: '1 <= left <= right <= length. O(n) single pass, O(1) extra space.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['middle-sublist', 'from-head-left-1', 'entire-list', 'single-node-noop']),
    hints: [
      'Stack-allocate a dummy sentinel `Node dummy = {0, head}; Node *pre = &dummy;` so `left == 1` needs ZERO special cases!',
      'Advance `pre` `left - 1` steps so `cur = pre->next` is node `left`.',
      'Repeat `right - left` times: splice `Node *move = cur->next;` to the front right after `pre` (`cur->next = move->next; move->next = pre->next; pre->next = move;`). Return `dummy.next`!',
    ],
    catchTitle: 'Stack Dummy Node + Front-Splicing Eliminates Pointer Disconnects',
    catchExplanation:
      'Using a stack `Node dummy = {0, head}` costs zero heap allocations and guarantees `pre` is ALWAYS non-NULL even when `left == 1`.',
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
        *pp = malloc(sizeof(Node)); (*pp)->val = a[i]; (*pp)->next = NULL;
        pp = &(*pp)->next;
    }
    return h;
}
static void free_list(Node *h) { while (h) { Node *nx = h->next; free(h); h = nx; } }
static int eq_list(const Node *h, const int *e, int n) {
    for (int i = 0; i < n; i++) { if (!h || h->val != e[i]) return 0; h = h->next; }
    return h == NULL;
}

Node *reverse_between(Node *head, int left, int right) {
    // TODO
    (void)left; (void)right;
    return head;
}

int main(void) {
    int a1[] = {1,2,3,4,5}, e1[] = {1,4,3,2,5};
    Node *l1 = reverse_between(make_list(a1, 5), 2, 4);
    CHECK(eq_list(l1, e1, 5)); free_list(l1);

    int a2[] = {1,2,3,4}, e2[] = {3,2,1,4};
    Node *l2 = reverse_between(make_list(a2, 4), 1, 3);
    CHECK(eq_list(l2, e2, 4)); free_list(l2);

    int a3[] = {10,20,30}, e3[] = {30,20,10};
    Node *l3 = reverse_between(make_list(a3, 3), 1, 3);
    CHECK(eq_list(l3, e3, 3)); free_list(l3);

    int a4[] = {7,8,9}, e4[] = {7,8,9};
    Node *l4 = reverse_between(make_list(a4, 3), 2, 2);
    CHECK(eq_list(l4, e4, 3)); free_list(l4);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-33',
    code: 'EX33',
    title: 'Dynamic int ** Matrix Transpose & Horizontal Flip',
    elo: 1400,
    tier: 'moderate',
    tags: ['Arrays & 2D', 'Double Pointers', 'Dynamic Memory'],
    estMinutes: 18,
    prompt:
      'Implement `int **matrix_transpose(int **m, int rows, int cols)` returning a NEW `cols × rows` heap matrix, `void matrix_flip_h(int **m, int rows, int cols)` reversing every row in place, and `void matrix_free(int **m, int rows)`. Note: composing transpose + horizontal flip equals 90° clockwise rotation!',
    constraints: 'Works on non-square matrices (2×4 -> 4×2). Zero leaks.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['transpose-rect', 'flip-horizontal', 'compose-equals-rotate90', '1x4-to-4x1']),
    hints: [
      'Transpose allocates `cols` rows of `rows` ints (`t[c][r] = m[r][c]`). Be careful NOT to swap `rows` and `cols` in `free`!',
      'To free `t`, caller passes `cols` (the row count of `t`) to `matrix_free(t, cols)`.',
      'Horizontal flip reverses each row `m[r][0..cols-1]` with `c < cols / 2`.',
    ],
    catchTitle: 'Non-Square Matrix Swaps Both Row Count and Free Count',
    catchExplanation:
      'When transposing an `R × C` matrix into `C × R`, freeing the transpose with `R` instead of `C` either leaks rows or reads out of bounds!',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>

${CHECK_HEADER}

int **matrix_alloc(int r, int c) {
    int **a = malloc((size_t)r * sizeof(*a));
    for (int i = 0; i < r; i++) a[i] = calloc((size_t)c, sizeof(int));
    return a;
}

void matrix_free(int **m, int rows) {
    // TODO
    (void)m; (void)rows;
}

int **matrix_transpose(int **m, int rows, int cols) {
    // TODO: return new cols x rows matrix
    (void)m; (void)rows; (void)cols;
    return NULL;
}

void matrix_flip_h(int **m, int rows, int cols) {
    // TODO: reverse each row in place
    (void)m; (void)rows; (void)cols;
}

int main(void) {
    int **m = matrix_alloc(2, 3);
    int v = 1;
    for (int i = 0; i < 2; i++) for (int j = 0; j < 3; j++) m[i][j] = v++;
    /* m = [[1,2,3],[4,5,6]] */

    int **t = matrix_transpose(m, 2, 3);
    CHECK(t != NULL && t[0][0] == 1 && t[0][1] == 4 && t[2][0] == 3 && t[2][1] == 6);

    matrix_flip_h(m, 2, 3);
    CHECK(m[0][0] == 3 && m[0][2] == 1 && m[1][0] == 6 && m[1][2] == 4);

    /* Rotate original [[1,2,3],[4,5,6]] 90 deg CW == transpose then flip_h == [[4,1],[5,2],[6,3]] */
    if (t) {
        matrix_flip_h(t, 3, 2);
        CHECK(t[0][0] == 4 && t[0][1] == 1 && t[2][0] == 6 && t[2][1] == 3);
        matrix_free(t, 3);
    } else {
        CHECK(0);
    }

    int **row = matrix_alloc(1, 4);
    for (int j = 0; j < 4; j++) row[0][j] = j + 10;
    int **col = matrix_transpose(row, 1, 4);
    CHECK(col != NULL && col[0][0] == 10 && col[3][0] == 13);
    matrix_free(col, 4);
    matrix_free(row, 1);
    matrix_free(m, 2);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-34',
    code: 'EX34',
    title: 'qsort on char ** Array (Case-Insensitive)',
    elo: 1450,
    tier: 'moderate',
    tags: ['Function Pointers', 'Strings', 'Double Pointers'],
    estMinutes: 16,
    prompt:
      'Implement `int cmp_str_ci(const void *a, const void *b)` for `qsort` sorting a `char *words[]` array case-insensitively (e.g., `"apple"` before `"Banana"`). If two strings are identical ignoring case (like `"C"` and `"c"`), break ties using normal case-sensitive `strcmp` so `"C"` comes before `"c"`.',
    constraints: 'Do NOT use non-standard `strcasecmp` — write portable C11 using `tolower((unsigned char)c)`.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['case-insensitive-order', 'tiebreak-case-sensitive', 'prefix-shorter-first', 'empty-string-first']),
    hints: [
      'CRITICAL CATCH: `qsort` passes pointers TO elements of `words`. Each element is `char *`, so `a` is `const char * const *`!',
      'Extract `const char *s1 = *(const char * const *)a;` and `const char *s2 = *(const char * const *)b;`.',
      'Walk `s1` and `s2` comparing `tolower((unsigned char)*p1)` vs `tolower((unsigned char)*p2)`. If they match to `\'\\0\'`, fall back to `strcmp(s1, s2)`.',
    ],
    catchTitle: 'qsort Over char *arr[] Passes char **, NOT char *!',
    catchExplanation:
      'Casting `a` straight to `const char *` compares the raw pointer bytes instead of the text — the #1 most common `qsort` bug in C! Always dereference `*(const char * const *)a`.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

${CHECK_HEADER}

int cmp_str_ci(const void *a, const void *b) {
    // TODO: remember a and b point to (char *) elements!
    (void)a; (void)b;
    return 0;
}

int main(void) {
    const char *w1[] = {"Banana", "apple", "cherry", "Apricot"};
    qsort(w1, 4, sizeof(w1[0]), cmp_str_ci);
    CHECK(strcmp(w1[0], "apple") == 0 && strcmp(w1[1], "Apricot") == 0 &&
          strcmp(w1[2], "Banana") == 0 && strcmp(w1[3], "cherry") == 0);

    const char *w2[] = {"vgu", "VGU", "Vgu"};
    qsort(w2, 3, sizeof(w2[0]), cmp_str_ci);
    CHECK(strcmp(w2[0], "VGU") == 0 && strcmp(w2[1], "Vgu") == 0 && strcmp(w2[2], "vgu") == 0);

    const char *w3[] = {"code", "C", "cat"};
    qsort(w3, 3, sizeof(w3[0]), cmp_str_ci);
    CHECK(strcmp(w3[0], "C") == 0 && strcmp(w3[1], "cat") == 0 && strcmp(w3[2], "code") == 0);

    const char *w4[] = {"a", "", "A"};
    qsort(w4, 3, sizeof(w4[0]), cmp_str_ci);
    CHECK(strcmp(w4[0], "") == 0 && strcmp(w4[1], "A") == 0 && strcmp(w4[2], "a") == 0);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-35',
    code: 'EX35',
    title: 'Flat 3D Tensor Stride Indexer & 2D Slicer',
    elo: 1450,
    tier: 'moderate',
    tags: ['Arrays & 2D', 'Structs', 'Dynamic Memory'],
    estMinutes: 18,
    prompt:
      'Implement Lecture 8’s `MultiArray` indexing: (1) `size_t ma_offset(const MultiArray *a, const int *idx)` using Horner’s rule; (2) `void ma_coords(const MultiArray *a, size_t flat, int *out_idx)` inverting a flat index back to N-D coordinates; (3) `int *ma_slice_axis0(const MultiArray *a, int k, size_t *out_len)` returning a heap copy of the `(D1×...×Dn)` sub-tensor at `idx[0] == k`.',
    constraints: 'Works for arbitrary ndim >= 1. Zero leaks.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['3d-offset', '4d-offset', 'flat-to-coords-inverse', 'slice-axis0']),
    hints: [
      'Horner’s rule: `size_t off = 0; for (int d = 0; d < a->ndim; d++) off = off * (size_t)a->shape[d] + (size_t)idx[d];`.',
      'Inverse mapping walks backward `for (int d = a->ndim - 1; d >= 0; d--) { out_idx[d] = (int)(flat % a->shape[d]); flat /= a->shape[d]; }`.',
      'Axis 0 slice `k` is ONE contiguous block of `stride0 = total / shape[0]` ints starting at `a->data + k * stride0` — copy in one `memcpy`!',
    ],
    catchTitle: 'Axis-0 Slices Are Contiguous in Row-Major Memory',
    catchExplanation:
      'Just like NumPy, fixing the outermost index `idx[0] = k` selects one unbroken contiguous slice in RAM, making `memcpy` possible in a single call.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

${CHECK_HEADER}

typedef struct {
    int ndim;
    int *shape;
    int *data;
} MultiArray;

size_t ma_offset(const MultiArray *a, const int *idx) {
    // TODO
    (void)a; (void)idx;
    return 0;
}

void ma_coords(const MultiArray *a, size_t flat, int *out_idx) {
    // TODO
    (void)a; (void)flat; (void)out_idx;
}

int *ma_slice_axis0(const MultiArray *a, int k, size_t *out_len) {
    // TODO: return NULL if k out of bounds
    (void)a; (void)k;
    *out_len = 0;
    return NULL;
}

int main(void) {
    int shape3[] = {2, 3, 4};
    int data3[24];
    for (int i = 0; i < 24; i++) data3[i] = i * 10;
    MultiArray m3 = {3, shape3, data3};

    int idx3[] = {1, 2, 1};
    CHECK(ma_offset(&m3, idx3) == 21);

    int shape4[] = {2, 2, 3, 2};
    MultiArray m4 = {4, shape4, data3};
    int idx4[] = {1, 0, 2, 1};
    CHECK(ma_offset(&m4, idx4) == 17);

    int outc[3] = {-1, -1, -1};
    ma_coords(&m3, 21, outc);
    CHECK(outc[0] == 1 && outc[1] == 2 && outc[2] == 1);

    size_t slen = 0;
    int *sl = ma_slice_axis0(&m3, 1, &slen);
    CHECK(sl != NULL && slen == 12 && sl[0] == 120 && sl[11] == 230 &&
          ma_slice_axis0(&m3, 2, &slen) == NULL);
    free(sl);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-36',
    code: 'EX36',
    title: 'Dynamic StringBuilder (O(n) Amortized Growth)',
    elo: 1450,
    tier: 'moderate',
    tags: ['Dynamic Memory', 'Strings', 'Structs'],
    estMinutes: 18,
    prompt:
      'Implement a growable `StringBuilder` with `sb_init`, `sb_append(sb, s)`, `sb_append_int(sb, x)`, and `sb_free(sb)`. Track `len` and `cap` so appending 1,000 strings stays O(total chars) instead of O(n²) `strcat`!',
    constraints: '`sb->data` is ALWAYS a valid null-terminated string (even right after `sb_init`). Zero leaks.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['init-empty', 'append-strings', 'append-ints-negative', 'stress-growth']),
    hints: [
      'In `sb_ensure(sb, need_cap)`: double `cap` while `cap < need_cap`, then call `tmp = realloc(sb->data, cap)`.',
      'In `sb_append`: copy `add_len + 1` bytes directly at `sb->data + sb->len` via `memcpy` (O(add_len) because `sb->len` is tracked!), then `sb->len += add_len`.',
      'In `sb_append_int`: format into a small stack buffer `char num[32]; snprintf(num, sizeof(num), "%d", x);` and call `sb_append(sb, num)`!',
    ],
    catchTitle: 'Tracking len Avoids Shlemiel’s O(n²) strcat Loop',
    catchExplanation:
      'Repeated `strcat` re-scans from byte 0 every time, turning 10,000 appends into 50,000,000 byte scans. Storing `len` + doubling `cap` gives O(1) amortized appends.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

${CHECK_HEADER}

typedef struct {
    char *data;
    size_t len;
    size_t cap;
} StringBuilder;

void sb_init(StringBuilder *sb) {
    // TODO: allocate initial buffer holding ""
    (void)sb;
}

int sb_append(StringBuilder *sb, const char *s) {
    // TODO: grow with doubling realloc and append s; return 1 on ok, 0 on OOM
    (void)sb; (void)s;
    return 0;
}

int sb_append_int(StringBuilder *sb, int x) {
    // TODO
    (void)sb; (void)x;
    return 0;
}

void sb_free(StringBuilder *sb) {
    // TODO
    (void)sb;
}

int main(void) {
    StringBuilder sb = {0};
    sb_init(&sb);
    CHECK(sb.data != NULL && sb.len == 0 && strcmp(sb.data, "") == 0);

    sb_append(&sb, "VGU");
    sb_append(&sb, "-CSE");
    CHECK(sb.len == 7 && strcmp(sb.data, "VGU-CSE") == 0);

    sb_append(&sb, ":");
    sb_append_int(&sb, -2026);
    CHECK(strcmp(sb.data, "VGU-CSE:-2026") == 0);

    StringBuilder big = {0};
    sb_init(&big);
    for (int i = 0; i < 200; i++) sb_append(&big, "ab");
    CHECK(big.len == 400 && big.data[0] == 'a' && big.data[399] == 'b' && big.data[400] == '\\0');

    sb_free(&sb);
    sb_free(&big);
    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-37',
    code: 'EX37',
    title: 'Stable Linked List Partition Around Pivot x',
    elo: 1500,
    tier: 'moderate',
    tags: ['Linked Lists', 'Pointers', 'Structs'],
    estMinutes: 20,
    prompt:
      'Implement `Node *partition_list(Node *head, int x)` moving all nodes with `val < x` before all nodes with `val >= x`, preserving original relative order in BOTH halves, without allocating new nodes. Beware: forgetting to null-terminate the second tail creates a cycle!',
    constraints: 'O(n) time, O(1) extra space. Must handle empty list, all `< x`, and all `>= x`.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['mixed-stable', 'all-less', 'all-greater-eq', 'empty-and-single']),
    hints: [
      'Create two stack dummy heads: `Node lt_head = {0, NULL}, ge_head = {0, NULL};` with tail pointers `lt = &lt_head, ge = &ge_head`.',
      'Walk `head`: attach each node to `lt->next` or `ge->next` and advance the chosen tail.',
      'CRITICAL: set `ge->next = NULL;` BEFORE joining `lt->next = ge_head.next;`! Otherwise, if the last node of the original list went into `lt`, `ge` still points back to it -> infinite cycle!',
    ],
    catchTitle: 'Forgetting ge_tail->next = NULL Creates a Hidden List Cycle',
    catchExplanation:
      'When reusing existing nodes across two buckets, the last node of bucket 2 may still point to a node moved into bucket 1! Always terminate `ge->next = NULL;` explicitly.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>

${CHECK_HEADER}

typedef struct Node { int val; struct Node *next; } Node;

static Node *make_list(const int *a, int n) {
    Node *h = NULL, **pp = &h;
    for (int i = 0; i < n; i++) {
        *pp = malloc(sizeof(Node)); (*pp)->val = a[i]; (*pp)->next = NULL;
        pp = &(*pp)->next;
    }
    return h;
}
static void free_list(Node *h) { while (h) { Node *nx = h->next; free(h); h = nx; } }
static int eq_list(const Node *h, const int *e, int n) {
    for (int i = 0; i < n; i++) { if (!h || h->val != e[i]) return 0; h = h->next; }
    return h == NULL;
}

Node *partition_list(Node *head, int x) {
    // TODO
    (void)x;
    return head;
}

int main(void) {
    int a1[] = {1, 4, 3, 2, 5, 2}, e1[] = {1, 2, 2, 4, 3, 5};
    Node *l1 = partition_list(make_list(a1, 6), 3);
    CHECK(eq_list(l1, e1, 6)); free_list(l1);

    int a2[] = {1, 2}, e2[] = {1, 2};
    Node *l2 = partition_list(make_list(a2, 2), 10);
    CHECK(eq_list(l2, e2, 2)); free_list(l2);

    int a3[] = {5, 3, 4}, e3[] = {5, 3, 4};
    Node *l3 = partition_list(make_list(a3, 3), 3);
    CHECK(eq_list(l3, e3, 3)); free_list(l3);

    CHECK(partition_list(NULL, 5) == NULL);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-38',
    code: 'EX38',
    title: 'Arbitrary-Length Line Reader (stdin -> stdout)',
    elo: 1500,
    tier: 'moderate',
    tags: ['I/O & Parsing', 'Dynamic Memory', 'Strings'],
    estMinutes: 18,
    prompt:
      'Read EVERY line from `stdin` of ANY length (no fixed 100-char limit! Use `fgetc` + doubling `realloc`) stripping `\\r` and `\\n`, and print `<line_no>:<length>:<reversed_line>` for each line. Handle a final line WITHOUT a trailing newline cleanly, and free every line!',
    constraints: 'Lines may be empty or > 2000 chars. Must use dynamic memory, zero leaks.',
    checkMode: 'io',
    maxScore: 100,
    tests: [
      { id: 't1', name: 'normal + no trailing newline', stdin: 'abc\nhello', expectedStdout: '1:3:cba\n2:5:olleh', points: 34 },
      { id: 't2', name: 'empty lines', stdin: '\nA\n\n', expectedStdout: '1:0:\n2:1:A\n3:0:', points: 33 },
      { id: 't3', name: 'long line beyond 64B', stdin: '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789\n', expectedStdout: '1:72:9876543210ZYXWVUTSRQPONMLKJIHGFEDCBAzyxwvutsrqponmlkjihgfedcba9876543210', points: 33 },
    ],
    hints: [
      'Write `char *read_line_dyn(FILE *in)` using `int ch = fgetc(in);` (MUST be `int`, NOT `char`, to distinguish `EOF`!).',
      'If `ch == EOF` on the very first character, return `NULL`. Otherwise grow buffer with `realloc`, stop on `\'\\n\'` or `EOF`, strip trailing `\'\\r\'`, null-terminate, and return.',
      'In `main`, loop `while ((line = read_line_dyn(stdin)) != NULL)`, reverse in place, print, and `free(line)`.',
    ],
    catchTitle: 'fgetc() Must Be Stored in int (Never char) to Detect EOF',
    catchExplanation:
      'Storing `fgetc()` in `char` either collides `EOF (-1)` with valid byte `0xFF` or (on unsigned-char platforms like ARM) NEVER equals `EOF` at all, looping forever!',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char *read_line_dyn(FILE *in) {
    // TODO: dynamically read one full line (any length), return NULL at clean EOF
    (void)in;
    return NULL;
}

int main(void) {
    char *line = NULL;
    int line_no = 0;
    while ((line = read_line_dyn(stdin)) != NULL) {
        line_no++;
        size_t len = strlen(line);
        for (size_t i = 0; i < len / 2; i++) {
            char tmp = line[i]; line[i] = line[len - 1 - i]; line[len - 1 - i] = tmp;
        }
        printf("%d:%zu:%s\\n", line_no, len, line);
        free(line);
    }
    return 0;
}
`,
      },
    ],
  },
  {
    id: 'ex-39',
    code: 'EX39',
    title: 'Packed Bitset Sieve of Eratosthenes',
    elo: 1500,
    tier: 'moderate',
    tags: ['Preprocessor & Bitwise', 'Dynamic Memory', 'Arrays & 2D'],
    estMinutes: 18,
    prompt:
      'Implement `int count_primes_bitset(int n)` returning how many primes `<= n` exist using a heap-allocated PACKED BITSET (`unsigned char *is_comp = calloc((n / 8) + 1, 1)`) — using 8× less RAM than a `char` array! Remember to free the bitset.',
    constraints: '0 <= n <= 1000000. Zero leaks, no i*i overflow.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['small-edges', 'up-to-30', 'up-to-1000', 'up-to-100000']),
    hints: [
      'Macro/helpers: `GET_BIT(b, i)` is `(b[(i) >> 3] >> ((i) & 7)) & 1u`; `SET_BIT(b, i)` is `b[(i) >> 3] |= (unsigned char)(1u << ((i) & 7))`.',
      'Allocate `calloc((size_t)(n / 8 + 1), 1)` so `0` means "still prime" and `1` means "composite"!',
      'Loop `for (int i = 2; i <= n / i; i++)` if `!GET_BIT(comp, i)`, mark `for (int j = i * i; j <= n; j += i) SET_BIT(comp, j);`.',
    ],
    catchTitle: 'Invert Bit Meaning (0 = Prime) to Leverage calloc() Zero-Fill',
    catchExplanation:
      'Storing `is_composite` (instead of `is_prime`) lets `calloc` initialize the entire bitset in one shot and uses 1 bit per integer — 125 KB for 1,000,000 numbers!',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>

${CHECK_HEADER}

int count_primes_bitset(int n) {
    // TODO: packed unsigned char bitset sieve; remember to free!
    (void)n;
    return -1;
}

int main(void) {
    CHECK(count_primes_bitset(0) == 0 && count_primes_bitset(1) == 0 && count_primes_bitset(2) == 1);
    CHECK(count_primes_bitset(30) == 10);
    CHECK(count_primes_bitset(1000) == 168);
    CHECK(count_primes_bitset(100000) == 9592);
    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-40',
    code: 'EX40',
    title: 'Recursive Flood-Fill Area & Perimeter',
    elo: 1550,
    tier: 'moderate',
    tags: ['Functions & Recursion', 'Arrays & 2D', 'Pointers'],
    estMinutes: 18,
    prompt:
      'Given an `R × C` character grid (flat `char *grid`), implement `void flood_stats(char *grid, int R, int C, int r, int c, char target, char fill, int *area, int *perim)` that flood-fills the 4-connected region of `target` starting at `(r, c)` with `fill`, computing its exact `area` and `perimeter` (number of edges touching the grid border OR a non-region cell).',
    constraints: 'Beware: if `target == fill`, do NOT infinitely recurse!',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['single-cell', '2x2-square', 'L-shape-with-hole', 'target-equals-fill-or-miss']),
    hints: [
      'CRITICAL CATCH: When measuring perimeter while mutating `grid[r][c] = fill`, a neighbor already visited is now `fill`, NOT an external border! Only add `+1` to perimeter when a neighbor is out of bounds OR neither `target` nor `fill` (or use a separate visited array)!',
      'Even cleaner: track a `visited` array (or temporary sentinel `\'#\'` distinct from both `target` and `fill`, then convert `\'#\'` to `fill` at the end) so neighbors inside the same component are NEVER miscounted as external edges!',
      'Guard at start: if `(r, c)` out of bounds or `grid[r*C+c] != target`, set `*area = *perim = 0` and return.',
    ],
    catchTitle: 'Mutating Cells to `fill` Confuses Visited Neighbors with External Walls',
    catchExplanation:
      'If `grid` ALREADY contains `fill` cells next to your region, checking `neighbor != fill` fails to count the boundary between them! Using a clean `visited` array guarantees exact perimeter even when `target == fill`.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

${CHECK_HEADER}

void flood_stats(char *grid, int R, int C, int r, int c, char target, char fill, int *area, int *perim) {
    // TODO
    (void)grid; (void)R; (void)C; (void)r; (void)c; (void)target; (void)fill;
    *area = 0; *perim = 0;
}

int main(void) {
    int area = -1, perim = -1;
    char g1[] = "...#....."; /* 3x3 with single # at (1,0) */
    flood_stats(g1, 3, 3, 1, 0, '#', 'X', &area, &perim);
    CHECK(area == 1 && perim == 4 && g1[3] == 'X');

    char g2[] = "##.##...."; /* 3x3 with 2x2 # at top-left, plus # at (1,2) detached */
    flood_stats(g2, 3, 3, 0, 0, '#', '.', &area, &perim);
    CHECK(area == 4 && perim == 8);

    char g3[] = "###" "#.#" "###"; /* 3x3 ring: 8 cells, outer perim 12 + inner hole 4 = 16 */
    flood_stats(g3, 3, 3, 0, 0, '#', '@', &area, &perim);
    CHECK(area == 8 && perim == 16);

    char g4[] = "AA" "AB";
    flood_stats(g4, 2, 2, 0, 0, 'A', 'A', &area, &perim);
    CHECK(area == 3 && perim == 8);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-41',
    code: 'EX41',
    title: 'In-Place Matrix Row Compaction (Drop All-Zero Rows)',
    elo: 1550,
    tier: 'moderate',
    tags: ['Double Pointers', 'Dynamic Memory', 'Arrays & 2D'],
    estMinutes: 18,
    prompt:
      'Given `int ***mat` and `int *rows` (with `cols` columns), implement `int compact_nonzero_rows(int ***mat, int *rows, int cols)` removing and `free()`ing every row whose elements are all `0`, preserving the order of non-zero rows by shifting row pointers in place, shrinking `*mat` with `realloc` (or setting `*mat = NULL` if 0 rows remain!), and returning the number of rows removed.',
    constraints: 'Zero memory leaks even when ALL rows are zero!',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['mixed-rows', 'all-zero-rows-becomes-NULL', 'no-zero-rows', 'negative-and-pos-cancelling-not-zero']),
    hints: [
      'A row is all-zero ONLY if EVERY element `row[c] == 0` — NOT if the row sum is `0` (e.g., `{-5, 5}` is NOT an all-zero row!).',
      'Use write cursor `w = 0`: if row `r` is all-zero, `free(a[r])`; else `a[w++] = a[r]`.',
      'If `w == 0`, call `free(a); *mat = NULL; *rows = 0;` instead of `realloc(a, 0)`!',
    ],
    catchTitle: 'Sum == 0 Is NOT All-Zero, and Never Call realloc(a, 0) Blindly',
    catchExplanation:
      'Checking `sum == 0` wrongly deletes `{-3, 3}`! And freeing + setting `*mat = NULL` when `w == 0` avoids platform-dependent `realloc(p, 0)` leaks.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>

${CHECK_HEADER}

static int **make_mat(int r, int c, const int *vals) {
    int **a = malloc((size_t)r * sizeof(*a));
    for (int i = 0; i < r; i++) {
        a[i] = malloc((size_t)c * sizeof(int));
        for (int j = 0; j < c; j++) a[i][j] = vals[i * c + j];
    }
    return a;
}
static void free_mat(int **a, int r) {
    if (!a) return;
    for (int i = 0; i < r; i++) free(a[i]);
    free(a);
}

int compact_nonzero_rows(int ***mat, int *rows, int cols) {
    // TODO
    (void)mat; (void)rows; (void)cols;
    return -1;
}

int main(void) {
    int d1[] = {0,0,0, 1,2,3, 0,0,0, 4,0,5};
    int r1 = 4; int **m1 = make_mat(r1, 3, d1);
    CHECK(compact_nonzero_rows(&m1, &r1, 3) == 2 && r1 == 2 && m1[0][0] == 1 && m1[1][2] == 5);
    free_mat(m1, r1);

    int d2[] = {0,0, 0,0};
    int r2 = 2; int **m2 = make_mat(r2, 2, d2);
    CHECK(compact_nonzero_rows(&m2, &r2, 2) == 2 && r2 == 0 && m2 == NULL);

    int d3[] = {1,0, 0,2};
    int r3 = 2; int **m3 = make_mat(r3, 2, d3);
    CHECK(compact_nonzero_rows(&m3, &r3, 2) == 0 && r3 == 2);
    free_mat(m3, r3);

    int d4[] = {-5, 5,  0, 0};
    int r4 = 2; int **m4 = make_mat(r4, 2, d4);
    CHECK(compact_nonzero_rows(&m4, &r4, 2) == 1 && r4 == 1 && m4[0][0] == -5);
    free_mat(m4, r4);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-42',
    code: 'EX42',
    title: 'BST Insert, True Validation & Post-Order Free',
    elo: 1550,
    tier: 'moderate',
    tags: ['Structs', 'Functions & Recursion', 'Dynamic Memory'],
    estMinutes: 18,
    prompt:
      'Implement `BSTNode *bst_insert(BSTNode *root, int key)` (ignoring duplicates), `int bst_is_valid(const BSTNode *root)` checking strict BST ordering across ENTIRE subtrees (even when keys include `INT_MIN` or `INT_MAX`!), and `void bst_free(BSTNode *root)`.',
    constraints: 'Must reject deep ancestor violations AND accept valid trees containing INT_MIN and INT_MAX!',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['insert-and-valid', 'deep-violation-rejected', 'INT_MIN-and-INT_MAX-valid', 'duplicate-ignored']),
    hints: [
      'Write helper `static int valid_range(const BSTNode *n, long long lo, long long hi)` called with `(root, (long long)INT_MIN - 1, (long long)INT_MAX + 1)`!',
      'Using `long long` bounds strictly outside `INT_MIN..INT_MAX` lets a single node with `INT_MIN` or `INT_MAX` pass cleanly without special flags.',
      'Free in post-order: `bst_free(root->left); bst_free(root->right); free(root);`.',
    ],
    catchTitle: 'Local Child Checks Miss Deep Violations & INT_MIN Breaks int Bounds',
    catchExplanation:
      'A node `15` inside the right child of `5` (which is left of `10`) looks valid locally (`15 > 5`), yet violates ancestor `10`! Propagating wide `(long long)` bounds catches both deep bugs and `INT_MIN`/`INT_MAX` edge cases.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

${CHECK_HEADER}

typedef struct BSTNode {
    int key;
    struct BSTNode *left, *right;
} BSTNode;

BSTNode *bst_insert(BSTNode *root, int key) {
    // TODO
    (void)key;
    return root;
}

int bst_is_valid(const BSTNode *root) {
    // TODO
    (void)root;
    return -1;
}

void bst_free(BSTNode *root) {
    // TODO
    (void)root;
}

int main(void) {
    BSTNode *r = NULL;
    int vals[] = {10, 5, 15, 3, 7, 12, 20};
    for (int i = 0; i < 7; i++) r = bst_insert(r, vals[i]);
    CHECK(r != NULL && bst_is_valid(r) == 1);

    /* Manually craft a deep violation: 10 -> left 5 -> right 12 (> 10!) */
    BSTNode bad3 = {12, NULL, NULL};
    BSTNode bad2 = {5, NULL, &bad3};
    BSTNode bad1 = {10, &bad2, NULL};
    CHECK(bst_is_valid(&bad1) == 0);

    BSTNode *ext = NULL;
    ext = bst_insert(ext, INT_MIN);
    ext = bst_insert(ext, INT_MAX);
    CHECK(ext != NULL && bst_is_valid(ext) == 1);

    int before_key = r ? r->key : -1;
    r = bst_insert(r, 10); /* duplicate ignored */
    CHECK(r != NULL && r->key == before_key && bst_is_valid(r) == 1);

    bst_free(r);
    bst_free(ext);
    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-43',
    code: 'EX43',
    title: 'Generic void * lower_bound Binary Search',
    elo: 1600,
    tier: 'moderate',
    tags: ['Function Pointers', 'Pointers', 'Control Flow'],
    estMinutes: 18,
    prompt:
      'Implement `size_t lower_bound_generic(const void *base, size_t n, size_t elem_size, const void *key, int (*cmp)(const void *, const void *))` returning the FIRST index `i` in `0..n` where `cmp(elem[i], key) >= 0` (or `n` if all elements are `< key`). Must work for ANY element type (`int`, `double`, `struct`)!',
    constraints: 'O(log n). No `void *` arithmetic (cast to `const char *`) and no `(lo + hi) / 2` overflow.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['first-of-duplicates', 'insert-point-between', 'greater-than-all-returns-n', 'double-type-and-empty']),
    hints: [
      'Use half-open interval `[lo, hi)` starting with `size_t lo = 0, hi = n;` and `while (lo < hi)`.',
      'Compute `size_t mid = lo + (hi - lo) / 2;` and `const void *elem = (const char *)base + mid * elem_size;`.',
      'If `cmp(elem, key) < 0`, set `lo = mid + 1`; else set `hi = mid`. Return `lo`!',
    ],
    catchTitle: 'Byte-Striding const void * & Half-Open Binary Search',
    catchExplanation:
      'Generic C APIs (`qsort`, `bsearch`) have no compile-time type info: casting `base` to `const char *` lets you step by `mid * elem_size` bytes cleanly without UB.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stddef.h>

${CHECK_HEADER}

size_t lower_bound_generic(const void *base, size_t n, size_t elem_size,
                           const void *key, int (*cmp)(const void *, const void *)) {
    // TODO
    (void)base; (void)n; (void)elem_size; (void)key; (void)cmp;
    return 999;
}

static int cmp_int(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

static int cmp_dbl(const void *a, const void *b) {
    double x = *(const double *)a, y = *(const double *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int a[] = {1, 3, 3, 3, 7, 10};
    int k1 = 3, k2 = 5, k3 = 99;
    CHECK(lower_bound_generic(a, 6, sizeof(int), &k1, cmp_int) == 1);
    CHECK(lower_bound_generic(a, 6, sizeof(int), &k2, cmp_int) == 4);
    CHECK(lower_bound_generic(a, 6, sizeof(int), &k3, cmp_int) == 6);

    double d[] = {-2.5, 0.5, 1.5, 4.0};
    double dk = 0.6;
    CHECK(lower_bound_generic(d, 4, sizeof(double), &dk, cmp_dbl) == 2 &&
          lower_bound_generic(d, 0, sizeof(double), &dk, cmp_dbl) == 0);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-44',
    code: 'EX44',
    title: 'Merge Two Sorted Linked Lists + Dedup (Zero Leaks)',
    elo: 1600,
    tier: 'moderate',
    tags: ['Linked Lists', 'Double Pointers', 'Dynamic Memory'],
    estMinutes: 20,
    prompt:
      'Implement `Node *merge_unique(Node *a, Node *b)` merging two ascending singly linked lists into ONE ascending list with NO duplicate values — reusing existing nodes from `a` and `b` and calling `free()` on every discarded duplicate node (including duplicates INSIDE `a` or `b` themselves!).',
    constraints: 'O(n + m) time, O(1) extra space, zero memory leaks.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['interleaved-with-dups', 'internal-dups-freed', 'one-list-empty', 'both-identical']),
    hints: [
      'Pick the smaller head `Node *pick` each step (from `a` or `b`, advancing that pointer).',
      'Compare `pick->val` against the last appended node `tail->val` (if `tail != &dummy`).',
      'If duplicate, `free(pick);`! Otherwise attach `tail->next = pick; tail = pick; tail->next = NULL;`.',
    ],
    catchTitle: 'Splicing + Freeing Duplicates Prevents Leaks in In-Place List Merges',
    catchExplanation:
      'Simply skipping a duplicate pointer (`a = a->next`) leaks that heap node! Checking every picked node against `tail` handles cross-list AND intra-list duplicates in one unified 6-line loop.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>

${CHECK_HEADER}

typedef struct Node { int val; struct Node *next; } Node;

static Node *make_list(const int *a, int n) {
    Node *h = NULL, **pp = &h;
    for (int i = 0; i < n; i++) {
        *pp = malloc(sizeof(Node)); (*pp)->val = a[i]; (*pp)->next = NULL;
        pp = &(*pp)->next;
    }
    return h;
}
static void free_list(Node *h) { while (h) { Node *nx = h->next; free(h); h = nx; } }
static int eq_list(const Node *h, const int *e, int n) {
    for (int i = 0; i < n; i++) { if (!h || h->val != e[i]) return 0; h = h->next; }
    return h == NULL;
}

Node *merge_unique(Node *a, Node *b) {
    // TODO: splice unique nodes and free all duplicate nodes!
    (void)a; (void)b;
    return NULL;
}

int main(void) {
    int a1[] = {1, 3, 5}, b1[] = {2, 3, 6}, e1[] = {1, 2, 3, 5, 6};
    Node *m1 = merge_unique(make_list(a1, 3), make_list(b1, 3));
    CHECK(eq_list(m1, e1, 5)); free_list(m1);

    int a2[] = {1, 1, 2, 2}, b2[] = {2, 3, 3}, e2[] = {1, 2, 3};
    Node *m2 = merge_unique(make_list(a2, 4), make_list(b2, 3));
    CHECK(eq_list(m2, e2, 3)); free_list(m2);

    int b3[] = {-5, -5, 0}, e3[] = {-5, 0};
    Node *m3 = merge_unique(NULL, make_list(b3, 3));
    CHECK(eq_list(m3, e3, 2)); free_list(m3);

    int a4[] = {4, 4}, b4[] = {4, 4}, e4[] = {4};
    Node *m4 = merge_unique(make_list(a4, 2), make_list(b4, 2));
    CHECK(eq_list(m4, e4, 1)); free_list(m4);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-45',
    code: 'EX45',
    title: 'RPN Calculator with Negative Tokens & Error Checks (IO)',
    elo: 1600,
    tier: 'moderate',
    tags: ['I/O & Parsing', 'Strings', 'Dynamic Memory', 'Control Flow'],
    estMinutes: 20,
    prompt:
      'Read lines from `stdin`, each a space-separated Reverse Polish Notation (postfix) expression supporting integers (including negative ones like `-5`!), `+`, `-`, `*`, `/` (integer truncation). Print the `long long` result per line, or `ERR` if there is division by zero, stack underflow, an invalid token, or != 1 value left on the stack.',
    constraints: 'Beware: `"-"` is subtraction, whereas `"-5"` is a negative integer!',
    checkMode: 'io',
    maxScore: 100,
    tests: [
      { id: 't1', name: 'valid ops and negative ints', stdin: '3 4 + 2 *\n-10 3 / 5 -\n', expectedStdout: '14\n-8', points: 34 },
      { id: 't2', name: 'div by zero & underflow', stdin: '5 0 /\n4 +\n', expectedStdout: 'ERR\nERR', points: 33 },
      { id: 't3', name: 'leftover stack & bad token', stdin: '1 2 3 +\n2 foo +\n', expectedStdout: 'ERR\nERR', points: 33 },
    ],
    hints: [
      'Check if a token is a single-character operator (`strlen(tok) == 1 && strchr("+-*/", tok[0])`) BEFORE parsing as a number!',
      'Parse numbers strictly with `strtoll(tok, &end, 10)` checking `end != tok && *end == \'\\0\'` so `"foo"` or `"12x"` is rejected.',
      'For `a b -`, remember `b` was popped FIRST and `a` SECOND — compute `a - b` and `a / b` (after checking `b == 0`)!',
    ],
    catchTitle: 'Disambiguating "-" (Operator) vs "-5" (Negative Operand)',
    catchExplanation:
      'Checking `tok[0] == \'-\'` alone misclassifies `"-5"` as subtraction! Checking `tok[1] == \'\\0\'` cleanly separates the 1-character operator from negative integers.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    char line[1024];
    while (fgets(line, sizeof(line), stdin) != NULL) {
        line[strcspn(line, "\\r\\n")] = '\\0';
        if (line[0] == '\\0') continue;
        // TODO: evaluate RPN line using a dynamic (or growable) long long stack and print result or ERR
    }
    return 0;
}
`,
      },
    ],
  },
];
