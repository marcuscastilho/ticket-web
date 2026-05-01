"use client"

import { Eye, EyeOff } from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { clientRequest, getClientRequestErrorState } from "@/lib/client"
import {
  applyServerFieldErrors,
  getFieldValidState,
  normalizeEmail,
} from "@/lib/form-utils"
import { toast } from "@/lib/feedback"

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, { error: "Informe o e-mail." })
    .pipe(z.email({ error: "Informe um e-mail valido." })),
  password: z.string().min(1, { error: "Informe a senha." }),
})

type LoginFormValues = z.infer<typeof loginSchema>

export function LoginForm() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    control,
    formState: { errors, touchedFields, dirtyFields, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    defaultValues: {
      email: "",
      password: "",
    },
  })

  async function onSubmit(values: LoginFormValues) {
    clearErrors("root")

    try {
      await clientRequest("/api/session/login", {
        method: "POST",
        body: JSON.stringify({
          email: normalizeEmail(values.email),
          password: values.password,
        }),
      })

      toast.success("Sessao iniciada com sucesso.")
      router.push("/dashboard")
      router.refresh()
    } catch (error) {
      const nextErrorState = getClientRequestErrorState(
        error,
        "Nao foi possivel autenticar com as credenciais informadas."
      )

      applyServerFieldErrors(
        setError,
        nextErrorState.fieldErrors,
        nextErrorState.formError
      )
    }
  }

  const emailValue = useWatch({ control, name: "email" })
  const passwordValue = useWatch({ control, name: "password" })

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-6"
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">E-mail</FieldLabel>
          <Input
            id="email"
            type="email"
            placeholder="voce@empresa.com.br"
            aria-invalid={errors.email ? "true" : "false"}
            data-valid={getFieldValidState({
              value: emailValue,
              hasError: Boolean(errors.email),
              isTouched: touchedFields.email,
              isDirty: dirtyFields.email,
            })}
            className="h-12 bg-card"
            {...register("email")}
          />
          <FieldError>{errors.email?.message}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Senha</FieldLabel>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Sua senha de acesso"
              aria-invalid={errors.password ? "true" : "false"}
              data-valid={getFieldValidState({
                value: passwordValue,
                hasError: Boolean(errors.password),
                isTouched: touchedFields.password,
                isDirty: dirtyFields.password,
              })}
              className="h-12 bg-card pr-12"
              {...register("password")}
            />
            <button
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground"
              onClick={() => setShowPassword((value) => !value)}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <FieldError>{errors.password?.message}</FieldError>
        </Field>
      </FieldGroup>

      <FieldError>{errors.root?.server?.message}</FieldError>

      <Button type="submit" size="lg" disabled={isSubmitting} className="h-12">
        {isSubmitting ? "Autenticando..." : "Entrar"}
      </Button>
    </form>
  )
}
