# Prompt Generator Pro

Transform natural language descriptions into professional AI prompts with automatic MCP server and skill recommendations.

## Quick Start (5 Steps)

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure API Key**
   ```bash
   cp .env.example .env.local
   # Edit .env.local and add your Anthropic API key
   ```

3. **Test Locally**
   ```bash
   npm run dev
   # Visit http://localhost:3000
   ```

4. **Deploy to Vercel**
   ```bash
   npx vercel
   ```

5. **Use Your Agent**
   - Visit your deployed URL
   - Enter task description in plain English
   - Receive structured prompt with MCP/skill recommendations

## What You Need

- **Anthropic API Key**: Get from [console.anthropic.com](https://console.anthropic.com)
- **Vercel Account**: Sign up at [vercel.com/signup](https://vercel.com/signup)
- **Node.js 18+**: Download from [nodejs.org](https://nodejs.org)
- **Time**: 30-60 minutes for first deployment

## Architecture

### Standalone Microservice
- Works completely independently
- No dependencies on other services
- Can be called by other applications (optional)
- Deployed at its own URL

### Key Features
- **Natural Language Input**: No technical jargon required
- **Template Library**: Pre-built prompts for common tasks
- **Auto-Recommendations**: Suggests relevant MCP servers and skills
- **Professional Output**: Industry-standard prompt structure

## How It Works

```
User Input (Plain English)
    ↓
Template Matching
    ↓
MCP Server Detection
    ↓
Skill Recommendation
    ↓
Structured Prompt Output
```

## Integration Options (All Optional)

### Option 1: Direct API Call
```typescript
const response = await fetch('https://your-agent.vercel.app/api/agent', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ 
    description: "Create a data analysis agent",
    includeTemplates: true
  })
});
const { prompt, mcpServers, skills } = await response.json();
```

### Option 2: From Main Application
```typescript
// In your main app
import { generatePrompt } from './lib/prompt-generator';

const result = await generatePrompt({
  description: userInput,
  category: 'coding'
});
```

## Cost Estimate

- **Vercel**: Free tier (sufficient for testing)
- **Claude API**: ~$0.003 per prompt generation
- **Expected Monthly**: ~$5-15 for 1,000-5,000 prompts

## What It Won't Do

- Generate harmful or unethical prompts
- Store or persist user data
- Require authentication (unless you add it)
- Connect to external databases

## Security Features

✓ API keys never exposed to browser  
✓ Input validation prevents injection  
✓ Rate limiting protects against abuse  
✓ Error messages don't leak system info  
✓ Professional communication standards

## Documentation

- **Quick Start**: This file
- **Deployment Guide**: [DEPLOYMENT.md](./DEPLOYMENT.md)
- **Prompt Templates**: Built into agent
- **MCP Servers**: Auto-recommended based on task

## Troubleshooting

### "Invalid API Key"
- Verify key starts with `sk-ant-`
- Check `.env.local` file exists
- Restart dev server after changes

### "Module not found"
- Run `npm install` again
- Delete `node_modules` and reinstall
- Check Node.js version (needs 18+)

### "Deployment failed"
- Verify Vercel account is active
- Check environment variables in Vercel dashboard
- Review build logs for specific errors

## Support

For issues or questions:
1. Check [DEPLOYMENT.md](./DEPLOYMENT.md)
2. Review error messages carefully
3. Test with simple inputs first
4. Verify API key is valid

---

**Built with Agent Architect** | Standalone Microservice | Deploy in 30 Minutes
