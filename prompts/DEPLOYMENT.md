# Deployment Guide - Prompt Generator

Complete step-by-step instructions for deploying this microservice.

## Prerequisites (One-Time Setup)

### 1. Get an Anthropic API Key
1. Visit https://console.anthropic.com
2. Sign up or sign in
3. Click "API Keys" in sidebar
4. Click "Create Key"
5. Copy the key (starts with `sk-ant-`)
6. Save it securely (you'll need it in step 3)

### 2. Install Node.js
1. Visit https://nodejs.org
2. Download "LTS" version (18.x or higher)
3. Run installer with default settings
4. Open terminal and verify: `node --version`

### 3. Create Vercel Account
1. Visit https://vercel.com/signup
2. Sign up with GitHub (recommended)
3. Complete account setup

## Deployment Steps

### Step 1: Download and Extract
1. Download the deployment package (ZIP file)
2. Extract to your computer
3. Note the folder location

### Step 2: Open Terminal
**Mac/Linux:**
- Open Terminal app
- Navigate: `cd /path/to/prompt-generator`

**Windows:**
- Open Command Prompt or PowerShell
- Navigate: `cd C:\path\to\prompt-generator`

### Step 3: Install Dependencies
```bash
npm install
```
Wait for completion (1-3 minutes).

### Step 4: Configure API Key
1. Create file named `.env.local` in project folder
2. Add this line (replace with your key):
```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```
3. Save the file

**CRITICAL**: Never commit this file to Git.

### Step 5: Test Locally
```bash
npm run dev
```

Open http://localhost:3000 in browser.

Test by entering: "Help me write a professional email"

If you see a generated prompt with recommendations, it works!

Press Ctrl+C to stop the server.

### Step 6: Deploy to Vercel

#### Install Vercel CLI
```bash
npm install -g vercel
```

#### Login
```bash
vercel login
```
Follow the prompts.

#### Deploy
```bash
vercel --prod
```

When prompted:
- "Set up and deploy?" → Yes
- "Which scope?" → Select your account
- "Link to existing project?" → No
- "What's your project's name?" → prompt-generator (or custom)
- "In which directory is your code?" → ./ (press Enter)
- "Want to override settings?" → No

#### Add API Key to Vercel
1. Visit https://vercel.com/dashboard
2. Click your project
3. Click "Settings" → "Environment Variables"
4. Add variable:
   - Name: `ANTHROPIC_API_KEY`
   - Value: Your API key (sk-ant-...)
   - Environments: Production, Preview, Development
5. Click "Save"

#### Redeploy
```bash
vercel --prod
```

Your app is now live at: `https://prompt-generator-yourname.vercel.app`

## Testing Deployment

1. Visit your Vercel URL
2. Enter a task description
3. Verify you get:
   - Optimized prompt
   - MCP server recommendations
   - Skill suggestions
   - Template options

## Integration Patterns

### Standalone Use
Users visit your URL directly and generate prompts.

### API Integration
Other services call your endpoint:

```typescript
const response = await fetch('https://your-app.vercel.app/api/agent', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ 
    task: "Analyze customer feedback data"
  })
});
const data = await response.json();
console.log(data.result);
```

### Health Check
```bash
curl https://your-app.vercel.app/api/agent
```
Returns service status.

## Updating the Agent

### Modify System Prompt
Edit `app/api/agent/route.ts`:
- Find `SYSTEM_PROMPT` constant
- Update instructions
- Save file

### Deploy Update
```bash
vercel --prod
```

### Add New Templates
Edit `SYSTEM_PROMPT` in `app/api/agent/route.ts`:
- Add new template to the templates section
- Include template name, use case, and example
- Redeploy

## Troubleshooting

### "API key not found"
- Verify `.env.local` exists with correct key
- Restart dev server
- Check Vercel environment variables

### "Build failed"
- Check Node.js version: `node --version` (need 18+)
- Delete `node_modules` and `.next`
- Run `npm install` again
- Run `npm run build` to test

### "Request failed"
- Check API key validity at console.anthropic.com
- Verify key has sufficient credits
- Check Vercel function logs

### Rate Limiting
Vercel free tier limits:
- 100 requests per 10 seconds
- 100GB bandwidth per month

Upgrade at vercel.com/pricing if needed.

## Cost Management

### Monitor Usage
1. Visit console.anthropic.com
2. Check "Usage" section
3. Set budget alerts

### Optimize Costs
- Reduce MAX_TOKENS in route.ts if responses too long
- Add caching for common requests (requires database)
- Use request logging to identify patterns

## Security Checklist

Before deploying:
- [ ] API key in .env.local, not in code
- [ ] .env.local in .gitignore
- [ ] No sensitive data in system prompt
- [ ] Input validation enabled
- [ ] Error messages don't expose internals
- [ ] Vercel environment variables set

## Next Steps

1. Customize the system prompt for your specific needs
2. Add your branding to the frontend
3. Integrate with your other microservices
4. Monitor usage and costs
5. Collect user feedback

## Support

For issues:
1. Check this guide first
2. Review error messages carefully
3. Test locally before blaming deployment
4. Check Vercel function logs
5. Verify API key is valid

## Advanced Configuration

### Custom Domain
1. Buy domain at your registrar
2. Vercel dashboard → Project → Settings → Domains
3. Add domain and follow DNS instructions

### Environment-Specific Settings
```bash
# Development
vercel env add ANTHROPIC_API_KEY development

# Preview
vercel env add ANTHROPIC_API_KEY preview

# Production  
vercel env add ANTHROPIC_API_KEY production
```

### Monitoring
Enable Vercel Analytics:
1. Project Settings → Analytics
2. Enable Web Analytics
3. View real-time usage data

---

**You now have a production-ready prompt generator microservice!**
