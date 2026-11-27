import { useEffect, useMemo, useRef } from 'react';
import CodeMirror, { ReactCodeMirrorRef } from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { StateEffect, StateField } from '@codemirror/state';
import { Decoration, DecorationSet, EditorView } from '@codemirror/view';
import { tags } from '@lezer/highlight';
import { useTheme } from '../context/ThemeContext';

interface LineHighlightPayload {
  activeLine: number | null;
  errorLine: number | null;
}

const setHighlightedLineEffect = StateEffect.define<LineHighlightPayload>();

const lineHighlightField = StateField.define<DecorationSet>({
  create() {
    return Decoration.none;
  },
  update(decorations, tr) {
    let next = decorations.map(tr.changes);
    for (const effect of tr.effects) {
      if (effect.is(setHighlightedLineEffect)) {
        const { activeLine, errorLine } = effect.value;
        const ranges = [];
        if (
          activeLine !== null &&
          activeLine >= 1 &&
          activeLine <= tr.state.doc.lines
        ) {
          const line = tr.state.doc.line(activeLine);
          ranges.push(
            Decoration.line({ attributes: { class: 'cm-active-sim-line' } }).range(
              line.from
            )
          );
        }
        if (
          errorLine !== null &&
          errorLine >= 1 &&
          errorLine <= tr.state.doc.lines &&
          errorLine !== activeLine
        ) {
          const line = tr.state.doc.line(errorLine);
          ranges.push(
            Decoration.line({ attributes: { class: 'cm-error-sim-line' } }).range(
              line.from
            )
          );
        }
        ranges.sort((a, b) => a.from - b.from);
        next = Decoration.set(ranges);
      }
    }
    return next;
  },
  provide: (field) => EditorView.decorations.from(field),
});

const darkEditorTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#0a0b0f',
      color: '#f0f2f6',
    },
    '.cm-content': {
      caretColor: '#ee684b',
      paddingTop: '10px',
      paddingBottom: '10px',
    },
    '&.cm-focused .cm-cursor': {
      borderLeftColor: '#ee684b',
    },
    '&.cm-focused .cm-selectionBackground, ::selection': {
      backgroundColor: 'rgba(238, 104, 75, 0.22)',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(240, 242, 246, 0.045)',
    },
    '.cm-gutters': {
      backgroundColor: '#101218',
      color: '#70788c',
      borderRight: '1px solid rgba(242, 245, 252, 0.105)',
    },
  },
  { dark: true }
);

const lightEditorTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#f8fafd',
      color: '#11151e',
    },
    '.cm-content': {
      caretColor: '#ca4124',
      paddingTop: '10px',
      paddingBottom: '10px',
    },
    '&.cm-focused .cm-cursor': {
      borderLeftColor: '#ca4124',
    },
    '&.cm-focused .cm-selectionBackground, ::selection': {
      backgroundColor: 'rgba(202, 65, 36, 0.16)',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(17, 21, 30, 0.04)',
    },
    '.cm-gutters': {
      backgroundColor: '#eef2f8',
      color: '#7b8599',
      borderRight: '1px solid rgba(17, 21, 30, 0.09)',
    },
  },
  { dark: false }
);

/* Strictly aligned with our 3-color palette (Coral, Cobalt, Gold + Ink — zero green) */
const darkHighlight = HighlightStyle.define([
  { tag: tags.keyword, color: '#eb6b4f', fontWeight: '600' },
  { tag: [tags.name, tags.deleted, tags.character, tags.macroName], color: '#f2f4f8' },
  { tag: [tags.function(tags.variableName), tags.labelName], color: '#f0c473' },
  { tag: [tags.propertyName], color: '#cfd7e6' },
  { tag: [tags.color, tags.constant(tags.name), tags.standard(tags.name)], color: '#e4ad4c' },
  { tag: [tags.definition(tags.name), tags.separator], color: '#f2f4f8' },
  { tag: [tags.number, tags.changed, tags.annotation, tags.modifier, tags.self, tags.namespace], color: '#e4ad4c' },
  { tag: [tags.string, tags.special(tags.brace)], color: '#79b8ff' },
  { tag: [tags.operator, tags.operatorKeyword], color: '#a6b0c4' },
  { tag: [tags.comment, tags.meta], color: '#707a90', fontStyle: 'italic' },
  { tag: [tags.bool, tags.null], color: '#eb6b4f' },
]);

const lightHighlight = HighlightStyle.define([
  { tag: tags.keyword, color: '#ca4124', fontWeight: '600' },
  { tag: [tags.name, tags.deleted, tags.character, tags.macroName], color: '#11151e' },
  { tag: [tags.function(tags.variableName), tags.labelName], color: '#945d0c' },
  { tag: [tags.propertyName], color: '#374151' },
  { tag: [tags.color, tags.constant(tags.name), tags.standard(tags.name)], color: '#b07414' },
  { tag: [tags.definition(tags.name), tags.separator], color: '#11151e' },
  { tag: [tags.number, tags.changed, tags.annotation, tags.modifier, tags.self, tags.namespace], color: '#b07414' },
  { tag: [tags.string, tags.special(tags.brace)], color: '#2563d6' },
  { tag: [tags.operator, tags.operatorKeyword], color: '#4a5468' },
  { tag: [tags.comment, tags.meta], color: '#7b8599', fontStyle: 'italic' },
  { tag: [tags.bool, tags.null], color: '#ca4124' },
]);

interface EditorProps {
  value: string;
  onChange?: (val: string) => void;
  activeLine?: number | null;
  errorLine?: number | null;
  readOnly?: boolean;
  height?: string;
}

export function Editor({
  value,
  onChange,
  activeLine = null,
  errorLine = null,
  readOnly = false,
  height = '100%',
}: EditorProps) {
  const { theme } = useTheme();
  const cmRef = useRef<ReactCodeMirrorRef | null>(null);
  const lastScrolledTargetRef = useRef<string | null>(null);

  const extensions = useMemo(
    () => [
      javascript(),
      theme === 'dark' ? darkEditorTheme : lightEditorTheme,
      syntaxHighlighting(theme === 'dark' ? darkHighlight : lightHighlight),
      lineHighlightField,
    ],
    [theme]
  );

  const syncLineHighlight = (view: EditorView, shouldScroll: boolean) => {
    const effects: StateEffect<unknown>[] = [
      setHighlightedLineEffect.of({ activeLine, errorLine }),
    ];

    if (shouldScroll) {
      const targetLine = activeLine ?? errorLine;
      if (
        targetLine !== null &&
        targetLine >= 1 &&
        targetLine <= view.state.doc.lines
      ) {
        const lineInfo = view.state.doc.line(targetLine);
        effects.push(EditorView.scrollIntoView(lineInfo.from, { y: 'nearest' }));
      }
    }

    view.dispatch({ effects });
  };

  useEffect(() => {
    const view = cmRef.current?.view;
    if (!view) return;

    const targetKey = `${activeLine ?? 'none'}:${errorLine ?? 'none'}`;
    const targetChanged = lastScrolledTargetRef.current !== targetKey;
    lastScrolledTargetRef.current = targetKey;

    syncLineHighlight(view, targetChanged);
  }, [activeLine, errorLine, value, theme]);

  return (
    <div dir="ltr" className="h-full w-full overflow-hidden bg-codebg text-left">
      <CodeMirror
        ref={cmRef}
        value={value}
        height={height}
        onChange={onChange}
        onCreateEditor={(view) => {
          syncLineHighlight(view, true);
        }}
        extensions={extensions}
        readOnly={readOnly}
        editable={!readOnly}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: true,
          highlightActiveLine: !activeLine,
          foldGutter: false,
          autocompletion: !readOnly,
          bracketMatching: true,
        }}
        className="h-full text-[13px]"
      />
    </div>
  );
}
