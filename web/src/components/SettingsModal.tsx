import { useState, useCallback } from 'react';
import { X, Settings, Palette } from 'lucide-react';
import type { ThemeConfig } from '../types/theme';
import { ThemeSettings } from './ThemeSettings';

type TabId = 'theme';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: ThemeConfig;
  onThemeChange: (theme: ThemeConfig) => void;
}

const TABS: { id: TabId; label: string; icon: typeof Palette }[] = [
  { id: 'theme', label: '文档样式', icon: Palette },
];

export function SettingsModal({ isOpen, onClose, theme, onThemeChange }: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<TabId>('theme');
  const [localTheme, setLocalTheme] = useState(theme);

  // 当外部 theme 变化时同步
  useState(() => {
    setLocalTheme(theme);
  });

  const handleThemeChange = useCallback((newTheme: ThemeConfig) => {
    setLocalTheme(newTheme);
    onThemeChange(newTheme);
  }, [onThemeChange]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="flex w-full max-w-4xl h-[80vh] bg-white rounded-xl shadow-2xl overflow-hidden">
        {/* 侧边栏 */}
        <div className="w-56 bg-gray-50 border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <Settings size={20} className="text-gray-600" />
              <span className="font-medium text-gray-900">设置</span>
            </div>
          </div>

          <nav className="flex-1 p-2">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'bg-white text-blue-600 shadow-sm border border-gray-200'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon size={18} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* 内容区 */}
        <div className="flex-1 flex flex-col">
          {/* 头部 */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              {TABS.find((t) => t.id === activeTab)?.label}
            </h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* 内容 */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'theme' && (
              <ThemeSettings theme={localTheme} onChange={handleThemeChange} />
            )}
          </div>

          {/* 底部 */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
