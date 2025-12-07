import { z } from 'zod'

/**
 * Korean JSON API Post 스키마
 * https://koreanjson.com/posts
 */
export const PostSchema = z.object({
  id: z.number(),
  title: z.string(),
  content: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  UserId: z.number(),
})

export const PostsListSchema = z.array(PostSchema)

export type Post = z.infer<typeof PostSchema>
export type PostsList = z.infer<typeof PostsListSchema>
