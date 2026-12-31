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

export const HARD_EXERCISES: BankExercise[] = [
  {
    id: 'ex-46',
    code: 'EX46',
    title: 'Linked List Merge Sort (O(n log n), Zero Allocations)',
    elo: 1700,
    tier: 'hard',
    tags: ['Linked Lists', 'Functions & Recursion', 'Pointers'],
    estMinutes: 25,
    prompt:
      'Implement `Node *list_mergesort(Node *head)` sorting a singly linked list in ascending order in O(n log n) time WITHOUT allocating any new nodes. Catch: splitting a 2-node list with `slow = head, fast = head` fails to split (2 + 0 -> infinite recursion!).',
    constraints: 'O(n log n) time, O(log n) recursion stack, 0 heap allocations.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['random-with-negatives', 'two-node-split-catch', 'already-reversed', 'empty-and-single']),
    hints: [
      'Base case: `if (!head || !head->next) return head;`.',
      'Start `Node *slow = head, *fast = head->next;` and advance while `fast && fast->next`. Then `Node *mid = slow->next; slow->next = NULL;` guarantees a 2-node list splits 1 + 1!',
      'Recursively sort `left = list_mergesort(head)` and `right = list_mergesort(mid)`, then splice them with a stack dummy head.',
    ],
    catchTitle: 'fast = head->next Prevents 2-Node Infinite Recursion',
    catchExplanation:
      'If both `slow` and `fast` start at `head` on a 2-node list, `slow` lands on node 2 and `slow->next` is `NULL`, so the left half stays length 2 forever! Starting `fast = head->next` ensures strict halving.',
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

Node *list_mergesort(Node *head) {
    // TODO
    return head;
}

int main(void) {
    int a1[] = {4, -2, 7, 1, 4, -9, 0}, e1[] = {-9, -2, 0, 1, 4, 4, 7};
    Node *l1 = list_mergesort(make_list(a1, 7));
    CHECK(eq_list(l1, e1, 7)); free_list(l1);

    int a2[] = {9, 2}, e2[] = {2, 9};
    Node *l2 = list_mergesort(make_list(a2, 2));
    CHECK(eq_list(l2, e2, 2)); free_list(l2);

    int a3[] = {5, 4, 3, 2, 1}, e3[] = {1, 2, 3, 4, 5};
    Node *l3 = list_mergesort(make_list(a3, 5));
    CHECK(eq_list(l3, e3, 5)); free_list(l3);

    int a4[] = {42};
    Node *l4 = list_mergesort(make_list(a4, 1));
    CHECK(list_mergesort(NULL) == NULL && eq_list(l4, a4, 1)); free_list(l4);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-47',
    code: 'EX47',
    title: '2D Prefix Sums & Max k×k Submatrix (O(R·C))',
    elo: 1700,
    tier: 'hard',
    tags: ['Arrays & 2D', 'Dynamic Memory', 'Types & Overflow'],
    estMinutes: 25,
    prompt:
      'Implement `long long max_kxk_sum(int R, int C, const int *grid, int k)` finding the maximum sum of any `k × k` square submatrix in O(R·C) time using a heap-allocated `(R+1) × (C+1)` 2D prefix sum table (`long long`). Handle all-negative grids and `k == R == C`!',
    constraints: '1 <= k <= min(R, C). Must run in O(R·C), zero leaks.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['3x4-k2', 'all-negative-grid', 'k-equals-full', 'large-values-long-long']),
    hints: [
      'Allocate `long long *P = calloc((size_t)(R + 1) * (C + 1), sizeof(long long));` with row width `W = C + 1`.',
      'Build: `P[(r+1)*W + (c+1)] = grid[r*C + c] + P[r*W + (c+1)] + P[(r+1)*W + c] - P[r*W + c];`.',
      'Sum of `[r..r+k-1] × [c..c+k-1]` is `P[(r+k)*W + (c+k)] - P[r*W + (c+k)] - P[(r+k)*W + c] + P[r*W + c]`. Initialize `best` from the first window (not `0`)!',
    ],
    catchTitle: 'Inclusion-Exclusion + (R+1)×(C+1) Padding Eliminates Border Ifs',
    catchExplanation:
      'Adding a 0-padded row 0 and col 0 turns 4 messy boundary cases into one single inclusion-exclusion formula, accelerating 1000×1000 queries from O(R·C·k²) down to O(R·C).',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>

${CHECK_HEADER}

long long max_kxk_sum(int R, int C, const int *grid, int k) {
    // TODO: O(R*C) using 2D prefix sums; free prefix table!
    (void)R; (void)C; (void)grid; (void)k;
    return -999999999LL;
}

int main(void) {
    int g1[] = {1,2,-1,4, -3,5,6,1, 2,4,3,-2};
    CHECK(max_kxk_sum(3, 4, g1, 2) == 18); /* 5+6+4+3 */

    int g2[] = {-10,-5,-8, -3,-1,-4, -9,-2,-7};
    CHECK(max_kxk_sum(3, 3, g2, 2) == -14); /* -1-4-2-7 */

    int g3[] = {2,3, 4,5};
    CHECK(max_kxk_sum(2, 2, g3, 2) == 14);

    int g4[] = {1000000000, 1000000000, 1000000000, 1000000000};
    CHECK(max_kxk_sum(2, 2, g4, 2) == 4000000000LL);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-48',
    code: 'EX48',
    title: 'BST Deletion (All 3 Cases + Zero Leaks)',
    elo: 1700,
    tier: 'hard',
    tags: ['Structs', 'Functions & Recursion', 'Dynamic Memory'],
    estMinutes: 25,
    prompt:
      'Implement `BSTNode *bst_delete(BSTNode *root, int key)` handling leaf deletion, 1-child deletion, and 2-child deletion (replacing with the in-order successor — minimum of the right subtree — and deleting that successor without losing its right child!). Zero leaks.',
    constraints: 'Handle deleting the root itself and deleting a key not in the tree.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['delete-leaf', 'delete-one-child', 'delete-root-two-children-successor-has-right', 'delete-missing']),
    hints: [
      'When `key < root->key`, `root->left = bst_delete(root->left, key);`; when `key > root->key`, recurse right.',
      'When `key == root->key`: if `!root->left`, return `root->right` after `free(root)`; if `!root->right`, return `root->left` after `free(root)`.',
      '2-child case: find `BSTNode *succ = root->right; while (succ->left) succ = succ->left;`, copy `root->key = succ->key;`, then `root->right = bst_delete(root->right, succ->key);`!',
    ],
    catchTitle: 'In-Order Successor May Still Have a Right Subtree',
    catchExplanation:
      'A classic bug is freeing the successor directly and dropping `succ->right`! Recursing `root->right = bst_delete(root->right, succ->key)` automatically preserves `succ->right` via the 0/1-child branch.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>

${CHECK_HEADER}

typedef struct BSTNode { int key; struct BSTNode *left, *right; } BSTNode;

static BSTNode *bst_insert(BSTNode *r, int k) {
    if (!r) { r = calloc(1, sizeof(*r)); r->key = k; return r; }
    if (k < r->key) r->left = bst_insert(r->left, k);
    else if (k > r->key) r->right = bst_insert(r->right, k);
    return r;
}
static void bst_free(BSTNode *r) { if (!r) return; bst_free(r->left); bst_free(r->right); free(r); }
static void inorder(const BSTNode *r, int *out, int *n) {
    if (!r) return;
    inorder(r->left, out, n); out[(*n)++] = r->key; inorder(r->right, out, n);
}
static int eq(const int *a, const int *b, int n) {
    for (int i = 0; i < n; i++) if (a[i] != b[i]) return 0;
    return 1;
}

BSTNode *bst_delete(BSTNode *root, int key) {
    // TODO
    (void)key;
    return root;
}

int main(void) {
    BSTNode *r = NULL;
    int init[] = {10, 5, 15, 3, 12, 20, 13};
    for (int i = 0; i < 7; i++) r = bst_insert(r, init[i]);

    r = bst_delete(r, 3); /* leaf */
    int out[10], n = 0, e1[] = {5,10,12,13,15,20};
    inorder(r, out, &n);
    CHECK(n == 6 && eq(out, e1, 6));

    r = bst_delete(r, 12); /* 1 child (13) */
    n = 0; int e2[] = {5,10,13,15,20};
    inorder(r, out, &n);
    CHECK(n == 5 && eq(out, e2, 5));

    r = bst_insert(r, 12); /* re-add 12 under 13? Actually 12 < 13, now 10's successor is 12 with no right, add 11? */
    r = bst_delete(r, 10); /* delete root with 2 children; successor 12 has no left */
    n = 0; int e3[] = {5,13,15,20};
    /* 12 replaced 10, so keys are 5,12,13,15,20; delete 12 too */
    r = bst_delete(r, 12);
    inorder(r, out, &n);
    CHECK(n == 4 && eq(out, e3, 4));

    r = bst_delete(r, 999); /* missing */
    n = 0; inorder(r, out, &n);
    CHECK(n == 4 && eq(out, e3, 4));

    bst_free(r);
    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-49',
    code: 'EX49',
    title: 'Type-Erased Generic Vector (void * + Destructor)',
    elo: 1750,
    tier: 'hard',
    tags: ['Dynamic Memory', 'Function Pointers', 'Structs', 'Pointers'],
    estMinutes: 25,
    prompt:
      'Implement a generic container `GenVec` storing arbitrary fixed-size elements (`elem_size` bytes) via `void *data`, supporting `gv_init`, `gv_push(v, const void *elem)`, `gv_get(v, size_t idx)`, `gv_erase(v, size_t idx, void (*dtor)(void *))`, and `gv_free(v, void (*dtor)(void *))`. Test with BOTH `int`s and heap-owning `char *` strings!',
    constraints: 'Use `(char *)v->data + i * v->elem_size`, `memmove` on erase, and invoke `dtor` when non-NULL so zero strings leak!',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['int-push-and-get', 'int-erase-shift', 'owned-string-dtor-erase', 'owned-string-dtor-free-all']),
    hints: [
      'Element `i` lives at `(char *)v->data + i * v->elem_size`.',
      'In `gv_erase`: call `if (dtor) dtor(slot);` FIRST, then `memmove(slot, slot + v->elem_size, (v->len - 1 - idx) * v->elem_size);` and `v->len--`.',
      'In `gv_free`: if `dtor`, loop `i = 0..v->len-1` calling `dtor((char *)v->data + i * v->elem_size)`, then `free(v->data)`.',
    ],
    catchTitle: 'Generic C Containers Pair elem_size With an Optional Destructor Callback',
    catchExplanation:
      'When storing `char *` pointers inside a generic `void *` vector, `free(v->data)` only frees the pointer array — the destructor callback `dtor(void *slot)` frees each owned string cleanly!',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

${CHECK_HEADER}

typedef struct {
    void *data;
    size_t elem_size;
    size_t len;
    size_t cap;
} GenVec;

void gv_init(GenVec *v, size_t elem_size) { (void)v; (void)elem_size; }
int gv_push(GenVec *v, const void *elem) { (void)v; (void)elem; return 0; }
void *gv_get(const GenVec *v, size_t idx) { (void)v; (void)idx; return NULL; }
int gv_erase(GenVec *v, size_t idx, void (*dtor)(void *)) { (void)v; (void)idx; (void)dtor; return 0; }
void gv_free(GenVec *v, void (*dtor)(void *)) { (void)v; (void)dtor; }

static int dtor_calls = 0;
static void free_str_slot(void *slot) {
    char **ps = (char **)slot;
    free(*ps);
    dtor_calls++;
}
static char *dup_s(const char *s) { char *p = malloc(strlen(s) + 1); strcpy(p, s); return p; }

int main(void) {
    GenVec vi = {0};
    gv_init(&vi, sizeof(int));
    for (int i = 1; i <= 5; i++) gv_push(&vi, &i);
    CHECK(vi.len == 5 && gv_get(&vi, 0) && *(int *)gv_get(&vi, 0) == 1 && *(int *)gv_get(&vi, 4) == 5);

    CHECK(gv_erase(&vi, 1, NULL) == 1 && vi.len == 4 && *(int *)gv_get(&vi, 1) == 3);
    gv_free(&vi, NULL);

    GenVec vs = {0};
    gv_init(&vs, sizeof(char *));
    char *s1 = dup_s("alpha"), *s2 = dup_s("beta"), *s3 = dup_s("gamma");
    gv_push(&vs, &s1); gv_push(&vs, &s2); gv_push(&vs, &s3);
    CHECK(gv_erase(&vs, 1, free_str_slot) == 1 && dtor_calls == 1 &&
          vs.len == 2 && strcmp(*(char **)gv_get(&vs, 1), "gamma") == 0);

    gv_free(&vs, free_str_slot);
    CHECK(dtor_calls == 3 && vs.data == NULL);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-50',
    code: 'EX50',
    title: 'RFC-Style Quoted CSV Tokenizer (char **)',
    elo: 1750,
    tier: 'hard',
    tags: ['Strings', 'Dynamic Memory', 'I/O & Parsing', 'Double Pointers'],
    estMinutes: 25,
    prompt:
      'Implement `int parse_csv_line(const char *line, char ***out_fields, int *out_count)` parsing a CSV line where fields may be empty (`a,,b` -> 3 fields!), wrapped in double quotes containing commas (`"a, b",c`), and contain escaped quotes (`"say ""hi"""` -> `say "hi"`). On unclosed quotes, free all partially allocated fields, set `*out_fields = NULL; *out_count = 0;`, and return `0`!',
    constraints: 'Zero memory leaks on both valid and malformed CSV lines.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['quoted-comma', 'escaped-quotes', 'empty-fields-preserved', 'unclosed-quote-clean-error']),
    hints: [
      'Write a clean state loop parsing one field at a time until `\'\\0\'`: if `*p == \'"\'`, consume quoted mode (treating `""` as one literal `"` until closing `"` followed by `,` or `\'\\0\'`).',
      'If a line ends with a trailing comma (`"a,"`), there IS a final empty field `""` after that comma!',
      'On any syntax error (unclosed quote or junk after closing quote), free every string built so far before returning `0`.',
    ],
    catchTitle: 'Error Cleanup Path Must Free Every Earlier Token',
    catchExplanation:
      'A classic memory leak occurs only on INVALID inputs: parsing fields 1 and 2 succeeds, field 3 has an unclosed quote, and returning `0` early leaks fields 1 and 2 unless you unwind them!',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

${CHECK_HEADER}

int parse_csv_line(const char *line, char ***out_fields, int *out_count) {
    // TODO
    (void)line;
    *out_fields = NULL;
    *out_count = 0;
    return 0;
}

static void free_fields(char **f, int n) {
    if (!f) return;
    for (int i = 0; i < n; i++) free(f[i]);
    free(f);
}

int main(void) {
    char **f = NULL; int n = 0;
    CHECK(parse_csv_line("1001,\\"Nguyen, An\\",3.9", &f, &n) == 1 &&
          n == 3 && strcmp(f[0], "1001") == 0 && strcmp(f[1], "Nguyen, An") == 0 && strcmp(f[2], "3.9") == 0);
    free_fields(f, n);

    CHECK(parse_csv_line("\\"say \\"\\"hi\\"\\"\\",ok", &f, &n) == 1 &&
          n == 2 && strcmp(f[0], "say \\"hi\\"") == 0 && strcmp(f[1], "ok") == 0);
    free_fields(f, n);

    CHECK(parse_csv_line("a,,b,", &f, &n) == 1 &&
          n == 4 && strcmp(f[1], "") == 0 && strcmp(f[3], "") == 0);
    free_fields(f, n);

    CHECK(parse_csv_line("ok,\\"unclosed", &f, &n) == 0 && f == NULL && n == 0);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-51',
    code: 'EX51',
    title: 'N-D Tensor Arbitrary Axis Reduction Callback',
    elo: 1800,
    tier: 'hard',
    tags: ['Arrays & 2D', 'Structs', 'Function Pointers', 'Dynamic Memory'],
    estMinutes: 28,
    prompt:
      'Implement Lecture 8’s flagship generalization: `int *tensor_reduce_axis(const Tensor *t, int axis, int (*op)(int, int), size_t *out_len)` collapsing arbitrary dimension `axis` (`0 <= axis < t->ndim`) of an N-D row-major flat tensor using associative reducer `op` (`sum`, `max`, `min`), returning a heap array of size `total / shape[axis]`.',
    constraints: 'Works for ANY ndim >= 1 and ANY valid axis 0..ndim-1. Return NULL on invalid axis.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['reduce-axis-0', 'reduce-axis-1', 'reduce-axis-2-max', 'invalid-axis-NULL']),
    hints: [
      'Decompose any flat tensor around `axis` into 3 scalars: `outer = prod(shape[0..axis-1])`, `ax = shape[axis]`, `inner = prod(shape[axis+1..ndim-1])`!',
      'Output has `outer * inner` elements: `out[o * inner + i]` folds `t->data[(o * ax + k) * inner + i]` for `k = 0..ax-1`!',
      'Start `acc = t->data[(o * ax + 0) * inner + i]` and loop `k = 1..ax-1` — works cleanly for `sum`, `max`, AND `min` without needing an identity value!',
    ],
    catchTitle: 'Every Axis Reduction Factors Into (outer × axis_len × inner)',
    catchExplanation:
      'You do NOT need N nested loops! Any N-D row-major tensor collapses to 3 nested loops `(outer, axis_len, inner)` — the exact trick used inside NumPy and PyTorch C kernels.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>

${CHECK_HEADER}

typedef struct {
    int ndim;
    int *shape;
    int *data;
} Tensor;

int *tensor_reduce_axis(const Tensor *t, int axis, int (*op)(int, int), size_t *out_len) {
    // TODO
    (void)t; (void)axis; (void)op;
    *out_len = 0;
    return NULL;
}

static int op_sum(int a, int b) { return a + b; }
static int op_max(int a, int b) { return a > b ? a : b; }
static int eq(const int *a, const int *b, size_t n) {
    for (size_t i = 0; i < n; i++) if (a[i] != b[i]) return 0;
    return 1;
}

int main(void) {
    /* Shape (2, 2, 3):
       [[[1,2,3], [4,5,6]],
        [[7,8,9], [10,11,12]]] */
    int shape[] = {2, 2, 3};
    int data[] = {1,2,3, 4,5,6,  7,8,9, 10,11,12};
    Tensor t = {3, shape, data};
    size_t n = 0;

    int *r0 = tensor_reduce_axis(&t, 0, op_sum, &n);
    int e0[] = {8,10,12, 14,16,18};
    CHECK(r0 != NULL && n == 6 && eq(r0, e0, 6)); free(r0);

    int *r1 = tensor_reduce_axis(&t, 1, op_sum, &n);
    int e1[] = {5,7,9, 17,19,21};
    CHECK(r1 != NULL && n == 6 && eq(r1, e1, 6)); free(r1);

    int *r2 = tensor_reduce_axis(&t, 2, op_max, &n);
    int e2[] = {3, 6, 9, 12};
    CHECK(r2 != NULL && n == 4 && eq(r2, e2, 4)); free(r2);

    CHECK(tensor_reduce_axis(&t, 3, op_sum, &n) == NULL && n == 0);
    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-52',
    code: 'EX52',
    title: 'Linked List Cycle Entry Finder & Safe Unlink',
    elo: 1800,
    tier: 'hard',
    tags: ['Linked Lists', 'Pointers', 'Dynamic Memory'],
    estMinutes: 22,
    prompt:
      'Implement `Node *detect_and_break_cycle(Node *head)` that detects whether a singly linked list has a cycle using O(1) extra memory (Floyd’s Tortoise & Hare), returns the EXACT entry node where the cycle begins (or `NULL` if acyclic), AND sets the cycle tail’s `next` pointer to `NULL` so the caller can safely traverse and `free` the entire list!',
    constraints: 'O(n) time, O(1) space. Must handle self-loop (1-node cycle), head cycle, and acyclic lists.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['cycle-in-middle-broken', 'cycle-at-head', 'single-node-self-loop', 'acyclic-returns-NULL']),
    hints: [
      'Phase 1: advance `slow = slow->next; fast = fast->next->next;` while `fast && fast->next`. If no meeting, return `NULL`.',
      'Phase 2: reset `Node *p = head;` and walk `p` and `slow` 1 step at a time until `p == slow` — that node is `entry`!',
      'Phase 3 (breaking the cycle): start `Node *tail = entry; while (tail->next != entry) tail = tail->next; tail->next = NULL;`. Return `entry`!',
    ],
    catchTitle: 'Breaking the Cycle After Finding Entry Restores Memory Safety',
    catchExplanation:
      'Finding `entry` alone isn’t enough if you need to `free()` the list (freeing a cyclic list causes infinite loop / double-free!). Walking one lap around the cycle to null-terminate `tail->next` makes the list acyclic again.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>

${CHECK_HEADER}

typedef struct Node { int val; struct Node *next; } Node;

static Node *new_node(int v) { Node *n = calloc(1, sizeof(*n)); n->val = v; return n; }
static int free_and_count(Node *h) {
    int c = 0;
    while (h && c < 100) { Node *nx = h->next; free(h); h = nx; c++; }
    return c;
}

Node *detect_and_break_cycle(Node *head) {
    // TODO: return cycle entry node AND set cycle tail->next = NULL; or NULL if acyclic
    (void)head;
    return NULL;
}

int main(void) {
    Node *a = new_node(1), *b = new_node(2), *c = new_node(3), *d = new_node(4);
    a->next = b; b->next = c; c->next = d; d->next = b; /* cycle at b */
    CHECK(detect_and_break_cycle(a) == b && d->next == NULL && free_and_count(a) == 4);

    Node *x = new_node(10), *y = new_node(20);
    x->next = y; y->next = x; /* cycle at head x */
    CHECK(detect_and_break_cycle(x) == x && y->next == NULL && free_and_count(x) == 2);

    Node *self = new_node(7);
    self->next = self;
    CHECK(detect_and_break_cycle(self) == self && self->next == NULL && free_and_count(self) == 1);

    Node *p = new_node(1), *q = new_node(2);
    p->next = q;
    CHECK(detect_and_break_cycle(p) == NULL && free_and_count(p) == 2);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-53',
    code: 'EX53',
    title: '2D Convolution with Zero & Clamp Border Modes',
    elo: 1850,
    tier: 'hard',
    tags: ['Arrays & 2D', 'Dynamic Memory', 'Control Flow'],
    estMinutes: 25,
    prompt:
      'Implement Lecture 3’s 2D convolution: `int *convolve2d(const int *img, int R, int C, const int *ker, int K, int clamp_border)` where `K` is an odd kernel size (`1, 3, 5`). Return a NEW `R × C` flat array where out `(r, c)` sums `img[rr, cc] * ker[kr, kc]` over offsets `-K/2 .. +K/2`. If `clamp_border == 0`, out-of-bounds pixels are `0`; if `clamp_border == 1`, coordinates clamp to `[0..R-1]` and `[0..C-1]`.',
    constraints: 'K is odd >= 1. Do not mutate img. Zero leaks.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['identity-kernel', 'box-sum-zero-pad', 'box-sum-clamp-pad', 'edge-kernel-non-square']),
    hints: [
      'Let `int rad = K / 2;`. For each `(r, c)` and `kr = 0..K-1`, `kc = 0..K-1`, compute `int rr = r + kr - rad, cc = c + kc - rad;`.',
      'If `clamp_border`: clamp `rr` to `[0, R-1]` and `cc` to `[0, C-1]` before reading `img[rr * C + cc]`.',
      'If `!clamp_border`: treat any `(rr < 0 || rr >= R || cc < 0 || cc >= C)` as contributing `0`.',
    ],
    catchTitle: 'Never Overwrite the Source Image During a Stencil / Convolution Pass',
    catchExplanation:
      'Writing back into `img[r][c]` in place corrupts the neighboring reads for `(r, c+1)` and `(r+1, c)`! Stencil computations always write into a separate output buffer.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>

${CHECK_HEADER}

int *convolve2d(const int *img, int R, int C, const int *ker, int K, int clamp_border) {
    // TODO
    (void)img; (void)R; (void)C; (void)ker; (void)K; (void)clamp_border;
    return NULL;
}

static int eq(const int *a, const int *b, int n) {
    for (int i = 0; i < n; i++) if (a[i] != b[i]) return 0;
    return 1;
}

int main(void) {
    int img[] = {1,2,3, 4,5,6, 7,8,9};
    int id3[] = {0,0,0, 0,1,0, 0,0,0};
    int *o1 = convolve2d(img, 3, 3, id3, 3, 0);
    CHECK(o1 != NULL && eq(o1, img, 9)); free(o1);

    int box3[] = {1,1,1, 1,1,1, 1,1,1};
    int *o2 = convolve2d(img, 3, 3, box3, 3, 0);
    CHECK(o2 != NULL && o2[0] == 12 && o2[4] == 45 && o2[8] == 28); free(o2);

    int *o3 = convolve2d(img, 3, 3, box3, 3, 1);
    /* corner (0,0) clamped sees: 1,1,2 / 1,1,2 / 4,4,5 = 21 */
    CHECK(o3 != NULL && o3[0] == 21 && o3[4] == 45); free(o3);

    int rect[] = {1, 4, 2,  3, 0, 5}; /* 2x3 */
    int hdiff[] = {-1, 0, 1,  -1, 0, 1,  -1, 0, 1};
    int *o4 = convolve2d(rect, 2, 3, hdiff, 3, 0);
    CHECK(o4 != NULL && o4[1] == (2 + 5) - (1 + 3)); free(o4);

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-54',
    code: 'EX54',
    title: 'Bitmask N-Queens Counter (Backtracking)',
    elo: 1850,
    tier: 'hard',
    tags: ['Functions & Recursion', 'Preprocessor & Bitwise', 'Control Flow'],
    estMinutes: 25,
    prompt:
      'Implement `int count_n_queens(int n)` counting all distinct valid ways to place `n` non-attacking queens on an `n × n` board (`1 <= n <= 13`). Use unsigned bitmasks (`cols`, `diag1`, `diag2`) for O(1) conflict checking and instant backtracking!',
    constraints: 'Must count n = 12 (`14200`) in well under 50ms.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['n1-and-n2-n3', 'n4', 'n8-classic-92', 'n12-fast']),
    hints: [
      'Pass `uint32_t cols, d1, d2` by value into `solve(row, n, cols, d1, d2)` — passing by value means backtracking undoes state automatically!',
      'Available columns in this row: `uint32_t avail = ((1u << n) - 1u) & ~(cols | d1 | d2);`.',
      'Pick lowest set bit `uint32_t bit = avail & -avail;` (or `avail & (~avail + 1u)`), recurse with `(cols | bit, (d1 | bit) << 1, (d2 | bit) >> 1)`, and clear `avail ^= bit`!',
    ],
    catchTitle: 'Value-Passed Bitmasks Give O(1) Check & Automatic State Rollback',
    catchExplanation:
      'Shifting diagonal attack masks left/right as you step down one row replaces O(n) board scans and manual un-marking with 3 single-cycle bitwise operations.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdint.h>

${CHECK_HEADER}

int count_n_queens(int n) {
    // TODO: bitmask backtracking
    (void)n;
    return -1;
}

int main(void) {
    CHECK(count_n_queens(1) == 1 && count_n_queens(2) == 0 && count_n_queens(3) == 0);
    CHECK(count_n_queens(4) == 2);
    CHECK(count_n_queens(8) == 92);
    CHECK(count_n_queens(12) == 14200);
    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-55',
    code: 'EX55',
    title: 'Linear-Probing Hash Table with Tombstones',
    elo: 1900,
    tier: 'hard',
    tags: ['Structs', 'Dynamic Memory', 'Strings', 'Pointers'],
    estMinutes: 30,
    prompt:
      'Implement a string->int hash map (`ht_create`, `ht_put`, `ht_get`, `ht_delete`, `ht_free`) using open addressing (linear probing) with 3 slot states (`EMPTY`, `OCCUPIED`, `TOMBSTONE`). Deleting a key MUST NOT break lookups for keys that collided into later slots!',
    constraints: 'Handle collisions, updates to existing keys, tombstone reuse on insert, and zero leaks.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['put-get-update', 'delete-preserves-probe-chain', 'tombstone-slot-reused', 'clean-free']),
    hints: [
      'When searching in `ht_get`: keep probing over BOTH `OCCUPIED` and `TOMBSTONE` slots, stopping ONLY on `EMPTY` (or full wrap)!',
      'When inserting in `ht_put`: remember the FIRST `TOMBSTONE` seen while scanning forward to verify the key does not already exist later in the probe chain! If key not found, insert at that first tombstone (or first `EMPTY`).',
      'Always `free(slot->key)` when deleting a key AND inside `ht_free` for every `OCCUPIED` slot.',
    ],
    catchTitle: 'Deleting Into EMPTY Breaks Probe Chains; Inserting Without Full Scan Duplicates Keys',
    catchExplanation:
      'If key B collided past key A, deleting A must leave a `TOMBSTONE` so `get(B)` keeps probing. Meanwhile, `put(B)` must scan past the tombstone first so it updates B instead of creating a duplicate B in A’s tombstone!',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

${CHECK_HEADER}

typedef enum { SLOT_EMPTY = 0, SLOT_OCCUPIED = 1, SLOT_TOMBSTONE = 2 } SlotState;

typedef struct {
    char *key;
    int val;
    SlotState state;
} Entry;

typedef struct {
    Entry *entries;
    size_t cap;
    size_t count;
} HashTable;

HashTable *ht_create(size_t cap) { (void)cap; return NULL; }
int ht_put(HashTable *ht, const char *key, int val) { (void)ht; (void)key; (void)val; return 0; }
int ht_get(const HashTable *ht, const char *key, int *out_val) { (void)ht; (void)key; (void)out_val; return 0; }
int ht_delete(HashTable *ht, const char *key) { (void)ht; (void)key; return 0; }
void ht_free(HashTable *ht) { (void)ht; }

int main(void) {
    HashTable *ht = ht_create(8);
    CHECK(ht != NULL && ht_put(ht, "alpha", 10) && ht_put(ht, "beta", 20) && ht_put(ht, "alpha", 99));
    int v = 0;
    CHECK(ht && ht_get(ht, "alpha", &v) && v == 99 && !ht_get(ht, "missing", &v));

    /* Fill tightly to force linear probe chains, then delete middle keys */
    if (ht) {
        ht_put(ht, "k1", 1); ht_put(ht, "k2", 2); ht_put(ht, "k3", 3); ht_put(ht, "k4", 4);
        ht_delete(ht, "k1"); ht_delete(ht, "k2");
        CHECK(ht_get(ht, "k3", &v) && v == 3 && ht_get(ht, "k4", &v) && v == 4 && !ht_get(ht, "k1", &v));

        /* Updating k4 after tombstones must NOT create duplicate k4; re-inserting reuses slots */
        ht_put(ht, "k4", 44);
        ht_put(ht, "k5", 5);
        ht_put(ht, "k6", 6);
        CHECK(ht_get(ht, "k4", &v) && v == 44 && ht_get(ht, "k5", &v) && v == 5 && ht_get(ht, "k6", &v) && v == 6);
        ht_free(ht);
    } else {
        CHECK(0); CHECK(0);
    }

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-56',
    code: 'EX56',
    title: 'BST K-th Smallest & Verified Lowest Common Ancestor',
    elo: 1900,
    tier: 'hard',
    tags: ['Structs', 'Functions & Recursion', 'Pointers'],
    estMinutes: 25,
    prompt:
      'Implement two BST query functions: (1) `int bst_kth_smallest(const BSTNode *root, int k, int *out)` returning `1` with the 1-based `k`-th smallest key in `*out` (or `0` if `k < 1` or `k > size`); (2) `const BSTNode *bst_lca_verified(const BSTNode *root, int a, int b)` returning the Lowest Common Ancestor ONLY IF BOTH `a` AND `b` actually exist in the tree (else `NULL`)!',
    constraints: 'Do NOT use global/static mutable variables inside bst_kth_smallest (pass `int *k` by pointer so repeated calls work cleanly!).',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['kth-multiple-calls', 'kth-out-of-bounds', 'lca-valid-and-ancestor', 'lca-missing-key-returns-NULL']),
    hints: [
      'Pass `int *rem` into `in_order(node, &rem, out)`: recurse left; decrement `(*rem)--`; if `*rem == 0` set `*out = node->key` and return `1`; else recurse right.',
      'A `static` counter inside recursion breaks on the second call — passing `&rem` on the stack is re-entrant and clean!',
      'For `bst_lca_verified`: verify `bst_contains(root, a) && bst_contains(root, b)` FIRST, then walk iteratively: go left if both `< cur->key`, go right if both `> cur->key`, else return `cur`!',
    ],
    catchTitle: 'Static Recursion State Breaks Second Call & Unverified LCA Lies on Missing Keys',
    catchExplanation:
      'Using a `static` variable inside a recursive helper fails on the second test call, and standard BST LCA blindly returns a node even when `b` does not exist in the tree at all!',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>

${CHECK_HEADER}

typedef struct BSTNode { int key; struct BSTNode *left, *right; } BSTNode;

static BSTNode *bst_insert(BSTNode *r, int k) {
    if (!r) { r = calloc(1, sizeof(*r)); r->key = k; return r; }
    if (k < r->key) r->left = bst_insert(r->left, k);
    else if (k > r->key) r->right = bst_insert(r->right, k);
    return r;
}
static void bst_free(BSTNode *r) { if (!r) return; bst_free(r->left); bst_free(r->right); free(r); }

int bst_kth_smallest(const BSTNode *root, int k, int *out) {
    // TODO: no static/global state!
    (void)root; (void)k; (void)out;
    return 0;
}

const BSTNode *bst_lca_verified(const BSTNode *root, int a, int b) {
    // TODO: return NULL if either a or b is missing from the BST!
    (void)root; (void)a; (void)b;
    return NULL;
}

int main(void) {
    BSTNode *r = NULL;
    int vals[] = {20, 10, 30, 5, 15, 25, 35, 12};
    for (int i = 0; i < 8; i++) r = bst_insert(r, vals[i]);

    int out = 0;
    CHECK(bst_kth_smallest(r, 1, &out) == 1 && out == 5 &&
          bst_kth_smallest(r, 4, &out) == 1 && out == 15 &&
          bst_kth_smallest(r, 8, &out) == 1 && out == 35);

    CHECK(bst_kth_smallest(r, 0, &out) == 0 && bst_kth_smallest(r, 9, &out) == 0);

    const BSTNode *l1 = bst_lca_verified(r, 5, 12);
    const BSTNode *l2 = bst_lca_verified(r, 10, 12);
    CHECK(l1 != NULL && l1->key == 10 && l2 != NULL && l2->key == 10);

    CHECK(bst_lca_verified(r, 5, 999) == NULL && bst_lca_verified(r, 999, 5) == NULL);

    bst_free(r);
    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-57',
    code: 'EX57',
    title: 'Compressed Sparse Row (CSR) Matrix-Vector Multiply',
    elo: 1950,
    tier: 'hard',
    tags: ['Arrays & 2D', 'Structs', 'Dynamic Memory', 'Pointers'],
    estMinutes: 25,
    prompt:
      'Scientific C libraries store mostly-zero matrices in **CSR format**: `row_ptr` (length `rows + 1`), `col_idx` (length `nnz`), and `val` (length `nnz`), where non-zero entries of row `r` occupy indices `k = row_ptr[r] .. row_ptr[r + 1] - 1`. Implement `CSRMatrix *csr_from_dense(const int *dense, int rows, int cols)`, `void csr_matvec(const CSRMatrix *m, const int *x, long long *y)`, and `void csr_free(CSRMatrix *m)`.',
    constraints: 'Must handle completely empty rows AND an all-zero matrix (`nnz == 0`) with zero leaks.',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['build-csr-counts', 'matvec-with-empty-rows', 'all-zero-matrix-nnz-0', 'negative-entries']),
    hints: [
      'Pass 1 counts `nnz` (non-zero entries in `dense`). Allocate `row_ptr` of size `rows + 1`, and allocate `col_idx`/`val` ONLY if `nnz > 0` (else `NULL`).',
      'Pass 2 fills `row_ptr[r] = pos;`, appends each non-zero `(c, val)` at `pos++`, and ends with `row_ptr[rows] = pos;`.',
      'In `csr_matvec`: for each row `r`, `long long sum = 0; for (int k = m->row_ptr[r]; k < m->row_ptr[r + 1]; k++) sum += (long long)m->val[k] * x[m->col_idx[k]]; y[r] = sum;`.',
    ],
    catchTitle: 'Empty Rows Have row_ptr[r] == row_ptr[r + 1], and nnz == 0 Needs NULL Guard',
    catchExplanation:
      'CSR encodes empty rows seamlessly when `row_ptr[r] == row_ptr[r+1]` (0 iterations in the inner loop). Setting `col_idx = val = NULL` when `nnz == 0` keeps `malloc`/`free` clean.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>

${CHECK_HEADER}

typedef struct {
    int rows, cols, nnz;
    int *row_ptr;
    int *col_idx;
    int *val;
} CSRMatrix;

CSRMatrix *csr_from_dense(const int *dense, int rows, int cols) {
    // TODO
    (void)dense; (void)rows; (void)cols;
    return NULL;
}

void csr_matvec(const CSRMatrix *m, const int *x, long long *y) {
    // TODO: y[r] = sum_c M[r][c] * x[c]
    (void)m; (void)x; (void)y;
}

void csr_free(CSRMatrix *m) {
    // TODO
    (void)m;
}

int main(void) {
    /* 4x3 with row 1 completely zero */
    int d1[] = {
        5, 0, 2,
        0, 0, 0,
        0, -3, 0,
        4, 0, -1
    };
    int x1[] = {10, 20, 30};
    long long y1[4] = {-1,-1,-1,-1};
    CSRMatrix *m1 = csr_from_dense(d1, 4, 3);
    CHECK(m1 != NULL && m1->nnz == 5 && m1->row_ptr[1] == 2 && m1->row_ptr[2] == 2);

    if (m1) {
        csr_matvec(m1, x1, y1);
        CHECK(y1[0] == 110 && y1[1] == 0 && y1[2] == -60 && y1[3] == 10);
        csr_free(m1);
    } else {
        CHECK(0);
    }

    int d2[] = {0,0, 0,0};
    int x2[] = {5, 6};
    long long y2[2] = {9, 9};
    CSRMatrix *m2 = csr_from_dense(d2, 2, 2);
    CHECK(m2 != NULL && m2->nnz == 0);
    if (m2) {
        csr_matvec(m2, x2, y2);
        CHECK(y2[0] == 0 && y2[1] == 0);
        csr_free(m2);
    } else {
        CHECK(0);
    }

    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-58',
    code: 'EX58',
    title: 'Dynamic Line Buffer with UNDO Stack (stdin -> stdout)',
    elo: 1950,
    tier: 'hard',
    tags: ['I/O & Parsing', 'Dynamic Memory', 'Strings', 'Structs'],
    estMinutes: 30,
    prompt:
      'Process editor commands from `stdin`: `APPEND <text>`, `DELETE <0-based idx>` (ignore if out of range), `UNDO` (reverts the most recent successful `APPEND` or `DELETE`; ignore if empty), and `PRINT` (prints each current line or `(empty)`). Free EVERY line AND every undo snapshot before exit!',
    constraints: 'Text may contain spaces! Zero leaks even with discarded lines in the undo history.',
    checkMode: 'io',
    maxScore: 100,
    tests: [
      {
        id: 't1',
        name: 'append delete undo print',
        stdin: 'APPEND hello world\nAPPEND second line\nDELETE 0\nPRINT\nUNDO\nPRINT\n',
        expectedStdout: 'second line\nhello world\nsecond line',
        points: 35,
      },
      {
        id: 't2',
        name: 'multiple undos to empty',
        stdin: 'APPEND one\nUNDO\nUNDO\nPRINT\n',
        expectedStdout: '(empty)',
        points: 35,
      },
      {
        id: 't3',
        name: 'invalid delete does not pollute undo',
        stdin: 'APPEND a\nDELETE 5\nUNDO\nPRINT\n',
        expectedStdout: '(empty)',
        points: 30,
      },
    ],
    hints: [
      'Represent an `UndoOp { int kind; int idx; char *saved_line; }`: for `APPEND`, undo frees and pops the last line; for `DELETE`, move ownership of the deleted `char *` directly into `UndoOp.saved_line` (no extra copy!) and re-insert it on `UNDO`!',
      'At program exit, free all lines currently in the buffer AND free `op.saved_line` for every remaining `DELETE` entry still on the undo stack!',
      'Watch out for `APPEND ` with spaces: extract text starting right after `"APPEND "` (`line + 7`), NOT via `sscanf("%s")` which stops at the first space!',
    ],
    catchTitle: 'Ownership Transfer Between Live Buffer and Undo Stack',
    catchExplanation:
      'Every `char *` string has EXACTLY ONE owner at any moment: either the live line array OR a `DELETE` entry on the undo stack. Never free a pointer while the undo stack still owns it, and always drain the undo stack at exit!',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    char line[512];
    // TODO: implement dynamic line array + undo stack supporting APPEND, DELETE, UNDO, PRINT
    while (fgets(line, sizeof(line), stdin) != NULL) {
        line[strcspn(line, "\\r\\n")] = '\\0';
    }
    return 0;
}
`,
      },
    ],
  },
  {
    id: 'ex-59',
    code: 'EX59',
    title: '8-Byte Aligned Arena (Bump) Allocator',
    elo: 2000,
    tier: 'hard',
    tags: ['Pointers', 'Dynamic Memory', 'Preprocessor & Bitwise', 'Structs'],
    estMinutes: 25,
    prompt:
      'Systems C programs avoid `malloc` overhead with an **Arena allocator**: one fixed byte buffer `uint8_t *buf` plus a bump cursor `offset`. Implement `arena_init`, `void *arena_alloc(Arena *a, size_t bytes, size_t align)` (where `align` is a power of 2, e.g., 1, 4, 8, 16), `arena_reset(Arena *a)`, and `arena_free(Arena *a)`. Every returned address MUST be a multiple of `align`, and out-of-space requests must return `NULL` without advancing `offset`!',
    constraints: 'Check `(uintptr_t)ptr % align == 0` AND overflow-safe bounds check (`aligned_off + bytes > cap`).',
    checkMode: 'check-macro',
    maxScore: 100,
    tests: makeCheckTests(['alignment-after-1byte', 'zero-waste-exact-fit', 'oom-preserves-offset', 'reset-reuses-pool']),
    hints: [
      'Round `cur_addr = (uintptr_t)(a->buf + a->offset)` UP to a multiple of `align`: `uintptr_t aligned = (cur_addr + (align - 1)) & ~(align - 1);`.',
      'Compute `size_t new_off = (size_t)(aligned - (uintptr_t)a->buf);`. Check `if (bytes > a->cap - new_off) return NULL;` (overflow-safe subtraction!).',
      'Advance `a->offset = new_off + bytes;` and return `(void *)aligned;`. `arena_reset` simply sets `a->offset = 0;`!',
    ],
    catchTitle: 'Hardware Alignment Bitmask (x + A - 1) & ~(A - 1) + Overflow-Safe Capacity Check',
    catchExplanation:
      'Allocating a 1-byte `char` then an 8-byte `double` without padding produces an unaligned `double *` (UB on strict architectures!). Rounding addresses with `~(align - 1)` is how real allocators (`glibc`, games, compilers) work.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>

${CHECK_HEADER}

typedef struct {
    uint8_t *buf;
    size_t cap;
    size_t offset;
} Arena;

int arena_init(Arena *a, size_t cap) { (void)a; (void)cap; return 0; }
void *arena_alloc(Arena *a, size_t bytes, size_t align) { (void)a; (void)bytes; (void)align; return NULL; }
void arena_reset(Arena *a) { (void)a; }
void arena_free(Arena *a) { (void)a; }

int main(void) {
    Arena a = {0};
    arena_init(&a, 64);

    char *c = arena_alloc(&a, 1, 1);
    double *d = arena_alloc(&a, sizeof(double), 8);
    int *i = arena_alloc(&a, sizeof(int), 4);
    CHECK(c != NULL && d != NULL && i != NULL &&
          ((uintptr_t)d % 8u) == 0 && ((uintptr_t)i % 4u) == 0);

    size_t before = a.offset;
    CHECK(arena_alloc(&a, 1000, 8) == NULL && a.offset == before);

    CHECK(arena_alloc(&a, SIZE_MAX, 8) == NULL && a.offset == before);

    arena_reset(&a);
    void *p2 = arena_alloc(&a, 32, 8);
    CHECK(p2 != NULL && ((uintptr_t)p2 % 8u) == 0 && a.offset <= 64);

    arena_free(&a);
    printf("\\nResult: %d/%d PASS\\n", passed, total);
    return passed == total ? 0 : 1;
}
`,
      },
    ],
  },
  {
    id: 'ex-60',
    code: 'EX60',
    title: 'Recursive Descent Arithmetic Evaluator (stdin -> stdout)',
    elo: 2000,
    tier: 'hard',
    tags: ['Functions & Recursion', 'Strings', 'I/O & Parsing', 'Pointers'],
    estMinutes: 30,
    prompt:
      'Read arithmetic expressions line by line from `stdin` supporting integer literals, spaces, parentheses `(...)`, unary `-`, and left-associative `+`, `-`, `*`, `/` (integer truncation). Print the `long long` result per line, or `ERR` on division by zero, mismatched parentheses, empty parens `()`, or trailing garbage!',
    constraints: 'MUST respect precedence AND left-associativity (`10 - 3 - 2 == 5`, `20 / 4 / 2 == 2`)!',
    checkMode: 'io',
    maxScore: 100,
    tests: [
      { id: 't1', name: 'precedence & parens', stdin: '2 + 3 * 4\n(2 + 3) * 4\n', expectedStdout: '14\n20', points: 25 },
      { id: 't2', name: 'left-associative sub & div', stdin: '10 - 3 - 2\n20 / 4 / 2\n', expectedStdout: '5\n2', points: 25 },
      { id: 't3', name: 'unary minus & nesting', stdin: '-5 + -(3 - 10)\n((1 + 2) * -(3 + 1))\n', expectedStdout: '2\n-12', points: 25 },
      { id: 't4', name: 'errors caught cleanly', stdin: '10 / (3 - 3)\n(1 + 2\n1 + ) 2\n', expectedStdout: 'ERR\nERR\nERR', points: 25 },
    ],
    hints: [
      'Write 3 mutually recursive functions sharing a parser struct `{ const char *p; int err; }`: `parse_expr` (`+ -`), `parse_term` (`* /`), and `parse_factor` (unary `-`, `( expr )`, or digits).',
      'Use a `while` loop inside `parse_expr` and `parse_term` (NOT right-recursion!) so `10 - 3 - 2` evaluates left-to-right as `(10 - 3) - 2 = 5`!',
      'After `parse_expr(&st)` returns at the top level, skip spaces and verify `*st.p == \'\\0\' && !st.err` so trailing `)` or junk prints `ERR`!',
    ],
    catchTitle: 'Left-Associative Loops vs Right-Recursive Subtraction Trap',
    catchExplanation:
      'Writing `return lhs - parse_expr()` turns `10 - 3 - 2` into `10 - (3 - 2) = 9`! Looping `while (*p == \'+\' || *p == \'-\')` inside `parse_expr` guarantees true left-associativity.',
    files: [
      {
        name: 'main.c',
        isEntry: true,
        code: `#include <stdio.h>
#include <string.h>
#include <ctype.h>

typedef struct {
    const char *p;
    int err;
} Parser;

static void skip_ws(Parser *st) {
    while (*st->p && isspace((unsigned char)*st->p)) st->p++;
}

static long long parse_expr(Parser *st);

static long long parse_factor(Parser *st) {
    // TODO: unary '-', '(' expr ')', or integer digits
    (void)st;
    st->err = 1;
    return 0;
}

static long long parse_term(Parser *st) {
    // TODO: left-associative '*' and '/' (check div by zero!)
    return parse_factor(st);
}

static long long parse_expr(Parser *st) {
    // TODO: left-associative '+' and '-'
    return parse_term(st);
}

int main(void) {
    char line[1024];
    while (fgets(line, sizeof(line), stdin) != NULL) {
        line[strcspn(line, "\\r\\n")] = '\\0';
        Parser st = { line, 0 };
        skip_ws(&st);
        if (*st.p == '\\0') continue;
        long long val = parse_expr(&st);
        skip_ws(&st);
        if (st.err || *st.p != '\\0') printf("ERR\\n");
        else printf("%lld\\n", val);
    }
    return 0;
}
`,
      },
    ],
  },
];
