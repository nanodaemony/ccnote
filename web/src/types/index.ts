/**
 * NanoNote 核心类型定义
 *
 * 遵循名词术语表:
 * - 知识库 (KnowledgeBase): 文件系统中的文件夹
 * - 笔记 (Note): Markdown 文件
 */

/**
 * 知识库
 */
export interface KnowledgeBase {
  /** 唯一标识（路径） */
  id: string;
  /** 知识库名称（文件夹名） */
  name: string;
  /** 完整路径 */
  path: string;
  /** 文件系统目录句柄（用于后续操作） */
  handle?: FileSystemDirectoryHandle;
}

/**
 * 笔记文件信息
 */
export interface Note {
  /** 唯一标识（相对路径） */
  id: string;
  /** 笔记标题（文件名不带扩展名） */
  title: string;
  /** 完整相对路径 */
  path: string;
  /** 最后修改时间 */
  modifiedAt: number;
  /** 文件大小（字节） */
  size: number;
  /** 父文件夹路径 */
  parentPath: string;
}

/**
 * 笔记树节点（用于树形展示）
 */
export interface NoteTreeNode {
  /** 节点名称（文件夹名或文件名） */
  name: string;
  /** 完整路径 */
  path: string;
  /** 节点类型 */
  type: 'folder' | 'file';
  /** 子节点（仅文件夹） */
  children?: NoteTreeNode[];
  /** 笔记信息（仅文件） */
  note?: Note;
  /** 是否展开（仅文件夹） */
  expanded?: boolean;
}

/**
 * 应用状态
 */
export interface AppState {
  /** 当前知识库 */
  currentKnowledgeBase: KnowledgeBase | null;
  /** 笔记列表（扁平） */
  notes: Note[];
  /** 笔记树 */
  noteTree: NoteTreeNode[];
  /** 当前选中的笔记 */
  selectedNote: Note | null;
  /** 笔记列表视图模式 */
  viewMode: 'tree' | 'flat';
  /** 编辑器当前内容 */
  editorContent: string;
  /** 是否有未保存的修改 */
  hasUnsavedChanges: boolean;
  /** 是否正在加载 */
  isLoading: boolean;
  /** 错误信息 */
  error: string | null;
}

/**
 * 持久化存储的应用配置
 */
export interface AppConfig {
  /** 上次打开的知识库路径 */
  lastKnowledgeBasePath: string | null;
  /** 笔记列表视图模式 */
  viewMode: 'tree' | 'flat';
}

/**
 * 文件系统项
 */
export interface FileSystemItem {
  name: string;
  path: string;
  kind: 'file' | 'directory';
}
