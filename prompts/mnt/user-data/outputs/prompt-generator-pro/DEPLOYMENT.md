# Deployment Guide - Prompt Generator Pro

Complete step-by-step instructions for deploying your Prompt Generator Pro agent.

## Prerequisites (One-Time Setup)

### 1. Get Anthropic API Key

1. Visit [console.anthropic.com](https://console.anthropic.com)
2. Sign in or create account
3. Navigate to "API Keys"
4. Click "Create Key"
5. Copy key (starts with `sk-ant-`)
6. Store securely (you'll need it later)

**Cost**: Free tier available, pay-as-you-go pricing

### 2. Install Node.js

1. Visit [nodejs.org](https://nodejs.org)
2. Download LTS version (18 or higher)
3. Run installer with default settings
4. Verify installation:
   ```bash
   node --version
   # Should show v18.x.x or higher
   ```

### 3. Create Vercel Account

1. Visit [vercel.com/signup](https://vercel.com/signup)
2. Sign up with GitHub (recommended)
3. Complete verification
4. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

## Step-by-Step Deployment

### Step 1: Prepare Files

1. **Download Package**
   - Unzip `prompt-generator-pro.zip`
   - Extract to desired location
   - Example: `~/Projects/prompt-generator-pro`

2. **Open Terminal**
   - **Mac**: Open Terminal app
   - **Windows**: Open Command Prompt or PowerShell
   - Navigate to project:
     ```bash
     cd path/to/prompt-generator-pro
     ```

### Step 2: Install Dependencies

```bash
npm install
```

**What this does**: Downloads all required packages

**Expected output**: 
```
added 234 packages in 45s
```

**If errors occur**:
- Verify Node.js version: `node --version`
- Delete `node_modules` folder
- Run `npm install` again

### Step 3: Configure Environment

1. **Copy template file**:
   ```bash
   cp .env.example .env.local
   ```

2. **Edit `.env.local`**:
   - Open in text editor
   - Replace placeholder with your API key:
     ```
     ANTHROPIC_API_KEY=sk-ant-your-actual-key-here
     ```
   - Save file

3. **Verify configuration**:
   ```bash
   cat .env.local
   # Should show your API key (keep secure!)
   ```

### Step 4: Test Locally

1. **Start development server**:
   ```bash
   npm run dev
   ```

2. **Expected output**:
   ```
   ▲ Next.js 14.2.18
   - Local:        http://localhost:3000
   - Ready in 2.3s
   ```

3. **Test in browser**:
   - Visit `http://localhost:3000`
   - Enter: "Create an agent for data analysis"
   - Click "Generate Prompt"
   - Verify you receive structured prompt

4. **Stop server**:
   - Press `Ctrl+C` in terminal

### Step 5: Deploy to Vercel

1. **Login to Vercel**:
   ```bash
   npx vercel login
   ```
   - Follow authentication prompts

2. **Deploy**:
   ```bash
   npx vercel
   ```

3. **Answer prompts**:
   ```
   Set up and deploy? [Y/n] y
   Which scope? [Select your account]
   Link to existing project? [N/y] n
   What's your project's name? prompt-generator-pro
   In which directory? ./ [Press Enter]
   Want to modify settings? [N/y] n
   ```

4. **Configure environment variable**:
   ```bash
   npx vercel env add ANTHROPIC_API_KEY
   ```
   - Paste your API key
   - Select "Production"
   - Select "Yes" for other environments

5. **Deploy to production**:
   ```bash
   npx vercel --prod
   ```

6. **Get your URL**:
   - Vercel outputs: `https://prompt-generator-pro-abc123.vercel.app`
   - Save this URL (this is your agent's home)

### Step 6: Verify Deployment

1. **Visit production URL**
2. **Test prompt generation**:
   - Input: "Build a sentiment analysis tool"
   - Verify output includes:
     - Structured prompt
     - MCP server recommendations
     - Skill suggestions

3. **Check health endpoint**:
   ```bash
   curl https://your-url.vercel.app/api/agent
   ```
   - Should return: `{"status":"healthy",...}`

## Integration Patterns

### Pattern 1: Direct API Integration

```typescript
// From any application
const response = await fetch('https://your-agent.vercel.app/api/agent', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    description: "Create coding assistant",
    category: "development",
    includeTemplates: true
  })
});

const { prompt, mcpServers, skills } = await response.json();
```

### Pattern 2: Batch Processing

```typescript
// Generate multiple prompts
const tasks = [
  "Data analysis agent",
  "Content writer agent",
  "Code reviewer agent"
];

const prompts = await Promise.all(
  tasks.map(description =>
    fetch('https://your-agent.vercel.app/api/agent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description })
    }).then(r => r.json())
  )
);
```

### Pattern 3: Webhook Integration

```typescript
// Trigger prompt generation from event
app.post('/webhook/new-task', async (req, res) => {
  const { taskDescription } = req.body;
  
  const prompt = await fetch('https://your-agent.vercel.app/api/agent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ description: taskDescription })
  }).then(r => r.json());
  
  // Use generated prompt...
  res.json({ success: true });
});
```

## Updating the Agent

### Update Code

1. **Make changes** to files
2. **Test locally**:
   ```bash
   npm run dev
   ```
3. **Deploy updates**:
   ```bash
   npx vercel --prod
   ```

### Update Environment Variables

1. **Via Vercel Dashboard**:
   - Visit [vercel.com/dashboard](https://vercel.com/dashboard)
   - Select project
   - Settings → Environment Variables
   - Edit values
   - Redeploy

2. **Via CLI**:
   ```bash
   npx vercel env rm ANTHROPIC_API_KEY production
   npx vercel env add ANTHROPIC_API_KEY production
   # Enter new value
   npx vercel --prod
   ```

## Cost Management

### Monitor Usage

1. **Anthropic Console**:
   - Visit [console.anthropic.com](https://console.anthropic.com)
   - Check "Usage" tab
   - Set up billing alerts

2. **Vercel Dashboard**:
   - Check function invocations
   - Monitor bandwidth
   - Review build minutes

### Optimize Costs

- **Cache responses** for common queries
- **Set rate limits** via Vercel edge config
- **Monitor unusual spikes** in usage
- **Use streaming** for long responses

### Estimated Costs

| Usage Level | Anthropic API | Vercel | Total/Month |
|-------------|---------------|--------|-------------|
| Testing (100 prompts) | $0.30 | $0 | $0.30 |
| Light (1K prompts) | $3 | $0 | $3 |
| Moderate (10K prompts) | $30 | $0 | $30 |
| Heavy (100K prompts) | $300 | $0-20 | $300-320 |

## Security Checklist

Before production use, verify:

- [ ] API key stored in `.env.local` (not in code)
- [ ] `.env.local` listed in `.gitignore`
- [ ] Input validation enabled
- [ ] Error messages don't expose system details
- [ ] HTTPS used for all requests
- [ ] Rate limiting configured
- [ ] Monitoring enabled

## Troubleshooting

### Common Issues

**1. "API key not found"**
```bash
# Check environment variable
npx vercel env ls

# Add if missing
npx vercel env add ANTHROPIC_API_KEY production
```

**2. "Build failed"**
```bash
# Check build logs
npx vercel logs

# Common fixes:
npm install
npm run build
```

**3. "Function timeout"**
```bash
# Increase timeout in vercel.json
{
  "functions": {
    "api/**/*.ts": {
      "maxDuration": 30
    }
  }
}
```

**4. "Too many requests"**
- Check Anthropic usage dashboard
- Implement caching layer
- Add rate limiting

### Debug Mode

Enable verbose logging:

```typescript
// In app/api/agent/route.ts
const DEBUG = process.env.DEBUG === 'true';

if (DEBUG) {
  console.log('Input:', body);
  console.log('Generated prompt:', result);
}
```

Then set in Vercel:
```bash
npx vercel env add DEBUG production
# Value: true
```

## Next Steps

1. **Customize Templates**:
   - Edit `app/api/agent/route.ts`
   - Add domain-specific templates
   - Redeploy

2. **Add Authentication**:
   - Implement API key middleware
   - Use Vercel Edge Config
   - Protect sensitive endpoints

3. **Integrate with Your Platform**:
   - Use integration patterns above
   - Build custom UI
   - Create workflows

4. **Monitor Performance**:
   - Set up analytics
   - Track response times
   - Monitor costs

## Support Resources

- **Vercel Docs**: [vercel.com/docs](https://vercel.com/docs)
- **Anthropic Docs**: [docs.anthropic.com](https://docs.anthropic.com)
- **Next.js Docs**: [nextjs.org/docs](https://nextjs.org/docs)

---

**You're ready to generate professional prompts at scale!**
