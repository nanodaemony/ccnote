declare module '@toast-ui/editor' {
  export interface EditorOptions {
    el: HTMLElement;
    initialEditType?: 'markdown' | 'wysiwyg';
    initialValue?: string;
    height?: string;
    theme?: 'light' | 'dark';
    toolbarItems?: (string | string[])[];
    useCommandShortcut?: boolean;
    usageStatistics?: boolean;
    events?: {
      change?: () => void;
      [key: string]: any;
    };
    hooks?: {
      addImageBlobHook?: () => boolean;
      [key: string]: any;
    };
  }

  export class Editor {
    constructor(options: EditorOptions);
    getMarkdown(): string;
    setMarkdown(content: string): void;
    changeMode(mode: 'markdown' | 'wysiwyg'): void;
    destroy(): void;
  }
}

declare module '@toast-ui/editor/dist/toastui-editor.css' {
  const content: any;
  export default content;
}
