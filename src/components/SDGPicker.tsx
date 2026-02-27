import { SDG_DATA } from '../lib/sections';
import { useStore } from '../lib/store';

export function SDGPicker() {
  const selectedSDGs = useStore((s) => s.selectedSDGs);
  const setSelectedSDGs = useStore((s) => s.setSelectedSDGs);
  const updateInput = useStore((s) => s.updateInput);

  const toggle = (num: number) => {
    let next: number[];
    if (selectedSDGs.includes(num)) {
      next = selectedSDGs.filter((n) => n !== num);
    } else if (selectedSDGs.length < 3) {
      next = [...selectedSDGs, num];
    } else {
      return; // max 3
    }
    setSelectedSDGs(next);
    updateInput('big-idea', 'sdgs', next);
  };

  return (
    <div>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 mb-4">
        {SDG_DATA.map((sdg) => {
          const selected = selectedSDGs.includes(sdg.number);
          return (
            <button
              key={sdg.number}
              onClick={() => toggle(sdg.number)}
              className="relative rounded-lg p-2 text-white text-left transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2"
              style={{
                backgroundColor: sdg.color,
                opacity: selected ? 1 : 0.7,
                boxShadow: selected ? `0 0 0 3px ${sdg.color}, 0 0 0 5px white` : 'none',
              }}
              title={sdg.name}
            >
              <div className="text-2xl font-bold leading-none">{sdg.number}</div>
              <div className="text-[10px] leading-tight mt-1 font-medium">{sdg.name}</div>
              {selected && (
                <div className="absolute top-1 right-1 bg-white rounded-full w-5 h-5 flex items-center justify-center">
                  <svg className="w-3 h-3" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6l3 3 5-5" stroke={sdg.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {selectedSDGs.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedSDGs.map((num) => {
            const sdg = SDG_DATA.find((s) => s.number === num)!;
            return (
              <span
                key={num}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-white text-sm font-medium"
                style={{ backgroundColor: sdg.color }}
              >
                SDG {sdg.number}: {sdg.name}
                <button
                  onClick={() => toggle(num)}
                  className="ml-1 hover:opacity-80"
                  aria-label={`Remove SDG ${num}`}
                >
                  ×
                </button>
              </span>
            );
          })}
        </div>
      )}

      {selectedSDGs.length === 0 && (
        <p className="text-sm text-text-light italic">Select 1–3 SDGs that align with your business idea</p>
      )}
    </div>
  );
}
