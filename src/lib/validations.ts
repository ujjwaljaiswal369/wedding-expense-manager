import { z } from "zod";

// ---------------------------------------------------------------------------
// Expense categories
// ---------------------------------------------------------------------------

export const EXPENSE_CATEGORIES = [
  "Food",
  "Venue",
  "Decoration",
  "Photography",
  "Music",
  "Attire",
  "Transportation",
  "Gifts",
  "Jewelry",
  "Mehendi",
  "Pandit",
  "Catering",
  "Other",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

// ---------------------------------------------------------------------------
// Reusable field schemas
// ---------------------------------------------------------------------------

const nameField = z
  .string()
  .min(1, "Name is required")
  .max(100, "Name must be at most 100 characters");

const titleField = z
  .string()
  .min(1, "Title is required")
  .max(200, "Title must be at most 200 characters");

const amountField = z
  .number({ error: "Amount must be a number" })
  .min(0.01, "Amount must be at least 0.01");

const categoryField = z.enum(EXPENSE_CATEGORIES, {
  error: `Category must be one of: ${EXPENSE_CATEGORIES.join(", ")}`,
});

const dateField = z
  .string()
  .min(1, "Date is required")
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format");

const paidByField = z
  .string()
  .min(1, "Paid by is required")
  .max(100, "Paid by must be at most 100 characters");

const codeField = z
  .string()
  .min(1, "Wedding code is required")
  .max(20, "Code must be at most 20 characters");

const emailField = z
  .string()
  .min(1, "Email is required")
  .max(255, "Email must be at most 255 characters")
  .email("Invalid email address");

const passwordField = z
  .string()
  .min(6, "Password must be at least 6 characters")
  .max(128, "Password must be at most 128 characters");

// ---------------------------------------------------------------------------
// API schemas
// ---------------------------------------------------------------------------

/** POST /api/weddings */
export const createWeddingSchema = z.object({
  name: nameField,
  createdBy: nameField,
});

/** POST /api/weddings/join */
export const joinWeddingSchema = z.object({
  code: codeField,
});

/** PUT /api/weddings/[weddingId] */
export const updateWeddingSchema = z.object({
  name: nameField.optional(),
  budget: z
    .number({ error: "Budget must be a number" })
    .min(0, "Budget must be non-negative")
    .optional(),
});

/** GET /api/weddings/[weddingId]/expenses — pagination query params */
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1, "Page must be at least 1").default(1),
  limit: z
    .coerce
    .number()
    .int()
    .min(1, "Limit must be at least 1")
    .max(100, "Limit must be at most 100")
    .default(20),
});

/** POST /api/weddings/[weddingId]/expenses */
export const createExpenseSchema = z.object({
  title: titleField,
  amount: amountField,
  category: categoryField,
  paidBy: paidByField,
  date: dateField,
});

/** PUT /api/expenses/[id] */
export const updateExpenseSchema = z.object({
  title: titleField.optional(),
  amount: amountField.optional(),
  category: categoryField.optional(),
  paidBy: paidByField.optional(),
  date: dateField.optional(),
});

/** Individual pending change inside syncSchema */
const pendingChangeSchema = z.object({
  type: z.enum(["create", "update", "delete"], {
    error: "Type must be one of: create, update, delete",
  }),
  data: z.object({
    id: z.string().optional(),
    title: titleField.optional(),
    amount: amountField.optional(),
    category: categoryField.optional(),
    date: dateField.optional(),
    paidBy: paidByField.optional(),
    weddingId: z.string().optional(),
  }),
});

/** POST /api/sync */
export const syncSchema = z.object({
  weddingId: z.string().min(1, "Wedding ID is required"),
  pendingChanges: z
    .array(pendingChangeSchema)
    .min(0)
    .max(500, "Cannot sync more than 500 changes at once"),
});

/** POST /api/auth/register */
export const registerSchema = z.object({
  name: nameField,
  email: emailField,
  password: passwordField,
});

/** POST /api/auth/login */
export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required"),
});

// ---------------------------------------------------------------------------
// Inferred types from schemas
// ---------------------------------------------------------------------------

export type CreateWeddingInput = z.infer<typeof createWeddingSchema>;
export type JoinWeddingInput = z.infer<typeof joinWeddingSchema>;
export type UpdateWeddingInput = z.infer<typeof updateWeddingSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
export type SyncInput = z.infer<typeof syncSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

// ---------------------------------------------------------------------------
// ValidationError — custom error with field-level detail
// ---------------------------------------------------------------------------

export class ValidationError extends Error {
  fields: Record<string, string>;

  constructor(message: string, fields: Record<string, string> = {}) {
    super(message);
    this.name = "ValidationError";
    this.fields = fields;
  }
}

// ---------------------------------------------------------------------------
// validateInput helper
// ---------------------------------------------------------------------------

/**
 * Validates `data` against the provided Zod schema.
 *
 * - On success: returns the parsed & typed data.
 * - On failure: throws a `ValidationError` with a combined message and a
 *   `fields` map keyed by field path → error message.
 */
export function validateInput<T>(schema: z.ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);

  if (result.success) {
    return result.data;
  }

  const fields: Record<string, string> = {};
  const messages: string[] = [];

  for (const issue of result.error.issues) {
    const path = issue.path.join(".");
    const key = path || "_root";
    // Keep only the first error per field
    if (!fields[key]) {
      fields[key] = issue.message;
      messages.push(path ? `${path}: ${issue.message}` : issue.message);
    }
  }

  throw new ValidationError(
    messages.length > 0 ? messages.join("; ") : "Validation failed",
    fields,
  );
}
