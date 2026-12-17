# Uttapen Provider for the Vercel AI SDK

The [Uttapen](https://uttapen.ir/en) provider for the [AI SDK](https://ai-sdk.dev/docs).

Uttapen is an OpenAI-compatible gateway to 400+ models from OpenAI, Anthropic, Google, DeepSeek and more, with one API key and a prepaid wallet.

- Chat models with streaming, tool calling, image input, structured output and reasoning
- Embedding models
- Image generation models
- Uttapen's own router models: `uttapen/tuta`, `uttapen/rivan` and `uttapen/piko`

## Setup

```bash
npm install uttapen-ai-sdk-provider ai
```

Requires AI SDK 7 (`ai@^7`).

Create an API key in your [Uttapen dashboard](https://uttapen.ir/en) and set it as an environment variable:

```bash
UTTAPEN_API_KEY=sk-up-...
```

## Provider Instance

You can import the default provider instance `uttapen`:

```ts
import { uttapen } from 'uttapen-ai-sdk-provider';
```

If you need a customized setup, use `createUttapen`:

```ts
import { createUttapen } from 'uttapen-ai-sdk-provider';

const uttapen = createUttapen({
  apiKey: process.env.UTTAPEN_API_KEY,
});
```

| Setting   | Type                     | Description                                                             |
| --------- | ------------------------ | ----------------------------------------------------------------------- |
| `apiKey`  | `string`                 | API key sent in the `Authorization` header. Defaults to `UTTAPEN_API_KEY`. |
| `baseURL` | `string`                 | URL prefix for API calls. Defaults to `https://api.uttapen.ir/v1`.      |
| `headers` | `Record<string, string>` | Custom headers to include in the requests.                              |
| `fetch`   | `FetchFunction`          | Custom `fetch` implementation, e.g. for testing or as middleware.       |

## Usage

### Generate text

```ts
import { uttapen } from 'uttapen-ai-sdk-provider';
import { generateText } from 'ai';

const { text } = await generateText({
  model: uttapen('uttapen/tuta'),
  prompt: 'Write a vegetarian lasagna recipe for 4 people.',
});
```

### Stream text

```ts
import { uttapen } from 'uttapen-ai-sdk-provider';
import { streamText } from 'ai';

const result = streamText({
  model: uttapen('anthropic/claude-sonnet-5.5'),
  prompt: 'Explain how a hash map works.',
});

for await (const delta of result.textStream) {
  process.stdout.write(delta);
}
```

### Tool calling

```ts
import { uttapen } from 'uttapen-ai-sdk-provider';
import { generateText, tool } from 'ai';
import { z } from 'zod';

const { text } = await generateText({
  model: uttapen('openai/gpt-5.4'),
  tools: {
    weather: tool({
      description: 'Get the weather in a location',
      inputSchema: z.object({ location: z.string() }),
      execute: async ({ location }) => ({ location, temperature: 21 }),
    }),
  },
  prompt: 'What is the weather in Berlin?',
});
```

### Structured output

```ts
import { uttapen } from 'uttapen-ai-sdk-provider';
import { generateText, Output } from 'ai';
import { z } from 'zod';

const { output } = await generateText({
  model: uttapen('google/gemini-3.8-flash'),
  output: Output.object({
    schema: z.object({
      name: z.string(),
      ingredients: z.array(z.string()),
    }),
  }),
  prompt: 'Generate a lasagna recipe.',
});
```

### Embeddings

```ts
import { uttapen } from 'uttapen-ai-sdk-provider';
import { embed } from 'ai';

const { embedding } = await embed({
  model: uttapen.embeddingModel('openai/text-embedding-3-small'),
  value: 'sunny day at the beach',
});
```

### Image generation

```ts
import { uttapen } from 'uttapen-ai-sdk-provider';
import { generateImage } from 'ai';

const { image } = await generateImage({
  model: uttapen.imageModel('openai/gpt-image-2'),
  prompt: 'A lighthouse on a cliff at sunset',
});
```

## Models

Any model id from the public catalog works. The catalog needs no API key:

```bash
curl https://api.uttapen.ir/v1/models
```

Model ids use the `vendor/model` form, for example `openai/gpt-5.4`, `anthropic/claude-sonnet-5.5` or `google/gemini-3.8-flash`. The `uttapen/tuta`, `uttapen/rivan` and `uttapen/piko` models are routers: you pick a tier and the service selects the underlying model per request.

## Documentation

- [Uttapen documentation](https://uttapen.ir/en/docs)
- [AI SDK documentation](https://ai-sdk.dev/docs)

## License

MIT
