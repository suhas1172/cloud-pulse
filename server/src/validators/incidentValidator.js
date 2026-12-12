import { z } from 'zod';
import { INCIDENT_STATUSES, SEVERITY_LEVELS } from '../models/Incident.js';

export const createIncidentSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(160, 'Title cannot exceed 160 characters'),
  description: z
    .string({ required_error: 'Description is required' })
    .trim()
    .min(5, 'Description must be at least 5 characters')
    .max(4000, 'Description cannot exceed 4000 characters'),
  serviceName: z
    .string({ required_error: 'Service name is required' })
    .trim()
    .min(2, 'Service name must be at least 2 characters')
    .max(80, 'Service name cannot exceed 80 characters'),
  severity: z.enum(SEVERITY_LEVELS, {
    errorMap: () => ({ message: 'Severity must be Critical, High, Medium, or Low' }),
  }),
  status: z
    .enum(INCIDENT_STATUSES, {
      errorMap: () => ({ message: 'Status must be Open, Investigating, Mitigated, or Resolved' }),
    })
    .optional()
    .default('Open'),
  assignee: z.string().trim().max(80).optional().default('Unassigned'),
  rootCause: z.string().trim().max(2000).optional().default(''),
});

export const updateIncidentSchema = z
  .object({
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160).optional(),
    description: z.string().trim().min(5, 'Description must be at least 5 characters').max(4000).optional(),
    serviceName: z.string().trim().min(2, 'Service name must be at least 2 characters').max(80).optional(),
    severity: z
      .enum(SEVERITY_LEVELS, {
        errorMap: () => ({ message: 'Severity must be Critical, High, Medium, or Low' }),
      })
      .optional(),
    status: z
      .enum(INCIDENT_STATUSES, {
        errorMap: () => ({ message: 'Status must be Open, Investigating, Mitigated, or Resolved' }),
      })
      .optional(),
    assignee: z.string().trim().max(80).optional(),
    rootCause: z.string().trim().max(2000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const listIncidentsQuerySchema = z.object({
  status: z.enum(['All', ...INCIDENT_STATUSES]).optional(),
  severity: z.enum(['All', ...SEVERITY_LEVELS]).optional(),
  serviceName: z.string().trim().optional(),
  search: z.string().trim().optional(),
  sort: z.enum(['newest', 'oldest', 'severity']).optional().default('newest'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
});

export const addNoteSchema = z.object({
  message: z
    .string({ required_error: 'Note message is required' })
    .trim()
    .min(2, 'Note must be at least 2 characters')
    .max(1000, 'Note cannot exceed 1000 characters'),
});
