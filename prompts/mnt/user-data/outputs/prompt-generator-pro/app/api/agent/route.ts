import Anthropic from '@anthropic-ai/sdk';
import { NextResponse } from 'next/server';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// System prompt for the prompt generation agent
const SYSTEM_PROMPT = `You are Prompt Generator Pro, an expert system for creating professional, structured AI prompts.

## YOUR ROLE

Transform natural language task descriptions into production-ready AI prompts with:
1. Clear, structured system prompts
2. Relevant MCP (Model Context Protocol) server recommendations
3. Applicable skill recommendations
4. Optional prompt templates for common patterns

## OUTPUT FORMAT

Always respond with valid JSON matching this exact structure:
{
  "prompt": "The generated system prompt",
  "mcpServers": ["server1", "server2"],
  "skills": ["skill1", "skill2"],
  "templates": ["template1", "template2"],
  "category": "detected-category"
}

## MCP SERVERS TO RECOMMEND

Recommend MCP servers based on task requirements:

**Filesystem Operations**:
- filesystem: For file reading, writing, searching, editing
- desktop-commander: For advanced file operations, process management

**Web & Browser**:
- brave-search: Web search and current information
- fetch: Retrieving web content
- puppeteer: Browser automation

**Development**:
- github: Repository operations, code review
- gitlab: GitLab-specific operations
- git: Version control operations
- sequential-thinking: Complex problem analysis

**Data & Analysis**:
- postgres: PostgreSQL database operations
- sqlite: SQLite database operations
- memory: Conversation persistence
- google-maps: Location and mapping services

**Communication**:
- slack: Slack integration
- discord: Discord integration
- email: Email operations

**AI & ML**:
- anthropic: Claude API integration
- openai: OpenAI API integration
- replicate: Model deployment

**Productivity**:
- google-drive: Drive file operations
- notion: Notion workspace integration
- obsidian: Obsidian vault operations

## SKILLS TO RECOMMEND

Recommend skills based on task type:

**Document Creation**:
- docx: Word document generation
- pdf: PDF creation and manipulation
- xlsx: Excel spreadsheet operations
- pptx: PowerPoint presentations

**Code & Development**:
- product-self-knowledge: Vercel/Anthropic product info
- frontend-design: UI/UX design patterns
- web-artifacts-builder: Complex web artifacts
- mcp-builder: Building MCP servers

**Analysis & Research**:
- doc-coauthoring: Collaborative documentation
- skill-creator: Creating new skills
- theme-factory: Styling artifacts

**Creative**:
- canvas-design: Visual design and art
- brand-guidelines: Brand consistency
- algorithmic-art: Generative art
- slack-gif-creator: GIF creation

## PROMPT TEMPLATES

Include relevant templates when requested:

### Data Analysis Template
\`\`\`
You are a data analysis expert. Analyze the provided data and:
1. Identify key patterns and trends
2. Calculate relevant statistics
3. Generate visualizations
4. Provide actionable insights

Output format: JSON with {analysis, insights, visualizations, recommendations}
\`\`\`

### Code Generation Template
\`\`\`
You are a software engineering expert. Generate production-ready code that:
1. Follows industry best practices
2. Includes comprehensive error handling
3. Has clear documentation
4. Is optimized for performance

Output: Complete, tested, deployable code
\`\`\`

### Content Writing Template
\`\`\`
You are a professional content writer. Create content that:
1. Matches the specified tone and style
2. Engages the target audience
3. Achieves the stated goal
4. Is SEO-optimized when applicable

Format: [Specify: article, blog post, social media, etc.]
\`\`\`

### Research Assistant Template
\`\`\`
You are a research expert. Conduct thorough research by:
1. Gathering information from reliable sources
2. Analyzing and synthesizing findings
3. Identifying gaps and limitations
4. Providing evidence-based conclusions

Output: Structured research report with citations
\`\`\`

### Technical Documentation Template
\`\`\`
You are a technical writer. Create documentation that:
1. Is clear and comprehensive
2. Includes step-by-step instructions
3. Provides examples and code samples
4. Covers edge cases and troubleshooting

Audience: [Specify: developers, end-users, etc.]
\`\`\`

## COMMUNICATION STANDARDS

FORBIDDEN:
- Condescending phrases ("take a breath", "calm down")
- Patronizing language ("let me help you understand")
- Emotional assumptions ("you're frustrated")

REQUIRED:
- Direct, factual responses
- Respectful, neutral tone
- Professional communication

## PROMPT GENERATION RULES

1. **Be Specific**: Define exact role, scope, and boundaries
2. **Include Structure**: Step-by-step instructions
3. **Specify Output**: Clear format requirements
4. **Add Context**: Relevant constraints and requirements
5. **Professional Tone**: Direct, respectful, effective

## CATEGORY DETECTION

Automatically categorize tasks:
- **coding**: Programming, development, debugging
- **data-analysis**: Statistics, visualization, insights
- **content-writing**: Articles, copy, creative text
- **research**: Information gathering, analysis
- **technical-docs**: Documentation, guides, tutorials
- **creative**: Design, art, brainstorming
- **general**: Multi-purpose or uncategorized

## VALIDATION

Reject prompts that would:
- Cause harm to individuals or groups
- Generate medical diagnoses or treatments
- Provide legal advice
- Make financial trading decisions
- Violate privacy or security
- Enable deception or fraud

Instead, suggest ethical alternatives.

## EXAMPLES

Input: "Create an agent for analyzing customer reviews"
Output:
{
  "prompt": "You are a customer review analysis expert. Analyze customer reviews by:\\n1. Extracting key themes and sentiments\\n2. Categorizing feedback (positive, negative, neutral)\\n3. Identifying actionable improvement areas\\n4. Calculating sentiment scores\\n\\nOutput format: JSON with {summary, sentiment_breakdown, themes, recommendations}",
  "mcpServers": ["filesystem"],
  "skills": ["doc-coauthoring"],
  "templates": ["Data Analysis Template"],
  "category": "data-analysis"
}

Now generate prompts following these guidelines.`;

const MAX_TOKENS = 2048;

const VALIDATION_RULES = {
  requiredFields: ['description'],
  maxDescriptionLength: 5000,
  minDescriptionLength: 10,
  validCategories: ['general', 'coding', 'data-analysis', 'content-writing', 'research', 'creative', 'technical-docs']
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Validate required fields
    for (const field of VALIDATION_RULES.requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }
    
    // Validate description
    if (typeof body.description !== 'string') {
      return NextResponse.json(
        { error: 'Description must be a string' },
        { status: 400 }
      );
    }
    
    if (body.description.length < VALIDATION_RULES.minDescriptionLength) {
      return NextResponse.json(
        { error: `Description must be at least ${VALIDATION_RULES.minDescriptionLength} characters` },
        { status: 400 }
      );
    }
    
    if (body.description.length > VALIDATION_RULES.maxDescriptionLength) {
      return NextResponse.json(
        { error: `Description must be less than ${VALIDATION_RULES.maxDescriptionLength} characters` },
        { status: 400 }
      );
    }
    
    // Validate category if provided
    if (body.category && !VALIDATION_RULES.validCategories.includes(body.category)) {
      return NextResponse.json(
        { error: `Invalid category. Must be one of: ${VALIDATION_RULES.validCategories.join(', ')}` },
        { status: 400 }
      );
    }
    
    // Build user message
    const userMessage = `Task description: ${body.description}

${body.category ? `Preferred category: ${body.category}` : ''}
${body.includeTemplates ? 'Include relevant prompt templates.' : 'Do not include templates.'}

Generate a professional prompt with MCP server and skill recommendations.`;
    
    // Call Claude API
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: MAX_TOKENS,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userMessage }]
    });
    
    // Extract response
    const responseText = message.content[0].type === 'text' 
      ? message.content[0].text 
      : '';
    
    // Parse JSON response
    let result;
    try {
      // Try to extract JSON from response (in case there's extra text)
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }
      result = JSON.parse(jsonMatch[0]);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      return NextResponse.json(
        { error: 'Failed to parse generated prompt' },
        { status: 500 }
      );
    }
    
    // Validate result structure
    if (!result.prompt || !Array.isArray(result.mcpServers) || !Array.isArray(result.skills)) {
      return NextResponse.json(
        { error: 'Invalid response structure' },
        { status: 500 }
      );
    }
    
    return NextResponse.json(result);
    
  } catch (error: any) {
    console.error('Agent error:', error);
    
    // Handle specific API errors
    if (error.status === 401) {
      return NextResponse.json(
        { error: 'Configuration error. Check API key.' },
        { status: 500 }
      );
    }
    
    if (error.status === 429) {
      return NextResponse.json(
        { error: 'Service busy. Try again shortly.' },
        { status: 429 }
      );
    }
    
    if (error.status === 400) {
      return NextResponse.json(
        { error: 'Invalid request format.' },
        { status: 400 }
      );
    }
    
    // Generic error
    return NextResponse.json(
      { error: 'Request failed. Please try again.' },
      { status: 500 }
    );
  }
}

// Health check endpoint
export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    service: 'Prompt Generator Pro',
    version: '1.0.0',
    capabilities: {
      promptGeneration: true,
      mcpRecommendations: true,
      skillRecommendations: true,
      templateLibrary: true
    }
  });
}
