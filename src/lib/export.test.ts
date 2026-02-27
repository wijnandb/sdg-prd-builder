import { describe, it, expect, vi } from 'vitest';
import { SECTIONS } from './sections';
import type { SectionState } from './store';

// Mock file-saver before importing export module
vi.mock('file-saver', () => ({
  saveAs: vi.fn(),
}));

import { exportPRD } from './export';
import { saveAs } from 'file-saver';

function makeSections(overrides: Partial<Record<string, Partial<SectionState>>> = {}): Record<string, SectionState> {
  const sections: Record<string, SectionState> = {};
  for (const s of SECTIONS) {
    sections[s.id] = {
      inputs: {},
      conversation: [],
      status: 'not_started',
      ...(overrides[s.id] || {}),
    };
  }
  return sections;
}

describe('exportPRD', () => {
  it('generates a blob and calls saveAs', async () => {
    const sections = makeSections({
      'big-idea': {
        inputs: { businessIdea: 'A clean water startup', motivation: 'I care about water' },
        conversation: [
          { role: 'user', content: 'Check my idea' },
          { role: 'assistant', content: 'Great start!' },
        ],
        status: 'complete',
      },
    });

    await exportPRD(sections, [6]);

    expect(saveAs).toHaveBeenCalledOnce();
    const [blob, filename] = (saveAs as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(blob).toBeInstanceOf(Blob);
    expect(filename).toBe('SDG_Business_Plan_PRD.docx');
  });

  it('generates a document even with empty sections', async () => {
    const sections = makeSections();
    await exportPRD(sections, []);
    expect(saveAs).toHaveBeenCalled();
  });

  it('handles multiple selected SDGs', async () => {
    const sections = makeSections();
    // Should not throw with multiple SDGs
    await expect(exportPRD(sections, [1, 6, 13])).resolves.not.toThrow();
  });

  it('handles structured/repeating data in sections', async () => {
    const sections = makeSections({
      'competitive-landscape': {
        inputs: {
          competitors: [
            { name: 'CompA', strengths: 'Big', weaknesses: 'Slow', sdgFocus: 'SDG 6', yourAdvantage: 'Faster' },
            { name: 'CompB', strengths: 'Cheap', weaknesses: 'Low quality', sdgFocus: 'SDG 7', yourAdvantage: 'Better' },
          ],
        },
        conversation: [],
        status: 'complete',
      },
    });

    await expect(exportPRD(sections, [])).resolves.not.toThrow();
  });

  it('handles grid data in business model section', async () => {
    const sections = makeSections({
      'business-model': {
        inputs: {
          revenueModel: 'Subscription',
          projections: {
            'Customers-Year 1': '100',
            'Customers-Year 2': '500',
            'Revenue-Year 1': '10000',
          },
        },
        conversation: [],
        status: 'complete',
      },
    });

    await expect(exportPRD(sections, [])).resolves.not.toThrow();
  });
});
