import { useState, useRef, useEffect } from 'react';
import { SECTIONS } from '../lib/sections';
import { useStore } from '../lib/store';
import { getCoachFeedback } from '../lib/ai';

export function CoachChat({ sectionIndex }: { sectionIndex: number }) {
  const section = SECTIONS[sectionIndex];
  const sectionState = useStore((s) => s.sections[section.id]);
  const apiKey = useStore((s) => s.apiKey);
  const addMessage = useStore((s) => s.addMessage);
  const getCompletedSectionsContext = useStore((s) => s.getCompletedSectionsContext);

  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const conversation = sectionState?.conversation || [];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation.length, loading]);

  const buildInputsSummary = () => {
    const inputs = sectionState?.inputs || {};
    return section.fields
      .filter((f) => f.type !== 'sdg-picker')
      .map((f) => {
        const val = inputs[f.key];
        if (!val) return `${f.label}: [empty]`;
        if (typeof val === 'string') return `${f.label}: ${val}`;
        if (Array.isArray(val)) return `${f.label}: ${JSON.stringify(val)}`;
        if (typeof val === 'object') return `${f.label}: ${JSON.stringify(val)}`;
        return `${f.label}: ${String(val)}`;
      })
      .join('\n');
  };

  const requestFeedback = async (userMessage?: string) => {
    if (!apiKey) {
      setError('Please enter your Anthropic API key in the settings (gear icon in the header).');
      return;
    }

    const inputsSummary = buildInputsSummary();
    const hasContent = section.fields.some((f) => {
      const val = sectionState?.inputs?.[f.key];
      if (!val) return false;
      if (typeof val === 'string') return val.trim().length > 0;
      if (Array.isArray(val)) return val.length > 0;
      return true;
    });

    if (!hasContent && !userMessage) {
      setError("I'd love to help, but I need more to work with! Please fill in some of the fields above first.");
      return;
    }

    if (conversation.length >= 15) {
      setError("You've had a great conversation! Consider finalizing this section and moving on.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (userMessage) {
        addMessage(section.id, { role: 'user', content: userMessage });
      }

      const context = getCompletedSectionsContext();
      const response = await getCoachFeedback(
        apiKey,
        section,
        context,
        inputsSummary,
        userMessage ? [...conversation, { role: 'user' as const, content: userMessage }] : conversation,
        userMessage
      );

      addMessage(section.id, { role: 'assistant', content: response });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGetFeedback = () => requestFeedback();

  const handleReply = () => {
    if (!reply.trim()) return;
    const msg = reply.trim();
    setReply('');
    requestFeedback(msg);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleReply();
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 pb-3 border-b border-gray-200 mb-3">
        <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        </div>
        <div>
          <div className="text-sm font-semibold text-text">AI Coach</div>
          <div className="text-xs text-text-light">Your Socratic business mentor</div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pb-3 min-h-0">
        {conversation.length === 0 && !loading && (
          <div className="text-center py-8 text-text-light">
            <div className="text-4xl mb-3">💬</div>
            <p className="text-sm">Fill in the fields on the left, then click <strong>"Get Feedback"</strong> to start a conversation with your AI coach.</p>
            <p className="text-xs mt-2 italic">Your coach will ask probing questions to help sharpen your thinking.</p>
          </div>
        )}

        {conversation.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-primary text-white rounded-br-md'
                  : 'bg-white border border-gray-200 text-text rounded-bl-md shadow-sm'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-warning/10 border border-warning/30 rounded-lg p-3 text-sm text-warning">
            {error}
            <button
              onClick={() => setError(null)}
              className="ml-2 underline hover:no-underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      <div className="border-t border-gray-200 pt-3 space-y-2">
        {conversation.length === 0 ? (
          <button
            onClick={handleGetFeedback}
            disabled={loading}
            className="w-full py-3 bg-accent text-white rounded-lg font-medium text-sm hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Getting feedback...' : '💡 Get Feedback'}
          </button>
        ) : (
          <>
            <div className="flex gap-2">
              <textarea
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Reply to your coach..."
                className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white focus:border-accent focus:ring-1 focus:ring-accent outline-none resize-none"
                rows={2}
                disabled={loading}
              />
              <button
                onClick={handleReply}
                disabled={loading || !reply.trim()}
                className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed self-end"
              >
                Send
              </button>
            </div>
            <button
              onClick={handleGetFeedback}
              disabled={loading}
              className="w-full py-2 border border-accent text-accent rounded-lg text-sm font-medium hover:bg-accent/5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Getting feedback...' : '🔄 Get Another Round of Feedback'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
