import { useState } from 'react';
import { FileText, ChevronRight, ChevronDown, Folder, List, FolderTree, Plus } from 'lucide-react';
import type { Note, NoteTreeNode } from '../types';
import { useAppStore } from '../stores/appStore';
import { createNote, scanKnowledgeBase } from '../utils/fileSystem';

interface NoteListProps {
  onSelectNote: (note: Note) => void;
}

// 树形节点组件
function TreeNode({
  node,
  level,
  onSelectNote,
  expandedNodes,
  toggleExpanded,
}: {
  node: NoteTreeNode;
  level: number;
  onSelectNote: (note: Note) => void;
  expandedNodes: Set<string>;
  toggleExpanded: (path: string) => void;
}) {
  const isExpanded = expandedNodes.has(node.path);

  if (node.type === 'folder') {
    return (
      <div>
        <div
          className="flex items-center gap-1 px-2 py-1 cursor-pointer hover:bg-gray-100 rounded"
          style={{ paddingLeft: `${level * 12 + 8}px` }}
          onClick={() => toggleExpanded(node.path)}
        >
          <span className="text-gray-400">
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </span>
          <Folder size={14} className="text-blue-400" />
          <span className="text-sm text-gray-700 truncate">{node.name}</span>
        </div>
        {isExpanded && node.children && (
          <div>
            {node.children.map((child) => (
              <TreeNode
                key={child.path}
                node={child}
                level={level + 1}
                onSelectNote={onSelectNote}
                expandedNodes={expandedNodes}
                toggleExpanded={toggleExpanded}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-2 px-2 py-1 cursor-pointer hover:bg-blue-50 hover:text-blue-600 rounded mx-1"
      style={{ paddingLeft: `${level * 12 + 24}px` }}
      onClick={() => node.note && onSelectNote(node.note)}
    >
      <FileText size={14} className="text-gray-400" />
      <span className="text-sm text-gray-700 truncate">{node.name}</span>
    </div>
  );
}

export function NoteList({ onSelectNote }: NoteListProps) {
  const {
    currentKnowledgeBase,
    notes,
    noteTree,
    viewMode,
    setViewMode,
    selectedNote,
    isLoading,
    setIsLoading,
    setError,
    setNotes,
    setNoteTree,
  } = useAppStore();

  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  const toggleExpanded = (path: string) => {
    const newSet = new Set(expandedNodes);
    if (newSet.has(path)) {
      newSet.delete(path);
    } else {
      newSet.add(path);
    }
    setExpandedNodes(newSet);
  };

  const handleCreateNote = async () => {
    if (!currentKnowledgeBase?.handle) return;

    setIsLoading(true);
    setError(null);

    try {
      const newNote = await createNote(currentKnowledgeBase.handle, '', '新建笔记');
      if (newNote) {
        // 刷新列表
        const { notes: newNotes, tree: newTree } = await scanKnowledgeBase(currentKnowledgeBase.handle);
        setNotes(newNotes);
        setNoteTree(newTree);
        onSelectNote(newNote);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '创建笔记失败');
    } finally {
      setIsLoading(false);
    }
  };

  if (!currentKnowledgeBase) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-4 text-center">
        <Folder size={48} className="text-gray-300 mb-4" />
        <p className="text-gray-500 text-sm">请先打开一个知识库</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-2 border-b border-gray-200">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setViewMode('tree')}
            className={`p-1.5 rounded transition-colors ${
              viewMode === 'tree'
                ? 'bg-gray-200 text-gray-800'
                : 'text-gray-500 hover:bg-gray-100'
            }`}
            title="树形视图"
          >
            <FolderTree size={16} />
          </button>
          <button
            onClick={() => setViewMode('flat')}
            className={`p-1.5 rounded transition-colors ${
              viewMode === 'flat'
                ? 'bg-gray-200 text-gray-800'
                : 'text-gray-500 hover:bg-gray-100'
            }`}
            title="列表视图"
          >
            <List size={16} />
          </button>
        </div>
        <button
          onClick={handleCreateNote}
          disabled={isLoading}
          className="flex items-center gap-1 px-2 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded transition-colors"
        >
          <Plus size={14} />
          新建
        </button>
      </div>

      {/* Note List */}
      <div className="flex-1 overflow-y-auto p-2">
        {notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <p className="text-gray-400 text-sm">暂无笔记</p>
            <button
              onClick={handleCreateNote}
              className="mt-2 text-blue-600 text-sm hover:underline"
            >
              创建第一个笔记
            </button>
          </div>
        ) : viewMode === 'tree' ? (
          <div>
            {noteTree.map((node) => (
              <TreeNode
                key={node.path}
                node={node}
                level={0}
                onSelectNote={onSelectNote}
                expandedNodes={expandedNodes}
                toggleExpanded={toggleExpanded}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-1">
            {notes.map((note) => (
              <div
                key={note.id}
                onClick={() => onSelectNote(note)}
                className={`flex items-center gap-2 px-3 py-2 cursor-pointer rounded transition-colors ${
                  selectedNote?.id === note.id
                    ? 'bg-blue-50 text-blue-700'
                    : 'hover:bg-gray-100'
                }`}
              >
                <FileText size={16} className="text-gray-400 shrink-0" />
                <span className="text-sm truncate flex-1">{note.title}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer with count */}
      <div className="p-2 border-t border-gray-200 text-xs text-gray-400 text-center">
        {notes.length} 个笔记
      </div>
    </div>
  );
}
