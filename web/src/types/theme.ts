/**
 * 主题配置类型定义
 */

// 字体配置
export interface FontConfig {
  /** 正文字体 */
  body: string;
  /** 代码字体 */
  code: string;
}

// 字号配置
export interface FontSizeConfig {
  /** 基础字号 (px) */
  base: number;
  /** 标题字号比例 (相对正文) */
  headingRatio: number;
}

// 颜色配置
export interface ColorConfig {
  /** 正文颜色 */
  text: string;
  /** 标题颜色 */
  heading: string;
  /** 链接颜色 */
  link: string;
  /** 背景颜色 */
  background: string;
}

// 间距配置
export interface SpacingConfig {
  /** 段落间距 (px) */
  paragraph: number;
  /** 行高 */
  lineHeight: number;
  /** 段首缩进 (em) */
  indent: number;
}

// 页面边距
export interface MarginConfig {
  /** 左边距 (px) */
  left: number;
  /** 右边距 (px) */
  right: number;
}

// 完整主题配置
export interface ThemeConfig {
  /** 字体 */
  font: FontConfig;
  /** 字号 */
  fontSize: FontSizeConfig;
  /** 颜色 */
  color: ColorConfig;
  /** 间距 */
  spacing: SpacingConfig;
  /** 页面边距 */
  margin: MarginConfig;
}

// 知识库配置
export interface KnowledgeBaseConfig {
  /** 版本号 */
  version: string;
  /** 主题配置 */
  theme: ThemeConfig;
  /** 最后修改时间 */
  lastModified: string;
}

// 默认主题配置
export const DEFAULT_THEME: ThemeConfig = {
  font: {
    body: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    code: '"Fira Code", "Consolas", "Monaco", "Courier New", monospace',
  },
  fontSize: {
    base: 16,
    headingRatio: 1.5,
  },
  color: {
    text: '#333333',
    heading: '#1a1a1a',
    link: '#0066cc',
    background: '#ffffff',
  },
  spacing: {
    paragraph: 16,
    lineHeight: 1.6,
    indent: 0,
  },
  margin: {
    left: 40,
    right: 40,
  },
};

// 系统字体列表
export const SYSTEM_FONTS = [
  { label: '系统默认', value: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
  { label: '宋体', value: '"SimSun", "Songti SC", serif' },
  { label: '微软雅黑', value: '"Microsoft YaHei", "PingFang SC", sans-serif' },
  { label: '思源黑体', value: '"Source Han Sans SC", "Noto Sans CJK SC", sans-serif' },
  { label: '霞鹜文楷', value: '"LXGW WenKai", serif' },
  { label: 'Consolas', value: '"Consolas", "Monaco", monospace' },
];

// 代码字体列表
export const CODE_FONTS = [
  { label: 'Fira Code', value: '"Fira Code", "Consolas", monospace' },
  { label: 'JetBrains Mono', value: '"JetBrains Mono", "Consolas", monospace' },
  { label: 'Source Code Pro', value: '"Source Code Pro", "Consolas", monospace' },
  { label: 'Consolas', value: '"Consolas", "Monaco", monospace' },
];

// 字号选项
export const FONT_SIZE_OPTIONS = [12, 13, 14, 15, 16, 17, 18, 20, 22, 24];

// 标题比例选项
export const HEADING_RATIO_OPTIONS = [
  { label: '1.2x', value: 1.2 },
  { label: '1.3x', value: 1.3 },
  { label: '1.4x', value: 1.4 },
  { label: '1.5x', value: 1.5 },
  { label: '1.6x', value: 1.6 },
  { label: '1.8x', value: 1.8 },
  { label: '2.0x', value: 2.0 },
];

// 行高选项
export const LINE_HEIGHT_OPTIONS = [
  { label: '1.4 (紧凑)', value: 1.4 },
  { label: '1.5', value: 1.5 },
  { label: '1.6 (标准)', value: 1.6 },
  { label: '1.7', value: 1.7 },
  { label: '1.8 (宽松)', value: 1.8 },
  { label: '2.0 (疏朗)', value: 2.0 },
];

// 段落间距选项
export const PARAGRAPH_SPACING_OPTIONS = [8, 12, 16, 20, 24, 32, 40];

// 缩进选项
export const INDENT_OPTIONS = [
  { label: '无缩进', value: 0 },
  { label: '0.5em', value: 0.5 },
  { label: '1em', value: 1 },
  { label: '1.5em', value: 1.5 },
  { label: '2em', value: 2 },
];

// 页面边距选项
export const MARGIN_OPTIONS = [20, 30, 40, 60, 80, 100];
