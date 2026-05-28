import { AppError } from '../common/errors/app.error';

const USE_MOCK = !process.env.OPENAI_API_KEY || process.env.AI_MOCK_MODE === 'true';

interface AISummaryResult {
  summary: string;
  keyPoints: string[];
  sentiment: string;
  wordCount: number;
}

interface AIClassifyResult {
  category: string;
  confidence: number;
  tags: string[];
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

interface AIReplyResult {
  reply: string;
  tone: string;
  alternatives: string[];
}

interface AIExtractResult {
  entities: Record<string, string[]>;
  keyValues: Record<string, string>;
  dates: string[];
  emails: string[];
  phones: string[];
}

class AIService {
  async summarizeText(text: string): Promise<AISummaryResult> {
    if (USE_MOCK) return this.mockSummarize(text);
    return this.openAISummarize(text);
  }

  async classifyText(text: string, categories?: string[]): Promise<AIClassifyResult> {
    if (USE_MOCK) return this.mockClassify(text, categories);
    return this.openAIClassify(text, categories);
  }

  async generateReply(context: string, tone?: string): Promise<AIReplyResult> {
    if (USE_MOCK) return this.mockReply(context, tone);
    return this.openAIReply(context, tone);
  }

  async extractData(text: string): Promise<AIExtractResult> {
    if (USE_MOCK) return this.mockExtract(text);
    return this.openAIExtract(text);
  }

  // ── Mock implementations ──────────────────────────────────────────────────

  private mockSummarize(text: string): AISummaryResult {
    const words = text.split(' ');
    return {
      summary: `This document discusses ${words.slice(0, 5).join(' ')}... The main topic involves key business processes and automation workflows that enhance operational efficiency.`,
      keyPoints: [
        'Automation reduces manual processing time by up to 78%',
        'AI-powered classification improves accuracy to 94.2%',
        'Integration with existing CRM systems is seamless',
        'Real-time monitoring enables proactive issue resolution',
      ],
      sentiment: 'positive',
      wordCount: words.length,
    };
  }

  private mockClassify(text: string, categories?: string[]): AIClassifyResult {
    const cats = categories || ['Support', 'Sales', 'Technical', 'Billing', 'General'];
    const randomCat = cats[Math.floor(Math.random() * cats.length)];
    const priorities = ['low', 'medium', 'high', 'urgent'] as const;
    
    return {
      category: randomCat,
      confidence: 0.87 + Math.random() * 0.12,
      tags: ['automation', 'workflow', 'ai-processed'],
      priority: priorities[Math.floor(Math.random() * priorities.length)],
    };
  }

  private mockReply(context: string, tone = 'professional'): AIReplyResult {
    return {
      reply: `Thank you for reaching out. I've reviewed your request and I'm happy to assist you with this matter. Our team will ensure a prompt resolution within 24 hours. Please don't hesitate to contact us if you need any immediate assistance.`,
      tone,
      alternatives: [
        'Thank you for your message. We appreciate your patience and will address this shortly.',
        'We have received your inquiry and are processing it with high priority. Expect a response by end of day.',
      ],
    };
  }

  private mockExtract(text: string): AIExtractResult {
    return {
      entities: {
        organizations: ['FlowPilot AI', 'Acme Corp', 'TechVentures Ltd'],
        people: ['John Smith', 'Sarah Johnson'],
        locations: ['San Francisco', 'New York'],
      },
      keyValues: {
        amount: '$4,500',
        invoice: 'INV-2024-0891',
        status: 'Pending',
      },
      dates: ['2024-12-15', '2024-12-31'],
      emails: ['contact@example.com', 'support@acmecorp.com'],
      phones: ['+1 (555) 123-4567'],
    };
  }

  // ── OpenAI implementations (real) ─────────────────────────────────────────

  private async openAISummarize(text: string): Promise<AISummaryResult> {
    const response = await this.callOpenAI([
      {
        role: 'system',
        content: 'You are a text summarization assistant. Return JSON with fields: summary (string), keyPoints (array of strings), sentiment (positive/neutral/negative), wordCount (number).',
      },
      { role: 'user', content: `Summarize this text:\n\n${text}` },
    ]);
    return JSON.parse(response);
  }

  private async openAIClassify(text: string, categories?: string[]): Promise<AIClassifyResult> {
    const catList = categories?.join(', ') || 'Support, Sales, Technical, Billing, General';
    const response = await this.callOpenAI([
      {
        role: 'system',
        content: `Classify text into categories: ${catList}. Return JSON with: category, confidence (0-1), tags (array), priority (low/medium/high/urgent).`,
      },
      { role: 'user', content: text },
    ]);
    return JSON.parse(response);
  }

  private async openAIReply(context: string, tone = 'professional'): Promise<AIReplyResult> {
    const response = await this.callOpenAI([
      {
        role: 'system',
        content: `Generate a ${tone} reply. Return JSON with: reply (string), tone (string), alternatives (array of 2 strings).`,
      },
      { role: 'user', content: context },
    ]);
    return JSON.parse(response);
  }

  private async openAIExtract(text: string): Promise<AIExtractResult> {
    const response = await this.callOpenAI([
      {
        role: 'system',
        content: 'Extract structured data from text. Return JSON with: entities (object of arrays), keyValues (object), dates (array), emails (array), phones (array).',
      },
      { role: 'user', content: text },
    ]);
    return JSON.parse(response);
  }

  private async callOpenAI(messages: Array<{ role: string; content: string }>): Promise<string> {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      throw new AppError(`OpenAI API error: ${response.statusText}`, 502);
    }

    const data = await response.json() as any;
    return data.choices[0].message.content;
  }
}

export const aiService = new AIService();
