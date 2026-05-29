# QUICKSTART GUIDE - Prompt Generator

## ✅ COMPLETE - Ready to Deploy

All 13 files created in correct folder structure:

```
prompt-generator/
├── README.md                    ✓
├── DEPLOYMENT.md                ✓
├── package.json                 ✓
├── tsconfig.json                ✓
├── next.config.js               ✓
├── tailwind.config.ts           ✓
├── postcss.config.js            ✓
├── .gitignore                   ✓
├── .env.example                 ✓
└── app/
    ├── layout.tsx               ✓
    ├── globals.css              ✓
    ├── page.tsx                 ✓
    └── api/
        └── agent/
            └── route.ts         ✓
```

---

## 🚀 Deploy in 5 Minutes

### 1. Download Project
Download the `prompt-generator` folder from outputs.

### 2. Navigate to Project
```bash
cd prompt-generator
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Add API Key
Create `.env.local` file:
```
ANTHROPIC_API_KEY=sk-ant-your-actual-key-here
```

### 5. Test Locally
```bash
npm run dev
```
Visit: http://localhost:3000

### 6. Deploy to Vercel
```bash
npm install -g vercel
vercel login
vercel --prod
```

### 7. Add Environment Variable in Vercel
1. Go to https://vercel.com/dashboard
2. Click your project → Settings → Environment Variables
3. Add `ANTHROPIC_API_KEY` with your key
4. Save and redeploy

---

## 🌐 Embed in Webflow

Once deployed, add this to Webflow (Embed element):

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

Replace `YOUR-VERCEL-URL` with your deployment URL.

---

## ✨ What You Get

- **Standalone microservice** that works independently
- **Full MCP server recommendations** (Gmail, Notion, Slack, etc.)
- **Skill recommendations** (docx, pptx, xlsx, frontend-design, etc.)
- **5 built-in templates** for common tasks
- **Professional UI** with dark mode support
- **API endpoint** at `/api/agent` for integration
- **Health check** endpoint for monitoring

---

## 📝 Test Examples

Try these in your deployed app:

1. "Write a professional email to investors about Q1 progress"
2. "Create a pitch deck for a SaaS product"
3. "Analyze sales data from last quarter"
4. "Build a landing page for an AI app"
5. "Research and summarize information on patent filing"

---

## 🔒 Security

- ✓ API keys in environment variables (never in code)
- ✓ Input validation (10-2000 characters)
- ✓ Error message sanitization
- ✓ No data persistence
- ✓ Professional communication standards enforced

---

## 💰 Cost

- **Vercel**: Free tier (sufficient for testing)
- **Claude API**: ~$0.003 per request
- **Expected**: ~$5/month for 1,500 requests

---

## 📚 Documentation

- `README.md` - Overview and quick reference
- `DEPLOYMENT.md` - Detailed deployment guide
- This file - 5-minute quickstart

---

## ⚡ Next Steps

1. Download the project folder
2. Follow steps 1-7 above
3. Test the deployed app
4. Embed in your Webflow site
5. Share with your team

**Everything is ready. Just deploy!**
