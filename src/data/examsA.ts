import type { ExamProblem } from '../types';

const COMMON_EXAM_RULES = [
  'Write your solution ONLY in q1.c — q1.h and main.c are read-only and replaced at grading.',
  'Do NOT define main() in q1.c. Keep helper functions static inside q1.c.',
  'If q1.c fails to compile, you score 0. Compile and diff frequently!',
  'Unlimited submissions are allowed; your LAST submission score counts (just like VGU finals).',
  'Output must match exactly except trailing spaces per line and trailing blank lines at EOF.',
  'Free all heap memory you allocate (zero leaks, zero invalid reads/writes).',
];

export const EXAMS_PART_A: ExamProblem[] = [
  {
    id: 'e1',
    code: 'E1',
    title: 'Official Mock: Matrix Toolkit',
    tier: 'baseline',
    recommendedOrder: 1,
    durationMinutes: 60,
    totalPoints: 10,
    summary:
      'The exact official VGU Programming 1 Mock Exam (`mock exam/`): allocate/read/free an `int **a` matrix, find row-major-first min/max, rotate 90° clockwise `k` times (up to `2e9`), extract a sub-matrix, and remove a row + column in place with `memmove` + `realloc`.',
    whenToTake:
      'Start here first right after finishing Labs 1–4. Master the q1.h / main.c / q1.c exam workflow and diff grading.',
    syllabusTopics: ['Arrays & 2D', 'Double Pointers', 'Dynamic Memory', 'I/O & Parsing'],
    rules: COMMON_EXAM_RULES,
    parts: [
      {
        letter: 'a',
        title: 'Read, Free & Min/Max (STATS)',
        points: 3,
        description:
          'Implement `matrix_new` (zero-filled), `matrix_read` (read `R C` then `R*C` ints; return `NULL` on invalid input without leaking), `matrix_free`, and `matrix_minmax` (row-major-first tie-breaking).',
        sampleInput: 'STATS\n3 4\n1 -20 3 4\n5 6 -70 8\n9 10 11 12',
        sampleOutput: 'Matrix 3x4\n  1 -20   3   4\n  5   6 -70   8\n  9  10  11  12\nMin -70 at (1,2)\nMax 12 at (2,3)',
      },
      {
        letter: 'b',
        title: 'Rotate 90° Clockwise k Times (ROTATE k)',
        points: 3,
        description:
          'Implement `matrix_rotate(const Matrix *m, int k)` returning a NEW matrix rotated 90° CW `k` times (`0 <= k <= 2,000,000,000`) without mutating `m`. Reduce `k % 4` first!',
        sampleInput: 'ROTATE 1\n3 4\n1 -20 3 4\n5 6 -70 8\n9 10 11 12',
        sampleOutput: 'Matrix 4x3\n  9   5   1\n 10   6 -20\n 11 -70   3\n 12   8   4',
      },
      {
        letter: 'c',
        title: 'Extract Sub-Matrix (SUB r1 c1 r2 c2)',
        points: 2,
        description:
          'Implement `matrix_sub` returning a NEW copy of inclusive rows `r1..r2` and cols `c1..c2`, or `NULL` if invalid (`r1 < 0`, `c1 < 0`, `r2 >= rows`, `c2 >= cols`, `r1 > r2`, `c1 > c2`).',
        sampleInput: 'SUB 0 1 1 3\n3 4\n1 -20 3 4\n5 6 -70 8\n9 10 11 12',
        sampleOutput: 'Matrix 2x3\n-20   3   4\n  6 -70   8',
      },
      {
        letter: 'd',
        title: 'In-Place Row & Column Removal (REMOVE r c)',
        points: 2,
        description:
          'Implement `matrix_remove(Matrix *m, int r, int c)` in place using `free(m->a[r])`, `memmove`, and `realloc`. Return `0` untouched if out of bounds or if `rows <= 1` or `cols <= 1`; else `1`.',
        sampleInput: 'REMOVE 1 2\n3 4\n1 -20 3 4\n5 6 -70 8\n9 10 11 12',
        sampleOutput: 'Matrix 2x3\n  1 -20   4\n  9  10  12',
      },
    ],
    hints: [
      'In matrix_read: check `fscanf(in, "%d %d", &r, &c) != 2 || r <= 0 || c <= 0`, and if any cell `fscanf(in, "%d", &m->a[i][j]) != 1` fails, call `matrix_free(m)` and return `NULL`!',
      'In matrix_rotate: reduce `int steps = ((k % 4) + 4) % 4;`. For `steps == 1`: `out->a[c][R - 1 - r] = m->a[r][c]`; `steps == 2`: `out->a[R - 1 - r][C - 1 - c]`; `steps == 3`: `out->a[C - 1 - c][r]`.',
      'In matrix_remove: check `r < 0 || r >= m->rows || c < 0 || c >= m->cols || m->rows <= 1 || m->cols <= 1` FIRST before freeing row `r`!',
    ],
    files: [
      {
        name: 'q1.c',
        code: `/* q1.c - YOUR SOLUTION for the mock exam. Only this file is graded.
   Every function already exists as a stub so the program compiles.
   Replace the stubs part by part (a, b, c, d). Do not write main() here.
   matrix_print() is already written in main.c; you may call it while debugging. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "q1.h"

/* ---------- a ---------- */
Matrix *matrix_new(int rows, int cols)
{
    (void)rows; (void)cols;
    return NULL;            /* TODO */
}

Matrix *matrix_read(FILE *in)
{
    (void)in;
    return NULL;            /* TODO */
}

void matrix_free(Matrix *m)
{
    (void)m;                /* TODO */
}

void matrix_minmax(const Matrix *m, int *min_r, int *min_c, int *max_r, int *max_c)
{
    (void)m; (void)min_r; (void)min_c; (void)max_r; (void)max_c;    /* TODO */
}

/* ---------- b ---------- */
Matrix *matrix_rotate(const Matrix *m, int k)
{
    (void)m; (void)k;
    return NULL;            /* TODO */
}

/* ---------- c ---------- */
Matrix *matrix_sub(const Matrix *m, int r1, int c1, int r2, int c2)
{
    (void)m; (void)r1; (void)c1; (void)r2; (void)c2;
    return NULL;            /* TODO */
}

/* ---------- d ---------- */
int matrix_remove(Matrix *m, int r, int c)
{
    (void)m; (void)r; (void)c;
    return 0;               /* TODO */
}
`,
      },
      {
        name: 'q1.h',
        readOnly: true,
        code: `/* q1.h - Mock exam: matrix toolkit. DO NOT EDIT: this file is replaced by the original at grading. */
#ifndef Q1_H
#define Q1_H
#include <stdio.h>

typedef struct {
    int rows, cols;
    int **a;            /* a[i] is a malloc'd row of cols ints */
} Matrix;

/* a */
Matrix *matrix_new(int rows, int cols);       /* all values 0 */
Matrix *matrix_read(FILE *in);                /* reads "R C" then R*C ints; NULL on bad input */
void    matrix_free(Matrix *m);
void    matrix_minmax(const Matrix *m, int *min_r, int *min_c, int *max_r, int *max_c);
                                              /* position of the smallest and largest value;
                                                 ties: the first one row by row */

/* given (already written in main.c): print a matrix; you may call it while debugging */
void    matrix_print(const Matrix *m);

/* b */
Matrix *matrix_rotate(const Matrix *m, int k); /* new matrix: m turned 90 degrees clockwise k times */

/* c */
Matrix *matrix_sub(const Matrix *m, int r1, int c1, int r2, int c2);
                                              /* new copy of rows r1..r2, cols c1..c2; NULL if invalid */

/* d */
int     matrix_remove(Matrix *m, int r, int c); /* remove row r and column c IN PLACE;
                                                   0 if impossible (see EXAM.md), else 1 */
#endif
`,
      },
      {
        name: 'main.c',
        readOnly: true,
        isEntry: true,
        code: `/* main.c - mock exam driver. DO NOT EDIT: this file is replaced by the original at grading.
   Build:  gcc -Wall -g main.c q1.c -o q1
   Run:    ./q1 < samples/a.in          Check:  ./q1 < samples/a.in | diff - samples/a.out */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "q1.h"

/* ---- given: printing (do not change) ---- */
static int width(long long v)
{
    char buf[32];
    return snprintf(buf, sizeof buf, "%lld", v);
}

void matrix_print(const Matrix *m)
{
    int w = 1;
    for (int i = 0; i < m->rows; i++)
        for (int j = 0; j < m->cols; j++)
            if (width(m->a[i][j]) > w)
                w = width(m->a[i][j]);
    printf("Matrix %dx%d\\n", m->rows, m->cols);
    for (int i = 0; i < m->rows; i++) {
        for (int j = 0; j < m->cols; j++)
            printf(j ? " %*d" : "%*d", w, m->a[i][j]);
        printf("\\n");
    }
}

int main(void)
{
    char line[128], cmd[16] = "";
    int x[4] = {0, 0, 0, 0};
    if (!fgets(line, sizeof line, stdin) ||
        sscanf(line, "%15s %d %d %d %d", cmd, &x[0], &x[1], &x[2], &x[3]) < 1) {
        printf("Invalid input\\n");
        return 0;
    }
    Matrix *m = matrix_read(stdin);
    if (!m) {
        printf("Invalid input\\n");
        return 0;
    }

    if (strcmp(cmd, "STATS") == 0) {
        int r1 = -1, c1 = -1, r2 = -1, c2 = -1;
        matrix_print(m);
        matrix_minmax(m, &r1, &c1, &r2, &c2);
        if (r1 < 0 || r1 >= m->rows || c1 < 0 || c1 >= m->cols ||
            r2 < 0 || r2 >= m->rows || c2 < 0 || c2 >= m->cols) {
            printf("Invalid position\\n");
        } else {
            printf("Min %d at (%d,%d)\\n", m->a[r1][c1], r1, c1);
            printf("Max %d at (%d,%d)\\n", m->a[r2][c2], r2, c2);
        }
    } else if (strcmp(cmd, "ROTATE") == 0) {
        Matrix *t = matrix_rotate(m, x[0]);
        if (t) {
            matrix_print(t);
            matrix_free(t);
        }
    } else if (strcmp(cmd, "SUB") == 0) {
        Matrix *s = matrix_sub(m, x[0], x[1], x[2], x[3]);
        if (s) {
            matrix_print(s);
            matrix_free(s);
        } else {
            printf("Invalid range\\n");
        }
    } else if (strcmp(cmd, "REMOVE") == 0) {
        if (matrix_remove(m, x[0], x[1]))
            matrix_print(m);
        else
            printf("Cannot remove\\n");
    } else {
        printf("Unknown command\\n");
    }
    matrix_free(m);
    return 0;
}
`,
      },
    ],
    tests: [
      {
        id: 'e1-a1',
        name: 'Sample a: STATS 3x4',
        part: 'a',
        stdin: 'STATS\n3 4\n1 -20 3 4\n5 6 -70 8\n9 10 11 12\n',
        expectedStdout: 'Matrix 3x4\n  1 -20   3   4\n  5   6 -70   8\n  9  10  11  12\nMin -70 at (1,2)\nMax 12 at (2,3)',
        points: 1.5,
      },
      {
        id: 'e1-a2',
        name: 'Hidden a: All-negative ties (row-major first)',
        part: 'a',
        hidden: true,
        stdin: 'STATS\n2 3\n-5 -9 -5\n-9 -5 -9\n',
        expectedStdout: 'Matrix 2x3\n-5 -9 -5\n-9 -5 -9\nMin -9 at (0,1)\nMax -5 at (0,0)',
        points: 0.75,
      },
      {
        id: 'e1-a3',
        name: 'Hidden a: Invalid matrix (truncated)',
        part: 'a',
        hidden: true,
        stdin: 'STATS\n2 3\n1 2 3\n4\n',
        expectedStdout: 'Invalid input',
        points: 0.75,
      },
      {
        id: 'e1-b1',
        name: 'Sample b: ROTATE 1',
        part: 'b',
        stdin: 'ROTATE 1\n3 4\n1 -20 3 4\n5 6 -70 8\n9 10 11 12\n',
        expectedStdout: 'Matrix 4x3\n  9   5   1\n 10   6 -20\n 11 -70   3\n 12   8   4',
        points: 1.5,
      },
      {
        id: 'e1-b2',
        name: 'Hidden b: ROTATE 2000000003 (mod 4 == 3)',
        part: 'b',
        hidden: true,
        stdin: 'ROTATE 2000000003\n2 3\n1 2 3\n4 5 6\n',
        expectedStdout: 'Matrix 3x2\n3 6\n2 5\n1 4',
        points: 1.5,
      },
      {
        id: 'e1-c1',
        name: 'Sample c: SUB 0 1 1 3',
        part: 'c',
        stdin: 'SUB 0 1 1 3\n3 4\n1 -20 3 4\n5 6 -70 8\n9 10 11 12\n',
        expectedStdout: 'Matrix 2x3\n-20   3   4\n  6 -70   8',
        points: 1.0,
      },
      {
        id: 'e1-c2',
        name: 'Hidden c: SUB invalid range',
        part: 'c',
        hidden: true,
        stdin: 'SUB 2 0 1 2\n3 3\n1 2 3\n4 5 6\n7 8 9\n',
        expectedStdout: 'Invalid range',
        points: 1.0,
      },
      {
        id: 'e1-d1',
        name: 'Sample d: REMOVE 1 2',
        part: 'd',
        stdin: 'REMOVE 1 2\n3 4\n1 -20 3 4\n5 6 -70 8\n9 10 11 12\n',
        expectedStdout: 'Matrix 2x3\n  1 -20   4\n  9  10  12',
        points: 1.0,
      },
      {
        id: 'e1-d2',
        name: 'Hidden d: REMOVE on 1x3 cannot remove',
        part: 'd',
        hidden: true,
        stdin: 'REMOVE 0 1\n1 3\n7 8 9\n',
        expectedStdout: 'Cannot remove',
        points: 1.0,
      },
    ],
  },
  {
    id: 'e2',
    code: 'E2',
    title: 'Student Gradebook & String Table',
    tier: 'baseline',
    recommendedOrder: 2,
    durationMinutes: 60,
    totalPoints: 10,
    summary:
      'Mock-level companion covering structs, dynamic `realloc` arrays, `sscanf` parsing, `qsort` comparators, case-insensitive string filtering, and in-place `memmove` removal.',
    whenToTake:
      'Take second to test structs, strings, and `qsort` at the same difficulty level as the official mock exam.',
    syllabusTopics: ['Structs', 'Strings', 'Function Pointers', 'Dynamic Memory', 'I/O & Parsing'],
    rules: COMMON_EXAM_RULES,
    parts: [
      {
        letter: 'a',
        title: 'Read, Free & Average GPA (SUMMARY)',
        points: 3,
        description:
          'Implement `gb_read(FILE *in)` reading `N` then `N` lines of `<id> <gpa> <name>` (name may contain spaces!), `gb_free`, and `gb_avg_gpa` (0.0 if empty).',
        sampleInput: 'SUMMARY\n3\n1002 3.50 Nguyen An\n1001 3.90 Tran Binh\n1003 2.80 Le Cuong',
        sampleOutput: 'Count: 3\n1002 3.50 Nguyen An\n1001 3.90 Tran Binh\n1003 2.80 Le Cuong\nAvg: 3.40',
      },
      {
        letter: 'b',
        title: 'Sort by GPA Desc, Tie-Break ID Asc (SORT)',
        points: 3,
        description:
          'Implement `gb_sort(Gradebook *gb)` using `qsort`: higher GPA first (float-safe!), tie-break by smaller `id` ascending.',
        sampleInput: 'SORT\n3\n1005 3.60 Alpha\n1002 3.60 Beta\n1003 3.95 Gamma',
        sampleOutput: 'Count: 3\n1003 3.95 Gamma\n1002 3.60 Beta\n1005 3.60 Alpha',
      },
      {
        letter: 'c',
        title: 'Filter by Case-Insensitive Name Prefix (PREFIX s)',
        points: 2,
        description:
          'Implement `gb_filter_prefix(const Gradebook *gb, const char *prefix)` returning a NEW `Gradebook` containing copies of students whose `name` starts with `prefix` ignoring ASCII case.',
        sampleInput: 'PREFIX ng\n3\n1001 3.20 Nguyen An\n1002 3.80 Tran Binh\n1003 3.50 ngo chau',
        sampleOutput: 'Count: 2\n1001 3.20 Nguyen An\n1003 3.50 ngo chau',
      },
      {
        letter: 'd',
        title: 'Prune Below Threshold In Place (PRUNE min_gpa)',
        points: 2,
        description:
          'Implement `gb_prune_below(Gradebook *gb, double min_gpa)` removing all students with `gpa < min_gpa` IN PLACE (preserving order) and returning how many were removed.',
        sampleInput: 'PRUNE 3.0\n3\n1001 2.50 Low\n1002 3.00 Edge\n1003 3.80 High',
        sampleOutput: 'Removed: 1\nCount: 2\n1002 3.00 Edge\n1003 3.80 High',
      },
    ],
    hints: [
      'In gb_read: read each student line with `fgets`, strip `\\r\\n`, then parse `sscanf(line, "%d %lf %47[^\\n]", &id, &gpa, name)` (note the space before `%47[^\\n]` skips spaces between gpa and name!).',
      'In gb_sort: compare doubles with `if (x->gpa < y->gpa) return 1; if (x->gpa > y->gpa) return -1;` — NEVER subtract doubles and cast to `int`!',
      'In gb_prune_below: keep write index `w = 0`, copy kept structs `gb->items[w++] = gb->items[i]`, update `gb->count = w`, return `old_count - w`.',
    ],
    files: [
      {
        name: 'q1.c',
        code: `/* q1.c - YOUR SOLUTION for Exam E2: Student Gradebook. Only this file is graded. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>
#include "q1.h"

/* ---------- a ---------- */
Gradebook *gb_read(FILE *in) {
    (void)in;
    return NULL; /* TODO */
}

void gb_free(Gradebook *gb) {
    (void)gb; /* TODO */
}

double gb_avg_gpa(const Gradebook *gb) {
    (void)gb;
    return 0.0; /* TODO */
}

/* ---------- b ---------- */
void gb_sort(Gradebook *gb) {
    (void)gb; /* TODO */
}

/* ---------- c ---------- */
Gradebook *gb_filter_prefix(const Gradebook *gb, const char *prefix) {
    (void)gb; (void)prefix;
    return NULL; /* TODO */
}

/* ---------- d ---------- */
int gb_prune_below(Gradebook *gb, double min_gpa) {
    (void)gb; (void)min_gpa;
    return 0; /* TODO */
}
`,
      },
      {
        name: 'q1.h',
        readOnly: true,
        code: `/* q1.h - Exam E2: Student Gradebook. DO NOT EDIT. */
#ifndef Q1_H
#define Q1_H
#include <stdio.h>

#define MAX_NAME 48

typedef struct {
    int id;
    double gpa;
    char name[MAX_NAME];
} Student;

typedef struct {
    int count;
    int cap;
    Student *items;
} Gradebook;

/* a */
Gradebook *gb_read(FILE *in);
void       gb_free(Gradebook *gb);
double     gb_avg_gpa(const Gradebook *gb);

/* given in main.c */
void       gb_print(const Gradebook *gb);

/* b */
void       gb_sort(Gradebook *gb);

/* c */
Gradebook *gb_filter_prefix(const Gradebook *gb, const char *prefix);

/* d */
int        gb_prune_below(Gradebook *gb, double min_gpa);
#endif
`,
      },
      {
        name: 'main.c',
        readOnly: true,
        isEntry: true,
        code: `/* main.c - Exam E2 driver. DO NOT EDIT. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "q1.h"

void gb_print(const Gradebook *gb) {
    printf("Count: %d\\n", gb->count);
    for (int i = 0; i < gb->count; i++) {
        printf("%d %.2f %s\\n", gb->items[i].id, gb->items[i].gpa, gb->items[i].name);
    }
}

int main(void) {
    char line[128], cmd[16] = "", arg[64] = "";
    double thresh = 0.0;
    if (!fgets(line, sizeof line, stdin) || sscanf(line, "%15s", cmd) != 1) {
        printf("Invalid input\\n");
        return 0;
    }
    if (strcmp(cmd, "PREFIX") == 0) sscanf(line, "%15s %63s", cmd, arg);
    if (strcmp(cmd, "PRUNE") == 0) sscanf(line, "%15s %lf", cmd, &thresh);

    Gradebook *gb = gb_read(stdin);
    if (!gb) {
        printf("Invalid input\\n");
        return 0;
    }
    if (strcmp(cmd, "SUMMARY") == 0) {
        gb_print(gb);
        printf("Avg: %.2f\\n", gb_avg_gpa(gb));
    } else if (strcmp(cmd, "SORT") == 0) {
        gb_sort(gb);
        gb_print(gb);
    } else if (strcmp(cmd, "PREFIX") == 0) {
        Gradebook *f = gb_filter_prefix(gb, arg);
        if (f) { gb_print(f); gb_free(f); }
    } else if (strcmp(cmd, "PRUNE") == 0) {
        int rem = gb_prune_below(gb, thresh);
        printf("Removed: %d\\n", rem);
        gb_print(gb);
    } else {
        printf("Unknown command\\n");
    }
    gb_free(gb);
    return 0;
}
`,
      },
    ],
    tests: [
      {
        id: 'e2-a1',
        name: 'Sample a: SUMMARY',
        part: 'a',
        stdin: 'SUMMARY\n3\n1002 3.50 Nguyen An\n1001 3.90 Tran Binh\n1003 2.80 Le Cuong\n',
        expectedStdout: 'Count: 3\n1002 3.50 Nguyen An\n1001 3.90 Tran Binh\n1003 2.80 Le Cuong\nAvg: 3.40',
        points: 1.5,
      },
      {
        id: 'e2-a2',
        name: 'Hidden a: Empty gradebook N=0',
        part: 'a',
        hidden: true,
        stdin: 'SUMMARY\n0\n',
        expectedStdout: 'Count: 0\nAvg: 0.00',
        points: 1.5,
      },
      {
        id: 'e2-b1',
        name: 'Sample b: SORT GPA desc + ID tie-break',
        part: 'b',
        stdin: 'SORT\n3\n1005 3.60 Alpha\n1002 3.60 Beta\n1003 3.95 Gamma\n',
        expectedStdout: 'Count: 3\n1003 3.95 Gamma\n1002 3.60 Beta\n1005 3.60 Alpha',
        points: 1.5,
      },
      {
        id: 'e2-b2',
        name: 'Hidden b: SORT close float differences',
        part: 'b',
        hidden: true,
        stdin: 'SORT\n3\n10 3.41 A\n11 3.49 B\n12 3.45 C\n',
        expectedStdout: 'Count: 3\n11 3.49 B\n12 3.45 C\n10 3.41 A',
        points: 1.5,
      },
      {
        id: 'e2-c1',
        name: 'Sample c: PREFIX case-insensitive',
        part: 'c',
        stdin: 'PREFIX ng\n3\n1001 3.20 Nguyen An\n1002 3.80 Tran Binh\n1003 3.50 ngo chau\n',
        expectedStdout: 'Count: 2\n1001 3.20 Nguyen An\n1003 3.50 ngo chau',
        points: 1.0,
      },
      {
        id: 'e2-c2',
        name: 'Hidden c: PREFIX zero matches',
        part: 'c',
        hidden: true,
        stdin: 'PREFIX zzz\n2\n1 3.50 An\n2 3.60 Binh\n',
        expectedStdout: 'Count: 0',
        points: 1.0,
      },
      {
        id: 'e2-d1',
        name: 'Sample d: PRUNE below threshold',
        part: 'd',
        stdin: 'PRUNE 3.0\n3\n1001 2.50 Low\n1002 3.00 Edge\n1003 3.80 High\n',
        expectedStdout: 'Removed: 1\nCount: 2\n1002 3.00 Edge\n1003 3.80 High',
        points: 1.0,
      },
      {
        id: 'e2-d2',
        name: 'Hidden d: PRUNE all removed',
        part: 'd',
        hidden: true,
        stdin: 'PRUNE 4.0\n2\n1 3.90 A\n2 3.99 B\n',
        expectedStdout: 'Removed: 2\nCount: 0',
        points: 1.0,
      },
    ],
  },
  {
    id: 'e3',
    code: 'E3',
    title: 'Linked List Transaction Ledger',
    tier: 'step-up',
    recommendedOrder: 3,
    durationMinutes: 90,
    totalPoints: 10,
    summary:
      'Step-up pointer exam: build a singly linked list of transactions, remove nodes with a predicate function pointer and `Node **` double-pointer mutation, reverse a 1-based sublist `[L..R]` in place, and merge + collapse duplicate IDs with zero leaks.',
    whenToTake:
      'Take after passing E1/E2 if pointers, `Node **`, and heap linked-list mutations need battle-testing.',
    syllabusTopics: ['Linked Lists', 'Double Pointers', 'Function Pointers', 'Dynamic Memory', 'Structs'],
    rules: COMMON_EXAM_RULES,
    parts: [
      {
        letter: 'a',
        title: 'Read List, Free & Net Balance (BALANCE)',
        points: 2.5,
        description:
          'Implement `ledger_read(FILE *in)` preserving input order (append at tail in O(1) using a tail pointer!), `ledger_free(TxnNode *head)`, and `ledger_balance(const TxnNode *head)` returning `long long` sum of amounts.',
        sampleInput: 'BALANCE\n3\n10 500\n20 -120\n30 40',
        sampleOutput: '10:500 -> 20:-120 -> 30:40\nBalance: 420',
      },
      {
        letter: 'b',
        title: 'Predicate Filter Remove In Place (DROP_NEG / DROP_SMALL k)',
        points: 2.5,
        description:
          'Implement `int ledger_remove_if(TxnNode **head, TxnPred pred, int param)` freeing EVERY node for which `pred(&node->txn, param)` returns non-zero, returning count removed.',
        sampleInput: 'DROP_NEG\n4\n1 -50\n2 -10\n3 100\n4 -5',
        sampleOutput: 'Removed: 3\n3:100',
      },
      {
        letter: 'c',
        title: 'Reverse 1-Based Sublist [L..R] In Place (REV L R)',
        points: 2.5,
        description:
          'Implement `void ledger_reverse_sub(TxnNode **head, int L, int R)` reversing 1-based positions `L..R` in place (do nothing if `L < 1 || L >= R || R > len`).',
        sampleInput: 'REV 1 3\n4\n1 10\n2 20\n3 30\n4 40',
        sampleOutput: '3:30 -> 2:20 -> 1:10 -> 4:40',
      },
      {
        letter: 'd',
        title: 'Merge Two Sorted Ledgers & Sum Duplicate IDs (MERGE)',
        points: 2.5,
        description:
          'Implement `TxnNode *ledger_merge_sum(TxnNode *a, TxnNode *b)` merging two lists sorted ascending by `id`. Whenever two nodes share the same `id`, sum their `amount`s into one node and `free()` the duplicate!',
        sampleInput: 'MERGE\n3\n1 100\n3 50\n5 20\n3\n2 70\n3 25\n5 -20',
        sampleOutput: '1:100 -> 2:70 -> 3:75 -> 5:0',
      },
    ],
    hints: [
      'In ledger_read: keep `TxnNode *head = NULL, **tail = &head;` so appending each node is O(1) without scanning from the front!',
      'In ledger_remove_if: remember NOT to advance `pp` when you delete `*pp`!',
      'In ledger_merge_sum: use a stack `TxnNode dummy = {{0,0}, NULL}, *tail = &dummy;` — if `pick->txn.id == tail->txn.id` (when `tail != &dummy`), do `tail->txn.amount += pick->txn.amount; free(pick);`!',
    ],
    files: [
      {
        name: 'q1.c',
        code: `/* q1.c - YOUR SOLUTION for Exam E3: Linked List Ledger. Only this file is graded. */
#include <stdio.h>
#include <stdlib.h>
#include "q1.h"

/* ---------- a ---------- */
TxnNode *ledger_read(FILE *in) {
    (void)in;
    return NULL; /* TODO */
}

void ledger_free(TxnNode *head) {
    (void)head; /* TODO */
}

long long ledger_balance(const TxnNode *head) {
    (void)head;
    return 0; /* TODO */
}

/* ---------- b ---------- */
int ledger_remove_if(TxnNode **head, TxnPred pred, int param) {
    (void)head; (void)pred; (void)param;
    return 0; /* TODO */
}

/* ---------- c ---------- */
void ledger_reverse_sub(TxnNode **head, int L, int R) {
    (void)head; (void)L; (void)R; /* TODO */
}

/* ---------- d ---------- */
TxnNode *ledger_merge_sum(TxnNode *a, TxnNode *b) {
    (void)a; (void)b;
    return NULL; /* TODO */
}
`,
      },
      {
        name: 'q1.h',
        readOnly: true,
        code: `/* q1.h - Exam E3: Linked List Ledger. DO NOT EDIT. */
#ifndef Q1_H
#define Q1_H
#include <stdio.h>

typedef struct {
    int id;
    int amount;
} Txn;

typedef struct TxnNode {
    Txn txn;
    struct TxnNode *next;
} TxnNode;

typedef int (*TxnPred)(const Txn *t, int param);

/* a */
TxnNode  *ledger_read(FILE *in);
void      ledger_free(TxnNode *head);
long long ledger_balance(const TxnNode *head);

/* given in main.c */
void      ledger_print(const TxnNode *head);

/* b */
int       ledger_remove_if(TxnNode **head, TxnPred pred, int param);

/* c */
void      ledger_reverse_sub(TxnNode **head, int L, int R);

/* d */
TxnNode  *ledger_merge_sum(TxnNode *a, TxnNode *b);
#endif
`,
      },
      {
        name: 'main.c',
        readOnly: true,
        isEntry: true,
        code: `/* main.c - Exam E3 driver. DO NOT EDIT. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "q1.h"

void ledger_print(const TxnNode *head) {
    if (!head) { printf("(empty)\\n"); return; }
    for (const TxnNode *p = head; p; p = p->next) {
        printf("%s%d:%d", p == head ? "" : " -> ", p->txn.id, p->txn.amount);
    }
    printf("\\n");
}

static int pred_neg(const Txn *t, int unused) { (void)unused; return t->amount < 0; }
static int pred_lt(const Txn *t, int k) { return t->amount < k; }

int main(void) {
    char line[128], cmd[24] = "";
    int a = 0, b = 0;
    if (!fgets(line, sizeof line, stdin) || sscanf(line, "%23s %d %d", cmd, &a, &b) < 1) {
        printf("Invalid input\\n");
        return 0;
    }
    TxnNode *list = ledger_read(stdin);
    if (strcmp(cmd, "BALANCE") == 0) {
        ledger_print(list);
        printf("Balance: %lld\\n", ledger_balance(list));
    } else if (strcmp(cmd, "DROP_NEG") == 0) {
        int r = ledger_remove_if(&list, pred_neg, 0);
        printf("Removed: %d\\n", r);
        ledger_print(list);
    } else if (strcmp(cmd, "DROP_SMALL") == 0) {
        int r = ledger_remove_if(&list, pred_lt, a);
        printf("Removed: %d\\n", r);
        ledger_print(list);
    } else if (strcmp(cmd, "REV") == 0) {
        ledger_reverse_sub(&list, a, b);
        ledger_print(list);
    } else if (strcmp(cmd, "MERGE") == 0) {
        TxnNode *other = ledger_read(stdin);
        list = ledger_merge_sum(list, other);
        ledger_print(list);
    } else {
        printf("Unknown command\\n");
    }
    ledger_free(list);
    return 0;
}
`,
      },
    ],
    tests: [
      {
        id: 'e3-a1',
        name: 'Sample a: BALANCE',
        part: 'a',
        stdin: 'BALANCE\n3\n10 500\n20 -120\n30 40\n',
        expectedStdout: '10:500 -> 20:-120 -> 30:40\nBalance: 420',
        points: 1.5,
      },
      {
        id: 'e3-a2',
        name: 'Hidden a: Empty ledger',
        part: 'a',
        hidden: true,
        stdin: 'BALANCE\n0\n',
        expectedStdout: '(empty)\nBalance: 0',
        points: 1.0,
      },
      {
        id: 'e3-b1',
        name: 'Sample b: DROP_NEG consecutive heads',
        part: 'b',
        stdin: 'DROP_NEG\n4\n1 -50\n2 -10\n3 100\n4 -5\n',
        expectedStdout: 'Removed: 3\n3:100',
        points: 1.5,
      },
      {
        id: 'e3-b2',
        name: 'Hidden b: DROP_SMALL deletes all nodes',
        part: 'b',
        hidden: true,
        stdin: 'DROP_SMALL 100\n3\n1 10\n2 20\n3 99\n',
        expectedStdout: 'Removed: 3\n(empty)',
        points: 1.0,
      },
      {
        id: 'e3-c1',
        name: 'Sample c: REV 1 3 (updates head)',
        part: 'c',
        stdin: 'REV 1 3\n4\n1 10\n2 20\n3 30\n4 40\n',
        expectedStdout: '3:30 -> 2:20 -> 1:10 -> 4:40',
        points: 1.5,
      },
      {
        id: 'e3-c2',
        name: 'Hidden c: REV invalid bounds leaves list intact',
        part: 'c',
        hidden: true,
        stdin: 'REV 2 10\n3\n1 5\n2 6\n3 7\n',
        expectedStdout: '1:5 -> 2:6 -> 3:7',
        points: 1.0,
      },
      {
        id: 'e3-d1',
        name: 'Sample d: MERGE + sum duplicate IDs',
        part: 'd',
        stdin: 'MERGE\n3\n1 100\n3 50\n5 20\n3\n2 70\n3 25\n5 -20\n',
        expectedStdout: '1:100 -> 2:70 -> 3:75 -> 5:0',
        points: 1.5,
      },
      {
        id: 'e3-d2',
        name: 'Hidden d: MERGE with internal duplicates & empty list',
        part: 'd',
        hidden: true,
        stdin: 'MERGE\n3\n4 10\n4 15\n8 5\n0\n',
        expectedStdout: '4:25 -> 8:5',
        points: 1.0,
      },
    ],
  },
];
