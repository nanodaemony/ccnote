import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { KnowledgeBase, Note, NoteTreeNode, AppConfig } from '../types';
import type { ThemeConfig } from '../types/theme';
import { DEFAULT_THEME } from '../types/theme';

interface AppState {
  // 知识库
  currentKnowledgeBase: KnowledgeBase | null;
  setCurrentKnowledgeBase: (kb: KnowledgeBase | null) => void;

  // 笔记列表
  notes: Note[];
  setNotes: (notes: Note[]) => void;
  noteTree: NoteTreeNode[];
  setNoteTree: (tree: NoteTreeNode[]) => void;

  // 当前选中笔记
  selectedNote: Note | null;
  setSelectedNote: (note: Note | null) => void;

  // 视图模式
  viewMode: 'tree' | 'flat';
  setViewMode: (mode: 'tree' | 'flat') => void;

  // 编辑器状态
  editorContent: string;
  setEditorContent: (content: string) => void;
  hasUnsavedChanges: boolean;
  setHasUnsavedChanges: (hasChanges: boolean) => void;

  // 主题配置
  themeConfig: ThemeConfig;
  setThemeConfig: (config: ThemeConfig) => void;

  // 加载和错误状态
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;

  // 重置状态
  resetState: () => void;
}

const initialState = {
  currentKnowledgeBase: null,
  notes: [],
  noteTree: [],
  selectedNote: null,
  viewMode: 'tree' as const,
  editorContent: '',
  hasUnsavedChanges: false,
  themeConfig: DEFAULT_THEME,
  isLoading: false,
  error: null,
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...initialState,

      setCurrentKnowledgeBase: (kb) =>
        set({ currentKnowledgeBase: kb }),

      setNotes: (notes) =>
        set({ notes }),

      setNoteTree: (tree) =>
        set({ noteTree: tree }),

      setSelectedNote: (note) =>
        set({ selectedNote: note }),

      setViewMode: (mode) =>
        set({ viewMode: mode }),

      setEditorContent: (content) =>
        set({ editorContent: content }),

      setHasUnsavedChanges: (hasChanges) =>
        set({ hasUnsavedChanges: hasChanges }),

      setThemeConfig: (config) =>
        set({ themeConfig: config }),

      setIsLoading: (loading) =>
        set({ isLoading: loading }),

      setError: (error) =>
        set({ error }),

      resetState: () =>
        set({
          ...initialState,
          viewMode: (set as unknown as { getState: () => { viewMode: 'tree' | 'flat' } }).getState().viewMode,
        }),
    }),
    {
      name: 'nanonote-storage',
      partialize: (state): AppConfig => ({
        lastKnowledgeBasePath: state.currentKnowledgeBase?.path || null,
        viewMode: state.viewMode,
      }),
    }
  )
);

// 导出配置 store 用于非持久化状态
export const useConfigStore = create<{
  config: AppConfig;
  updateConfig: (config: Partial<AppConfig>) => void;
}>()(
  persist(
    (set) => ({
      config: {
        lastKnowledgeBasePath: null,
        viewMode: 'tree',
      },
      updateConfig: (newConfig) =>
        set((state) => ({
          config: { ...state.config, ...newConfig },
        })),
    }),
    {
      name: 'nanonote-config',
    }
  )
);
