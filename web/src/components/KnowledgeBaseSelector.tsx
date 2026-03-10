import { FolderOpen, X } from 'lucide-react';
import { useAppStore } from '../stores/appStore';
import { selectKnowledgeBase, verifyPermission, scanKnowledgeBase } from '../utils/fileSystem';

export function KnowledgeBaseSelector() {
  const {
    currentKnowledgeBase,
    setCurrentKnowledgeBase,
    setNotes,
    setNoteTree,
    setSelectedNote,
    resetState,
    isLoading,
    setIsLoading,
    setError,
  } = useAppStore();

  const handleSelectKnowledgeBase = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const kb = await selectKnowledgeBase();
      if (!kb || !kb.handle) {
        setIsLoading(false);
        return;
      }

      // 验证权限
      const hasPermission = await verifyPermission(kb.handle);
      if (!hasPermission) {
        setError('需要文件夹访问权限');
        setIsLoading(false);
        return;
      }

      // 扫描知识库
      const { notes, tree } = await scanKnowledgeBase(kb.handle);

      setCurrentKnowledgeBase(kb);
      setNotes(notes);
      setNoteTree(tree);
      setSelectedNote(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : '打开知识库失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseKnowledgeBase = () => {
    resetState();
  };

  return (
    <div className="flex items-center gap-2">
      {currentKnowledgeBase ? (
        <>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-md">
            <span className="font-medium text-sm">{currentKnowledgeBase.name}</span>
          </div>
          <button
            onClick={handleCloseKnowledgeBase}
            className="p-1.5 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
            title="关闭知识库"
          >
            <X size={16} />
          </button>
        </>
      ) : (
        <button
          onClick={handleSelectKnowledgeBase}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <FolderOpen size={16} />
          <span className="text-sm font-medium">
            {isLoading ? '加载中...' : '打开知识库'}
          </span>
        </button>
      )}
    </div>
  );
}
