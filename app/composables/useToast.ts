export interface Toast {
  id: number;
  message: string;
  kind: "success" | "error";
}

export function useToast() {
  const toasts = useState<Toast[]>("toasts", () => []);

  function push(message: string, kind: Toast["kind"] = "success") {
    const id = Date.now() + Math.random();
    toasts.value = [...toasts.value, { id, message, kind }];
    setTimeout(() => dismiss(id), 4000);
  }
  function dismiss(id: number) {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }
  return {
    toasts,
    success: (m: string) => push(m, "success"),
    error: (m: string) => push(m, "error"),
    dismiss,
  };
}