import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getCoachFeedback } from './ai';
import { SECTIONS } from './sections';

const mockFetch = vi.fn();
globalThis.fetch = mockFetch;

describe('getCoachFeedback', () => {
  const section = SECTIONS[0]; // The Big Idea
  const apiKey = 'sk-ant-test123';

  beforeEach(() => {
    mockFetch.mockReset();
  });

  it('calls the Anthropic API with correct endpoint and headers', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        content: [{ type: 'text', text: 'Great idea!' }],
      }),
    });

    await getCoachFeedback(apiKey, section, '', 'My business idea', []);

    expect(mockFetch).toHaveBeenCalledOnce();
    const [url, options] = mockFetch.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.anthropic.com/v1/messages');
    expect((options.headers as Record<string, string>)['x-api-key']).toBe(apiKey);
    expect((options.headers as Record<string, string>)['anthropic-version']).toBe('2023-06-01');
  });

  it('uses the correct model', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        content: [{ type: 'text', text: 'Feedback' }],
      }),
    });

    await getCoachFeedback(apiKey, section, '', 'Test input', []);

    const body = JSON.parse((mockFetch.mock.calls[0] as [string, RequestInit])[1].body as string);
    expect(body.model).toBe('claude-sonnet-4-20250514');
  });

  it('includes system prompt with section-specific coaching instructions', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        content: [{ type: 'text', text: 'Feedback' }],
      }),
    });

    await getCoachFeedback(apiKey, section, '', 'Test', []);

    const body = JSON.parse((mockFetch.mock.calls[0] as [string, RequestInit])[1].body as string);
    expect(body.system).toContain('Socratic coach');
    expect(body.system).toContain(section.coachInstructions);
  });

  it('includes prior sections context in the first message', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        content: [{ type: 'text', text: 'Feedback' }],
      }),
    });

    const priorContext = '[Section 1 - The Big Idea]\nBusiness Idea: Water purification';
    await getCoachFeedback(apiKey, section, priorContext, 'Current inputs', []);

    const body = JSON.parse((mockFetch.mock.calls[0] as [string, RequestInit])[1].body as string);
    expect(body.messages[0].content).toContain('Water purification');
    expect(body.messages[0].content).toContain('Current inputs');
  });

  it('appends conversation history when present', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        content: [{ type: 'text', text: 'More feedback' }],
      }),
    });

    const history = [
      { role: 'user' as const, content: 'My input' },
      { role: 'assistant' as const, content: 'First feedback' },
    ];

    await getCoachFeedback(apiKey, section, '', 'Test', history, 'Follow-up question');

    const body = JSON.parse((mockFetch.mock.calls[0] as [string, RequestInit])[1].body as string);
    // Context message + history + new user message
    expect(body.messages.length).toBeGreaterThanOrEqual(4);
  });

  it('returns the text content from the API response', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        content: [{ type: 'text', text: 'This is coaching feedback!' }],
      }),
    });

    const result = await getCoachFeedback(apiKey, section, '', 'Test', []);
    expect(result).toBe('This is coaching feedback!');
  });

  it('throws an error on API failure', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
      json: () => Promise.resolve({ error: { message: 'Invalid API key' } }),
    });

    await expect(
      getCoachFeedback(apiKey, section, '', 'Test', [])
    ).rejects.toThrow();
  });

  it('throws on unexpected response format', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ content: [] }),
    });

    await expect(
      getCoachFeedback(apiKey, section, '', 'Test', [])
    ).rejects.toThrow('Unexpected response format');
  });

  it('never makes real network calls (all mocked)', () => {
    // This test verifies our mock is in place
    expect(globalThis.fetch).toBe(mockFetch);
  });
});
