import type { OrderStatus } from "@/types/api";
import type { BadgeTone } from "@/components/Badge";

export const ORDER_STATUS_LABELS_AR: Record<OrderStatus, string> = {
  pending: "قيد الانتظار",
  sent_to_whatsapp: "تم الإرسال عبر واتساب",
  confirmed: "تم التأكيد",
  purchasing: "جارٍ الشراء",
  shipped: "تم الشحن",
  completed: "مكتمل",
  cancelled: "ملغي",
};

export const ORDER_STATUS_TONE: Record<OrderStatus, BadgeTone> = {
  pending: "neutral",
  sent_to_whatsapp: "info",
  confirmed: "info",
  purchasing: "warning",
  shipped: "aqua",
  completed: "good",
  cancelled: "critical",
};
