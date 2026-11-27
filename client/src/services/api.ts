export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD' | 'MIND_BENDING';

export interface SnippetDTO {
  id: string;
  slug: string;
  title: string;
  code: string;
  authorName: string;
  views: number;
  forksCount: number;
  createdAt: string;
}

export interface ChallengeDTO {
  id: string;
  title: string;
  description: string;
  code: string;
  difficulty: Difficulty;
  upvotes: number;
  solvedCount: number;
  createdAt: string;
  outputCount: number;
  shuffledOutputs: string[];
}

export interface VerifyChallengeResponse {
  correct: boolean;
  expectedOutput: string[];
  submittedOutput: string[];
  firstMismatchIndex: number;
  solvedCount: number;
}

export interface CreateSnippetPayload {
  title: string;
  code: string;
  authorName?: string;
}

export interface CreateChallengePayload {
  title: string;
  description: string;
  code: string;
  expectedOutput: string[];
  difficulty: Difficulty;
}

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detailsMsg =
      Array.isArray(data?.details) && data.details.length > 0
        ? data.details.map((d: { message?: string }) => d.message).filter(Boolean).join('; ')
        : null;
    const message = detailsMsg || data?.error || `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data as T;
}

export const api = {
  createSnippet(payload: CreateSnippetPayload) {
    return requestJson<{ snippet: SnippetDTO; sharePath: string }>('/snippets', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getSnippet(slug: string) {
    return requestJson<{ snippet: SnippetDTO }>(`/snippets/${encodeURIComponent(slug)}`);
  },

  forkSnippet(slug: string, payload?: Partial<CreateSnippetPayload>) {
    return requestJson<{ snippet: SnippetDTO; parentSlug: string; sharePath: string }>(
      `/snippets/${encodeURIComponent(slug)}/fork`,
      {
        method: 'POST',
        body: JSON.stringify(payload ?? {}),
      }
    );
  },

  listChallenges(params?: {
    difficulty?: Difficulty | 'ALL';
    sort?: 'difficulty_asc' | 'difficulty_desc' | 'newest';
    search?: string;
  }) {
    const query = new URLSearchParams();
    if (params?.difficulty && params.difficulty !== 'ALL') {
      query.set('difficulty', params.difficulty);
    }
    if (params?.sort) {
      query.set('sort', params.sort);
    }
    if (params?.search && params.search.trim().length > 0) {
      query.set('search', params.search.trim());
    }
    const qs = query.toString();
    return requestJson<{ challenges: ChallengeDTO[] }>(
      `/challenges${qs ? `?${qs}` : ''}`
    );
  },

  createChallenge(payload: CreateChallengePayload) {
    return requestJson<{ challenge: ChallengeDTO }>('/challenges', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  verifyChallenge(id: string, prediction: string[]) {
    return requestJson<VerifyChallengeResponse>(
      `/challenges/${encodeURIComponent(id)}/verify`,
      {
        method: 'POST',
        body: JSON.stringify({ prediction }),
      }
    );
  },

  upvoteChallenge(id: string) {
    return requestJson<{ challenge: { id: string; upvotes: number } }>(
      `/challenges/${encodeURIComponent(id)}/upvote`,
      {
        method: 'POST',
      }
    );
  },
};
