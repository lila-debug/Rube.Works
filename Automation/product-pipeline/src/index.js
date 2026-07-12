/**
 * Product Pipeline Engine
 * ========================
 * Monitors the Notion "🚀 Product Pipeline" database.
 * When a page is set to "🚀 Ready to Process", it:
 *   1. Reads all content from the page
 *   2. Calls Claude to generate PRD, SRD, Architecture, Spec Kit
 *   3. Creates sub-pages in Notion for each document
 *   4. Creates Linear Epics → Stories → Tasks in FlatFinderToronto
 *   5. Updates the original page with results and status
 */

const { Client } = require('@notionhq/client');
const Anthropic = require('@anthropic-ai/sdk');
require('dotenv').config();

// ── Clients ─────────────────────────────────────────────────────────────────

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const claude = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const DATABASE_ID   = process.env.NOTION_DATABASE_ID;
const LINEAR_KEY    = process.env.LINEAR_API_KEY;
const LINEAR_TEAM   = process.env.LINEAR_TEAM_ID;
const POLL_MS       = parseInt(process.env.POLL_INTERVAL_MS || '30000');
const MODEL         = process.env.CLAUDE_MODEL || 'claude-opus-4-5';

// ── Notion: Read ─────────────────────────────────────────────────────────────

async function getPageContent(pageId) {
  let text = '';
  let cursor;
  do {
    const res = await notion.blocks.children.list({
      block_id: pageId,
      start_cursor: cursor,
      page_size: 100,
    });
    for (const block of res.results) {
      text += blockToMarkdown(block) + '\n';
    }
    cursor = res.has_more ? res.next_cursor : null;
  } while (cursor);
  return text.trim();
}

function richText(arr) {
  return (arr || []).map(r => r.plain_text).join('');
}

function blockToMarkdown(b) {
  switch (b.type) {
    case 'paragraph':            return richText(b.paragraph.rich_text);
    case 'heading_1':            return `# ${richText(b.heading_1.rich_text)}`;
    case 'heading_2':            return `## ${richText(b.heading_2.rich_text)}`;
    case 'heading_3':            return `### ${richText(b.heading_3.rich_text)}`;
    case 'bulleted_list_item':   return `- ${richText(b.bulleted_list_item.rich_text)}`;
    case 'numbered_list_item':   return `1. ${richText(b.numbered_list_item.rich_text)}`;
    case 'quote':                return `> ${richText(b.quote.rich_text)}`;
    case 'callout':              return `💡 ${richText(b.callout.rich_text)}`;
    case 'toggle':               return richText(b.toggle.rich_text);
    case 'to_do':                return `- [${b.to_do.checked ? 'x' : ' '}] ${richText(b.to_do.rich_text)}`;
    case 'divider':              return '---';
    case 'code':
      return `\`\`\`${b.code.language || ''}\n${richText(b.code.rich_text)}\n\`\`\``;
    case 'image':
      return `[🖼️ Image: ${b.image?.external?.url || b.image?.file?.url || 'attached'}]`;
    case 'video':
      return `[🎬 Video: ${b.video?.external?.url || b.video?.file?.url || 'attached'}]`;
    case 'audio':
      return `[🔊 Audio: ${b.audio?.external?.url || b.audio?.file?.url || 'attached'}]`;
    case 'file':
      return `[📎 File: ${b.file?.external?.url || b.file?.file?.url || 'attached'}]`;
    case 'embed':
      return `[🔗 Embedded: ${b.embed?.url || 'content'}]`;
    case 'bookmark':
      return `[🔖 Bookmark: ${b.bookmark?.url || ''}]`;
    default:
      return '';
  }
}

// ── Notion: Write ────────────────────────────────────────────────────────────

/** Converts markdown text into Notion block objects */
function markdownToBlocks(markdown) {
  const lines = markdown.split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Code fences
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim() || 'plain text';
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      blocks.push({
        object: 'block', type: 'code',
        code: { rich_text: [{ type: 'text', text: { content: codeLines.join('\n').slice(0, 2000) } }], language: lang },
      });
      i++; continue;
    }

    // Headings
    if (line.startsWith('# ')) {
      blocks.push({ object: 'block', type: 'heading_1', heading_1: { rich_text: [{ type: 'text', text: { content: line.slice(2) } }] } });
    } else if (line.startsWith('## ')) {
      blocks.push({ object: 'block', type: 'heading_2', heading_2: { rich_text: [{ type: 'text', text: { content: line.slice(3) } }] } });
    } else if (line.startsWith('### ')) {
      blocks.push({ object: 'block', type: 'heading_3', heading_3: { rich_text: [{ type: 'text', text: { content: line.slice(4) } }] } });
    // Lists
    } else if (line.startsWith('- [ ] ') || line.startsWith('- [x] ')) {
      const checked = line.startsWith('- [x]');
      blocks.push({ object: 'block', type: 'to_do', to_do: { rich_text: [{ type: 'text', text: { content: line.slice(6) } }], checked } });
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      blocks.push({ object: 'block', type: 'bulleted_list_item', bulleted_list_item: { rich_text: [{ type: 'text', text: { content: line.slice(2) } }] } });
    } else if (/^\d+\. /.test(line)) {
      blocks.push({ object: 'block', type: 'numbered_list_item', numbered_list_item: { rich_text: [{ type: 'text', text: { content: line.replace(/^\d+\. /, '') } }] } });
    } else if (line.startsWith('> ')) {
      blocks.push({ object: 'block', type: 'quote', quote: { rich_text: [{ type: 'text', text: { content: line.slice(2) } }] } });
    } else if (line === '---') {
      blocks.push({ object: 'block', type: 'divider', divider: {} });
    } else if (line.trim() === '') {
      blocks.push({ object: 'block', type: 'paragraph', paragraph: { rich_text: [] } });
    } else {
      // Truncate long lines to avoid Notion 2000-char limit
      const content = line.slice(0, 2000);
      blocks.push({ object: 'block', type: 'paragraph', paragraph: { rich_text: [{ type: 'text', text: { content } }] } });
    }

    i++;
  }

  return blocks;
}

async function createSubPage(parentId, title, markdown, emoji) {
  const allBlocks = markdownToBlocks(markdown);

  const page = await notion.pages.create({
    parent: { page_id: parentId },
    icon: { type: 'emoji', emoji },
    properties: {
      title: { title: [{ type: 'text', text: { content: title } }] },
    },
    children: allBlocks.slice(0, 100),
  });

  // Append remaining blocks in batches of 100
  for (let i = 100; i < allBlocks.length; i += 100) {
    await sleep(300);
    await notion.blocks.children.append({ block_id: page.id, children: allBlocks.slice(i, i + 100) });
  }

  return page;
}

// ── Linear Utilities ─────────────────────────────────────────────────────────

async function linearGQL(query, variables = {}) {
  const res = await fetch('https://api.linear.app/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: LINEAR_KEY },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors) throw new Error(`Linear: ${JSON.stringify(json.errors[0])}`);
  return json.data;
}

async function getBacklogStateId() {
  const data = await linearGQL(`
    query { workflowStates(filter: { team: { id: { eq: "${LINEAR_TEAM}" } } }) {
      nodes { id name type }
    }}
  `);
  const states = data.workflowStates.nodes;
  return (states.find(s => s.type === 'backlog') || states[0])?.id;
}

async function createLinearIssue({ title, description, priority, parentId, stateId }) {
  const data = await linearGQL(`
    mutation Create($input: IssueCreateInput!) {
      issueCreate(input: $input) { success issue { id identifier url title } }
    }
  `, {
    input: {
      title: title.slice(0, 255),
      description: description || '',
      teamId: LINEAR_TEAM,
      priority: priority || 3,
      ...(parentId && { parentId }),
      ...(stateId && { stateId }),
    },
  });
  return data.issueCreate.issue;
}

// ── AI Document Generation ────────────────────────────────────────────────────

async function generateDocs(projectName, rawContent) {
  const system = `You are a world-class product architect and senior technical lead at a top-tier startup.
Convert raw braindump content into professional, comprehensive product and engineering documentation.
Return ONLY valid JSON — no markdown wrapper, no explanation, just the JSON object.`;

  const prompt = `Project: "${projectName}"

Raw braindump (unstructured thoughts, notes, ideas, media descriptions):
"""
${rawContent.slice(0, 12000)}
"""

Return a JSON object with EXACTLY these keys:

{
  "prd": "<full markdown PRD>",
  "srd": "<full markdown SRD>",
  "architecture": "<full markdown Architecture doc>",
  "spec_kit": "<full markdown Spec Kit>",
  "tickets": [
    {
      "epic": "Epic title",
      "description": "Epic description — what this epic covers and why",
      "priority": 2,
      "stories": [
        {
          "title": "User story title",
          "description": "As a [user type], I want [goal] so that [benefit].\\n\\n**Acceptance Criteria:**\\n- [ ] Criterion 1\\n- [ ] Criterion 2\\n- [ ] Criterion 3",
          "priority": 2,
          "tasks": [
            {
              "title": "Specific technical task",
              "description": "Implementation details: what to build, how, edge cases to handle.",
              "priority": 3
            }
          ]
        }
      ]
    }
  ]
}

PRD must include: Executive Summary, Problem Statement, Goals & Success Metrics, User Personas, Feature Requirements (P0/P1/P2), User Flows, Non-Functional Requirements, Out of Scope, Timeline.

SRD must include: System Overview, Functional Requirements (FR-001 numbered), Non-Functional Requirements, Data Requirements, API Contracts, Integration Points, Error Handling.

Architecture must include: System Architecture, Tech Stack + Justifications, Database Schema, API Design, Infrastructure, Security, Scalability, Data Flow.

Spec Kit must include: Design Specifications, Component Specs, Interaction States, Accessibility, Testing Strategy (unit/integration/e2e), Launch Checklist, Definition of Done.

Tickets: 3–6 epics, each with 3–7 stories, each story with 2–4 tasks. Priority: 1=Urgent 2=High 3=Medium 4=Low. Titles concise. Descriptions actionable.`;

  const msg = await claude.messages.create({
    model: MODEL,
    max_tokens: 8192,
    system,
    messages: [{ role: 'user', content: prompt }],
  });

  let text = msg.content[0].text.trim();

  // Strip markdown code fences if present
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/i, '');

  try {
    return JSON.parse(text);
  } catch {
    // Attempt to extract JSON from within the response
    const match = text.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Claude did not return valid JSON. Try again.');
  }
}

// ── Main Pipeline ────────────────────────────────────────────────────────────

const inFlight = new Set();

async function processPage(page) {
  if (inFlight.has(page.id)) return;
  inFlight.add(page.id);

  const name = page.properties['Project Name']?.title?.[0]?.plain_text || 'Untitled';
  log(`⚙️  Processing: "${name}"`);

  try {
    await notion.pages.update({
      page_id: page.id,
      properties: { Status: { select: { name: '⚙️ Processing' } } },
    });

    // 1 — Read page content
    log('  📖 Reading content…');
    const raw = await getPageContent(page.id);
    if (!raw) throw new Error('Page is empty. Write your braindump before triggering the pipeline.');

    // 2 — Generate docs
    log('  🧠 Generating docs with Claude…');
    const docs = await generateDocs(name, raw);

    // 3 — Create Notion sub-pages
    log('  📄 Creating Notion sub-pages…');
    await createSubPage(page.id, '📋 Product Requirements Document (PRD)', docs.prd, '📋');
    await sleep(400);
    await createSubPage(page.id, '⚙️ Software Requirements Document (SRD)', docs.srd, '⚙️');
    await sleep(400);
    await createSubPage(page.id, '🏗️ Technical Architecture', docs.architecture, '🏗️');
    await sleep(400);
    await createSubPage(page.id, '🎨 Spec Kit', docs.spec_kit, '🎨');
    await sleep(400);

    // 4 — Create Linear issues
    log('  🎯 Creating Linear tickets…');
    const stateId = await getBacklogStateId();
    let totalTickets = 0;
    let firstEpicUrl = null;

    for (const epicData of docs.tickets || []) {
      const epic = await createLinearIssue({
        title: epicData.epic,
        description: epicData.description,
        priority: epicData.priority || 2,
        stateId,
      });
      if (!firstEpicUrl) firstEpicUrl = epic.url;
      totalTickets++;
      log(`    📌 ${epic.identifier} ${epic.title}`);

      for (const story of epicData.stories || []) {
        const s = await createLinearIssue({ title: story.title, description: story.description, priority: story.priority || 2, parentId: epic.id, stateId });
        totalTickets++;
        await sleep(150);

        for (const task of story.tasks || []) {
          await createLinearIssue({ title: task.title, description: task.description, priority: task.priority || 3, parentId: s.id, stateId });
          totalTickets++;
          await sleep(150);
        }
        await sleep(150);
      }
      await sleep(250);
    }

    // 5 — Update original page
    await notion.pages.update({
      page_id: page.id,
      properties: {
        Status:              { select: { name: '✅ Done' } },
        'Linear Team':       { rich_text: [{ text: { content: 'FlatFinderToronto' } }] },
        'Linear Epic URL':   { url: firstEpicUrl },
        'Linear Ticket Count': { number: totalTickets },
        'Processed At':      { date: { start: new Date().toISOString().split('T')[0] } },
      },
    });

    log(`  ✅ Done — ${totalTickets} tickets created → ${firstEpicUrl}`);
  } catch (err) {
    log(`  ❌ Failed: ${err.message}`);
    await notion.pages.update({
      page_id: page.id,
      properties: {
        Status: { select: { name: '❌ Failed' } },
        Notes:  { rich_text: [{ text: { content: `Pipeline error (${new Date().toISOString()}): ${err.message}` } }] },
      },
    }).catch(() => {});
  } finally {
    inFlight.delete(page.id);
  }
}

// ── Poll Loop ────────────────────────────────────────────────────────────────

async function poll() {
  try {
    const { results } = await notion.databases.query({
      database_id: DATABASE_ID,
      filter: { property: 'Status', select: { equals: '🚀 Ready to Process' } },
    });
    if (results.length) log(`📡 ${results.length} page(s) ready`);
    for (const page of results) processPage(page);
  } catch (err) {
    log(`Poll error: ${err.message}`);
  }
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function log(msg)  { console.log(`[${new Date().toTimeString().slice(0,8)}] ${msg}`); }

// ── Boot ─────────────────────────────────────────────────────────────────────

(async () => {
  log('🚀 Product Pipeline Engine started');
  log(`   Database : ${DATABASE_ID}`);
  log(`   Team     : FlatFinderToronto`);
  log(`   Poll     : every ${POLL_MS / 1000}s`);
  log(`   Model    : ${MODEL}`);
  log('');
  await poll();
  setInterval(poll, POLL_MS);
})();
