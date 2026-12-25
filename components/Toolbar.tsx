"use client";

import { memo } from "react";
import { Editor, useEditorState } from "@tiptap/react";
import {
  Bold,
  Italic,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code,
  ImagePlus,
  type LucideIcon,
} from "lucide-react";

interface ToolbarProps {
  editor: Editor | null;
  onInsertMedia: () => void;
}

interface ToolbarButtonDef {
  bit: number;
  icon: LucideIcon;
  label: string;
  run: (editor: Editor) => void;
}

const TOOLBAR_BUTTONS: readonly ToolbarButtonDef[] = [
  {
    bit: 1,
    icon: Bold,
    label: "Bold",
    run: (e) => e.chain().focus().toggleBold().run(),
  },
  {
    bit: 2,
    icon: Italic,
    label: "Italic",
    run: (e) => e.chain().focus().toggleItalic().run(),
  },
  {
    bit: 4,
    icon: Heading1,
    label: "H1",
    run: (e) => e.chain().focus().toggleHeading({ level: 1 }).run(),
  },
  {
    bit: 8,
    icon: Heading2,
    label: "H2",
    run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    bit: 16,
    icon: Heading3,
    label: "H3",
    run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    bit: 32,
    icon: List,
    label: "Bullets",
    run: (e) => e.chain().focus().toggleBulletList().run(),
  },
  {
    bit: 64,
    icon: ListOrdered,
    label: "Numbers",
    run: (e) => e.chain().focus().toggleOrderedList().run(),
  },
  {
    bit: 128,
    icon: Quote,
    label: "Quote",
    run: (e) => e.chain().focus().toggleBlockquote().run(),
  },
  {
    bit: 256,
    icon: Code,
    label: "Code",
    run: (e) => e.chain().focus().toggleCodeBlock().run(),
  },
];

function selectActiveMask({ editor }: { editor: Editor | null }): number {
  if (!editor) return 0;
  return (
    (editor.isActive("bold") ? 1 : 0) |
    (editor.isActive("italic") ? 2 : 0) |
    (editor.isActive("heading", { level: 1 }) ? 4 : 0) |
    (editor.isActive("heading", { level: 2 }) ? 8 : 0) |
    (editor.isActive("heading", { level: 3 }) ? 16 : 0) |
    (editor.isActive("bulletList") ? 32 : 0) |
    (editor.isActive("orderedList") ? 64 : 0) |
    (editor.isActive("blockquote") ? 128 : 0) |
    (editor.isActive("codeBlock") ? 256 : 0)
  );
}

export const Toolbar = memo(function Toolbar({
  editor,
  onInsertMedia,
}: ToolbarProps) {
  const activeMask =
    useEditorState({
      editor,
      selector: selectActiveMask,
    }) ?? 0;

  if (!editor) return null;

  return (
    <div className="flex gap-1 mb-4 p-2 bg-slate-800 rounded border border-slate-700 flex-wrap">
      {TOOLBAR_BUTTONS.map((btn) => {
        const active = (activeMask & btn.bit) !== 0;
        const Icon = btn.icon;
        return (
          <button
            key={btn.label}
            onClick={() => btn.run(editor)}
            className={`p-2 rounded transition ${
              active
                ? "bg-blue-600 text-white"
                : "bg-slate-700 text-slate-300 hover:bg-slate-600"
            }`}
            title={btn.label}
          >
            <Icon size={18} />
          </button>
        );
      })}
      <button
        onClick={onInsertMedia}
        className="p-2 rounded bg-green-600 hover:bg-green-700 text-white transition"
        title="Insert Media"
      >
        <ImagePlus size={18} />
      </button>
    </div>
  );
});
