import { z } from 'zod';

export const leadSchema = z.object({
    name: z.string().trim().min(2).max(100),
    phone: z.string().trim().min(7).max(25),
    email: z.string().trim().email().max(254),
    company: z.string().trim().min(2).max(150),
    industry: z.string().trim().min(2).max(100),
    monthly_revenue: z.string().trim().min(1).max(50),
    goal: z.string().trim().min(10).max(2000),
});

export type LeadInput = z.infer<typeof leadSchema>;