import type { ThemeConfig } from '../types/theme';
import { DEFAULT_THEME } from '../types/theme';

/**
 * 确保主题配置完整，如有缺失使用默认值填充
 */
function ensureCompleteTheme(theme?: ThemeConfig): ThemeConfig {
  if (!theme) {
    return DEFAULT_THEME;
  }

  return {
    font: {
      body: theme.font?.body ?? DEFAULT_THEME.font.body,
      code: theme.font?.code ?? DEFAULT_THEME.font.code,
    },
    fontSize: {
      base: theme.fontSize?.base ?? DEFAULT_THEME.fontSize.base,
      headingRatio: theme.fontSize?.headingRatio ?? DEFAULT_THEME.fontSize.headingRatio,
    },
    color: {
      text: theme.color?.text ?? DEFAULT_THEME.color.text,
      heading: theme.color?.heading ?? DEFAULT_THEME.color.heading,
      link: theme.color?.link ?? DEFAULT_THEME.color.link,
      background: theme.color?.background ?? DEFAULT_THEME.color.background,
    },
    spacing: {
      paragraph: theme.spacing?.paragraph ?? DEFAULT_THEME.spacing.paragraph,
      lineHeight: theme.spacing?.lineHeight ?? DEFAULT_THEME.spacing.lineHeight,
      indent: theme.spacing?.indent ?? DEFAULT_THEME.spacing.indent,
    },
    margin: {
      left: theme.margin?.left ?? DEFAULT_THEME.margin.left,
      right: theme.margin?.right ?? DEFAULT_THEME.margin.right,
    },
  };
}

/**
 * 将主题配置转换为 CSS 变量
 */
export function generateCSSVariables(theme?: ThemeConfig): Record<string, string> {
  const t = ensureCompleteTheme(theme);

  return {
    // 字体
    '--nn-font-body': t.font.body,
    '--nn-font-code': t.font.code,

    // 字号
    '--nn-font-size-base': `${t.fontSize.base}px`,
    '--nn-font-size-h1': `${t.fontSize.base * t.fontSize.headingRatio * 1.5}px`,
    '--nn-font-size-h2': `${t.fontSize.base * t.fontSize.headingRatio * 1.3}px`,
    '--nn-font-size-h3': `${t.fontSize.base * t.fontSize.headingRatio * 1.1}px`,
    '--nn-font-size-h4': `${t.fontSize.base * t.fontSize.headingRatio}px`,
    '--nn-font-size-h5': `${t.fontSize.base * t.fontSize.headingRatio * 0.9}px`,
    '--nn-font-size-h6': `${t.fontSize.base * t.fontSize.headingRatio * 0.85}px`,

    // 颜色
    '--nn-color-text': t.color.text,
    '--nn-color-heading': t.color.heading,
    '--nn-color-link': t.color.link,
    '--nn-color-background': t.color.background,

    // 间距
    '--nn-spacing-paragraph': `${t.spacing.paragraph}px`,
    '--nn-line-height': String(t.spacing.lineHeight),
    '--nn-indent': `${t.spacing.indent}em`,

    // 边距
    '--nn-margin-left': `${t.margin.left}px`,
    '--nn-margin-right': `${t.margin.right}px`,
  };
}

/**
 * 应用主题到元素
 */
export function applyTheme(element: HTMLElement, theme?: ThemeConfig): void {
  const cssVars = generateCSSVariables(theme);

  Object.entries(cssVars).forEach(([key, value]) => {
    element.style.setProperty(key, value);
  });
}

/**
 * 生成主题 CSS 文本
 */
export function generateThemeCSS(theme?: ThemeConfig): string {
  const t = ensureCompleteTheme(theme);
  const vars = generateCSSVariables(theme);

  // CSS 变量定义
  const cssLines = Object.entries(vars)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join('\n');

  // 基础主题类
  const baseTheme = `.nanonote-themed {\n${cssLines}\n}`;

  // 编辑器内部元素颜色覆盖 - 使用最高优先级
  const editorOverrides = `
/* Toast UI Editor 颜色覆盖 */
div.nanonote-themed .toastui-editor-ww-container .toastui-editor-contents,
div.nanonote-themed .toastui-editor-ww-container .ProseMirror {
  color: ${t.color.text} !important;
}

div.nanonote-themed .toastui-editor-ww-container .toastui-editor-contents p,
div.nanonote-themed .toastui-editor-ww-container .ProseMirror p {
  color: ${t.color.text} !important;
}

div.nanonote-themed .toastui-editor-ww-container .toastui-editor-contents > div {
  color: ${t.color.text} !important;
}

div.nanonote-themed .toastui-editor-ww-container .toastui-editor-contents span {
  color: inherit !important;
}

div.nanonote-themed .toastui-editor-ww-container .toastui-editor-contents h1,
div.nanonote-themed .toastui-editor-ww-container .toastui-editor-contents h2,
div.nanonote-themed .toastui-editor-ww-container .toastui-editor-contents h3,
div.nanonote-themed .toastui-editor-ww-container .toastui-editor-contents h4,
div.nanonote-themed .toastui-editor-ww-container .toastui-editor-contents h5,
div.nanonote-themed .toastui-editor-ww-container .toastui-editor-contents h6 {
  color: ${t.color.heading} !important;
}

div.nanonote-themed .toastui-editor-ww-container .toastui-editor-contents a {
  color: ${t.color.link} !important;
}

div.nanonote-themed .toastui-editor-ww-container {
  background-color: ${t.color.background} !important;
}

div.nanonote-themed .toastui-editor-ww-container .toastui-editor-contents {
  background-color: ${t.color.background} !important;
}`;

  return baseTheme + editorOverrides;
}

/**
 * 创建或更新主题样式标签
 */
export function injectThemeStyles(theme?: ThemeConfig): void {
  const styleId = 'nanonote-theme';
  let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;

  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = styleId;
    document.head.appendChild(styleEl);
  }

  const css = generateThemeCSS(theme);
  styleEl.textContent = css;
}

/**
 * 获取主题预览样式
 */
export function getPreviewStyles(theme?: ThemeConfig): React.CSSProperties {
  const t = ensureCompleteTheme(theme);
  return {
    fontFamily: t.font.body,
    fontSize: `${t.fontSize.base}px`,
    color: t.color.text,
    backgroundColor: t.color.background,
    lineHeight: t.spacing.lineHeight,
  };
}
