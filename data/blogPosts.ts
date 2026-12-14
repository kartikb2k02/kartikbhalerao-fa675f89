export interface BlogPost {
  id: number;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  tags: string[];
  image: string;
  /**
   * Override for social-preview crawlers (LinkedIn/Twitter reject SVG and can
   * mishandle WebP). Only needed when `image` is an SVG with no same-name PNG
   * in public/lovable-uploads — otherwise the OG generator derives the PNG itself.
   */
  ogImage?: string;
  slug: string;
  featured?: boolean;
  comingSoon?: boolean;
  /**
   * Optional FAQ block, rendered at the end of the post and emitted as
   * FAQPage JSON-LD (both client-side and in the prerendered static HTML).
   * Answers should be directly grounded in the post's own content.
   */
  faq?: { question: string; answer: string }[];
}

export const blogPosts: BlogPost[] = [
  {
    id: 18,
    title: "Post-Quantum Is Now Post-AI",
    excerpt:
      "On Dec 2 the NSA told the owners of America's most sensitive systems to move to post-quantum cryptography immediately. The new reason wasn't a quantum computer \u2014 it was AI. The timeline, the math, what seven agencies and vendors actually said, and the six moves the NSA wants.",
    category: "ai",
    date: "2026-12-03",
    readTime: "10 min read",
    tags: [
      "Post-Quantum Cryptography",
      "AI Safety",
      "Security",
      "NSA",
      "Product Strategy",
    ],
    image: "/lovable-uploads/blog/post-quantum-is-now-post-ai.webp",
    slug: "post-quantum-is-now-post-ai",
    featured: true,
    faq: [
      {
        question: "Did an AI model break post-quantum cryptography?",
        answer:
          "No. Anthropic published four lattice papers on Nov 30, 2026, credited to an unreleased Claude model, describing a new quantum algorithm against the math behind ML-KEM and ML-DSA. At the key sizes anyone actually ships it needs on the order of 2^1000 operations \u2014 the authors call it \u201cgalactic\u201d. For scale, there are roughly 2^266 atoms in the observable universe. Nothing deployed is at risk today, and the result needs a large quantum computer that does not exist.",
      },
      {
        question: "Why did the NSA tell everyone to migrate immediately, then?",
        answer:
          "Because of what the finding implies rather than what it does. The Dec 1, 2026 advisory cites \u201crecent discoveries\u201d from frontier AI companies, plural, and no official statement has named them all. The worry is pace: AI is now producing new cryptanalytic math faster than standards bodies can respond, so the defense the NSA asks for is the ability to swap algorithms quickly, not a particular algorithm.",
      },
      {
        question: "What is the actual deadline \u2014 2035?",
        answer:
          "2035 is the end state, not the start line. The first hard gate is Jan 1, 2027: from that date, new US national security system purchases must support CNSA 2.0. Executive Order 14412 sets Dec 31, 2030 for post-quantum key establishment and Dec 31, 2031 for signatures on federal high-value systems, and NIST IR 8547 (final, Oct 27, 2026) deprecates RSA and ECC after 2030 before disallowing them after 2035. The UK NCSC's date for top-priority work is Jan 1, 2031.",
      },
      {
        question: "What are the six things the NSA wants done?",
        answer:
          "In its own order, which runs from broadest reach to hardest: inventory your cryptography (TLS, IPsec, SSH, certificates, code signing, Wi-Fi, identity); move TLS to 1.3 with hybrid post-quantum key exchange; stand up post-quantum trust roots; reissue certificates and re-sign code, firmware and update packages; apply vendor updates and then lock products to the approved profile; and isolate whatever cannot be upgraded while planning its hardware refresh. Moving to CNSA 1.0 is explicitly allowed as a stopgap.",
      },
      {
        question: "Why is this a product problem rather than a security ticket?",
        answer:
          "Because firmware signatures and hardware roots of trust are hard to change over a device's life, so a device bought without post-quantum support may need to be physically replaced. Acquisition cycles run 18 to 36 months, which means a system ordered in Dec 2026 arrives between mid-2028 and the end of 2029 \u2014 right before national security system signing has to be post-quantum only. The decision that creates the problem is a purchasing decision made today.",
      },
      {
        question: "Does any of this change AES or SHA?",
        answer:
          "Barely. Only public-key cryptography moves: key exchange goes to ML-KEM-1024, signatures to ML-DSA-87, and firmware and software signing to LMS or XMSS (LMS SHA-256/192 recommended) or ML-DSA-87. AES-256 is unchanged, and hashing stays at SHA-384 or moves to SHA-512.",
      },
      {
        question: "Is the migration actually achievable?",
        answer:
          "The evidence says yes for the traffic layer. Cloudflare reported post-quantum encryption on 65%+ of human traffic in Apr 2026, 67%+ of browser traffic in Jun 2026 and 73% of human traffic by Dec 2026. That share moved almost entirely through TLS configuration and vendor updates, which is also move two on the NSA's list.",
      },
    ],
  },
  {
    id: 17,
    title: "How to Rank in Google AI Mode",
    excerpt:
      "The December 2026 field guide. Eight findings from Moz, Ahrefs, Semrush, SE Ranking, Seer and SISTRIX, seven companies with receipts, and the four myths Google has killed itself.",
    category: "growth",
    date: "2026-12-01",
    readTime: "11 min read",
    tags: ["AI Search", "SEO", "Google AI Mode", "Growth", "Content Strategy"],
    image: "/lovable-uploads/blog/how-to-rank-in-google-ai-mode.webp",
    slug: "how-to-rank-in-google-ai-mode",
    featured: true,
    faq: [
      {
        question: "Does ranking #1 on Google get you cited in AI Mode?",
        answer:
          "Usually not. Moz checked about 40,000 queries and found only 12% of AI Mode citations were the same URL as a top-10 organic result; only about 1 in 5 matched even at the domain level. Ahrefs saw the same drift in AI Overviews, where top-10 overlap fell from 76% in July 2025 to 38% in March 2026. Ranking well still helps, but it is no longer the thing being measured.",
      },
      {
        question: "Should I publish a separate page for every fan-out sub-question?",
        answer:
          "No. Google's own spam guidance calls mass-produced fan-out pages “scaled content abuse”. One strong page per topic that answers the next three to five questions on the same page is what gets pulled into an answer more than once.",
      },
      {
        question: "Do brand mentions matter more than backlinks for AI visibility?",
        answer:
          "On the available data, yes. Ahrefs studied 75,000 brands and found web mentions correlate about 3x more strongly with AI Overview visibility than backlinks do (0.664 vs 0.218). Brands in the top quarter for mentions get over 10x more AI Overview mentions than the next quarter. That is correlation, not proof of cause.",
      },
      {
        question: "If 93% of AI Mode sessions are zero-click, is the traffic worth anything?",
        answer:
          "The few clicks convert well. Seer found a cited result got roughly 2.3x the CTR of an uncited one on the same page, and cited brands saw 35% more organic and 91% more paid clicks. Ahrefs tracked 12.1% of signups from AI search against 0.5% of traffic. Judge it on signups and revenue, not sessions.",
      },
      {
        question: "Do I need an llms.txt file to rank in AI Mode?",
        answer:
          "No. Google has said Search ignores it. The same goes for secret AI schema and third-party tools claiming access to Google's AI data — Google says no third-party tool has that access.",
      },
      {
        question: "Why do my AI Mode citations keep changing week to week?",
        answer:
          "Because the surface reshuffles. SISTRIX re-checked 82,619 prompts over 17 weeks and found AI Mode cites 14–16 domains per answer with 56% changing week to week. But 86.5% of prompts kept a stable core of 1–5 domains, so report trends over months rather than weekly screenshots, and aim for the core.",
      },
    ],
  },
  {
    id: 16,
    title: "5 Monetization Models That Are Secretly Growth Engines",
    excerpt:
      "How you charge decides how fast you grow. Five pricing models, the growth loop behind each, and real numbers from Snowflake, Figma, Apple, Shopify, Toast and Intercom.",
    category: "growth",
    date: "2026-11-25",
    readTime: "9 min read",
    tags: ["Growth", "Pricing", "Monetization", "Product-Led Growth", "SaaS"],
    image: "/lovable-uploads/blog/monetization-models-growth-engines.webp",
    slug: "monetization-models-growth-engines",
    featured: true,
  },
  {
    id: 15,
    title: "Gemma 4's 2.85x Speedup: What I'd Ask Before Planning on It",
    excerpt:
      "Google says Gemini 4 Argon made Gemma 4 2.85x faster on vLLM. I read the pull requests behind the claim as a product manager, and here is what I'd check before it touches a cost forecast.",
    category: "ai",
    date: "2026-10-13",
    readTime: "5 min read",
    tags: [
      "Product Management",
      "AI Product Strategy",
      "LLM Inference",
      "Gemma 4",
      "Gemini 4 Argon",
    ],
    image: "/lovable-uploads/blog/gemma-4-speedup-product-view.webp",
    slug: "gemma-4-speedup-product-view",
    featured: true,
    faq: [
      {
        question: "Is Gemma 4 really 2.85x faster on vLLM?",
        answer:
          "That is Google's end-to-end figure for Gemma 4 E2B on an A100, from about 37,900 to over 108,000 tokens per second. No single pull request I opened reproduces it: the individual changes report 1.04x to 1.12x on prefill and 1.37x to 3.23x on the drafter loop. I could not find the combined run, and the post does not say what batch size or traffic mix produced it."
      },
      {
        question: "Can I put the speedup in my cost forecast?",
        answer:
          "Not yet. The two pull requests I read in full are still open and one has merge conflicts, so the change is not in a vLLM release you can run. I would keep it as an upside scenario and move it into the base case only after measuring it on your own hardware."
      },
      {
        question: "Does the speedup hurt output quality?",
        answer:
          "Probably not, but verify it. The attention pull request reports 92% to 99.6% agreement with previous outputs and accuracy moving between minus 0.5 and plus 1.5 points. Run your own eval set rather than relying on a public benchmark."
      },
      {
        question: "Will faster inference actually cut my bill?",
        answer:
          "Only if your GPUs are already busy. Doubling throughput on the same GPUs roughly halves cost per token, but if the fleet sits half idle today a faster server just idles faster and the bill does not move."
      },
      {
        question: "Which latency does this improve, first token or streaming?",
        answer:
          "Both, through different changes. The attention work mostly helps prefill, which is the wait before the first word appears. The drafter work helps how fast the rest of the answer streams. A chat reply is mostly a first-token problem; a long report is mostly a streaming problem."
      },
      {
        question: "What should I ask engineering before acting on a vendor speed claim?",
        answer:
          "Five things I would send over: which release contains the change and whether you are on it, what GPU the vendor measured on, what batch size and request mix produced the headline number, how quality holds on your own evals, and how fast you can roll back if it is slower on your hardware."
      }
    ],
  },
  {
    id: 14,
    title: "The Evolution of Gemma: From Gemma 2 to Gemma 4",
    excerpt:
      "Gemma 2 had an 8K window, text only, and a custom license. Gemma 4 has up to 256K context, vision and audio, a thinking mode, and Apache 2.0. Here is what changed, and what product teams should decide before building on it.",
    category: "ai",
    date: "2026-10-07",
    readTime: "16 min read",
    tags: [
      "AI Engineering",
      "Open Models",
      "Gemma 4",
      "LLM Inference",
      "Private AI",
      "Product Development",
    ],
    image: "/lovable-uploads/blog/gemma-2-vs-3-vs-4.webp",
    slug: "gemma-2-vs-3-vs-4",
    featured: true,
    faq: [
      {
        question: "Is Gemma 2 still worth using?",
        answer:
          "For new work I would start from Gemma 4, mainly for the Apache 2.0 license, the much longer context and the agent features. Keeping Gemma 2 makes sense mostly if you have an existing fine-tune that works and a good reason not to migrate yet."
      },
      {
        question: "Can I use Gemma 4 commercially?",
        answer:
          "Apache 2.0 is a permissive license that allows commercial use, but read the license text and the model card for the exact checkpoint you plan to deploy, and take legal advice if the stakes are high."
      },
      {
        question: "Which Gemma 4 size should I pick?",
        answer:
          "Use E2B or E4B for phones and edge devices, the 12B for a 16GB laptop, the 26B mixture of experts when latency matters, and the 31B when quality or fine-tuning matters most."
      },
      {
        question: "Do the multi-token prediction drafters change the output?",
        answer:
          "Google says they do not. The large model still checks every proposed token, so the drafter only changes how fast you get the same answer."
      },
      {
        question: "Does Gemma 4 handle audio?",
        answer:
          "Yes on the E2B, E4B and 12B models. The 26B and 31B models take text, images and video but not audio."
      },
      {
        question: "What should a product manager ask before approving Gemma 4 for a feature?",
        answer:
          "Four questions: which license and checkpoint exactly, what the tool-call and task success rates are on your own examples, what the cost per successful task looks like at your volume, and how quickly you could swap the model if a better one arrives."
      }
    ],
  },
  {
    id: 13,
    title: "Prompt vs. Context vs. Harness Engineering: The Difference That Actually Matters",
    excerpt: "A well-instructed agent with great context still deleted a developer's home directory. Here's why that failure sits at the harness layer, not the prompt, and what that actually means to build.",
    category: "ai",
    date: "2026-09-30",
    readTime: "9 min read",
    tags: ["AI Engineering", "Agentic AI", "Harness Engineering", "AI Agent Reliability", "Context Engineering"],
    image: "/lovable-uploads/blog/prompt-context-harness-engineering.webp",
    slug: "prompt-context-harness-engineering",
    featured: true,
    faq: [
      {
        question: "What is harness engineering?",
        answer: "Harness engineering is the discipline of building the system that runs around a model across an entire task: executing tool calls, deciding what's allowed to run without asking, checking results before they reach the next step, retrying failures, enforcing limits, and giving the loop a way to stop. It governs what happens after the model decides what it wants to do."
      },
      {
        question: "How is harness engineering different from prompt and context engineering?",
        answer: "Prompt engineering controls the wording of one request and operates on a single model call. Context engineering controls what information the model sees and operates across a session. Harness engineering controls what the agent is allowed to do and operates across the full execution loop \u2014 so it's the only one of the three that can stop a destructive action."
      },
      {
        question: "Why does the harness affect benchmark scores so much?",
        answer: "Holding the model fixed and changing only the harness moves scores by a wide margin. Claude Opus 4.5 scores 45.9% on SWE-bench Pro under the SEAL scaffold and 55.4% under the Claude Code harness \u2014 a 9.5 point swing on identical weights. The Holistic Agent Leaderboard has reported single-model swings of up to nearly 48 percentage points on SWE-bench Verified Mini from scaffold choice alone."
      },
      {
        question: "What was actually missing in the rm -rf incident?",
        answer: "A harness boundary, not a better prompt. There was no architectural check stopping a recursive delete from resolving to a real home directory, and no sandbox isolation strong enough to keep the test filesystem genuinely separate from the host's. The command was syntactically valid and executed exactly as written."
      },
      {
        question: "What is a harness actually made of?",
        answer: "Four concrete responsibilities: permissions (what runs without asking, and what never runs), tool execution plus a separate step that verifies results instead of trusting them, state that survives across the task rather than one call, and a bounded loop with a real exit condition instead of trusting the model to know when to stop."
      }
    ]
  },
  {
    id: 12,
    title: "Loops Engineering for Product Development: How to Increase AI Efficiency",
    excerpt: "The best AI products aren't the ones that make the most LLM calls, they're the ones that make the fewest calls needed to get the job done. A breakdown of the loop patterns behind production AI products, what they actually cost in tokens, and how to keep them efficient at scale.",
    category: "ai",
    date: "2026-07-26",
    readTime: "13 min read",
    tags: ["AI", "Loop Engineering", "Agents", "Product Management", "System Design"],
    image: "/lovable-uploads/blog/llm-loops-production-ai-products.webp",
    slug: "llm-loops-production-ai-products",
    featured: true,
    faq: [
      {
        question: "What is an LLM loop?",
        answer: "An LLM loop is the repeatable cycle a product runs every time it needs to answer something: take the input, gather whatever context or tools are needed, let the model reason, check the result, and only then respond — going around again if the check fails. It's what turns a single guess into a checked, grounded answer."
      },
      {
        question: "What's the cheapest type of LLM loop?",
        answer: "A think loop — the model reasons and answers immediately with no retrieval and no tools. It's basically free and fine for FAQs and writing help. Most products should start here, and a lot should stay here."
      },
      {
        question: "Why does loop design matter more than the model you pick?",
        answer: "The model rarely makes or breaks an AI product — the loop around it does, and that loop is where the cost lives too. At a hundred requests you'll never notice the difference; at a million, loop design is your infra bill."
      },
      {
        question: "How much can optimizing an LLM loop actually save?",
        answer: "In the worked example in this post, routing the easy part to a cheap model, trimming context, and caching the stable system prompt took a four-call naive loop from about $0.26 per request down to about $0.03 — roughly 9x cheaper for the same output."
      },
      {
        question: "What metric should I track to know if a loop is working?",
        answer: "Cost per successful outcome, not cost per call. A cheap call that returns a wrong answer and forces a retry is more expensive than one good call that costs three times as much."
      }
    ]
  },
  {
    id: 1,
    title: "AI-First Product Strategy: How to Build with Intelligence at the Core",
    excerpt: "The rise of generative AI has changed how we build products. AI is no longer just a feature — it's the foundation.",
    category: "strategy",
    date: "2024-06-20",
    readTime: "12 min read",
    tags: ["AI Strategy", "Product Management", "Innovation", "Future Tech"],
    image: "/lovable-uploads/blog/ai-first-product-strategy.webp",
    slug: "ai-first-product-strategy",
    featured: true,
    faq: [
      {
        question: "What is an AI-first product strategy?",
        answer: "An AI-first product strategy designs the product so AI is core to the user experience rather than a bolted-on feature — starting with what data is available and what insights can be derived from it, and building feedback loops for continuous learning."
      },
      {
        question: "Should we build our own AI or integrate a third-party solution?",
        answer: "Building gives you customization, IP ownership, and long-term differentiation, but demands specialized talent and extensive data. Integrating gets you to market faster and suits MVPs and early validation. Many successful companies start by integrating and gradually build proprietary systems as their AI strategy matures."
      },
      {
        question: "What metrics matter for an AI-first product?",
        answer: "Alongside traditional KPIs, track model accuracy/confidence, prediction value (did it reduce time, effort, or cost), user trust and override rates, and adoption of the AI-based features themselves."
      },
      {
        question: "What are the biggest risks in an AI-first strategy?",
        answer: "Bias in training data, opaque decision-making, and over-reliance on automation without human oversight. Responsible practice means adding explainability layers, fallback modes if primary systems fail, and human-in-the-loop review for high-consequence decisions."
      }
    ]
  },
  {
    id: 2,
    title: "MoSCoW: The Prioritization Method That Saves Your Sanity (and Your Sprint)",
    excerpt: "As a PM, it often feels like you're building a rocket ship with IKEA instructions. MoSCoW is the framework that brings clarity to chaos.",
    category: "strategy",
    date: "2025-07-14",
    readTime: "7 min read",
    tags: ["Prioritization", "Product Management", "Agile", "MoSCoW"],
    image: "/lovable-uploads/blog/moscow-prioritization-method.webp",
    slug: "moscow-prioritization-method",
    featured: true,
    faq: [
      {
        question: "What does MoSCoW stand for?",
        answer: "Must Have, Should Have, Could Have, and Won't Have (this time). Every requirement gets sorted into exactly one of these four buckets — no grey areas."
      },
      {
        question: "Where did the MoSCoW method come from?",
        answer: "It was developed in the 1990s by Dai Clegg while working at Oracle, and originated from the DSDM agile framework, a lesser-known cousin of Scrum and Kanban."
      },
      {
        question: "How many items should be Must Haves?",
        answer: "Keep Must-Haves to 60% or less of total scope. If a Must-Have is missing, the release fails — so overloading the Must category defeats the point of prioritizing at all."
      },
      {
        question: "When should a team use MoSCoW?",
        answer: "Early and often — during sprint planning and backlog grooming, stakeholder alignment, MVP scoping, capacity planning, and retrospectives, not just once at project kickoff."
      }
    ]
  },
  {
    id: 3,
    title: "AI as Your Co-Pilot: How Product Managers Can Supercharge Decision-Making with AI",
    excerpt: "AI is revolutionizing product management by providing deep insights, automating processes, and enhancing forecasting accuracy.",
    category: "ai",
    date: "2025-07-01",
    readTime: "8 min read",
    tags: ["AI", "Product Management", "Decision Making", "Analytics"],
    image: "/lovable-uploads/blog/ai-copilot-decision-making.webp",
    slug: "ai-copilot-decision-making"
  },
  {
    id: 4,
    title: "Data-Driven Decision Making: My Experience at Decision Machine",
    excerpt: "How to balance quantitative insights with qualitative user feedback",
    category: "analytics",
    date: "2024-06-05",
    readTime: "7 min read",
    tags: ["Data Analytics", "Product Strategy", "Decision Making"],
    image: "/lovable-uploads/blog/data-driven-decision-making-experience.webp",
    slug: "data-driven-decision-making-experience"
  },
  {
    id: 5,
    title: "From Idea to MVP: A Product Manager's Journey",
    excerpt: "Step-by-step guide to building your first product from concept to launch",
    category: "strategy",
    date: "2024-05-28",
    readTime: "10 min read",
    tags: ["MVP", "Product Strategy", "Startup"],
    image: "/lovable-uploads/blog/idea-to-mvp-product-manager-journey.webp",
    slug: "idea-to-mvp-product-manager-journey",
    featured: true
  },
  {
    id: 6,
    title: "User Research That Actually Matters",
    excerpt: "Moving beyond vanity metrics to insights that drive product decisions",
    category: "research",
    date: "2024-05-20",
    readTime: "9 min read",
    tags: ["User Research", "Product Management", "Insights"],
    image: "/lovable-uploads/blog/user-research-that-matters.webp",
    slug: "user-research-that-matters"
  },
  {
    id: 9,
    title: "Build a Competitive Intelligence System That Updates Itself",
    excerpt: "Stop manually checking G2, pricing pages, and app store reviews every week. Here's how I built a system using Apify, Notion, Claude, and Slack that delivers competitor signals automatically — with AI analysis included.",
    category: "ai",
    date: "2026-04-14",
    readTime: "8 min read",
    tags: ["Product Management", "Automation", "AI", "Tools"],
    image: "/lovable-uploads/blog/build-competitive-intelligence-system.webp",
    slug: "build-competitive-intelligence-system",
    featured: true
  },
  {
    id: 8,
    title: "I Replaced My Product Manager Workflow with AI for 7 Days — Here's What Happened",
    excerpt: "For 7 days, I replaced key parts of my PM workflow with AI tools. Here's where AI genuinely helped, where it struggled, and what it means for the future of Product Management.",
    category: "ai",
    date: "2026-03-12",
    readTime: "10 min read",
    tags: ["AI", "Product Management", "Workflow", "Productivity", "Experiment"],
    image: "/lovable-uploads/blog/ai-replaced-pm-workflow-7-days.webp",
    slug: "ai-replaced-pm-workflow-7-days",
    featured: true
  },
  {
    id: 7,
    title: "Scaling Product Teams: Lessons Learned",
    excerpt: "How to maintain product quality while growing your team",
    category: "leadership",
    date: "2024-05-15",
    readTime: "12 min read",
    tags: ["Team Management", "Leadership", "Scaling"],
    image: "/lovable-uploads/blog/scaling-product-teams-lessons.webp",
    slug: "scaling-product-teams-lessons"
  },
  {
    id: 11,
    title: "Forward-Deployed AI PMs Are Changing How Products Get Built",
    excerpt: "A new breed of product manager is emerging — one who doesn't just spec features, but deploys AI directly into workflows, decisions, and customer interactions. Here's what that shift means for the future of product.",
    category: "ai",
    date: "2026-06-09",
    readTime: "8 min read",
    tags: ["AI", "Product Management", "Future of Work", "Forward Deployment"],
    image: "/lovable-uploads/blog/forward-deployed-ai-pms.webp",
    slug: "forward-deployed-ai-pms",
    featured: true
  },
];
