import { z } from "zod";

const GitHubOwnerSchema = z.object({
  login: z.string().min(1),
});

export const GitHubSearchRepositoryItemSchema = z.object({
  id: z.number().int().nonnegative(),
  name: z.string().min(1),
  full_name: z.string().min(1),
  owner: GitHubOwnerSchema,
});

export const GitHubSearchRepositoriesResponseSchema = z.object({
  total_count: z.number().int().nonnegative().optional(),
  incomplete_results: z.boolean().optional(),
  items: z.array(GitHubSearchRepositoryItemSchema),
});

export const GitHubRepositorySchema = z.object({
  id: z.number().int().nonnegative(),
  name: z.string().min(1),
  full_name: z.string().min(1),
  owner: GitHubOwnerSchema,
  html_url: z.string().url(),
  description: z.string().nullable().optional(),
  language: z.string().nullable().optional(),
  topics: z.array(z.string()).optional().default([]),
  default_branch: z.string().min(1),
  stargazers_count: z.number().int().nonnegative(),
  forks_count: z.number().int().nonnegative(),
  open_issues_count: z.number().int().nonnegative(),
  watchers_count: z.number().int().nonnegative(),
  subscribers_count: z.number().int().nonnegative().nullable().optional(),
  size: z.number().int().nonnegative(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  pushed_at: z.string().datetime().nullable().optional(),
  archived: z.boolean(),
  fork: z.boolean(),
});
