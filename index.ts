import 'dotenv/config';
import { streamText } from 'ai';

async function main() {
  const result = streamText({
    model: 'openai/gpt-5.4',
    prompt: 'Write a short poem about a Rube Goldberg machine.',
  });

  for await (const chunk of result.textStream) {
    process.stdout.write(chunk);
  }

  const usage = await result.usage;
  console.log('\n\nToken usage:', usage);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
