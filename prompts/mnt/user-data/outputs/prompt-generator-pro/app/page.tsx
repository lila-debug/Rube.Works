'use client';

import { useState } from 'react';

interface PromptResult {
  prompt: string;
  mcpServers: string[];
  skills: string[];
  templates: string[];
  category: string;
}

export default function Home() {
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('general');
  const [includeTemplates, setIncludeTemplates] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PromptResult | null>(null);
  const [error, setError] = useState('');

  const categories = [
    'general',
    'coding',
    'data-analysis',
    'content-writing',
    'research',
    'creative',
    'technical-docs'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description,
          category,
          includeTemplates
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Request failed');
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen p-8 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 text-gray-900 dark:text-white">
            Prompt Generator Pro
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Transform natural language into professional AI prompts
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="description" className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-200">
                What kind of agent do you want to create?
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Example: Create an agent that analyzes customer feedback and identifies sentiment patterns..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                rows={4}
                required
                minLength={10}
                maxLength={5000}
              />
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {description.length}/5000 characters
              </div>
            </div>

            <div>
              <label htmlFor="category" className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-200">
                Category (Optional)
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center">
              <input
                id="templates"
                type="checkbox"
                checked={includeTemplates}
                onChange={(e) => setIncludeTemplates(e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="templates" className="ml-2 text-sm text-gray-700 dark:text-gray-200">
                Include relevant prompt templates
              </label>
            </div>

            <button
              type="submit"
              disabled={loading || description.length < 10}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors"
            >
              {loading ? 'Generating...' : 'Generate Prompt'}
            </button>
          </form>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
            <p className="text-red-800 dark:text-red-200">{error}</p>
          </div>
        )}

        {result && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
                Generated Prompt
              </h2>
              <pre className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg overflow-x-auto whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200">
                {result.prompt}
              </pre>
              <button
                onClick={() => navigator.clipboard.writeText(result.prompt)}
                className="mt-4 px-4 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg text-sm font-medium transition-colors"
              >
                Copy Prompt
              </button>
            </div>

            {result.mcpServers.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">
                  Recommended MCP Servers
                </h3>
                <ul className="space-y-2">
                  {result.mcpServers.map((server, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-blue-600 dark:text-blue-400 mr-2">•</span>
                      <span className="text-gray-700 dark:text-gray-300">{server}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.skills.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">
                  Recommended Skills
                </h3>
                <ul className="space-y-2">
                  {result.skills.map((skill, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-green-600 dark:text-green-400 mr-2">•</span>
                      <span className="text-gray-700 dark:text-gray-300">{skill}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.templates.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">
                  Relevant Templates
                </h3>
                <div className="space-y-3">
                  {result.templates.map((template, index) => (
                    <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-3">
                      <pre className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                        {template}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
