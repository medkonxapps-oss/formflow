import { toast } from "@/components/ui/toast"

export function useToast() {
  const addToast = (props: { type?: "success" | "error" | "info" | "warning" | "loading", title: string, description?: string }) => {
    toast.add({
      title: props.title,
      description: props.description,
      type: props.type || "info"
    } as any)
  }
  return { addToast }
}
