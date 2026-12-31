import React, { useEffect, useRef } from 'react';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { cpp } from '@codemirror/lang-cpp';
import { HighlightStyle, bracketMatching, indentOnInput, syntaxHighlighting } from '@codemirror/language';
import { Compartment, EditorState } from '@codemirror/state';
import {
  EditorView,
  drawSelection,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from '@codemirror/view';
import { tags } from '@lezer/highlight';
import type { ThemeMode } from '../../types';

const botanicalPaperHighlight = HighlightStyle.define([
  { tag: tags.keyword, color: '#245e45', fontWeight: '600' },
  { tag: [tags.typeName, tags.standard(tags.typeName)], color: '#315778', fontWeight: '500' },
  { tag: [tags.string, tags.character], color: '#3a6b48' },
  { tag: [tags.number, tags.bool], color: '#8f5f16' },
  { tag: tags.comment, color: '#6b7a71', fontStyle: 'italic' },
  { tag: tags.processingInstruction, color: '#7b4c6e', fontWeight: '500' },
  { tag: tags.function(tags.variableName), color: '#266169', fontWeight: '500' },
  { tag: tags.operator, color: '#4c5b52' },
]);

const botanicalPaperTheme = EditorView.theme({
  '&': {
    backgroundColor: '#ebf0ea',
    color: '#1e2621',
  },
  '.cm-content': {
    caretColor: '#2d6a4f',
  },
  '.cm-cursor, .cm-dropCursor': {
    borderLeftColor: '#2d6a4f',
  },
  '.cm-selectionBackground, ::selection': {
    backgroundColor: 'rgba(45, 106, 79, 0.16) !important',
  },
  '.cm-gutters': {
    backgroundColor: '#e2e9e0',
    color: '#67776e',
    borderRight: '1px solid #cdd8cc',
  },
  '.cm-activeLine': {
    backgroundColor: 'rgba(45, 106, 79, 0.055)',
  },
  '.cm-activeLineGutter': {
    backgroundColor: 'rgba(45, 106, 79, 0.1)',
    color: '#1e2621',
  },
});

const pineCharcoalHighlight = HighlightStyle.define([
  { tag: tags.keyword, color: '#7cc9a5', fontWeight: '600' },
  { tag: [tags.typeName, tags.standard(tags.typeName)], color: '#8fb5d6', fontWeight: '500' },
  { tag: [tags.string, tags.character], color: '#a5cc8a' },
  { tag: [tags.number, tags.bool], color: '#dfb164' },
  { tag: tags.comment, color: '#7a8a81', fontStyle: 'italic' },
  { tag: tags.processingInstruction, color: '#c49bc2', fontWeight: '500' },
  { tag: tags.function(tags.variableName), color: '#83c3be', fontWeight: '500' },
  { tag: tags.operator, color: '#b4c2ba' },
]);

const pineCharcoalTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#171d1a',
      color: '#e6ede8',
    },
    '.cm-content': {
      caretColor: '#6db894',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: '#6db894',
    },
    '.cm-selectionBackground, ::selection': {
      backgroundColor: 'rgba(109, 184, 148, 0.22) !important',
    },
    '.cm-gutters': {
      backgroundColor: '#1d2421',
      color: '#7a8a81',
      borderRight: '1px solid #303b35',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(109, 184, 148, 0.08)',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'rgba(109, 184, 148, 0.14)',
      color: '#e6ede8',
    },
  },
  { dark: true }
);

interface CodeEditorProps {
  value: string;
  onChange: (next: string) => void;
  readOnly?: boolean;
  theme: ThemeMode;
  minHeight?: string;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  readOnly = false,
  theme,
  minHeight = '360px',
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const themeCompRef = useRef(new Compartment());
  const readOnlyCompRef = useRef(new Compartment());

  onChangeRef.current = onChange;

  useEffect(() => {
    if (!hostRef.current) return;

    const themeExt =
      theme === 'dark'
        ? [pineCharcoalTheme, syntaxHighlighting(pineCharcoalHighlight)]
        : [botanicalPaperTheme, syntaxHighlighting(botanicalPaperHighlight)];

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        drawSelection(),
        indentOnInput(),
        bracketMatching(),
        cpp(),
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        themeCompRef.current.of(themeExt),
        readOnlyCompRef.current.of(EditorState.readOnly.of(readOnly)),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({
      state,
      parent: hostRef.current,
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const themeExt =
      theme === 'dark'
        ? [pineCharcoalTheme, syntaxHighlighting(pineCharcoalHighlight)]
        : [botanicalPaperTheme, syntaxHighlighting(botanicalPaperHighlight)];
    view.dispatch({ effects: themeCompRef.current.reconfigure(themeExt) });
  }, [theme]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({ effects: readOnlyCompRef.current.reconfigure(EditorState.readOnly.of(readOnly)) });
  }, [readOnly]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  return (
    <div
      ref={hostRef}
      style={{ minHeight }}
      className="w-full h-full overflow-hidden rounded-b-lg border-t border-[var(--border)]"
    />
  );
};
