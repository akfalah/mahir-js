import { useEffect, useState } from 'react';

function readDraft(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // storage unavailable
  }
}

export function useCodeDraft(
  draftKey: string,
  starterCode: string,
  passedCode: string | null,
) {
  // read once, before the first render: no effect, no flash
  const [code, setCode] = useState(
    () => readDraft(draftKey) ?? passedCode ?? starterCode,
  );
  const [editorKey, setEditorKey] = useState(0);

  // save 0.5s after the student stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        // the starter code and the passed code are already stored elsewhere
        if (code === starterCode || code === passedCode) {
          localStorage.removeItem(draftKey);
        } else {
          localStorage.setItem(draftKey, code);
        }
      } catch {
        // ignore storage errors
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [code, draftKey, starterCode, passedCode]);
  
  const reset = () => {
    try {
      localStorage.removeItem(draftKey);
    } catch {
      // ignore
    }

    setCode(starterCode);
    setEditorKey((key) => key + 1); // fresh editor, so Cmd+Z can't bring the old code back
  };

  return {
    code,
    setCode,
    reset,
    editorKey,
    isModified: code !== starterCode,
  };
}
