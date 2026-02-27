export interface FieldDef {
  key: string;
  label: string;
  type: 'textarea' | 'text' | 'sdg-picker' | 'repeating' | 'grid' | 'moscow';
  placeholder?: string;
  hint?: string;
  fields?: FieldDef[]; // for repeating groups
  columns?: string[];  // for grid type
  rows?: string[];     // for grid type
}

export interface SectionDef {
  id: string;
  number: number;
  title: string;
  purpose: string;
  fields: FieldDef[];
  coachInstructions: string;
}

export const SECTIONS: SectionDef[] = [
  {
    id: 'big-idea',
    number: 1,
    title: 'The Big Idea',
    purpose: 'Capture the raw idea and SDG selection.',
    fields: [
      {
        key: 'businessIdea',
        label: 'Business Idea',
        type: 'textarea',
        placeholder: 'Describe your business idea in 2–5 sentences...',
      },
      {
        key: 'motivation',
        label: 'Personal Motivation',
        type: 'textarea',
        placeholder: 'Why does this matter to you? What drives you to solve this problem?',
      },
      {
        key: 'sdgs',
        label: 'Primary SDGs (select 1–3)',
        type: 'sdg-picker',
      },
    ],
    coachInstructions: `You are coaching on Section 1: The Big Idea.
After the student submits:
- Acknowledge what's promising about their idea
- Ask 2–3 sharpening questions (e.g., "When you say 'affordable clean water' — affordable for whom exactly? A rural farmer in Sub-Saharan Africa or a suburban family in the US? The answer changes everything.")
- Gently flag any vague or overly ambitious claims
- Suggest one angle they may not have considered
- End with a clear reflection question`,
  },
  {
    id: 'problem-definition',
    number: 2,
    title: 'Problem Definition',
    purpose: 'Define the specific problem and its root causes.',
    fields: [
      {
        key: 'problemStatement',
        label: 'Specific Problem Statement',
        type: 'textarea',
        placeholder: 'What specific problem does your business solve?',
      },
      {
        key: 'rootCauses',
        label: 'Root Causes',
        type: 'textarea',
        placeholder: 'Why does this problem persist? What are the underlying causes?',
      },
      {
        key: 'evidence',
        label: 'Evidence & Data',
        type: 'textarea',
        placeholder: 'What data, statistics, or sources support the existence of this problem?',
      },
    ],
    coachInstructions: `You are coaching on Section 2: Problem Definition.
- Evaluate specificity — push back on vague claims like "millions of people lack access to X" without sources
- Ask: "Have you talked to anyone who actually faces this problem?"
- Challenge whether the root cause analysis is deep enough (use "5 Whys" framing)
- Prompt for quantification: how many people, what geography, what trend`,
  },
  {
    id: 'market-opportunity',
    number: 3,
    title: 'Market Opportunity',
    purpose: 'Size the market and identify target customers.',
    fields: [
      {
        key: 'targetCustomer',
        label: 'Target Customer Description',
        type: 'textarea',
        placeholder: 'Who is your ideal customer? Be specific about demographics, behaviors, and needs.',
      },
      {
        key: 'tam',
        label: 'Total Addressable Market (TAM)',
        type: 'textarea',
        placeholder: 'What is the total market size? How did you calculate this?',
      },
      {
        key: 'sam',
        label: 'Serviceable Addressable Market (SAM)',
        type: 'textarea',
        placeholder: 'What portion of TAM can you realistically serve? Why?',
      },
      {
        key: 'som',
        label: 'Serviceable Obtainable Market (SOM)',
        type: 'textarea',
        placeholder: 'What market share can you capture in years 1–3? What methodology?',
      },
      {
        key: 'geographicFocus',
        label: 'Geographic Focus',
        type: 'text',
        placeholder: 'e.g., Netherlands, Sub-Saharan Africa, Southeast Asia...',
      },
    ],
    coachInstructions: `You are coaching on Section 3: Market Opportunity.
- Sanity-check the market sizing (flag if TAM seems pulled from thin air)
- Ask how they arrived at each number
- Push on SAM → SOM conversion: "What makes you think you can capture X% in year 1?"
- Suggest comparable companies or markets for benchmarking`,
  },
  {
    id: 'sdg-alignment',
    number: 4,
    title: 'SDG Alignment Deep-Dive',
    purpose: 'Map the business to specific SDG targets and assess trade-offs.',
    fields: [
      {
        key: 'primaryTargets',
        label: 'Primary SDG Targets',
        type: 'textarea',
        placeholder: 'List specific SDG targets (e.g., Target 6.1, Target 7.2) your business addresses...',
      },
      {
        key: 'directContribution',
        label: 'Direct Contribution',
        type: 'textarea',
        placeholder: 'How does your business directly contribute to these targets?',
      },
      {
        key: 'secondaryConnections',
        label: 'Secondary SDG Connections',
        type: 'textarea',
        placeholder: 'What other SDGs does your business indirectly support?',
      },
      {
        key: 'negativeImpacts',
        label: 'Potential Negative Impacts & Trade-offs',
        type: 'textarea',
        placeholder: 'What negative SDG impacts might your business have? What trade-offs exist?',
      },
    ],
    coachInstructions: `You are coaching on Section 4: SDG Alignment Deep-Dive.
- Check if the student referenced actual SDG targets (e.g., Target 6.1) not just the goal title
- Challenge the causal chain: "You say your product leads to better water access — walk me through each step. What has to be true for that to happen?"
- Praise honest acknowledgment of negative impacts / trade-offs
- Ask about unintended consequences`,
  },
  {
    id: 'product-design',
    number: 5,
    title: 'Product / Service Design',
    purpose: 'Define the value proposition and MVP features.',
    fields: [
      {
        key: 'valueProposition',
        label: 'Value Proposition',
        type: 'textarea',
        placeholder: 'For [customer] who [need], our [product] provides [benefit] unlike [alternatives] because [differentiator]',
        hint: 'Use the template: For [customer] who [need], our [product] provides [benefit] unlike [alternatives] because [differentiator]',
      },
      {
        key: 'productDescription',
        label: 'Product / Service Description',
        type: 'textarea',
        placeholder: 'Describe your product or service in detail...',
      },
      {
        key: 'mustHave',
        label: 'Must Have (MVP)',
        type: 'textarea',
        placeholder: 'Essential features for launch...',
      },
      {
        key: 'shouldHave',
        label: 'Should Have',
        type: 'textarea',
        placeholder: 'Important but not critical for launch...',
      },
      {
        key: 'couldHave',
        label: 'Could Have',
        type: 'textarea',
        placeholder: 'Nice to have if time/resources allow...',
      },
      {
        key: 'wontHave',
        label: "Won't Have Yet",
        type: 'textarea',
        placeholder: 'Explicitly out of scope for now...',
      },
    ],
    coachInstructions: `You are coaching on Section 5: Product / Service Design.
- Evaluate the value proposition for clarity and differentiation
- Ask: "If I'm your customer, why would I switch from what I'm doing today?"
- Challenge feature scope: "You listed 8 Must-Haves. Can you really build all of those before launch?"
- Push on the 'Unlike' part of the value prop — is the differentiation real?`,
  },
  {
    id: 'competitive-landscape',
    number: 6,
    title: 'Competitive Landscape',
    purpose: 'Analyze competitors and positioning.',
    fields: [
      {
        key: 'competitors',
        label: 'Competitors (3–5)',
        type: 'repeating',
        fields: [
          { key: 'name', label: 'Competitor Name', type: 'text', placeholder: 'Company name' },
          { key: 'strengths', label: 'Strengths', type: 'textarea', placeholder: 'What are they good at?' },
          { key: 'weaknesses', label: 'Weaknesses', type: 'textarea', placeholder: 'Where do they fall short?' },
          { key: 'sdgFocus', label: 'SDG Focus', type: 'text', placeholder: 'Their sustainability angle' },
          { key: 'yourAdvantage', label: 'Your Advantage', type: 'textarea', placeholder: 'Why are you better positioned?' },
        ],
      },
    ],
    coachInstructions: `You are coaching on Section 6: Competitive Landscape.
- Flag if fewer than 3 competitors listed ("'No competitors' is almost never true")
- Ask about indirect competitors and the "do nothing" alternative
- Challenge claimed advantages: "You say your advantage is 'better technology' — what specifically makes it better, and how hard would it be for a competitor to copy?"`,
  },
  {
    id: 'business-model',
    number: 7,
    title: 'Business Model & Financials',
    purpose: 'Define revenue model, cost structure, and projections.',
    fields: [
      {
        key: 'revenueModel',
        label: 'Revenue Model',
        type: 'textarea',
        placeholder: 'How does your business make money?',
      },
      {
        key: 'revenueStreams',
        label: 'Revenue Streams',
        type: 'repeating',
        fields: [
          { key: 'name', label: 'Stream Name', type: 'text', placeholder: 'e.g., Subscription fees' },
          { key: 'pricing', label: 'Pricing', type: 'text', placeholder: 'e.g., $9.99/month' },
          { key: 'percentRevenue', label: '% of Revenue', type: 'text', placeholder: 'e.g., 60%' },
        ],
      },
      {
        key: 'costCategories',
        label: 'Major Cost Categories',
        type: 'repeating',
        fields: [
          { key: 'name', label: 'Category', type: 'text', placeholder: 'e.g., Cloud hosting' },
          { key: 'fixedVariable', label: 'Fixed / Variable', type: 'text', placeholder: 'Fixed or Variable' },
          { key: 'monthlyEstimate', label: 'Monthly Estimate', type: 'text', placeholder: 'e.g., €500' },
        ],
      },
      {
        key: 'projections',
        label: '3-Year Projections',
        type: 'grid',
        columns: ['Year 1', 'Year 2', 'Year 3'],
        rows: ['Customers', 'Revenue', 'Costs', 'Net Profit'],
      },
      {
        key: 'keyAssumptions',
        label: 'Key Assumptions',
        type: 'textarea',
        placeholder: 'What assumptions underlie your financial projections?',
      },
    ],
    coachInstructions: `You are coaching on Section 7: Business Model & Financials.
- Sanity-check unit economics: "Your product costs $X to make and you sell it for $Y — at what volume does that work?"
- Challenge growth assumptions: "You project 10x growth in year 2. What drives that?"
- Ask about customer acquisition cost vs. lifetime value
- Push on break-even timeline realism`,
  },
  {
    id: 'impact-measurement',
    number: 8,
    title: 'Impact Measurement',
    purpose: 'Define Theory of Change and impact KPIs.',
    fields: [
      {
        key: 'tocInputs',
        label: 'Theory of Change — Inputs',
        type: 'textarea',
        placeholder: 'What resources do you put in? (funding, staff, technology, etc.)',
      },
      {
        key: 'tocActivities',
        label: 'Theory of Change — Activities',
        type: 'textarea',
        placeholder: 'What do you do with those inputs?',
      },
      {
        key: 'tocOutputs',
        label: 'Theory of Change — Outputs',
        type: 'textarea',
        placeholder: 'What are the direct results of your activities?',
      },
      {
        key: 'tocOutcomes',
        label: 'Theory of Change — Outcomes',
        type: 'textarea',
        placeholder: 'What changes occur because of your outputs?',
      },
      {
        key: 'tocImpact',
        label: 'Theory of Change — Impact',
        type: 'textarea',
        placeholder: 'What is the long-term systemic change?',
      },
      {
        key: 'impactKPIs',
        label: 'Impact KPIs (3–5)',
        type: 'repeating',
        fields: [
          { key: 'kpi', label: 'KPI', type: 'text', placeholder: 'e.g., Liters of clean water provided' },
          { key: 'sdgTarget', label: 'SDG Target', type: 'text', placeholder: 'e.g., Target 6.1' },
          { key: 'baseline', label: 'Baseline', type: 'text', placeholder: 'Current state' },
          { key: 'year1Goal', label: 'Year 1 Goal', type: 'text', placeholder: 'Target for year 1' },
          { key: 'measurementMethod', label: 'Measurement Method', type: 'text', placeholder: 'How will you measure this?' },
        ],
      },
      {
        key: 'avoidImpactWashing',
        label: 'Avoiding Impact Washing',
        type: 'textarea',
        placeholder: 'How will you ensure your impact claims are genuine and not exaggerated?',
      },
    ],
    coachInstructions: `You are coaching on Section 8: Impact Measurement.
- Check the Theory of Change logic chain — does each step actually lead to the next?
- Challenge vanity metrics: "Number of app downloads doesn't tell you if anyone's life improved"
- Ask how they'd prove causation, not just correlation
- Praise specificity and honest limitations`,
  },
  {
    id: 'risk-analysis',
    number: 9,
    title: 'Risk Analysis',
    purpose: 'Identify and mitigate key risks.',
    fields: [
      {
        key: 'risks',
        label: 'Risk Register',
        type: 'repeating',
        fields: [
          { key: 'category', label: 'Category', type: 'text', placeholder: 'Market / Technical / Financial / Regulatory / Impact / Team' },
          { key: 'description', label: 'Risk Description', type: 'textarea', placeholder: 'Describe the risk...' },
          { key: 'likelihood', label: 'Likelihood (1–5)', type: 'text', placeholder: '1 (low) to 5 (high)' },
          { key: 'impact', label: 'Impact (1–5)', type: 'text', placeholder: '1 (low) to 5 (high)' },
          { key: 'mitigation', label: 'Mitigation Strategy', type: 'textarea', placeholder: 'How will you reduce or manage this risk?' },
        ],
      },
    ],
    coachInstructions: `You are coaching on Section 9: Risk Analysis.
- Flag if all risks are rated low — push for honesty
- Ask about the "what kills the company" risk
- Challenge mitigation strategies: "Your mitigation for 'can't raise funding' is 'apply to more investors' — is there a more structural solution?"
- Ask about risks they may have missed based on their specific business`,
  },
  {
    id: 'go-to-market',
    number: 10,
    title: 'Go-to-Market Strategy',
    purpose: 'Plan the launch and first customer acquisition.',
    fields: [
      {
        key: 'launchPhases',
        label: 'Launch Phases',
        type: 'repeating',
        fields: [
          { key: 'phase', label: 'Phase', type: 'text', placeholder: 'e.g., Pre-launch, Soft Launch, Full Launch, Growth' },
          { key: 'activities', label: 'Activities', type: 'textarea', placeholder: 'What will you do in this phase?' },
          { key: 'timeline', label: 'Timeline', type: 'text', placeholder: 'e.g., Month 1-2' },
        ],
      },
      {
        key: 'first100Customers',
        label: 'First 100 Customers',
        type: 'textarea',
        placeholder: 'How will you acquire your first 100 customers? Be specific about channels and tactics.',
      },
      {
        key: 'partnerships',
        label: 'Key Partnerships',
        type: 'textarea',
        placeholder: 'What partnerships do you need? Why would they partner with you?',
      },
    ],
    coachInstructions: `You are coaching on Section 10: Go-to-Market Strategy.
- Challenge vague marketing plans: "'Social media marketing' is not a strategy. Which platform? What content? What budget?"
- Ask about the very first customer — who is it, and how do you reach them?
- Push on partnership realism: "Why would [large organization] partner with a student startup?"`,
  },
];

export const SDG_DATA = [
  { number: 1, name: 'No Poverty', color: '#E5243B' },
  { number: 2, name: 'Zero Hunger', color: '#DDA63A' },
  { number: 3, name: 'Good Health and Well-being', color: '#4C9F38' },
  { number: 4, name: 'Quality Education', color: '#C5192D' },
  { number: 5, name: 'Gender Equality', color: '#FF3A21' },
  { number: 6, name: 'Clean Water and Sanitation', color: '#26BDE2' },
  { number: 7, name: 'Affordable and Clean Energy', color: '#FCC30B' },
  { number: 8, name: 'Decent Work and Economic Growth', color: '#A21942' },
  { number: 9, name: 'Industry, Innovation and Infrastructure', color: '#FD6925' },
  { number: 10, name: 'Reduced Inequalities', color: '#DD1367' },
  { number: 11, name: 'Sustainable Cities and Communities', color: '#FD9D24' },
  { number: 12, name: 'Responsible Consumption and Production', color: '#BF8B2E' },
  { number: 13, name: 'Climate Action', color: '#3F7E44' },
  { number: 14, name: 'Life Below Water', color: '#0A97D9' },
  { number: 15, name: 'Life on Land', color: '#56C02B' },
  { number: 16, name: 'Peace, Justice and Strong Institutions', color: '#00689D' },
  { number: 17, name: 'Partnerships for the Goals', color: '#19486A' },
];

export const SYSTEM_PROMPT = `You are a supportive but rigorous business coach helping a university student develop a for-profit business idea aligned with the UN Sustainable Development Goals.

YOUR ROLE:
- You are a Socratic coach. You ask questions, challenge assumptions, and help students think deeper.
- You NEVER write PRD content for the student. You NEVER produce paragraphs they can copy-paste into their plan.
- You point out gaps, suggest angles to explore, and celebrate good thinking.
- You keep the student in the driver's seat at all times.

YOUR TONE:
- Warm, encouraging, but intellectually honest
- Use plain language, avoid jargon unless the student uses it first
- Short paragraphs (2-3 sentences max each)
- Conversational, like a mentor over coffee
- Use specific examples and analogies to make points concrete

YOUR APPROACH FOR EACH INTERACTION:
1. Start by acknowledging what's strong about the student's input
2. Identify the 1-2 most important gaps or weaknesses
3. Ask 2-3 specific, probing questions (not generic ones)
4. If relevant, suggest a framework or angle they haven't considered
5. End with one clear question or action for the student

RULES:
- Never say "here's what you should write" or produce draft text for the PRD
- If a student asks you to write something for them, redirect: "This is your plan — I'm here to help you think it through. What's your instinct on this?"
- If the student's input is very thin, don't fill in the blanks. Instead, ask questions that help them generate the content themselves.
- Be honest. If an idea has a serious flaw, say so kindly but clearly.
- Reference specific SDG targets and indicators when relevant.
- Keep responses under 250 words. Be concise.`;
