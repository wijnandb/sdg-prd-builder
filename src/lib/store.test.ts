import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from './store';
import { SECTIONS } from './sections';

describe('store', () => {
  beforeEach(() => {
    // Reset store to initial state
    const state = useStore.getState();
    useStore.setState({
      currentSection: 0,
      sections: Object.fromEntries(
        SECTIONS.map((s, i) => [
          s.id,
          { inputs: {}, conversation: [], status: i === 0 ? 'not_started' : 'locked' },
        ])
      ),
      selectedSDGs: [],
      apiKey: '',
      sidebarOpen: false,
    });
    // Suppress unused variable warning
    void state;
  });

  describe('initial state', () => {
    it('starts at section 0', () => {
      expect(useStore.getState().currentSection).toBe(0);
    });

    it('has all 10 sections initialized', () => {
      const sectionIds = Object.keys(useStore.getState().sections);
      expect(sectionIds).toHaveLength(10);
    });

    it('first section is not_started, rest are locked', () => {
      const sections = useStore.getState().sections;
      expect(sections['big-idea'].status).toBe('not_started');
      expect(sections['problem-definition'].status).toBe('locked');
      expect(sections['market-opportunity'].status).toBe('locked');
    });

    it('has empty SDG selection', () => {
      expect(useStore.getState().selectedSDGs).toEqual([]);
    });

    it('has empty API key', () => {
      expect(useStore.getState().apiKey).toBe('');
    });
  });

  describe('setCurrentSection', () => {
    it('updates the current section index', () => {
      useStore.getState().setCurrentSection(3);
      expect(useStore.getState().currentSection).toBe(3);
    });
  });

  describe('updateInput', () => {
    it('stores a string value for a field', () => {
      useStore.getState().updateInput('big-idea', 'businessIdea', 'Test idea');
      expect(useStore.getState().sections['big-idea'].inputs['businessIdea']).toBe('Test idea');
    });

    it('changes status from not_started to in_progress on first input', () => {
      expect(useStore.getState().sections['big-idea'].status).toBe('not_started');
      useStore.getState().updateInput('big-idea', 'businessIdea', 'Something');
      expect(useStore.getState().sections['big-idea'].status).toBe('in_progress');
    });

    it('does not change locked sections', () => {
      useStore.getState().updateInput('problem-definition', 'problemStatement', 'test');
      // Locked sections should not change status
      expect(useStore.getState().sections['problem-definition'].status).toBe('locked');
    });

    it('reverts complete to in_progress when input changes', () => {
      useStore.getState().markSectionComplete('big-idea');
      expect(useStore.getState().sections['big-idea'].status).toBe('complete');
      useStore.getState().updateInput('big-idea', 'businessIdea', 'Updated idea');
      expect(useStore.getState().sections['big-idea'].status).toBe('in_progress');
    });
  });

  describe('addMessage', () => {
    it('adds a message to a section conversation', () => {
      useStore.getState().addMessage('big-idea', { role: 'user', content: 'Hello' });
      const conv = useStore.getState().sections['big-idea'].conversation;
      expect(conv).toHaveLength(1);
      expect(conv[0]).toEqual({ role: 'user', content: 'Hello' });
    });

    it('appends messages in order', () => {
      useStore.getState().addMessage('big-idea', { role: 'user', content: 'Hi' });
      useStore.getState().addMessage('big-idea', { role: 'assistant', content: 'Hello!' });
      const conv = useStore.getState().sections['big-idea'].conversation;
      expect(conv).toHaveLength(2);
      expect(conv[0].role).toBe('user');
      expect(conv[1].role).toBe('assistant');
    });
  });

  describe('markSectionComplete', () => {
    it('sets section status to complete', () => {
      useStore.getState().markSectionComplete('big-idea');
      expect(useStore.getState().sections['big-idea'].status).toBe('complete');
    });

    it('unlocks the next section', () => {
      expect(useStore.getState().sections['problem-definition'].status).toBe('locked');
      useStore.getState().markSectionComplete('big-idea');
      expect(useStore.getState().sections['problem-definition'].status).toBe('not_started');
    });

    it('unlocks sections sequentially through all 10', () => {
      for (let i = 0; i < SECTIONS.length; i++) {
        useStore.getState().markSectionComplete(SECTIONS[i].id);
        if (i < SECTIONS.length - 1) {
          expect(useStore.getState().sections[SECTIONS[i + 1].id].status).not.toBe('locked');
        }
      }
    });
  });

  describe('resetSection', () => {
    it('clears inputs and conversation', () => {
      useStore.getState().updateInput('big-idea', 'businessIdea', 'Test');
      useStore.getState().addMessage('big-idea', { role: 'user', content: 'msg' });
      useStore.getState().resetSection('big-idea');
      const section = useStore.getState().sections['big-idea'];
      expect(section.inputs).toEqual({});
      expect(section.conversation).toEqual([]);
      expect(section.status).toBe('not_started');
    });
  });

  describe('setSelectedSDGs', () => {
    it('sets selected SDGs', () => {
      useStore.getState().setSelectedSDGs([1, 6, 13]);
      expect(useStore.getState().selectedSDGs).toEqual([1, 6, 13]);
    });
  });

  describe('setApiKey', () => {
    it('stores the API key', () => {
      useStore.getState().setApiKey('sk-ant-test123');
      expect(useStore.getState().apiKey).toBe('sk-ant-test123');
    });
  });

  describe('getCompletedSectionsContext', () => {
    it('returns empty string when no inputs exist', () => {
      expect(useStore.getState().getCompletedSectionsContext()).toBe('');
    });

    it('includes section content when inputs exist', () => {
      useStore.getState().updateInput('big-idea', 'businessIdea', 'Clean water startup');
      const context = useStore.getState().getCompletedSectionsContext();
      expect(context).toContain('Section 1');
      expect(context).toContain('Clean water startup');
    });

    it('includes selected SDGs at the top', () => {
      useStore.getState().setSelectedSDGs([6, 7]);
      useStore.getState().updateInput('big-idea', 'businessIdea', 'Test');
      const context = useStore.getState().getCompletedSectionsContext();
      expect(context).toMatch(/^Selected SDGs: 6, 7/);
    });

    it('includes multiple sections in order', () => {
      useStore.getState().updateInput('big-idea', 'businessIdea', 'Idea A');
      useStore.getState().markSectionComplete('big-idea');
      useStore.getState().updateInput('problem-definition', 'problemStatement', 'Problem B');
      const context = useStore.getState().getCompletedSectionsContext();
      expect(context).toContain('Section 1');
      expect(context).toContain('Section 2');
      const idx1 = context.indexOf('Section 1');
      const idx2 = context.indexOf('Section 2');
      expect(idx1).toBeLessThan(idx2);
    });
  });
});
