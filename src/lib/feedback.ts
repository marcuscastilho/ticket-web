import { toast as pushToast } from "@/hooks/use-toast"

export const toast = {
  success(message: string) {
    pushToast({
      title: "Sucesso",
      description: message,
    })
  },
  error(message: string) {
    pushToast({
      title: "Erro",
      description: message,
      variant: "destructive",
    })
  },
}
