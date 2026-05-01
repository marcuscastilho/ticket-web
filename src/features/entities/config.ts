import { notFound } from "next/navigation"
import { z } from "zod"
import {
  canDeactivate,
  canManageCatalog,
  canManageUsers,
  canSyncEntities,
} from "@/lib/permissions"
import {
  applyInputMask,
  isValidCnpj,
  isValidPhone,
  normalizeCnpj,
  normalizeEmail,
  normalizeOptionalText,
  normalizePhone,
  type FieldMask,
} from "@/lib/form-utils"
import type { EntityFormData, Role } from "@/types/entities"

export type FieldType =
  | "text"
  | "email"
  | "number"
  | "checkbox"
  | "select"
  | "password"

export type EntityFieldConfig = {
  name: string
  label: string
  type?: FieldType
  options?: Array<{ label: string; value: string }>
  required?: boolean | "create"
  mask?: FieldMask
}

export type EntityConfig = {
  resource: string
  title: string
  eyebrow: string
  description: string
  supportsSync?: boolean
  canAccess: (role: Role) => boolean
  canDelete: (role: Role) => boolean
  fields: EntityFieldConfig[]
  columns: Array<{ key: string; label: string }>
}

const roleOptions = [
  { label: "Empresa", value: "COMPANY" },
  { label: "Técnico", value: "TECHNICIAN" },
]

const priorityOptions = [
  { label: "Normal", value: "NORMAL" },
  { label: "Alta", value: "HIGH" },
  { label: "Crítica", value: "CRITICAL" },
]

const configs: Record<string, EntityConfig> = {
  users: {
    resource: "users",
    title: "Usuários",
    eyebrow: "Administração",
    description: "Perfis de acesso, papéis e controle de ativação.",
    canAccess: canManageUsers,
    canDelete: canDeactivate,
    fields: [
      { name: "name", label: "Nome", required: true },
      { name: "email", label: "E-mail", type: "email", required: true },
      { name: "password", label: "Senha", type: "password", required: "create" },
      {
        name: "role",
        label: "Perfil",
        type: "select",
        options: roleOptions,
        required: true,
      },
      { name: "cnpj", label: "CNPJ", mask: "cnpj" },
      { name: "companyId", label: "Empresa ID", type: "number" },
      { name: "active", label: "Ativo", type: "checkbox" },
    ],
    columns: [
      { key: "name", label: "Nome" },
      { key: "email", label: "E-mail" },
      { key: "role", label: "Perfil" },
      { key: "companyId", label: "Empresa ID" },
      { key: "active", label: "Status" },
    ],
  },
  "ticket-types": {
    resource: "ticket-types",
    title: "Tipos de chamado",
    eyebrow: "Configuração",
    description: "Categorias que alimentam os tickets e sua prioridade padrão.",
    canAccess: canManageCatalog,
    canDelete: canDeactivate,
    fields: [
      { name: "name", label: "Nome", required: true },
      {
        name: "priority",
        label: "Prioridade",
        type: "select",
        options: priorityOptions,
        required: true,
      },
    ],
    columns: [
      { key: "name", label: "Nome" },
      { key: "priority", label: "Prioridade" },
      { key: "active", label: "Status" },
    ],
  },
  tags: {
    resource: "tags",
    title: "Tags",
    eyebrow: "Configuração",
    description: "Marcadores usados para triagem e organização dos tickets.",
    canAccess: canManageCatalog,
    canDelete: canDeactivate,
    fields: [{ name: "name", label: "Nome", required: true }],
    columns: [
      { key: "name", label: "Nome" },
      { key: "active", label: "Status" },
    ],
  },
}

function isFieldRequired(field: EntityFieldConfig, mode: "create" | "edit") {
  return field.required === true || field.required === mode
}

function buildTrimmedStringSchema() {
  return z.string().trim()
}

function buildRequiredStringSchema(label: string) {
  return buildTrimmedStringSchema().pipe(
    z.string().min(1, { error: `Informe ${label.toLowerCase()}.` })
  )
}

function buildOptionalFieldSchema(schema: z.ZodType<string, string>) {
  return buildTrimmedStringSchema().pipe(z.union([z.literal(""), schema]))
}

function buildTextFieldSchema(field: EntityFieldConfig, mode: "create" | "edit") {
  return isFieldRequired(field, mode)
    ? buildRequiredStringSchema(field.label)
    : buildTrimmedStringSchema()
}

function buildEmailFieldSchema(field: EntityFieldConfig, mode: "create" | "edit") {
  const emailSchema = z.email({ error: "Informe um e-mail valido." })

  return isFieldRequired(field, mode)
    ? buildRequiredStringSchema(field.label).pipe(emailSchema)
    : buildOptionalFieldSchema(emailSchema)
}

function buildMaskedFieldSchema(field: EntityFieldConfig, mode: "create" | "edit") {
  const validator =
    field.mask === "cnpj"
      ? z
          .string()
          .refine(isValidCnpj, { error: "Informe um CNPJ valido." })
      : z
          .string()
          .refine(isValidPhone, { error: "Informe um telefone valido." })

  return isFieldRequired(field, mode)
    ? buildRequiredStringSchema(field.label).pipe(validator)
    : buildOptionalFieldSchema(validator)
}

function buildNumberFieldSchema(field: EntityFieldConfig, mode: "create" | "edit") {
  const numberStringSchema = z
    .string()
    .refine((value) => !Number.isNaN(Number(value)), {
      error: `Informe ${field.label.toLowerCase()} com um numero valido.`,
    })

  return isFieldRequired(field, mode)
    ? buildRequiredStringSchema(field.label).pipe(numberStringSchema)
    : buildOptionalFieldSchema(numberStringSchema)
}

function buildSelectFieldSchema(field: EntityFieldConfig, mode: "create" | "edit") {
  const optionValues = field.options?.map((option) => option.value) ?? []
  const optionSchema = z
    .string()
    .refine((value) => optionValues.includes(value), {
      error: `Selecione ${field.label.toLowerCase()}.`,
    })

  return isFieldRequired(field, mode)
    ? buildRequiredStringSchema(field.label).pipe(optionSchema)
    : buildOptionalFieldSchema(optionSchema)
}

function buildStringSchema(field: EntityFieldConfig, mode: "create" | "edit") {
  if (field.mask) {
    return buildMaskedFieldSchema(field, mode)
  }

  if (field.type === "email") {
    return buildEmailFieldSchema(field, mode)
  }

  if (field.type === "number") {
    return buildNumberFieldSchema(field, mode)
  }

  if (field.type === "select") {
    return buildSelectFieldSchema(field, mode)
  }

  return buildTextFieldSchema(field, mode)
}

export function getEntityConfig(resource: string) {
  const config = configs[resource]

  if (!config) {
    notFound()
  }

  return config
}

export function entityCanSync(resource: string, role: Role) {
  const config = getEntityConfig(resource)
  return Boolean(config.supportsSync && canSyncEntities(role))
}

export function buildEntitySchema(
  config: EntityConfig,
  mode: "create" | "edit"
) {
  const shape: Record<string, z.ZodType<boolean | string>> = {}

  for (const field of config.fields) {
    shape[field.name] = field.type === "checkbox" ? z.boolean() : buildStringSchema(field, mode)
  }

  return z.object(shape)
}

export function getEntityDefaultValues(
  config: EntityConfig,
  entity?: Record<string, unknown>
) {
  return Object.fromEntries(
    config.fields.map((field) => {
      if (field.type === "checkbox") {
        return [field.name, Boolean(entity?.[field.name])]
      }

      const fieldValue = entity?.[field.name]?.toString() ?? ""

      if (field.mask) {
        return [field.name, applyInputMask(fieldValue, field.mask)]
      }

      return [field.name, fieldValue]
    })
  ) as Record<string, string | boolean>
}

export function mapEntityFormValues(
  config: EntityConfig,
  values: Record<string, string | boolean>
): EntityFormData {
  const payload: EntityFormData = {}

  for (const field of config.fields) {
    if (field.type === "checkbox") {
      payload[field.name] = Boolean(values[field.name])
      continue
    }

    const value = String(values[field.name] ?? "")
    const trimmedValue = value.trim()

    if (!trimmedValue) {
      continue
    }

    if (field.mask === "cnpj") {
      payload[field.name] = normalizeCnpj(trimmedValue)
      continue
    }

    if (field.mask === "phone") {
      payload[field.name] = normalizePhone(trimmedValue)
      continue
    }

    if (field.type === "email") {
      payload[field.name] = normalizeEmail(trimmedValue)
      continue
    }

    if (field.type === "number") {
      payload[field.name] = Number(trimmedValue)
      continue
    }

    payload[field.name] =
      field.type === "password" ? value : (normalizeOptionalText(value) ?? "")
  }

  return payload
}
