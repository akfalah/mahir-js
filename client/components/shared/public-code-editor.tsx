'use client';

import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';

type Props = {
  value: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  height?: string;
  maxHeight?: string;
};

export function PublicCodeEditor({
  value,
  onChange,
  readOnly = false,
  height = '520px',
  maxHeight,
}: Props) {
  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      extensions={[javascript()]}
      readOnly={readOnly}
      editable={!readOnly}
      height={height}
      maxHeight={maxHeight}
      basicSetup={{
        lineNumbers: true,
        foldGutter: false,
        autocompletion: false, // students type the code themselves
        highlightActiveLine: !readOnly,
        closeBrackets: true,
        tabSize: 2,
      }}
      className='overflow-hidden rounded-lg border text-sm'
    />
  );
}
