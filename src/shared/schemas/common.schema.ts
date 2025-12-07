import { z } from 'zod'

/**
 * API 응답 래퍼 스키마
 */
export const ApiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.boolean(),
    data: dataSchema,
    message: z.string().optional(),
    timestamp: z.string().datetime().optional(),
  })

/**
 * 페이지네이션 메타 정보
 */
export const PaginationMetaSchema = z.object({
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  totalCount: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
})

export type PaginationMeta = z.infer<typeof PaginationMetaSchema>

/**
 * 페이지네이션 응답 스키마
 */
export const PaginatedResponseSchema = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    items: z.array(itemSchema),
    meta: PaginationMetaSchema,
  })

/**
 * 에러 응답 스키마
 */
export const ErrorResponseSchema = z.object({
  success: z.literal(false),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.record(z.string(), z.unknown()).optional(),
  }),
})

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>

/**
 * ID 스키마 (공통)
 */
export const IdSchema = z.number().int().positive()

/**
 * UUID 스키마
 */
export const UuidSchema = z.string().uuid()

/**
 * 타임스탬프 스키마
 */
export const TimestampSchema = z.object({
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime().optional(),
})

export type Timestamp = z.infer<typeof TimestampSchema>
