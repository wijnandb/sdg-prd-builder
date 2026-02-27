import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useStore } from '../lib/store';
import { SECTIONS } from '../lib/sections';
import { SDGPicker } from './SDGPicker';
import { Sidebar } from './Sidebar';
import { InputForm } from './InputForm';

function resetStore() {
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
}

describe('SDGPicker', () => {
  beforeEach(resetStore);

  it('renders 17 SDG buttons', () => {
    render(<SDGPicker />);
    const buttons = screen.getAllByRole('button');
    // 17 SDG tile buttons
    expect(buttons.length).toBeGreaterThanOrEqual(17);
  });

  it('displays SDG numbers', () => {
    render(<SDGPicker />);
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('17')).toBeInTheDocument();
  });

  it('shows selection prompt when none selected', () => {
    render(<SDGPicker />);
    expect(screen.getByText(/Select 1–3 SDGs/i)).toBeInTheDocument();
  });

  it('selects an SDG when clicked', async () => {
    const user = userEvent.setup();
    render(<SDGPicker />);

    const sdg6Button = screen.getByTitle('Clean Water and Sanitation');
    await user.click(sdg6Button);

    expect(useStore.getState().selectedSDGs).toContain(6);
    expect(screen.getByText(/SDG 6/)).toBeInTheDocument();
  });

  it('limits selection to 3 SDGs', async () => {
    const user = userEvent.setup();
    render(<SDGPicker />);

    await user.click(screen.getByTitle('No Poverty'));
    await user.click(screen.getByTitle('Zero Hunger'));
    await user.click(screen.getByTitle('Good Health and Well-being'));
    await user.click(screen.getByTitle('Quality Education')); // 4th — should be ignored

    expect(useStore.getState().selectedSDGs).toHaveLength(3);
  });

  it('deselects an SDG when clicked again', async () => {
    const user = userEvent.setup();
    render(<SDGPicker />);

    await user.click(screen.getByTitle('No Poverty'));
    expect(useStore.getState().selectedSDGs).toContain(1);

    await user.click(screen.getByTitle('No Poverty'));
    expect(useStore.getState().selectedSDGs).not.toContain(1);
  });
});

describe('Sidebar', () => {
  beforeEach(resetStore);

  it('renders all 10 section titles', () => {
    render(<Sidebar />);
    expect(screen.getByText('The Big Idea')).toBeInTheDocument();
    expect(screen.getByText('Go-to-Market Strategy')).toBeInTheDocument();
  });

  it('shows section numbers', () => {
    render(<Sidebar />);
    expect(screen.getByText('1.')).toBeInTheDocument();
    expect(screen.getByText('10.')).toBeInTheDocument();
  });

  it('shows progress as 0% initially', () => {
    render(<Sidebar />);
    expect(screen.getByText('0%')).toBeInTheDocument();
    expect(screen.getByText('0 of 10 complete')).toBeInTheDocument();
  });

  it('updates progress when a section is completed', () => {
    useStore.getState().markSectionComplete('big-idea');
    render(<Sidebar />);
    expect(screen.getByText('10%')).toBeInTheDocument();
    expect(screen.getByText('1 of 10 complete')).toBeInTheDocument();
  });

  it('allows clicking unlocked sections', async () => {
    const user = userEvent.setup();
    render(<Sidebar />);

    // First section is unlocked (not_started)
    const bigIdeaButton = screen.getByText('The Big Idea').closest('button')!;
    await user.click(bigIdeaButton);
    expect(useStore.getState().currentSection).toBe(0);
  });

  it('disables locked sections', () => {
    render(<Sidebar />);
    const lockedButton = screen.getByText('Problem Definition').closest('button')!;
    expect(lockedButton).toBeDisabled();
  });
});

describe('InputForm', () => {
  beforeEach(resetStore);

  it('renders section 1 title and purpose', () => {
    render(<InputForm sectionIndex={0} />);
    expect(screen.getByText('The Big Idea')).toBeInTheDocument();
    expect(screen.getByText(/Capture the raw idea/)).toBeInTheDocument();
  });

  it('renders textarea fields for section 1', () => {
    render(<InputForm sectionIndex={0} />);
    expect(screen.getByText('Business Idea')).toBeInTheDocument();
    expect(screen.getByText('Personal Motivation')).toBeInTheDocument();
  });

  it('updates store when typing in a textarea', async () => {
    const user = userEvent.setup();
    render(<InputForm sectionIndex={0} />);

    const textarea = screen.getByPlaceholderText(/Describe your business idea/);
    await user.type(textarea, 'Water filter');

    expect(useStore.getState().sections['big-idea'].inputs['businessIdea']).toBe('Water filter');
  });

  it('renders text input for geographic focus in section 3', () => {
    // Unlock section 3
    useStore.getState().markSectionComplete('big-idea');
    useStore.getState().markSectionComplete('problem-definition');

    render(<InputForm sectionIndex={2} />);
    expect(screen.getByText('Geographic Focus')).toBeInTheDocument();
  });

  it('renders section 5 with MoSCoW fields', () => {
    // Unlock through section 5
    for (let i = 0; i < 4; i++) {
      useStore.getState().markSectionComplete(SECTIONS[i].id);
    }

    render(<InputForm sectionIndex={4} />);
    expect(screen.getByText('Must Have (MVP)')).toBeInTheDocument();
    expect(screen.getByText('Should Have')).toBeInTheDocument();
    expect(screen.getByText('Could Have')).toBeInTheDocument();
    expect(screen.getByText("Won't Have Yet")).toBeInTheDocument();
  });
});
