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
  const contentRef = useRef(content);

  // 保持 contentRef 同步
  useEffect(() => {
    contentRef.current = content;
  }, [content]);

  // 初始化编辑器
  useEffect(() => {
    if (!containerRef.current) return;

    let editor: Editor | null = null;
    let isDestroyed = false;

    // 动态导入 Toast UI Editor 和 CSS
    Promise.all([
      import('@toast-ui/editor'),
      import('@toast-ui/editor/dist/toastui-editor.css'),
    ]).then(([editorModule]) => {
      if (isDestroyed) return;

      const { Editor } = editorModule;

      // 使用最新的 contentRef 值，避免闭包问题
      const initialContent = contentRef.current || '# 新建笔记\n\n开始写作...';

      editor = new Editor({
        el: containerRef.current!,
        initialEditType: 'wysiwyg',
        initialValue: initialContent,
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
      isDestroyed = true;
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
    if (!editor) return;

    // 编辑器加载完成后再设置内容
    const currentContent = editor.getMarkdown();
    if (currentContent !== content) {
      isLoadingRef.current = true;
      // 使用空字符串作为默认值
      editor.setMarkdown(content || '');
      // 使用 requestAnimationFrame 确保在下一帧恢复
      requestAnimationFrame(() => {
        isLoadingRef.current = false;
      });
    }
  }, [content]);

  return (
    <div className="h-full w-full bg-white">
      <div ref={containerRef} className="h-full" />
    </div>
  );
}
