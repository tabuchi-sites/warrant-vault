import { z } from "zod";

export const itemFormSchema = z.object({
  group_id: z.string().uuid("Selecione um grupo válido"),
  name: z
    .string()
    .trim()
    .min(2, "Informe o nome do produto (mínimo 2 caracteres)")
    .max(120, "Nome muito longo"),
  brand_model: z.string().trim().max(120, "Marca/modelo muito longo").optional(),
  category: z.enum(["electronics", "appliances", "vehicles", "other"]),
  purchase_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data de compra válida"),
  warranty_months: z
    .number()
    .int("A garantia deve ser um número inteiro de meses")
    .min(0, "Garantia não pode ser negativa")
    .max(600, "Garantia máxima de 600 meses"),
  price_paid: z
    .number()
    .min(0, "O valor pago não pode ser negativo")
    .nullable()
    .optional(),
  maintenance_interval_months: z
    .number()
    .int("O intervalo deve ser um número inteiro de meses")
    .min(1, "Intervalo mínimo de 1 mês")
    .max(120, "Intervalo máximo de 120 meses")
    .nullable()
    .optional(),
  notes: z.string().trim().max(1000, "Observações muito longas").optional(),
});

export type ItemFormInput = z.infer<typeof itemFormSchema>;

export const maintenanceFormSchema = z.object({
  performed_at: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida"),
  title: z
    .string()
    .trim()
    .min(2, "Descreva a manutenção realizada")
    .max(150, "Título muito longo"),
  notes: z.string().trim().max(1000, "Notas muito longas").optional(),
  cost: z
    .number()
    .min(0, "O custo não pode ser negativo")
    .nullable()
    .optional(),
});

export type MaintenanceFormInput = z.infer<typeof maintenanceFormSchema>;

export const groupFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "O nome do grupo deve ter pelo menos 2 caracteres")
    .max(80, "Nome muito longo"),
  description: z.string().trim().max(240, "Descrição muito longa").optional(),
});

export type GroupFormInput = z.infer<typeof groupFormSchema>;
