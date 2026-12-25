"use client";

import { memo, useEffect, useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { Image } from "@tiptap/extension-image";
import { Toolbar } from "./Toolbar";
import { htmlToMarkdown, markdownToHtml } from "@/lib/converters";

const SYNC_DEBOUNCE_MS = 150;

const EDITOR_EXTENSIONS = [
  StarterKit.configure({
    codeBlock: {
      languageClassPrefix: "language-",
    },
    link: {
      autolink: true,
      openOnClick: false,
    },
  }),
  Image.configure({
    allowBase64: true,
  }),
];

interface RichEditorProps {
  markdown: string;
  onChange: (markdown: string) => void;
  onInsertMedia: () => void;
  flushRef?: React.MutableRefObject<(() => string | null) | null>;
}

export const RichEditor = memo(function RichEditor({
  markdown,
  onChange,
  onInsertMedia,
  flushRef,
}: RichEditorProps) {
  const [initialContent] = useState(() => markdownToHtml(markdown));
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: EDITOR_EXTENSIONS,
    content: initialContent,
    onUpdate: ({ editor: instance }) => {
      pendingRef.current = true;
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        pendingRef.current = false;
        onChangeRef.current(htmlToMarkdown(instance.getHTML()));
      }, SYNC_DEBOUNCE_MS);
    },
    onBlur: ({ editor: instance }) => {
      if (pendingRef.current) {
        if (timerRef.current !== null) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
        pendingRef.current = false;
        onChangeRef.current(htmlToMarkdown(instance.getHTML()));
      }
    },
  });

  useEffect(() => {
    if (!flushRef) return;
    flushRef.current = () => {
      if (!editor) return null;
      if (pendingRef.current) {
        if (timerRef.current !== null) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
        pendingRef.current = false;
        const latest = htmlToMarkdown(editor.getHTML());
        onChangeRef.current(latest);
        return latest;
      }
      return null;
    };
    return () => {
      flushRef.current = null;
    };
  }, [editor, flushRef]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  return (
    <div className="w-full">
      <Toolbar editor={editor} onInsertMedia={onInsertMedia} />
      <EditorContent
        editor={editor}
        className="w-full h-96 bg-slate-800 border border-slate-700 rounded p-4 text-slate-100 overflow-y-auto focus:outline-none focus:border-blue-500 prose prose-invert prose-sm max-w-none"
      />
    </div>
  );
});
