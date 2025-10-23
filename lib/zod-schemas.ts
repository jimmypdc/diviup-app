import { z } from "zod";

export const ExpenseInput = z.object({
  familyId: z.string().cuid(),
  date: z.coerce.date(),
  category: z.enum(["medical","school","childcare","activities","travel","misc"]),
  amount: z.coerce.number().positive(),
  notes: z.string().max(2000).optional(),
  receiptKeys: z.array(z.string()).default([]),
});

export const MessageInput = z.object({
  threadId: z.string().cuid(),
  body: z.string().min(1).max(8000),
  enableToneCheck: z.boolean().default(true),
});

export const CalendarEventInput = z.object({
  familyId: z.string().cuid(),
  title: z.string().min(1),
  type: z.string(),
  startAt: z.coerce.date(),
  endAt: z.coerce.date(),
  rrule: z.string().optional(),
  location: z.string().optional(),
  notes: z.string().optional(),
});
