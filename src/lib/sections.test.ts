import { describe, it, expect } from 'vitest';
import { SECTIONS, SDG_DATA, SYSTEM_PROMPT } from './sections';

describe('SECTIONS', () => {
  it('defines exactly 10 sections', () => {
    expect(SECTIONS).toHaveLength(10);
  });

  it('sections are numbered 1 through 10', () => {
    const numbers = SECTIONS.map((s) => s.number);
    expect(numbers).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('every section has a unique id', () => {
    const ids = SECTIONS.map((s) => s.id);
    expect(new Set(ids).size).toBe(10);
  });

  it('every section has at least one field', () => {
    for (const section of SECTIONS) {
      expect(section.fields.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('every section has coach instructions', () => {
    for (const section of SECTIONS) {
      expect(section.coachInstructions.length).toBeGreaterThan(20);
    }
  });

  it('section 1 has an sdg-picker field', () => {
    const bigIdea = SECTIONS[0];
    const sdgField = bigIdea.fields.find((f) => f.type === 'sdg-picker');
    expect(sdgField).toBeDefined();
  });

  it('section 6 (competitive landscape) has a repeating field with sub-fields', () => {
    const competitive = SECTIONS.find((s) => s.id === 'competitive-landscape')!;
    const repeating = competitive.fields.find((f) => f.type === 'repeating');
    expect(repeating).toBeDefined();
    expect(repeating!.fields!.length).toBeGreaterThanOrEqual(3);
  });

  it('section 7 (business model) has a grid field with rows and columns', () => {
    const bm = SECTIONS.find((s) => s.id === 'business-model')!;
    const grid = bm.fields.find((f) => f.type === 'grid');
    expect(grid).toBeDefined();
    expect(grid!.columns).toEqual(['Year 1', 'Year 2', 'Year 3']);
    expect(grid!.rows).toEqual(['Customers', 'Revenue', 'Costs', 'Net Profit']);
  });
});

describe('SDG_DATA', () => {
  it('contains exactly 17 SDGs', () => {
    expect(SDG_DATA).toHaveLength(17);
  });

  it('SDGs are numbered 1 through 17', () => {
    const numbers = SDG_DATA.map((s) => s.number);
    expect(numbers).toEqual(Array.from({ length: 17 }, (_, i) => i + 1));
  });

  it('every SDG has a color in hex format', () => {
    for (const sdg of SDG_DATA) {
      expect(sdg.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });

  it('every SDG has a name', () => {
    for (const sdg of SDG_DATA) {
      expect(sdg.name.length).toBeGreaterThan(0);
    }
  });
});

describe('SYSTEM_PROMPT', () => {
  it('includes Socratic coaching instructions', () => {
    expect(SYSTEM_PROMPT).toContain('Socratic coach');
  });

  it('forbids writing PRD content for the student', () => {
    expect(SYSTEM_PROMPT).toContain('NEVER write PRD content');
  });

  it('limits responses to 250 words', () => {
    expect(SYSTEM_PROMPT).toContain('under 250 words');
  });

  it('instructs warm encouraging tone', () => {
    expect(SYSTEM_PROMPT).toContain('Warm, encouraging');
  });
});
