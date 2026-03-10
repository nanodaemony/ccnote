import { useEffect, useRef } from 'react';
import type { Editor } from '@toast-ui/editor';

interface MarkdownEditorProps {
  content: string;
  onChange: (content: string) => void;
}

export function MarkdownEditor({ content, onChange }: MarkdownEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<Editor | null>(null);
  const isLoadingRef = useRef(true);

  // 初始化编辑器
  useEffect(() => {
    if (!containerRef.current) return;

    let editor: Editor | null = null;

    // 动态导入 Toast UI Editor 和 CSS
    Promise.all([
      import('@toast-ui/editor'),
      import('@toast-ui/editor/dist/toastui-editor.css'),
    ]).then(([editorModule]) => {
      const { Editor } = editorModule;

      editor = new Editor({
        el: containerRef.current!,
        initialEditType: 'wysiwyg',
        initialValue: content || '# 新建笔记\n\n开始写作...',
        height: '100%',
        theme: 'light',
        toolbarItems: [
          ['heading', 'bold', 'italic', 'strike'],
          ['hr', 'quote'],
          ['ul', 'ol', 'task', 'indent', 'outdent'],
          ['table', 'link', 'code', 'codeblock'],
        ],
        useCommandShortcut: true,
        usageStatistics: false,
        events: {
          change: () => {
            if (editor && !isLoadingRef.current) {
              const markdown = editor.getMarkdown();
              onChange(markdown);
            }
          },
        },
        hooks: {
          addImageBlobHook: () => {
            return false;
          },
        },
      });

      editorRef.current = editor as Editor;
      isLoadingRef.current = false;
    });

    return () => {
      isLoadingRef.current = true;
      if (editor) {
        editor.destroy();
        editor = null;
        editorRef.current = null;
      }
    };
  }, []);

  // 当 content 变化时更新编辑器（切换笔记时）
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || isLoadingRef.current) return;

    const currentContent = editor.getMarkdown();
    if (currentContent !== content) {
      isLoadingRef.current = true;
      editor.setMarkdown(content);
      // 延迟恢复，避免触发 change 事件
      setTimeout(() => {
        isLoadingRef.current = false;
      }, 100);
    }
  }, [content]);

  return (
    <div className="h-full w-full bg-white">
      <div ref={containerRef} className="h-full" />
    </div>
  );
}
