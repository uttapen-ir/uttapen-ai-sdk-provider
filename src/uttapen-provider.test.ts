import { generateText, embed, streamText } from 'ai';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createUttapen, uttapen } from './index';

function jsonFetch(body: unknown, status = 200) {
  return vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => {
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json' },
    });
  });
}

const chatResponse = {
  id: 'chatcmpl-1',
  object: 'chat.completion',
  created: 1,
  model: 'uttapen/tuta',
  choices: [
    {
      index: 0,
      message: { role: 'assistant', content: 'Hello!' },
      finish_reason: 'stop',
    },
  ],
  usage: { prompt_tokens: 3, completion_tokens: 2, total_tokens: 5 },
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('createUttapen', () => {
  it('exposes a v4 provider with all model factories', () => {
    const provider = createUttapen({ apiKey: 'sk-up-test' });
    expect(provider.specificationVersion).toBe('v4');
    expect(provider('uttapen/tuta').provider).toBe('uttapen.chat');
    expect(provider.chatModel('uttapen/tuta').modelId).toBe('uttapen/tuta');
    expect(provider.languageModel('uttapen/piko').provider).toBe(
      'uttapen.chat',
    );
    expect(provider.completionModel('x').provider).toBe('uttapen.completion');
    expect(provider.embeddingModel('x').provider).toBe('uttapen.embedding');
    expect(provider.imageModel('x').provider).toBe('uttapen.image');
    expect(uttapen.specificationVersion).toBe('v4');
  });

  it('calls the default base URL with a bearer token', async () => {
    const fetch = jsonFetch(chatResponse);
    const provider = createUttapen({ apiKey: 'sk-up-test', fetch });

    const { text, usage } = await generateText({
      model: provider('uttapen/tuta'),
      prompt: 'Hi',
    });

    expect(text).toBe('Hello!');
    expect(usage.inputTokens).toBe(3);
    const [url, init] = fetch.mock.calls[0];
    expect(String(url)).toBe('https://api.uttapen.ir/v1/chat/completions');
    const headers = new Headers(init?.headers);
    expect(headers.get('authorization')).toBe('Bearer sk-up-test');
    expect(JSON.parse(String(init?.body)).model).toBe('uttapen/tuta');
  });

  it('reads the API key from UTTAPEN_API_KEY', async () => {
    vi.stubEnv('UTTAPEN_API_KEY', 'sk-up-env');
    const fetch = jsonFetch(chatResponse);
    const provider = createUttapen({ fetch });
    await generateText({ model: provider('uttapen/piko'), prompt: 'Hi' });
    const headers = new Headers(fetch.mock.calls[0][1]?.headers);
    expect(headers.get('authorization')).toBe('Bearer sk-up-env');
  });

  it('supports a custom base URL and headers', async () => {
    const fetch = jsonFetch(chatResponse);
    const provider = createUttapen({
      apiKey: 'k',
      baseURL: 'https://proxy.example.com/v1/',
      headers: { 'x-test': '1' },
      fetch,
    });
    await generateText({ model: provider('uttapen/rivan'), prompt: 'Hi' });
    const [url, init] = fetch.mock.calls[0];
    expect(String(url)).toBe('https://proxy.example.com/v1/chat/completions');
    expect(new Headers(init?.headers).get('x-test')).toBe('1');
  });

  it('surfaces API error messages', async () => {
    const fetch = jsonFetch(
      {
        error: {
          message: 'Invalid API key',
          type: 'invalid_api_key',
          code: 'invalid_api_key',
          param: null,
        },
      },
      401,
    );
    const provider = createUttapen({ apiKey: 'bad', fetch });
    await expect(
      generateText({
        model: provider('uttapen/tuta'),
        prompt: 'Hi',
        maxRetries: 0,
      }),
    ).rejects.toThrow('Invalid API key');
  });

  it('streams text', async () => {
    const chunks = [
      { choices: [{ index: 0, delta: { role: 'assistant', content: 'Hel' } }] },
      { choices: [{ index: 0, delta: { content: 'lo' } }] },
      { choices: [{ index: 0, delta: {}, finish_reason: 'stop' }] },
    ];
    const body =
      chunks
        .map(c => `data: ${JSON.stringify({ id: 'c', model: 'm', ...c })}\n\n`)
        .join('') + 'data: [DONE]\n\n';
    const fetch = vi.fn(
      async () =>
        new Response(body, {
          status: 200,
          headers: { 'content-type': 'text/event-stream' },
        }),
    );
    const provider = createUttapen({ apiKey: 'k', fetch });
    const result = streamText({ model: provider('uttapen/tuta'), prompt: 'Hi' });
    let text = '';
    for await (const delta of result.textStream) text += delta;
    expect(text).toBe('Hello');
  });

  it('creates embeddings', async () => {
    const fetch = jsonFetch({
      object: 'list',
      data: [{ object: 'embedding', index: 0, embedding: [0.1, 0.2] }],
      usage: { prompt_tokens: 1, total_tokens: 1 },
    });
    const provider = createUttapen({ apiKey: 'k', fetch });
    const { embedding } = await embed({
      model: provider.embeddingModel('openai/text-embedding-3-small'),
      value: 'hello',
    });
    expect(embedding).toEqual([0.1, 0.2]);
    expect(String(fetch.mock.calls[0][0])).toBe(
      'https://api.uttapen.ir/v1/embeddings',
    );
  });
});
