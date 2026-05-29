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

### Step 1: Navigate to Project
```bash
cd prompt-generator
```

### Step 2: Install Dependencies
```bash
npm install
```
Wait for completion (1-3 minutes).

### Step 3: Configure API Key
1. Create file named `.env.local` in project root
2. Add this line (replace with your key):
```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```
3. Save the file

**CRITICAL**: Never commit this file to Git.

### Step 4: Test Locally
```bash
npm run dev
```

Open http://localhost:3000 in browser.

Test by entering: "Help me write a professional email"

If you see a generated prompt with recommendations, it works!

Press Ctrl+C to stop the server.

### Step 5: Deploy to Vercel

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

## Embed in Webflow

Once deployed, add this to your Webflow page (Embed element):

```html
<style>
  .prompt-embed-container {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
  }
  .prompt-iframe {
    width: 100%;
    height: 800px;
    border: none;
    border-radius: 12px;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  }
  @media (max-width: 768px) {
    .prompt-iframe {
      height: 600px;
    }
  }
</style>

<div class="prompt-embed-container">
  <iframe 
    class="prompt-iframe"
    src="https://YOUR-VERCEL-URL.vercel.app"
    title="Prompt Generator"
    loading="lazy"
  ></iframe>
</div>
```

Replace `YOUR-VERCEL-URL` with your actual deployment URL.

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

## Security Checklist

Before deploying:
- [ ] API key in .env.local, not in code
- [ ] .env.local in .gitignore
- [ ] No sensitive data in system prompt
- [ ] Input validation enabled
- [ ] Error messages don't expose internals
- [ ] Vercel environment variables set

---

**You now have a production-ready prompt generator microservice!**
