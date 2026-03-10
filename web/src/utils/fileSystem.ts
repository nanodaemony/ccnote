import type { KnowledgeBase, Note, NoteTreeNode } from '../types';

// File System Access API 类型声明
declare global {
  interface FileSystemDirectoryHandle {
    values(): AsyncIterableIterator<FileSystemHandle>;
  }

  interface FileSystemFileHandle {
    createWritable(): Promise<FileSystemWritableFileStream>;
  }

  interface FileSystemWritableFileStream {
    write(data: string): Promise<void>;
    close(): Promise<void>;
  }
}

/**
 * 选择知识库目录
 */
export async function selectKnowledgeBase(): Promise<KnowledgeBase | null> {
  try {
    // @ts-ignore - File System Access API types
    const handle = await window.showDirectoryPicker();
    if (!handle) return null;

    return {
      id: handle.name,
      name: handle.name,
      path: handle.name, // 浏览器中无法获取完整路径，使用名称代替
      handle,
    };
  } catch (error) {
    // 用户取消选择
    if (error instanceof DOMException && error.name === 'AbortError') {
      return null;
    }
    throw error;
  }
}

/**
 * 验证句柄是否有效
 */
export async function verifyPermission(
  handle: FileSystemDirectoryHandle
): Promise<boolean> {
  // @ts-ignore
  const options = { mode: 'readwrite' };
  // @ts-ignore
  if (await handle.queryPermission(options) === 'granted') {
    return true;
  }
  // @ts-ignore
  if (await handle.requestPermission(options) === 'granted') {
    return true;
  }
  return false;
}

/**
 * 扫描知识库中的所有 Markdown 笔记
 */
export async function scanKnowledgeBase(
  handle: FileSystemDirectoryHandle
): Promise<{ notes: Note[]; tree: NoteTreeNode[] }> {
  const notes: Note[] = [];
  const treeNodes: Map<string, NoteTreeNode> = new Map();

  async function scanDirectory(
    dirHandle: FileSystemDirectoryHandle,
    path: string = ''
  ): Promise<NoteTreeNode[]> {
    const children: NoteTreeNode[] = [];

    for await (const entry of dirHandle.values()) {
      const entryPath = path ? `${path}/${entry.name}` : entry.name;

      if (entry.kind === 'directory') {
        // 递归扫描子目录
        const subChildren = await scanDirectory(entry as FileSystemDirectoryHandle, entryPath);
        const folderNode: NoteTreeNode = {
          name: entry.name,
          path: entryPath,
          type: 'folder',
          children: subChildren,
          expanded: false,
        };
        treeNodes.set(entryPath, folderNode);
        children.push(folderNode);
      } else if (entry.kind === 'file' && entry.name.endsWith('.md')) {
        // Markdown 文件
        const fileHandle = entry as FileSystemFileHandle;
        const file = await fileHandle.getFile();

        const note: Note = {
          id: entryPath,
          title: entry.name.replace(/\.md$/, ''),
          path: entryPath,
          modifiedAt: file.lastModified,
          size: file.size,
          parentPath: path,
        };

        notes.push(note);

        const fileNode: NoteTreeNode = {
          name: entry.name.replace(/\.md$/, ''),
          path: entryPath,
          type: 'file',
          note,
        };
        treeNodes.set(entryPath, fileNode);
        children.push(fileNode);
      }
    }

    // 按文件夹在前、文件在后，然后按名称排序
    return children.sort((a, b) => {
      if (a.type === b.type) {
        return a.name.localeCompare(b.name);
      }
      return a.type === 'folder' ? -1 : 1;
    });
  }

  const rootNodes = await scanDirectory(handle);

  return { notes, tree: rootNodes };
}

/**
 * 读取笔记内容
 */
export async function readNote(
  kbHandle: FileSystemDirectoryHandle,
  notePath: string
): Promise<string> {
  const parts = notePath.split('/');
  const fileName = parts[parts.length - 1];
  const dirParts = parts.slice(0, -1);

  // 导航到目标目录
  let currentDir = kbHandle;
  for (const part of dirParts) {
    currentDir = await currentDir.getDirectoryHandle(part);
  }

  const fileHandle = await currentDir.getFileHandle(fileName);
  const file = await fileHandle.getFile();
  return await file.text();
}

/**
 * 写入笔记内容
 */
export async function writeNote(
  kbHandle: FileSystemDirectoryHandle,
  notePath: string,
  content: string
): Promise<void> {
  const parts = notePath.split('/');
  const fileName = parts[parts.length - 1];
  const dirParts = parts.slice(0, -1);

  // 导航到目标目录
  let currentDir = kbHandle;
  for (const part of dirParts) {
    currentDir = await currentDir.getDirectoryHandle(part);
  }

  const fileHandle = await currentDir.getFileHandle(fileName, { create: true });
  // @ts-ignore
  const writable = await fileHandle.createWritable();
  await writable.write(content);
  await writable.close();
}

/**
 * 创建新笔记
 */
export async function createNote(
  kbHandle: FileSystemDirectoryHandle,
  parentPath: string = '',
  title: string = '新建笔记'
): Promise<Note | null> {
  const fileName = `${title}.md`;
  const notePath = parentPath ? `${parentPath}/${fileName}` : fileName;

  // 导航到目标目录
  let currentDir = kbHandle;
  if (parentPath) {
    const parts = parentPath.split('/');
    for (const part of parts) {
      currentDir = await currentDir.getDirectoryHandle(part);
    }
  }

  // 检查文件是否已存在
  try {
    await currentDir.getFileHandle(fileName);
    // 文件已存在，添加序号
    return createNote(kbHandle, parentPath, `${title}_${Date.now()}`);
  } catch {
    // 文件不存在，继续创建
  }

  // 创建文件
  const fileHandle = await currentDir.getFileHandle(fileName, { create: true });
  // @ts-ignore
  const writable = await fileHandle.createWritable();
  const initialContent = `# ${title}\n\n`;
  await writable.write(initialContent);
  await writable.close();

  const file = await fileHandle.getFile();
  const note: Note = {
    id: notePath,
    title,
    path: notePath,
    modifiedAt: file.lastModified,
    size: file.size,
    parentPath,
  };

  return note;
}

/**
 * 删除笔记
 */
export async function deleteNote(
  kbHandle: FileSystemDirectoryHandle,
  notePath: string
): Promise<void> {
  const parts = notePath.split('/');
  const fileName = parts[parts.length - 1];
  const dirParts = parts.slice(0, -1);

  let currentDir = kbHandle;
  for (const part of dirParts) {
    currentDir = await currentDir.getDirectoryHandle(part);
  }

  // @ts-ignore
  await currentDir.removeEntry(fileName);
}
