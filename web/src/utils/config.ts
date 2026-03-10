import type { KnowledgeBaseConfig, ThemeConfig } from '../types/theme';
import { DEFAULT_THEME } from '../types/theme';

const CONFIG_DIR = 'config';
const CONFIG_FILE = 'config.txt';

/**
 * 读取知识库配置
 */
export async function readKnowledgeBaseConfig(
  kbHandle: FileSystemDirectoryHandle
): Promise<KnowledgeBaseConfig | null> {
  try {
    const configDir = await kbHandle.getDirectoryHandle(CONFIG_DIR).catch(() => null);
    if (!configDir) return null;

    const fileHandle = await configDir.getFileHandle(CONFIG_FILE).catch(() => null);
    if (!fileHandle) return null;

    const file = await fileHandle.getFile();
    const content = await file.text();
    const config = JSON.parse(content) as KnowledgeBaseConfig;

    // 验证配置格式
    if (!config.version || !config.theme) {
      return null;
    }

    return config;
  } catch {
    return null;
  }
}

/**
 * 保存知识库配置
 */
export async function saveKnowledgeBaseConfig(
  kbHandle: FileSystemDirectoryHandle,
  config: KnowledgeBaseConfig
): Promise<void> {
  const configDir = await kbHandle.getDirectoryHandle(CONFIG_DIR, { create: true });
  const fileHandle = await configDir.getFileHandle(CONFIG_FILE, { create: true });

  // @ts-ignore
  const writable = await fileHandle.createWritable();
  const content = JSON.stringify(config, null, 2);
  await writable.write(content);
  await writable.close();
}

/**
 * 创建默认配置
 */
export function createDefaultConfig(): KnowledgeBaseConfig {
  return {
    version: '1.0',
    theme: DEFAULT_THEME,
    lastModified: new Date().toISOString(),
  };
}

/**
 * 更新主题配置
 */
export function updateThemeConfig(
  currentConfig: KnowledgeBaseConfig,
  theme: ThemeConfig
): KnowledgeBaseConfig {
  return {
    ...currentConfig,
    theme,
    lastModified: new Date().toISOString(),
  };
}

/**
 * 加载主题配置（带默认值回退）
 */
export async function loadThemeConfig(
  kbHandle: FileSystemDirectoryHandle
): Promise<ThemeConfig> {
  const config = await readKnowledgeBaseConfig(kbHandle);
  return config?.theme || DEFAULT_THEME;
}
