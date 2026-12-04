import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { useNotificationStore } from "../store/useNotificationStore";

const VARIANTS = {
  success: {
    icon: CheckCircle2,
    iconWrap: "bg-emerald-100 text-emerald-600",
    button: "bg-primary text-primary-foreground hover:opacity-90",
    title: "Berhasil",
  },
  error: {
    icon: XCircle,
    iconWrap: "bg-red-100 text-destructive",
    button: "bg-destructive text-destructive-foreground hover:opacity-90",
    title: "Gagal",
  },
  warning: {
    icon: AlertTriangle,
    iconWrap: "bg-yellow-100 text-yellow-700",
    button: "bg-secondary text-secondary-foreground hover:opacity-90",
    title: "Perhatian",
  },
};

export default function NotificationModal() {
  const { isOpen, type, message, close } = useNotificationStore();

  if (!isOpen) return null;

  const variant = VARIANTS[type] || VARIANTS.success;
  const Icon = variant.icon;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 notif-overlay"
      role="alertdialog"
      aria-modal="true"
      onClick={close}
    >
      <div
        className="w-full max-w-sm rounded-lg border border-border bg-card text-card-foreground shadow-xl notif-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-center gap-3 px-6 pt-6 pb-4 text-center">
          <span className={`flex h-12 w-12 items-center justify-center rounded-full ${variant.iconWrap}`}>
            <Icon className="h-7 w-7" />
          </span>
          <h2 className="text-base font-semibold">{variant.title}</h2>
          <p className="text-sm text-muted-foreground">{message}</p>
        </div>
        <div className="flex justify-center border-t border-border px-6 py-4">
          <button
            type="button"
            autoFocus
            onClick={close}
            className={`min-w-[96px] rounded px-4 py-2 text-sm font-medium transition-colors ${variant.button}`}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
