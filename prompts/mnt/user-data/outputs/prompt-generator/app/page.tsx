'use client';

import { useState } from 'react';

export default function Home() {
  const [task, setTask] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult('');

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Request failed');
      }

      setResult(data.result);
    } catch (err: any) {
      setError(err.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  const charCount = task.length;
  const maxChars = 2000;
  const isNearLimit = charCount > maxChars * 0.8;
  const isOverLimit = charCount > maxChars;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Prompt Generator
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Describe what you want to accomplish in plain English
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Get an optimized prompt with automatic MCP server and skill recommendations
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <label htmlFor="task" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              What do you want to accomplish?
            </label>
            <textarea
              id="task"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              className="w-full h-40 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white resize-none"
              placeholder="Example: Create a weekly report summarizing sales data from our Stripe account and send it to the team via email"
              disabled={loading}
              required
            />
            <div className="flex justify-between items-center mt-2">
              <span 
                className={`text-sm ${
                  isOverLimit 
                    ? 'text-red-600 dark:text-red-400 font-semibold' 
                    : isNearLimit 
                    ? 'text-yellow-600 dark:text-yellow-400' 
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                {charCount} / {maxChars} characters
              </span>
              <button
                type="submit"
                disabled={loading || isOverLimit || charCount < 10}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Generating...' : 'Generate Prompt'}
              </button>
            </div>
          </div>
        </form>

        {/* Error Display */}
        {error && (
          <div className="mb-8 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
                  Error
                </h3>
                <p className="mt-1 text-sm text-red-700 dark:text-red-300">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            <div className="flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-600 dark:text-gray-300">Analyzing your task and generating optimized prompt...</p>
            </div>
          </div>
        )}

        {/* Result Display */}
        {result && !loading && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Generated Prompt
              </h2>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(result);
                  alert('Copied to clipboard!');
                }}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm"
              >
                Copy All
              </button>
            </div>
            <div className="prose dark:prose-invert max-w-none">
              <pre className="whitespace-pre-wrap text-sm bg-gray-50 dark:bg-gray-900 p-4 rounded-lg overflow-x-auto border border-gray-200 dark:border-gray-700">
                {result}
              </pre>
            </div>
          </div>
        )}

        {/* Examples */}
        {!result && !loading && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Example Tasks
            </h3>
            <div className="space-y-3">
              <button
                onClick={() => setTask("Write a professional email to investors updating them on Q1 progress")}
                className="w-full text-left px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <p className="text-sm font-medium text-gray-900 dark:text-white">Email to investors</p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Professional update with progress metrics</p>
              </button>
              <button
                onClick={() => setTask("Create a pitch deck for a new SaaS product targeting small businesses")}
                className="w-full text-left px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <p className="text-sm font-medium text-gray-900 dark:text-white">Pitch deck creation</p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Presentation with market analysis and financials</p>
              </button>
              <button
                onClick={() => setTask("Analyze sales data from last quarter and create visualizations showing trends")}
                className="w-full text-left px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <p className="text-sm font-medium text-gray-900 dark:text-white">Data analysis</p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Trend analysis with charts and insights</p>
              </button>
              <button
                onClick={() => setTask("Build a landing page for an AI-powered recipe app with email signup")}
                className="w-full text-left px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <p className="text-sm font-medium text-gray-900 dark:text-white">Web development</p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Full-stack landing page with user signup</p>
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-600 dark:text-gray-400">
          <p>Powered by Claude AI • Standalone microservice • No data stored</p>
        </div>
      </div>
    </div>
  );
}
