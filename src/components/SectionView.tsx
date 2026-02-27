import { useState } from 'react';
import { SECTIONS } from '../lib/sections';
import { useStore } from '../lib/store';
import { InputForm } from './InputForm';
import { CoachChat } from './CoachChat';

export function SectionView() {
  const currentSection = useStore((s) => s.currentSection);
  const sections = useStore((s) => s.sections);
  const markSectionComplete = useStore((s) => s.markSectionComplete);
  const resetSection = useStore((s) => s.resetSection);
  const setCurrentSection = useStore((s) => s.setCurrentSection);

  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const section = SECTIONS[currentSection];
  const sectionState = sections[section.id];
  const isComplete = sectionState?.status === 'complete';

  const handleComplete = () => {
    markSectionComplete(section.id);
    if (currentSection < SECTIONS.length - 1) {
      setCurrentSection(currentSection + 1);
    }
  };

  const handleReset = () => {
    resetSection(section.id);
    setShowResetConfirm(false);
  };

  const handleSkip = () => {
    markSectionComplete(section.id);
    if (currentSection < SECTIONS.length - 1) {
      setCurrentSection(currentSection + 1);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 flex flex-col lg:flex-row gap-0 min-h-0">
        {/* Left: Input Form */}
        <div className="flex-1 overflow-y-auto p-6 lg:border-r border-gray-200">
          <InputForm sectionIndex={currentSection} />

          <div className="flex flex-wrap items-center gap-3 mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={handleComplete}
              className="px-6 py-2.5 bg-success text-white rounded-lg font-medium text-sm hover:bg-success/90 transition-colors"
            >
              {isComplete ? '✓ Completed' : 'Mark Complete & Continue'}
            </button>

            <button
              onClick={handleSkip}
              className="px-4 py-2.5 text-text-light text-sm hover:text-text transition-colors"
            >
              Skip Section →
            </button>

            <div className="flex-1" />

            {showResetConfirm ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-warning">Reset all inputs and conversation?</span>
                <button
                  onClick={handleReset}
                  className="px-3 py-1 bg-warning text-white rounded text-xs font-medium"
                >
                  Yes, Reset
                </button>
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="px-3 py-1 border border-gray-300 rounded text-xs"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowResetConfirm(true)}
                className="text-xs text-text-light hover:text-warning transition-colors"
              >
                Start Over
              </button>
            )}
          </div>
        </div>

        {/* Right: Coach Chat */}
        <div className="flex-1 bg-bg-chat p-6 flex flex-col min-h-[400px] lg:min-h-0">
          <CoachChat sectionIndex={currentSection} />
        </div>
      </div>
    </div>
  );
}
