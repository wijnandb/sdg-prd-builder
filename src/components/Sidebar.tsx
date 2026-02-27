import { SECTIONS } from '../lib/sections';
import { useStore } from '../lib/store';

function StatusIcon({ status }: { status: string }) {
  switch (status) {
    case 'complete':
      return (
        <div className="w-5 h-5 rounded-full bg-success flex items-center justify-center flex-shrink-0">
          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      );
    case 'in_progress':
      return (
        <div className="w-5 h-5 rounded-full border-2 border-accent flex items-center justify-center flex-shrink-0">
          <div className="w-2 h-2 rounded-full bg-accent" />
        </div>
      );
    case 'not_started':
      return <div className="w-5 h-5 rounded-full border-2 border-gray-300 flex-shrink-0" />;
    case 'locked':
    default:
      return (
        <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
          <svg className="w-3 h-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
      );
  }
}

export function Sidebar() {
  const currentSection = useStore((s) => s.currentSection);
  const sections = useStore((s) => s.sections);
  const setCurrentSection = useStore((s) => s.setCurrentSection);
  const sidebarOpen = useStore((s) => s.sidebarOpen);
  const setSidebarOpen = useStore((s) => s.setSidebarOpen);

  const completedCount = Object.values(sections).filter((s) => s.status === 'complete').length;
  const progress = (completedCount / SECTIONS.length) * 100;

  const handleClick = (index: number) => {
    const section = SECTIONS[index];
    const state = sections[section.id];
    if (state?.status === 'locked') return;
    setCurrentSection(index);
    setSidebarOpen(false);
  };

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-72 bg-white border-r border-gray-200 flex flex-col transform transition-transform duration-200 lg:transform-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 border-b border-gray-200">
          <h2 className="font-heading font-semibold text-primary text-sm uppercase tracking-wider">
            Sections
          </h2>
          <div className="mt-3">
            <div className="flex justify-between text-xs text-text-light mb-1">
              <span>{completedCount} of {SECTIONS.length} complete</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-success rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-2">
          {SECTIONS.map((section, i) => {
            const state = sections[section.id];
            const isActive = i === currentSection;
            const isLocked = state?.status === 'locked';

            return (
              <button
                key={section.id}
                onClick={() => handleClick(i)}
                disabled={isLocked}
                className={`w-full text-left flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-all mb-1 ${
                  isActive
                    ? 'bg-primary/10 text-primary font-medium'
                    : isLocked
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-text hover:bg-gray-50'
                }`}
              >
                <StatusIcon status={state?.status || 'locked'} />
                <span className="flex-1 truncate">
                  <span className="text-xs text-text-light mr-1">{section.number}.</span>
                  {section.title}
                </span>
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
