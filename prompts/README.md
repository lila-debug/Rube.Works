# Prompt Generator

A microservice that transforms plain English descriptions into optimized prompts with automatic MCP server and skill recommendations.

## Quick Start

1. Install dependencies: `npm install`
2. Create `.env.local` with your API key
3. Run development server: `npm run dev`
4. Open http://localhost:3000
5. Deploy to Vercel: `vercel`

## What It Does

Takes your plain English description of what you want to accomplish and:
- Generates an optimized prompt
- Recommends relevant MCP servers
- Suggests applicable skills
- Provides task-specific templates
- Explains why each recommendation matters

## Architecture

- **Deployment mode**: Standalone microservice
- **Works**: Independently (no dependencies required)
- **Communication**: HTTP/REST API at `/api/agent`
- **Integration**: Optional (can be called by other services)
- **Independence**: Fully self-contained

## What You Need

- Anthropic API key (console.anthropic.com)
- Vercel account (vercel.com/signup)
- Node.js 18+ (nodejs.org)
- 30-60 minutes for first deployment

## Security Features

✓ API keys secured in environment variables
✓ Input validation on all endpoints
✓ Rate limiting via Vercel
✓ Error messages sanitized
✓ No data persistence (stateless)

## Cost Estimate

- Vercel: Free tier (sufficient for testing)
- Claude API: ~$0.003 per request
- Expected monthly: ~$5 for 1,500 requests

## What It Won't Do

- Store prompts or user data
- Guarantee prompt effectiveness
- Replace understanding of the task domain

## Integration Options

This microservice works standalone. To integrate:

```typescript
const response = await fetch('https://your-app.vercel.app/api/agent', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ 
    task: "Create a weekly report summarizing sales data"
  })
});
const result = await response.json();
```

## Files Included

- `README.md` - This file
- `DEPLOYMENT.md` - Step-by-step deployment guide
- `package.json` - Dependencies
- `app/api/agent/route.ts` - Backend API with prompt generation logic
- `app/page.tsx` - Frontend interface
- Configuration files for Next.js, TypeScript, Tailwind

## Support

For detailed deployment instructions, see DEPLOYMENT.md
