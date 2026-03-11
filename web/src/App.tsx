import { useEffect, useCallback, useState, useRef } from 'react';
import { Layout } from './components/Layout';
import { KnowledgeBaseSelector } from './components/KnowledgeBaseSelector';
import { NoteList } from './components/NoteList';
import { MarkdownEditor } from './components/MarkdownEditor';
import { SettingsModal } from './components/SettingsModal';
import { useAppStore } from './stores/appStore';
import { useConfigStore } from './stores/appStore';
import { scanKnowledgeBase, readNote, writeNote } from './utils/fileSystem';
import { loadThemeConfig, saveKnowledgeBaseConfig, createDefaultConfig, updateThemeConfig } from './utils/config';
import { injectThemeStyles } from './utils/theme';
import type { ThemeConfig } from './types/theme';
import { DEFAULT_THEME } from './types/theme';
import { FileText, AlertCircle, Settings } from 'lucide-react';

function App() {
  const {
    currentKnowledgeBase,
    selectedNote,
    editorContent,
    hasUnsavedChanges,
    themeConfig,
    setSelectedNote,
    setEditorContent,
    setHasUnsavedChanges,
    setNotes,
    setNoteTree,
    setThemeConfig,
    error,
    setError,
    isLoading,
    setIsLoading,
  } = useAppStore();

  const { config } = useConfigStore();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // 使用 ref 来存储保存超时和当前笔记引用
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentNoteRef = useRef(selectedNote);
  const editorContentRef = useRef(editorContent);

  // 同步 ref
  useEffect(() => {
    currentNoteRef.current = selectedNote;
  }, [selectedNote]);

  useEffect(() => {
    editorContentRef.current = editorContent;
  }, [editorContent]);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // 尝试恢复上次打开的知识库
  useEffect(() => {
    if (!config.lastKnowledgeBasePath) return;

    // 注意：由于浏览器安全限制，无法自动恢复 FileSystemDirectoryHandle
    // 用户需要重新选择知识库
  }, [config]);

  // 加载知识库时读取主题配置
  useEffect(() => {
    const loadConfig = async () => {
      if (!currentKnowledgeBase?.handle) {
        // 如果没有知识库，使用默认主题
        setThemeConfig(DEFAULT_THEME);
        return;
      }

      try {
        const theme = await loadThemeConfig(currentKnowledgeBase.handle);
        setThemeConfig(theme);
      } catch (err) {
        console.error('加载主题配置失败:', err);
        // 失败时使用默认主题
        setThemeConfig(DEFAULT_THEME);
      }
    };

    loadConfig();
  }, [currentKnowledgeBase?.handle?.name, setThemeConfig]);

  // 主题配置变化时应用样式
  useEffect(() => {
    if (themeConfig) {
      injectThemeStyles(themeConfig);
    }
  }, [themeConfig]);

  // 处理主题变更
  const handleThemeChange = useCallback(async (newTheme: ThemeConfig) => {
    setThemeConfig(newTheme);

    if (currentKnowledgeBase?.handle) {
      try {
        const currentConfig = createDefaultConfig();
        const newConfig = updateThemeConfig(currentConfig, newTheme);
        await saveKnowledgeBaseConfig(currentKnowledgeBase.handle, newConfig);
      } catch (err) {
        setError(err instanceof Error ? err.message : '保存主题配置失败');
      }
    }
  }, [currentKnowledgeBase, setThemeConfig, setError]);

  // 保存当前笔记
  const saveCurrentNote = useCallback(async () => {
    const note = currentNoteRef.current;
    const content = editorContentRef.current;
    const kbHandle = currentKnowledgeBase?.handle;

    if (!note || !kbHandle || !hasUnsavedChanges) return;

    try {
      await writeNote(kbHandle, note.path, content);
      setHasUnsavedChanges(false);

      // 更新笔记修改时间
      const { notes: newNotes, tree: newTree } = await scanKnowledgeBase(kbHandle);
      setNotes(newNotes);
      setNoteTree(newTree);
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存失败');
    }
  }, [currentKnowledgeBase, hasUnsavedChanges, setHasUnsavedChanges, setNotes, setNoteTree, setError]);

  // 加载笔记内容
  const loadNoteContent = useCallback(async (note: typeof selectedNote) => {
    if (!note || !currentKnowledgeBase?.handle) return;

    setIsLoading(true);
    try {
      const content = await readNote(currentKnowledgeBase.handle, note.path);
      setEditorContent(content);
      setHasUnsavedChanges(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : '读取笔记失败');
    } finally {
      setIsLoading(false);
    }
  }, [currentKnowledgeBase, setEditorContent, setHasUnsavedChanges, setError, setIsLoading]);

  // 处理笔记选择
  const handleSelectNote = useCallback(async (note: typeof selectedNote) => {
    // 先保存当前笔记（如果有更改）
    if (hasUnsavedChanges && currentNoteRef.current) {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
        saveTimeoutRef.current = null;
      }
      await saveCurrentNote();
    }

    setSelectedNote(note);
    if (note) {
      loadNoteContent(note);
    }
  }, [hasUnsavedChanges, setSelectedNote, loadNoteContent, saveCurrentNote]);

  // 处理编辑器内容变化（自动保存）
  const handleEditorChange = useCallback((content: string) => {
    setEditorContent(content);
    setHasUnsavedChanges(true);

    // 防抖保存
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    if (currentNoteRef.current && currentKnowledgeBase?.handle) {
      saveTimeoutRef.current = setTimeout(() => {
        saveCurrentNote();
      }, 2000);
    }
  }, [currentKnowledgeBase, setEditorContent, setHasUnsavedChanges, saveCurrentNote]);

  // Header 内容
  const header = (
    <div className="flex items-center justify-between w-full">
      <div className="flex items-center gap-2">
        <FileText className="text-blue-600" size={20} />
        <h1 className="font-semibold text-gray-800">NanoNote</h1>
      </div>
      <div className="flex items-center gap-2">
        {currentKnowledgeBase && (
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            title="设置"
          >
            <Settings size={18} />
          </button>
        )}
        <KnowledgeBaseSelector />
      </div>
    </div>
  );

  // Sidebar 内容
  const sidebar = (
    <NoteList onSelectNote={handleSelectNote} />
  );

  // Main 内容
  const main = (
    <div className="h-full flex flex-col">
      {/* 错误提示 */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 border-b border-red-200">
          <AlertCircle size={16} />
          <span className="text-sm">{error}</span>
          <button
            onClick={() => setError(null)}
            className="ml-auto text-xs hover:underline"
          >
            关闭
          </button>
        </div>
      )}

      {/* 编辑器区域 */}
      {currentKnowledgeBase ? (
        selectedNote ? (
          <div className="flex-1 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-gray-200">
              <div className="flex items-center gap-2">
                <FileText size={14} className="text-gray-400" />
                <span className="text-sm font-medium text-gray-700">
                  {selectedNote.title}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {hasUnsavedChanges && (
                  <span className="text-xs text-amber-600">未保存</span>
                )}
                {isLoading && (
                  <span className="text-xs text-gray-500">加载中...</span>
                )}
              </div>
            </div>
            <div className="flex-1 h-[calc(100%-40px)] nanonote-themed">
              <MarkdownEditor
                content={editorContent}
                onChange={handleEditorChange}
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <FileText size={48} className="mx-auto mb-4 opacity-50" />
              <p>选择或创建一个笔记开始编辑</p>
            </div>
          </div>
        )
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-400">
          <div className="text-center max-w-md px-8">
            <FileText size={64} className="mx-auto mb-6 opacity-30" />
            <h2 className="text-xl font-medium text-gray-600 mb-2">欢迎使用 NanoNote</h2>
            <p className="text-gray-500 mb-6">
              一个基于浏览器的个人笔记软件。请先打开一个知识库文件夹开始管理您的笔记。
            </p>
            <div className="text-sm text-gray-400">
              <p>支持功能：</p>
              <ul className="mt-2 space-y-1">
                <li>• Markdown 格式编辑与预览</li>
                <li>• 树形/列表双视图切换</li>
                <li>• 自动保存到本地文件</li>
                <li>• 纯本地存储，隐私安全</li>
                <li>• 自定义文档样式</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* 设置弹窗 */}
      {currentKnowledgeBase && (
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          theme={themeConfig}
          onThemeChange={handleThemeChange}
        />
      )}
    </div>
  );

  return <Layout header={header} sidebar={sidebar} main={main} />;
}

export default App;
