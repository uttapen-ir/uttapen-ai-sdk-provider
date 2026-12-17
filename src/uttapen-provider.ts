import {
  OpenAICompatibleChatLanguageModel,
  OpenAICompatibleCompletionLanguageModel,
  OpenAICompatibleEmbeddingModel,
  OpenAICompatibleImageModel,
  type ProviderErrorStructure,
} from '@ai-sdk/openai-compatible';
import type {
  EmbeddingModelV4,
  ImageModelV4,
  LanguageModelV4,
  ProviderV4,
} from '@ai-sdk/provider';
import {
  loadApiKey,
  withoutTrailingSlash,
  withUserAgentSuffix,
  type FetchFunction,
} from '@ai-sdk/provider-utils';
import type {
  UttapenChatModelId,
  UttapenCompletionModelId,
  UttapenEmbeddingModelId,
  UttapenImageModelId,
} from './uttapen-model-ids';
import { VERSION } from './version';

export interface UttapenErrorData {
  error: {
    message: string;
    type?: string | null;
    code?: string | number | null;
    param?: unknown;
  };
}

export interface UttapenProviderSettings {
  /**
   * Uttapen API key. Default value is taken from the `UTTAPEN_API_KEY`
   * environment variable.
   */
  apiKey?: string;
  /**
   * Base URL for the API calls. Defaults to `https://api.uttapen.ir/v1`.
   */
  baseURL?: string;
  /**
   * Custom headers to include in the requests.
   */
  headers?: Record<string, string>;
  /**
   * Custom fetch implementation. You can use it as a middleware to intercept
   * requests, or to provide a custom fetch implementation for e.g. testing.
   */
  fetch?: FetchFunction;
}

export interface UttapenProvider extends ProviderV4 {
  /**
   * Creates a chat model for text generation.
   */
  (modelId: UttapenChatModelId): LanguageModelV4;

  /**
   * Creates a chat model for text generation.
   */
  chatModel(modelId: UttapenChatModelId): LanguageModelV4;

  /**
   * Creates a chat model for text generation.
   */
  languageModel(modelId: UttapenChatModelId): LanguageModelV4;

  /**
   * Creates a completion model for text generation.
   */
  completionModel(modelId: UttapenCompletionModelId): LanguageModelV4;

  /**
   * Creates an embedding model.
   */
  embeddingModel(modelId: UttapenEmbeddingModelId): EmbeddingModelV4;

  /**
   * @deprecated Use `embeddingModel` instead.
   */
  textEmbeddingModel(modelId: UttapenEmbeddingModelId): EmbeddingModelV4;

  /**
   * Creates a model for image generation.
   */
  image(modelId: UttapenImageModelId): ImageModelV4;

  /**
   * Creates a model for image generation.
   */
  imageModel(modelId: UttapenImageModelId): ImageModelV4;
}

const defaultBaseURL = 'https://api.uttapen.ir/v1';

const uttapenErrorStructure: ProviderErrorStructure<UttapenErrorData> = {
  errorSchema: {
    '~standard': {
      version: 1,
      vendor: 'uttapen',
      validate: value => {
        const error = (value as { error?: { message?: unknown } } | null)
          ?.error;
        return typeof error === 'object' &&
          error !== null &&
          typeof error.message === 'string'
          ? { value: value as UttapenErrorData }
          : { issues: [{ message: 'Invalid Uttapen error response' }] };
      },
    },
  } as ProviderErrorStructure<UttapenErrorData>['errorSchema'],
  errorToMessage: data => data.error.message,
};

/**
 * Create a Uttapen provider instance.
 */
export function createUttapen(
  options: UttapenProviderSettings = {},
): UttapenProvider {
  const baseURL = withoutTrailingSlash(options.baseURL) ?? defaultBaseURL;

  const getHeaders = () =>
    withUserAgentSuffix(
      {
        Authorization: `Bearer ${loadApiKey({
          apiKey: options.apiKey,
          environmentVariableName: 'UTTAPEN_API_KEY',
          description: 'Uttapen API key',
        })}`,
        ...options.headers,
      },
      `uttapen-ai-sdk-provider/${VERSION}`,
    );

  const getCommonModelConfig = (modelType: string) => ({
    provider: `uttapen.${modelType}`,
    url: ({ path }: { path: string }) => `${baseURL}${path}`,
    headers: getHeaders,
    fetch: options.fetch,
    errorStructure: uttapenErrorStructure,
  });

  const createChatModel = (modelId: UttapenChatModelId) =>
    new OpenAICompatibleChatLanguageModel(modelId, {
      ...getCommonModelConfig('chat'),
      includeUsage: true,
      supportsStructuredOutputs: true,
    });

  const createCompletionModel = (modelId: UttapenCompletionModelId) =>
    new OpenAICompatibleCompletionLanguageModel(modelId, {
      ...getCommonModelConfig('completion'),
      includeUsage: true,
    });

  const createEmbeddingModel = (modelId: UttapenEmbeddingModelId) =>
    new OpenAICompatibleEmbeddingModel(modelId, {
      ...getCommonModelConfig('embedding'),
    });

  const createImageModel = (modelId: UttapenImageModelId) =>
    new OpenAICompatibleImageModel(modelId, {
      ...getCommonModelConfig('image'),
    });

  const provider = (modelId: UttapenChatModelId) => createChatModel(modelId);

  provider.specificationVersion = 'v4' as const;
  provider.chatModel = createChatModel;
  provider.languageModel = createChatModel;
  provider.completionModel = createCompletionModel;
  provider.embeddingModel = createEmbeddingModel;
  provider.textEmbeddingModel = createEmbeddingModel;
  provider.image = createImageModel;
  provider.imageModel = createImageModel;

  return provider;
}

/**
 * Default Uttapen provider instance. Reads the API key from the
 * `UTTAPEN_API_KEY` environment variable.
 */
export const uttapen = createUttapen();
