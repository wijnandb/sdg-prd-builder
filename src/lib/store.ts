import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SECTIONS } from './sections';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface SectionState {
  inputs: Record<string, unknown>;
  conversation: Message[];
  status: 'locked' | 'not_started' | 'in_progress' | 'complete';
}

export interface AppState {
  currentSection: number;
  sections: Record<string, SectionState>;
  selectedSDGs: number[];
  apiKey: string;
  sidebarOpen: boolean;

  setCurrentSection: (index: number) => void;
  updateInput: (sectionId: string, key: string, value: unknown) => void;
  addMessage: (sectionId: string, message: Message) => void;
  setSectionStatus: (sectionId: string, status: SectionState['status']) => void;
  setSelectedSDGs: (sdgs: number[]) => void;
  setApiKey: (key: string) => void;
  setSidebarOpen: (open: boolean) => void;
  markSectionComplete: (sectionId: string) => void;
  resetSection: (sectionId: string) => void;
  getCompletedSectionsContext: () => string;
}

function initSections(): Record<string, SectionState> {
  const sections: Record<string, SectionState> = {};
  SECTIONS.forEach((s, i) => {
    sections[s.id] = {
      inputs: {},
      conversation: [],
      status: i === 0 ? 'not_started' : 'locked',
    };
  });
  return sections;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentSection: 0,
      sections: initSections(),
      selectedSDGs: [],
      apiKey: '',
      sidebarOpen: false,

      setCurrentSection: (index) => set({ currentSection: index }),

      updateInput: (sectionId, key, value) =>
        set((state) => {
          const section = state.sections[sectionId];
          if (!section) return state;
          const newStatus = section.status === 'locked' ? section.status :
            section.status === 'not_started' ? 'in_progress' : section.status;
          return {
            sections: {
              ...state.sections,
              [sectionId]: {
                ...section,
                inputs: { ...section.inputs, [key]: value },
                status: newStatus === 'complete' ? 'in_progress' : newStatus,
              },
            },
          };
        }),

      addMessage: (sectionId, message) =>
        set((state) => {
          const section = state.sections[sectionId];
          if (!section) return state;
          return {
            sections: {
              ...state.sections,
              [sectionId]: {
                ...section,
                conversation: [...section.conversation, message],
              },
            },
          };
        }),

      setSectionStatus: (sectionId, status) =>
        set((state) => ({
          sections: {
            ...state.sections,
            [sectionId]: { ...state.sections[sectionId], status },
          },
        })),

      setSelectedSDGs: (sdgs) => set({ selectedSDGs: sdgs }),

      setApiKey: (key) => set({ apiKey: key }),

      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      markSectionComplete: (sectionId) =>
        set((state) => {
          const sectionIndex = SECTIONS.findIndex((s) => s.id === sectionId);
          const nextSection = SECTIONS[sectionIndex + 1];
          const newSections = { ...state.sections };
          newSections[sectionId] = { ...newSections[sectionId], status: 'complete' };
          if (nextSection && newSections[nextSection.id].status === 'locked') {
            newSections[nextSection.id] = { ...newSections[nextSection.id], status: 'not_started' };
          }
          return { sections: newSections };
        }),

      resetSection: (sectionId) =>
        set((state) => ({
          sections: {
            ...state.sections,
            [sectionId]: {
              inputs: {},
              conversation: [],
              status: 'not_started',
            },
          },
        })),

      getCompletedSectionsContext: () => {
        const state = get();
        let context = '';
        SECTIONS.forEach((section) => {
          const sectionState = state.sections[section.id];
          if (!sectionState || Object.keys(sectionState.inputs).length === 0) return;
          context += `\n[Section ${section.number} - ${section.title}]\n`;
          for (const [key, value] of Object.entries(sectionState.inputs)) {
            if (value && String(value).trim()) {
              const field = section.fields.find((f) => f.key === key);
              const label = field?.label || key;
              if (typeof value === 'string') {
                context += `${label}: ${value}\n`;
              } else if (Array.isArray(value)) {
                context += `${label}:\n`;
                value.forEach((item, i) => {
                  if (typeof item === 'object' && item !== null) {
                    context += `  Entry ${i + 1}: ${JSON.stringify(item)}\n`;
                  } else {
                    context += `  - ${item}\n`;
                  }
                });
              }
            }
          }
        });
        if (state.selectedSDGs.length > 0) {
          context = `Selected SDGs: ${state.selectedSDGs.join(', ')}\n` + context;
        }
        return context;
      },
    }),
    {
      name: 'sdg-prd-builder',
    }
  )
);
