import type { ThemeConfig } from '../types/theme';
import {
  SYSTEM_FONTS,
  CODE_FONTS,
  HEADING_RATIO_OPTIONS,
  LINE_HEIGHT_OPTIONS,
  PARAGRAPH_SPACING_OPTIONS,
  INDENT_OPTIONS,
} from '../types/theme';

interface ThemeSettingsProps {
  theme: ThemeConfig;
  onChange: (theme: ThemeConfig) => void;
}

export function ThemeSettings({ theme, onChange }: ThemeSettingsProps) {
  const handleChange = (path: string, value: unknown) => {
    const newTheme = { ...theme };
    const keys = path.split('.');
    let current: any = newTheme;

    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = value;

    onChange(newTheme);
  };

  return (
    <div className="space-y-6">
      {/* 字体 */}
      <section>
        <h3 className="text-sm font-medium text-gray-900 mb-3">字体</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">正文字体</label>
            <select
              value={theme.font.body}
              onChange={(e) => handleChange('font.body', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {SYSTEM_FONTS.map((font) => (
                <option key={font.value} value={font.value}>
                  {font.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">代码字体</label>
            <select
              value={theme.font.code}
              onChange={(e) => handleChange('font.code', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {CODE_FONTS.map((font) => (
                <option key={font.value} value={font.value}>
                  {font.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* 字号 */}
      <section>
        <h3 className="text-sm font-medium text-gray-900 mb-3">文字大小</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">
              正文字号: {theme.fontSize.base}px
            </label>
            <input
              type="range"
              min={12}
              max={24}
              value={theme.fontSize.base}
              onChange={(e) => handleChange('fontSize.base', parseInt(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>12px</span>
              <span>24px</span>
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">标题比例</label>
            <select
              value={theme.fontSize.headingRatio}
              onChange={(e) => handleChange('fontSize.headingRatio', parseFloat(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {HEADING_RATIO_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* 颜色 */}
      <section>
        <h3 className="text-sm font-medium text-gray-900 mb-3">颜色</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">正文颜色</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={theme.color.text}
                onChange={(e) => handleChange('color.text', e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border border-gray-200"
              />
              <span className="text-xs text-gray-500">{theme.color.text}</span>
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">标题颜色</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={theme.color.heading}
                onChange={(e) => handleChange('color.heading', e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border border-gray-200"
              />
              <span className="text-xs text-gray-500">{theme.color.heading}</span>
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">链接颜色</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={theme.color.link}
                onChange={(e) => handleChange('color.link', e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border border-gray-200"
              />
              <span className="text-xs text-gray-500">{theme.color.link}</span>
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">背景颜色</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={theme.color.background}
                onChange={(e) => handleChange('color.background', e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border border-gray-200"
              />
              <span className="text-xs text-gray-500">{theme.color.background}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 间距 */}
      <section>
        <h3 className="text-sm font-medium text-gray-900 mb-3">间距</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">段落间距</label>
            <select
              value={theme.spacing.paragraph}
              onChange={(e) => handleChange('spacing.paragraph', parseInt(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {PARAGRAPH_SPACING_OPTIONS.map((value) => (
                <option key={value} value={value}>
                  {value}px
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">行高</label>
            <select
              value={theme.spacing.lineHeight}
              onChange={(e) => handleChange('spacing.lineHeight', parseFloat(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {LINE_HEIGHT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">段首缩进</label>
            <select
              value={theme.spacing.indent}
              onChange={(e) => handleChange('spacing.indent', parseFloat(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {INDENT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* 页面边距 */}
      <section>
        <h3 className="text-sm font-medium text-gray-900 mb-3">页面边距</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">
              左右边距: {theme.margin.left}px
            </label>
            <input
              type="range"
              min={20}
              max={100}
              step={10}
              value={theme.margin.left}
              onChange={(e) => {
                const value = parseInt(e.target.value);
                handleChange('margin.left', value);
                handleChange('margin.right', value);
              }}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>20px</span>
              <span>100px</span>
            </div>
          </div>
        </div>
      </section>

      {/* 预览 */}
      <section>
        <h3 className="text-sm font-medium text-gray-900 mb-3">预览</h3>
        <div
          className="p-4 rounded-lg border border-gray-200"
          style={{
            fontFamily: theme.font.body,
            fontSize: `${theme.fontSize.base}px`,
            color: theme.color.text,
            backgroundColor: theme.color.background,
            lineHeight: theme.spacing.lineHeight,
            paddingLeft: `${theme.margin.left}px`,
            paddingRight: `${theme.margin.right}px`,
          }}
        >
          <h1
            style={{
              fontSize: `${theme.fontSize.base * theme.fontSize.headingRatio * 1.5}px`,
              color: theme.color.heading,
              marginBottom: `${theme.spacing.paragraph}px`,
            }}
          >
            标题示例
          </h1>
          <p
            style={{
              marginBottom: `${theme.spacing.paragraph}px`,
              textIndent: `${theme.spacing.indent}em`,
            }}
          >
            这是一段正文示例，展示了当前设置的字体、字号、颜色和间距效果。
            你可以实时调整设置，预览区域会立即响应变化。
          </p>
          <p style={{ marginBottom: `${theme.spacing.paragraph}px` }}>
            这是另一段文字，包含一个
            <a href="#" style={{ color: theme.color.link }}>链接示例</a>。
          </p>
        </div>
      </section>
    </div>
  );
}
