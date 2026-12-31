import type { BlockChallengeDrill, CBlockNode } from '../types';

export type HardwareFaultKind =
  | 'leak'
  | 'uaf'
  | 'double-free'
  | 'null-deref'
  | 'oob'
  | 'uninit'
  | 'infinite-loop'
  | 'invalid-free'
  | 'syntax';

export interface HardwareFault {
  kind: HardwareFaultKind;
  message: string;
  blockId?: string;
}

export interface StackSlot {
  name: string;
  varType: string;
  address: number;
  value: number | null; // null = uninitialized garbage
  initialized: boolean;
  isPointer: boolean;
  arrayValues?: number[];
  justChanged?: boolean;
}

export interface HeapSlab {
  id: string;
  address: number;
  ownerHint: string;
  count: number;
  bytes: number;
  cells: Array<number | null>; // null = uninitialized heap byte/int
  freed: boolean;
  justChanged?: boolean;
}

export interface SimSnapshot {
  stepIndex: number;
  activeBlockId: string | null;
  activeCLine: number | null;
  narration: string;
  stack: StackSlot[];
  heap: HeapSlab[];
  stdout: string[];
  returnValue: number | null;
  halted: boolean;
  faults: HardwareFault[];
}

export interface GeneratedCResult {
  code: string;
  lines: string[];
  blockToLine: Record<string, number>; // 1-indexed C line number
}

export function formatHex(addr: number): string {
  return '0x' + (addr >>> 0).toString(16).padStart(4, '0');
}

export function generateCFromBlocks(
  blocks: CBlockNode[],
  initialEnv?: Record<string, number | number[]>
): GeneratedCResult {
  const lines: string[] = [];
  const blockToLine: Record<string, number> = {};

  lines.push('#include <stdio.h>');
  lines.push('#include <stdlib.h>');
  lines.push('');
  lines.push('int main(void) {');

  if (initialEnv && Object.keys(initialEnv).length > 0) {
    for (const [k, v] of Object.entries(initialEnv)) {
      if (Array.isArray(v)) {
        lines.push(`    int ${k}[${v.length}] = {${v.join(', ')}};`);
      } else {
        lines.push(`    int ${k} = ${v};`);
      }
    }
  }

  const emitList = (list: CBlockNode[], depth: number) => {
    const pad = '    '.repeat(depth);
    for (const blk of list) {
      const lineNo = lines.length + 1;
      blockToLine[blk.id] = lineNo;
      switch (blk.kind) {
        case 'var': {
          const t = blk.varType ?? 'int';
          const name = blk.name?.trim() || 'x';
          const expr = blk.expr?.trim();
          const sep = t.endsWith('*') ? '' : ' ';
          if (expr && expr.length > 0) {
            lines.push(`${pad}${t}${sep}${name} = ${expr};`);
          } else {
            lines.push(`${pad}${t}${sep}${name}; /* uninitialized */`);
          }
          break;
        }
        case 'assign': {
          const name = blk.name?.trim() || 'x';
          const expr = blk.expr?.trim() || '0';
          lines.push(`${pad}${name} = ${expr};`);
          break;
        }
        case 'malloc': {
          const name = blk.name?.trim() || 'p';
          const count = blk.expr?.trim() || '3';
          lines.push(`${pad}int *${name} = malloc((${count}) * sizeof(int));`);
          break;
        }
        case 'free': {
          const name = blk.name?.trim() || 'p';
          lines.push(`${pad}free(${name});`);
          break;
        }
        case 'ptr-write': {
          const name = blk.name?.trim() || 'p';
          const expr = blk.expr?.trim() || '0';
          lines.push(`${pad}*${name} = ${expr};`);
          break;
        }
        case 'array-set': {
          const name = blk.name?.trim() || 'p';
          const idx = blk.indexExpr?.trim() || '0';
          const expr = blk.expr?.trim() || '0';
          lines.push(`${pad}${name}[${idx}] = ${expr};`);
          break;
        }
        case 'if': {
          const cond = blk.cond?.trim() || '1';
          lines.push(`${pad}if (${cond}) {`);
          emitList(blk.body ?? [], depth + 1);
          if (blk.elseBody && blk.elseBody.length > 0) {
            lines.push(`${pad}} else {`);
            emitList(blk.elseBody, depth + 1);
          }
          lines.push(`${pad}}`);
          break;
        }
        case 'for': {
          const init = blk.loopInit?.trim() || 'int i = 0';
          const cond = blk.cond?.trim() || 'i < 3';
          const step = blk.loopStep?.trim() || 'i++';
          lines.push(`${pad}for (${init}; ${cond}; ${step}) {`);
          emitList(blk.body ?? [], depth + 1);
          lines.push(`${pad}}`);
          break;
        }
        case 'while': {
          const cond = blk.cond?.trim() || 'x > 0';
          lines.push(`${pad}while (${cond}) {`);
          emitList(blk.body ?? [], depth + 1);
          lines.push(`${pad}}`);
          break;
        }
        case 'print': {
          const expr = blk.expr?.trim() || '0';
          lines.push(`${pad}printf("%d\\n", ${expr});`);
          break;
        }
        case 'return': {
          const expr = blk.expr?.trim() || '0';
          lines.push(`${pad}return ${expr};`);
          break;
        }
      }
    }
  };

  emitList(blocks, 1);
  if (!blocks.some((b) => b.kind === 'return')) {
    lines.push('    return 0;');
  }
  lines.push('}');

  return {
    code: lines.join('\n'),
    lines,
    blockToLine,
  };
}

// --- Safe C-like expression parser & evaluator (zero eval()) ---

interface EvalRuntime {
  stack: StackSlot[];
  heap: HeapSlab[];
  faults: HardwareFault[];
  blockId: string;
}

type Token =
  | { type: 'num'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: string }
  | { type: 'punct'; value: string };

function tokenizeExpr(src: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    const two = src.slice(i, i + 2);
    if (['<=', '>=', '==', '!=', '&&', '||'].includes(two)) {
      tokens.push({ type: 'op', value: two });
      i += 2;
      continue;
    }
    if ('+-*/%<>!&'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    if ('()[]'.includes(ch)) {
      tokens.push({ type: 'punct', value: ch });
      i++;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let j = i;
      while (j < src.length && /[0-9.]/.test(src[j])) j++;
      tokens.push({ type: 'num', value: Number(src.slice(i, j)) });
      i = j;
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let j = i;
      while (j < src.length && /[a-zA-Z0-9_]/.test(src[j])) j++;
      tokens.push({ type: 'ident', value: src.slice(i, j) });
      i = j;
      continue;
    }
    i++;
  }
  return tokens;
}

function findSlot(rt: EvalRuntime, name: string): StackSlot | undefined {
  for (let i = rt.stack.length - 1; i >= 0; i--) {
    if (rt.stack[i].name === name) return rt.stack[i];
  }
  return undefined;
}

function findHeapByAddr(rt: EvalRuntime, addr: number): HeapSlab | undefined {
  return rt.heap.find((h) => h.address === addr);
}

function evalExpression(expr: string, rt: EvalRuntime): number {
  const tokens = tokenizeExpr(expr.trim());
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const parseOr = (): number => {
    let left = parseAnd();
    while (peek()?.type === 'op' && peek()?.value === '||') {
      consume();
      if (left !== 0) {
        // C short-circuit: skip RHS side-effects/faults
        parseAndDry();
        return 1;
      }
      const right = parseAnd();
      left = right !== 0 ? 1 : 0;
    }
    return left;
  };

  const parseAndDry = () => {
    let depth = 0;
    while (pos < tokens.length) {
      const t = tokens[pos];
      if (t.type === 'punct' && (t.value === '(' || t.value === '[')) depth++;
      else if (t.type === 'punct' && (t.value === ')' || t.value === ']')) {
        if (depth === 0) break;
        depth--;
      } else if (depth === 0 && t.type === 'op' && (t.value === '||' || t.value === '&&')) {
        break;
      }
      pos++;
    }
  };

  const parseAnd = (): number => {
    let left = parseEq();
    while (peek()?.type === 'op' && peek()?.value === '&&') {
      consume();
      if (left === 0) {
        parseAndDry();
        return 0;
      }
      const right = parseEq();
      left = right !== 0 ? 1 : 0;
    }
    return left;
  };

  const parseEq = (): number => {
    let left = parseRel();
    while (peek()?.type === 'op' && (peek()?.value === '==' || peek()?.value === '!=')) {
      const op = consume().value;
      const right = parseRel();
      left = op === '==' ? (left === right ? 1 : 0) : left !== right ? 1 : 0;
    }
    return left;
  };

  const parseRel = (): number => {
    let left = parseAdd();
    while (
      peek()?.type === 'op' &&
      ['<', '<=', '>', '>='].includes(String(peek()?.value))
    ) {
      const op = consume().value;
      const right = parseAdd();
      if (op === '<') left = left < right ? 1 : 0;
      else if (op === '<=') left = left <= right ? 1 : 0;
      else if (op === '>') left = left > right ? 1 : 0;
      else left = left >= right ? 1 : 0;
    }
    return left;
  };

  const parseAdd = (): number => {
    let left = parseMul();
    while (peek()?.type === 'op' && (peek()?.value === '+' || peek()?.value === '-')) {
      const op = consume().value;
      const right = parseMul();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };

  const parseMul = (): number => {
    let left = parseUnary();
    while (
      peek()?.type === 'op' &&
      (peek()?.value === '*' || peek()?.value === '/' || peek()?.value === '%')
    ) {
      const op = consume().value;
      const right = parseUnary();
      if (op === '*') {
        left = left * right;
      } else if (op === '/') {
        if (right === 0) {
          rt.faults.push({
            kind: 'syntax',
            message: 'Division by zero.',
            blockId: rt.blockId,
          });
          return 0;
        }
        // C integer division truncates toward zero
        left = Number.isInteger(left) && Number.isInteger(right) ? Math.trunc(left / right) : left / right;
      } else {
        if (right === 0) {
          rt.faults.push({
            kind: 'syntax',
            message: 'Modulo by zero.',
            blockId: rt.blockId,
          });
          return 0;
        }
        // JS % matches C's signed remainder semantics (-1 % 4 === -1)
        left = left % right;
      }
    }
    return left;
  };

  const parseUnary = (): number => {
    const t = peek();
    if (t?.type === 'op' && t.value === '-') {
      consume();
      return -parseUnary();
    }
    if (t?.type === 'op' && t.value === '!') {
      consume();
      return parseUnary() === 0 ? 1 : 0;
    }
    if (t?.type === 'op' && t.value === '&') {
      consume();
      const target = consume();
      if (target?.type === 'ident') {
        const slot = findSlot(rt, target.value);
        if (slot) return slot.address;
      }
      return 0;
    }
    if (t?.type === 'op' && t.value === '*') {
      consume();
      const addr = parseUnary();
      return readAddress(rt, addr, 0);
    }
    return parsePrimary();
  };

  const parsePrimary = (): number => {
    const t = peek();
    if (!t) return 0;
    if (t.type === 'num') {
      consume();
      return t.value;
    }
    if (t.type === 'punct' && t.value === '(') {
      consume();
      const val = parseOr();
      if (peek()?.type === 'punct' && peek()?.value === ')') consume();
      return val;
    }
    if (t.type === 'ident') {
      consume();
      if (t.value === 'NULL') return 0;
      const slot = findSlot(rt, t.value);
      if (peek()?.type === 'punct' && peek()?.value === '[') {
        consume();
        const idx = Math.trunc(parseOr());
        if (peek()?.type === 'punct' && peek()?.value === ']') consume();
        if (!slot) {
          rt.faults.push({
            kind: 'syntax',
            message: `Unknown array or pointer "${t.value}".`,
            blockId: rt.blockId,
          });
          return 0;
        }
        if (slot.arrayValues) {
          if (idx < 0 || idx >= slot.arrayValues.length) {
            rt.faults.push({
              kind: 'oob',
              message: `Out-of-bounds read: ${t.value}[${idx}] (valid indices: 0..${slot.arrayValues.length - 1}).`,
              blockId: rt.blockId,
            });
            return 0;
          }
          return slot.arrayValues[idx];
        }
        if (!slot.initialized || slot.value === null) {
          rt.faults.push({
            kind: 'uninit',
            message: `Reading through uninitialized pointer "${t.value}".`,
            blockId: rt.blockId,
          });
          return 0;
        }
        return readAddress(rt, slot.value, idx);
      }

      if (!slot) {
        rt.faults.push({
          kind: 'syntax',
          message: `Variable "${t.value}" is not declared yet.`,
          blockId: rt.blockId,
        });
        return 0;
      }
      if (!slot.initialized || slot.value === null) {
        rt.faults.push({
          kind: 'uninit',
          message: `Uninitialized read of "${t.value}" — C local variables hold random stack garbage until assigned.`,
          blockId: rt.blockId,
        });
        return 0;
      }
      return slot.value;
    }
    consume();
    return 0;
  };

  return parseOr();
}

function readAddress(rt: EvalRuntime, addr: number, index: number): number {
  if (addr === 0) {
    rt.faults.push({
      kind: 'null-deref',
      message: `NULL pointer dereference (SIGSEGV) at address 0x0000.`,
      blockId: rt.blockId,
    });
    return 0;
  }
  const slab = findHeapByAddr(rt, addr);
  if (slab) {
    if (slab.freed) {
      rt.faults.push({
        kind: 'uaf',
        message: `Use-After-Free: reading heap block ${formatHex(slab.address)} after free().`,
        blockId: rt.blockId,
      });
      return 0;
    }
    if (index < 0 || index >= slab.count) {
      rt.faults.push({
        kind: 'oob',
        message: `Heap buffer overflow: index ${index} outside allocated 0..${slab.count - 1} at ${formatHex(slab.address)}.`,
        blockId: rt.blockId,
      });
      return 0;
    }
    const cell = slab.cells[index];
    if (cell === null) {
      rt.faults.push({
        kind: 'uninit',
        message: `Reading uninitialized heap cell [${index}] at ${formatHex(slab.address)} (malloc does not zero memory).`,
        blockId: rt.blockId,
      });
      return 0;
    }
    return cell;
  }
  const stackTarget = rt.stack.find((s) => s.address === addr);
  if (stackTarget && index === 0) {
    if (!stackTarget.initialized || stackTarget.value === null) {
      rt.faults.push({
        kind: 'uninit',
        message: `Reading uninitialized stack variable "${stackTarget.name}" through pointer.`,
        blockId: rt.blockId,
      });
      return 0;
    }
    return stackTarget.value;
  }
  rt.faults.push({
    kind: 'null-deref',
    message: `Invalid memory read at address ${formatHex(addr)}.`,
    blockId: rt.blockId,
  });
  return 0;
}

function cloneSnapshot(
  stepIndex: number,
  activeBlockId: string | null,
  activeCLine: number | null,
  narration: string,
  stack: StackSlot[],
  heap: HeapSlab[],
  stdout: string[],
  returnValue: number | null,
  halted: boolean,
  faults: HardwareFault[]
): SimSnapshot {
  return {
    stepIndex,
    activeBlockId,
    activeCLine,
    narration,
    stack: stack.map((s) => ({
      ...s,
      arrayValues: s.arrayValues ? [...s.arrayValues] : undefined,
    })),
    heap: heap.map((h) => ({ ...h, cells: [...h.cells] })),
    stdout: [...stdout],
    returnValue,
    halted,
    faults: faults.map((f) => ({ ...f })),
  };
}

export function simulateBlockProgram(
  blocks: CBlockNode[],
  initialEnv?: Record<string, number | number[]>
): SimSnapshot[] {
  const { blockToLine } = generateCFromBlocks(blocks, initialEnv);
  const stack: StackSlot[] = [];
  const heap: HeapSlab[] = [];
  const stdout: string[] = [];
  const faults: HardwareFault[] = [];
  const snapshots: SimSnapshot[] = [];

  let nextStackAddr = 0x1000;
  let nextHeapAddr = 0x6000;
  let returnValue: number | null = null;
  let halted = false;
  let execSteps = 0;
  const MAX_STEPS = 72;

  if (initialEnv) {
    for (const [name, val] of Object.entries(initialEnv)) {
      if (Array.isArray(val)) {
        stack.push({
          name,
          varType: `int[${val.length}]`,
          address: nextStackAddr,
          value: nextStackAddr,
          initialized: true,
          isPointer: false,
          arrayValues: [...val],
        });
        nextStackAddr += Math.max(4, val.length * 4);
      } else {
        stack.push({
          name,
          varType: 'int',
          address: nextStackAddr,
          value: val,
          initialized: true,
          isPointer: false,
        });
        nextStackAddr += 4;
      }
    }
  }

  const clearChanged = () => {
    stack.forEach((s) => {
      s.justChanged = false;
    });
    heap.forEach((h) => {
      h.justChanged = false;
    });
  };

  snapshots.push(
    cloneSnapshot(
      0,
      null,
      null,
      blocks.length === 0
        ? 'Add C blocks on the left, then click Step to watch Stack and Heap RAM change.'
        : 'Ready at main(). Press Step to run block 1 and inspect RAM.',
      stack,
      heap,
      stdout,
      null,
      false,
      faults
    )
  );

  const pushFrame = (blockId: string | null, narration: string) => {
    snapshots.push(
      cloneSnapshot(
        snapshots.length,
        blockId,
        blockId ? (blockToLine[blockId] ?? null) : null,
        narration,
        stack,
        heap,
        stdout,
        returnValue,
        halted,
        faults
      )
    );
  };

  const applySimpleStatement = (stmt: string, blockId: string) => {
    const clean = stmt.trim().replace(/;$/, '');
    if (!clean) return;
    const rt: EvalRuntime = { stack, heap, faults, blockId };

    // Handle `i++` or `i--`
    const incMatch = clean.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*(\+\+|--)$/);
    if (incMatch) {
      const slot = findSlot(rt, incMatch[1]);
      if (slot && slot.value !== null) {
        slot.value += incMatch[2] === '++' ? 1 : -1;
        slot.justChanged = true;
      }
      return;
    }

    // Handle `i += 2` or `i -= 1`
    const compMatch = clean.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*(\+=|-=)\s*(.+)$/);
    if (compMatch) {
      const slot = findSlot(rt, compMatch[1]);
      const rhs = evalExpression(compMatch[3], rt);
      if (slot && slot.value !== null) {
        slot.value += compMatch[2] === '+=' ? rhs : -rhs;
        slot.justChanged = true;
      }
      return;
    }

    // Handle `int i = 0` or `i = i + 1`
    const declAssign = clean.match(/^(?:(int|double|char)\s+)?([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(.+)$/);
    if (declAssign) {
      const [, declType, varName, rhsExpr] = declAssign;
      const rhs = evalExpression(rhsExpr, rt);
      const existing = findSlot(rt, varName);
      if (existing && !declType) {
        existing.value = rhs;
        existing.initialized = true;
        existing.justChanged = true;
      } else if (existing && declType) {
        existing.value = rhs;
        existing.initialized = true;
        existing.justChanged = true;
      } else {
        stack.push({
          name: varName,
          varType: declType ?? 'int',
          address: nextStackAddr,
          value: rhs,
          initialized: true,
          isPointer: false,
          justChanged: true,
        });
        nextStackAddr += 4;
      }
    }
  };

  const runBlockList = (list: CBlockNode[]) => {
    for (const blk of list) {
      if (halted) return;
      if (execSteps >= MAX_STEPS) {
        faults.push({
          kind: 'infinite-loop',
          message: `Stopped after ${MAX_STEPS} steps — check your loop condition and update step.`,
          blockId: blk.id,
        });
        halted = true;
        pushFrame(blk.id, `Halted: exceeded ${MAX_STEPS} execution steps (possible infinite loop).`);
        return;
      }

      execSteps++;
      clearChanged();
      const rt: EvalRuntime = { stack, heap, faults, blockId: blk.id };

      switch (blk.kind) {
        case 'var': {
          const name = blk.name?.trim() || 'x';
          const varType = blk.varType ?? 'int';
          const isPointer = varType.includes('*');
          const hasInit = Boolean(blk.expr && blk.expr.trim().length > 0);
          const val = hasInit ? evalExpression(blk.expr!, rt) : null;
          const existing = findSlot(rt, name);
          if (existing) {
            existing.value = val;
            existing.initialized = hasInit;
            existing.isPointer = isPointer;
            existing.justChanged = true;
          } else {
            stack.push({
              name,
              varType,
              address: nextStackAddr,
              value: val,
              initialized: hasInit,
              isPointer,
              justChanged: true,
            });
            nextStackAddr += isPointer ? 8 : 4;
          }
          pushFrame(
            blk.id,
            hasInit
              ? `Allocated stack box "${name}" (${varType}) with value ${isPointer ? formatHex(val ?? 0) : val}.`
              : `Reserved stack box "${name}" (${varType}) WITHOUT initializing it — holds garbage bits.`
          );
          break;
        }

        case 'assign': {
          const name = blk.name?.trim() || 'x';
          const val = evalExpression(blk.expr ?? '0', rt);
          const slot = findSlot(rt, name);
          if (!slot) {
            stack.push({
              name,
              varType: 'int',
              address: nextStackAddr,
              value: val,
              initialized: true,
              isPointer: false,
              justChanged: true,
            });
            nextStackAddr += 4;
          } else {
            slot.value = val;
            slot.initialized = true;
            slot.justChanged = true;
          }
          pushFrame(
            blk.id,
            `Updated stack box "${name}" to ${slot?.isPointer ? formatHex(val) : val}.`
          );
          break;
        }

        case 'malloc': {
          const name = blk.name?.trim() || 'p';
          const count = Math.max(0, Math.trunc(evalExpression(blk.expr ?? '3', rt)));
          const addr = count > 0 ? nextHeapAddr : 0;
          if (count > 0) {
            heap.push({
              id: `heap-${heap.length + 1}`,
              address: addr,
              ownerHint: name,
              count,
              bytes: count * 4,
              cells: Array.from({ length: count }, () => null),
              freed: false,
              justChanged: true,
            });
            nextHeapAddr += Math.max(0x20, count * 4 + 0x10);
          }
          const existing = findSlot(rt, name);
          if (existing) {
            existing.value = addr;
            existing.initialized = true;
            existing.isPointer = true;
            existing.varType = 'int *';
            existing.justChanged = true;
          } else {
            stack.push({
              name,
              varType: 'int *',
              address: nextStackAddr,
              value: addr,
              initialized: true,
              isPointer: true,
              justChanged: true,
            });
            nextStackAddr += 8;
          }
          pushFrame(
            blk.id,
            count > 0
              ? `malloc carved ${count * 4} bytes (${count} ints) on the Heap at ${formatHex(addr)} and stored that address in "${name}".`
              : `malloc(0) returned NULL (0x0000) into "${name}".`
          );
          break;
        }

        case 'free': {
          const name = blk.name?.trim() || 'p';
          const slot = findSlot(rt, name);
          if (!slot || !slot.initialized || slot.value === null) {
            faults.push({
              kind: 'invalid-free',
              message: `free(${name}): cannot free an uninitialized or undeclared pointer.`,
              blockId: blk.id,
            });
            pushFrame(blk.id, `Fault: tried to free uninitialized pointer "${name}".`);
            break;
          }
          if (slot.value === 0) {
            pushFrame(blk.id, `free(${name}): pointer is NULL, so C safely does nothing.`);
            break;
          }
          const slab = findHeapByAddr(rt, slot.value);
          if (!slab) {
            faults.push({
              kind: 'invalid-free',
              message: `free(${name}): ${formatHex(slot.value)} is NOT a heap block returned by malloc.`,
              blockId: blk.id,
            });
            pushFrame(blk.id, `Fault: ${name} (${formatHex(slot.value)}) does not point to the Heap.`);
            break;
          }
          if (slab.freed) {
            faults.push({
              kind: 'double-free',
              message: `Double free: heap block ${formatHex(slab.address)} was already freed earlier!`,
              blockId: blk.id,
            });
            pushFrame(blk.id, `Fault: Double free on ${formatHex(slab.address)}!`);
            break;
          }
          slab.freed = true;
          slab.justChanged = true;
          pushFrame(
            blk.id,
            `Released Heap block ${formatHex(slab.address)}. Notice "${name}" still holds ${formatHex(slab.address)} (dangling until set to NULL).`
          );
          break;
        }

        case 'ptr-write': {
          const name = blk.name?.trim() || 'p';
          const val = evalExpression(blk.expr ?? '0', rt);
          const slot = findSlot(rt, name);
          if (!slot || !slot.initialized || slot.value === null) {
            faults.push({
              kind: 'uninit',
              message: `Writing through uninitialized pointer "${name}".`,
              blockId: blk.id,
            });
            pushFrame(blk.id, `Fault: "${name}" was never given an address.`);
            break;
          }
          if (slot.value === 0) {
            faults.push({
              kind: 'null-deref',
              message: `NULL pointer dereference: *${name} = ${val} crashed (SIGSEGV).`,
              blockId: blk.id,
            });
            pushFrame(blk.id, `Fault: *${name} tried to write to address 0x0000 (NULL).`);
            break;
          }
          const slab = findHeapByAddr(rt, slot.value);
          if (slab) {
            if (slab.freed) {
              faults.push({
                kind: 'uaf',
                message: `Use-After-Free: *${name} = ${val} wrote into already freed heap block ${formatHex(slab.address)}!`,
                blockId: blk.id,
              });
              pushFrame(blk.id, `Fault: Use-After-Free writing to ${formatHex(slab.address)}.`);
              break;
            }
            slab.cells[0] = val;
            slab.justChanged = true;
            pushFrame(blk.id, `Followed pointer "${name}" → ${formatHex(slab.address)} and wrote ${val} into cell [0].`);
            break;
          }
          const targetSlot = stack.find((s) => s.address === slot.value);
          if (targetSlot) {
            targetSlot.value = val;
            targetSlot.initialized = true;
            targetSlot.justChanged = true;
            pushFrame(
              blk.id,
              `Followed pointer "${name}" → stack box "${targetSlot.name}" (${formatHex(targetSlot.address)}) and updated it to ${val}.`
            );
            break;
          }
          faults.push({
            kind: 'null-deref',
            message: `Invalid pointer write via *${name} at ${formatHex(slot.value)}.`,
            blockId: blk.id,
          });
          pushFrame(blk.id, `Fault: invalid destination address ${formatHex(slot.value)}.`);
          break;
        }

        case 'array-set': {
          const name = blk.name?.trim() || 'p';
          const idx = Math.trunc(evalExpression(blk.indexExpr ?? '0', rt));
          const val = evalExpression(blk.expr ?? '0', rt);
          const slot = findSlot(rt, name);
          if (!slot) {
            faults.push({
              kind: 'syntax',
              message: `Unknown array or pointer "${name}".`,
              blockId: blk.id,
            });
            pushFrame(blk.id, `Fault: "${name}" is not declared.`);
            break;
          }
          if (slot.arrayValues) {
            if (idx < 0 || idx >= slot.arrayValues.length) {
              faults.push({
                kind: 'oob',
                message: `Out-of-bounds write: ${name}[${idx}] = ${val} (valid range 0..${slot.arrayValues.length - 1}).`,
                blockId: blk.id,
              });
              pushFrame(blk.id, `Fault: ${name}[${idx}] is outside stack array bounds!`);
              break;
            }
            slot.arrayValues[idx] = val;
            slot.justChanged = true;
            pushFrame(blk.id, `Wrote ${val} into stack array ${name}[${idx}].`);
            break;
          }
          if (!slot.initialized || slot.value === null || slot.value === 0) {
            faults.push({
              kind: slot.value === 0 ? 'null-deref' : 'uninit',
              message: `${name}[${idx}] = ${val}: pointer "${name}" is ${slot.value === 0 ? 'NULL' : 'uninitialized'}.`,
              blockId: blk.id,
            });
            pushFrame(blk.id, `Fault: cannot index ${name}[${idx}] because "${name}" is not a valid allocation.`);
            break;
          }
          const slab = findHeapByAddr(rt, slot.value);
          if (!slab || slab.freed) {
            faults.push({
              kind: 'uaf',
              message: `Use-After-Free: writing ${name}[${idx}] into freed heap block ${formatHex(slot.value)}.`,
              blockId: blk.id,
            });
            pushFrame(blk.id, `Fault: Use-After-Free on ${name}[${idx}].`);
            break;
          }
          if (idx < 0 || idx >= slab.count) {
            faults.push({
              kind: 'oob',
              message: `Heap out-of-bounds write: ${name}[${idx}] (allocated size is ${slab.count}, valid 0..${slab.count - 1}).`,
              blockId: blk.id,
            });
            pushFrame(blk.id, `Fault: Heap buffer overflow at ${name}[${idx}]!`);
            break;
          }
          slab.cells[idx] = val;
          slab.justChanged = true;
          pushFrame(blk.id, `Wrote ${val} into Heap ${formatHex(slab.address)} cell [${idx}].`);
          break;
        }

        case 'if': {
          const cond = blk.cond?.trim() || '1';
          const truth = evalExpression(cond, rt) !== 0;
          pushFrame(
            blk.id,
            truth
              ? `Condition (${cond}) is true — entering the if-branch.`
              : blk.elseBody && blk.elseBody.length > 0
                ? `Condition (${cond}) is false — entering the else-branch.`
                : `Condition (${cond}) is false — skipping the if-branch.`
          );
          if (truth) {
            runBlockList(blk.body ?? []);
          } else if (blk.elseBody && blk.elseBody.length > 0) {
            runBlockList(blk.elseBody);
          }
          break;
        }

        case 'for': {
          const init = blk.loopInit?.trim() || 'int i = 0';
          const cond = blk.cond?.trim() || 'i < 3';
          const step = blk.loopStep?.trim() || 'i++';
          applySimpleStatement(init, blk.id);
          pushFrame(blk.id, `Loop init: ran "${init}".`);

          while (!halted) {
            if (execSteps >= MAX_STEPS) {
              faults.push({
                kind: 'infinite-loop',
                message: `Loop exceeded ${MAX_STEPS} steps — check condition "${cond}" and step "${step}".`,
                blockId: blk.id,
              });
              halted = true;
              pushFrame(blk.id, `Halted: loop ran past ${MAX_STEPS} steps.`);
              return;
            }
            execSteps++;
            clearChanged();
            const testRt: EvalRuntime = { stack, heap, faults, blockId: blk.id };
            const keepGoing = evalExpression(cond, testRt) !== 0;
            pushFrame(
              blk.id,
              keepGoing
                ? `Loop check (${cond}) is true — running loop body.`
                : `Loop check (${cond}) is false — exiting loop.`
            );
            if (!keepGoing) break;
            runBlockList(blk.body ?? []);
            if (halted) break;
            clearChanged();
            applySimpleStatement(step, blk.id);
            pushFrame(blk.id, `Loop update: ran "${step}".`);
          }
          break;
        }

        case 'while': {
          const cond = blk.cond?.trim() || 'x > 0';
          while (!halted) {
            if (execSteps >= MAX_STEPS) {
              faults.push({
                kind: 'infinite-loop',
                message: `while (${cond}) exceeded ${MAX_STEPS} steps — possible infinite loop.`,
                blockId: blk.id,
              });
              halted = true;
              pushFrame(blk.id, `Halted: while loop exceeded ${MAX_STEPS} steps.`);
              return;
            }
            execSteps++;
            clearChanged();
            const testRt: EvalRuntime = { stack, heap, faults, blockId: blk.id };
            const keepGoing = evalExpression(cond, testRt) !== 0;
            pushFrame(
              blk.id,
              keepGoing
                ? `while (${cond}) is true — running body.`
                : `while (${cond}) is false — exiting loop.`
            );
            if (!keepGoing) break;
            runBlockList(blk.body ?? []);
          }
          break;
        }

        case 'print': {
          const expr = blk.expr?.trim() || '0';
          const val = evalExpression(expr, rt);
          const out = Number.isInteger(val) ? String(val) : String(Number(val.toFixed(2)));
          stdout.push(out);
          pushFrame(blk.id, `printf printed "${out}" to stdout.`);
          break;
        }

        case 'return': {
          const expr = blk.expr?.trim() || '0';
          returnValue = evalExpression(expr, rt);
          halted = true;
          pushFrame(blk.id, `main() returned ${returnValue}. Stack frame will now be reclaimed.`);
          return;
        }
      }
    }
  };

  runBlockList(blocks);

  // Final exit & memory leak audit
  if (!halted) {
    halted = true;
    returnValue = 0;
  }
  const leakedSlabs = heap.filter((h) => !h.freed);
  if (leakedSlabs.length > 0) {
    const totalBytes = leakedSlabs.reduce((sum, h) => sum + h.bytes, 0);
    faults.push({
      kind: 'leak',
      message: `Memory leak on exit: ${leakedSlabs.length} heap block(s) (${totalBytes} bytes at ${leakedSlabs.map((h) => formatHex(h.address)).join(', ')}) were never freed!`,
    });
  }

  if (blocks.length > 0) {
    clearChanged();
    pushFrame(
      null,
      faults.length === 0
        ? `Program finished cleanly (exit ${returnValue ?? 0}) with 0 hardware faults and 0 leaked bytes.`
        : `Program exited with ${faults.length} hardware issue(s): ${faults[faults.length - 1].message}`
    );
  }

  return snapshots;
}

export function hasNestedControlBlock(blocks: CBlockNode[]): boolean {
  for (const b of blocks) {
    if ((b.kind === 'for' || b.kind === 'while' || b.kind === 'if') && (b.body?.length ?? 0) > 0) {
      return true;
    }
    if (b.body && hasNestedControlBlock(b.body)) return true;
    if (b.elseBody && hasNestedControlBlock(b.elseBody)) return true;
  }
  return false;
}

export function evaluateBlockChallenge(
  blocks: CBlockNode[],
  challenge: BlockChallengeDrill
): { passed: boolean; message: string; snapshots: SimSnapshot[] } {
  const snapshots = simulateBlockProgram(blocks, challenge.initialEnv);
  const last = snapshots[snapshots.length - 1];

  if (blocks.length === 0) {
    return {
      passed: false,
      message: 'Snap blocks from the palette into your program workspace before checking.',
      snapshots,
    };
  }

  // Check if user accidentally included any trap block from palette
  const trapReasons = new Map<string, string>();
  for (const p of challenge.palette) {
    if (p.isTrap && p.trapReason) {
      trapReasons.set(p.label, p.trapReason);
    }
  }
  const scanForTrap = (list: CBlockNode[]): string | null => {
    for (const b of list) {
      if (b.note && trapReasons.has(b.note)) return trapReasons.get(b.note)!;
      if (b.body) {
        const inner = scanForTrap(b.body);
        if (inner) return inner;
      }
      if (b.elseBody) {
        const inner = scanForTrap(b.elseBody);
        if (inner) return inner;
      }
    }
    return null;
  };
  const foundTrap = scanForTrap(blocks);
  if (foundTrap) {
    return { passed: false, message: `Buggy trap block included: ${foundTrap}`, snapshots };
  }

  if (challenge.check.requireZeroFaults !== false && last.faults.length > 0) {
    return {
      passed: false,
      message: `Hardware fault detected: ${last.faults[0].message}`,
      snapshots,
    };
  }

  if (challenge.check.requireZeroLeaks && last.faults.some((f) => f.kind === 'leak')) {
    return {
      passed: false,
      message: 'Heap memory leak detected — every malloc block must be freed before main() returns.',
      snapshots,
    };
  }

  if (challenge.check.requireNestedBlock && !hasNestedControlBlock(blocks)) {
    return {
      passed: false,
      message: 'Nest the inner statement(s) INSIDE your loop or if block using its "+ Inside" slot.',
      snapshots,
    };
  }

  if (challenge.check.expectedStdout) {
    const got = last.stdout.join(' | ');
    const exp = challenge.check.expectedStdout.join(' | ');
    if (got !== exp) {
      return {
        passed: false,
        message: `Output mismatch — expected [${exp}], but your blocks printed [${got || '(nothing)'}]. Step through your blocks to see why.`,
        snapshots,
      };
    }
  }

  if (challenge.check.expectedReturn !== undefined && last.returnValue !== challenge.check.expectedReturn) {
    return {
      passed: false,
      message: `Expected return value ${challenge.check.expectedReturn}, got ${last.returnValue ?? 0}.`,
      snapshots,
    };
  }

  if (challenge.check.expectedVars) {
    for (const [varName, expVal] of Object.entries(challenge.check.expectedVars)) {
      const slot = last.stack.find((s) => s.name === varName);
      if (!slot || slot.value !== expVal) {
        return {
          passed: false,
          message: `Expected stack variable "${varName}" to end at ${expVal}, got ${slot?.value ?? 'missing'}.`,
          snapshots,
        };
      }
    }
  }

  return {
    passed: true,
    message: `Clean pass! All outputs matched with 0 leaks and 0 hardware faults.`,
    snapshots,
  };
}
