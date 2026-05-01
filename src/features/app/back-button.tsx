"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

export function BackButton({ fallbackHref }: { fallbackHref: string }) {
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)

  function handleBack() {
    if (isPending) {
      return
    }

    setIsPending(true)

    if (window.history.length > 1) {
      router.back()
      return
    }

    router.push(fallbackHref)
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="mb-4 w-fit my-2"
      disabled={isPending}
      onClick={handleBack}
    >
      <ArrowLeft data-icon="inline-start" className="size-4" />
      Voltar
    </Button>
  )
}
