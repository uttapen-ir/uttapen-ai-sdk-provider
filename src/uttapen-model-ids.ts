// The full, always up-to-date list is available without an API key at
// https://api.uttapen.ir/v1/models. Any model id from that list is accepted.

export type UttapenChatModelId =
  | 'uttapen/tuta'
  | 'uttapen/rivan'
  | 'uttapen/piko'
  | 'openai/gpt-6-sol'
  | 'openai/gpt-6-luna'
  | 'openai/gpt-5.4'
  | 'openai/gpt-5-mini'
  | 'anthropic/claude-opus-5.5'
  | 'anthropic/claude-sonnet-5.5'
  | 'google/gemini-3.1-pro-preview'
  | 'google/gemini-3.8-flash'
  | 'deepseek/deepseek-v4-pro'
  | 'deepseek/deepseek-v4.1-flash'
  | 'x-ai/grok-4.7'
  | 'qwen/qwen3.8-max-prime'
  | 'meta-llama/llama-4-maverick'
  | 'mistralai/mistral-large-4-0'
  | (string & {});

export type UttapenCompletionModelId = string & {};

export type UttapenEmbeddingModelId =
  | 'openai/text-embedding-3-small'
  | 'openai/text-embedding-3-large'
  | 'google/gemini-embedding-2'
  | 'baai/bge-m3'
  | (string & {});

export type UttapenImageModelId =
  | 'openai/gpt-image-2'
  | 'black-forest-labs/flux.2-pro'
  | 'qwen/qwen-image-3'
  | (string & {});
