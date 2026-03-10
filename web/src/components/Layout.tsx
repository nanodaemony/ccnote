import type { ReactNode } from 'react';

interface LayoutProps {
  header: ReactNode;
  sidebar: ReactNode;
  main: ReactNode;
}

export function Layout({ header, sidebar, main }: LayoutProps) {
  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-gray-50">
      {/* Header */}
      <header className="h-12 bg-white border-b border-gray-200 flex items-center px-4 shrink-0">
        {header}
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shrink-0">
          {sidebar}
        </aside>

        {/* Main Area */}
        <main className="flex-1 overflow-hidden bg-gray-50">
          {main}
        </main>
      </div>
    </div>
  );
}
