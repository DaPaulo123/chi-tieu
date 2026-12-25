import {
  Banknote, Bike, Ellipsis, Gamepad2, Gift, HeartPulse, ReceiptText, ShoppingBag, TrendingUp, Utensils,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  food: Utensils,
  transport: Bike,
  shopping: ShoppingBag,
  bills: ReceiptText,
  entertainment: Gamepad2,
  health: HeartPulse,
  salary: Banknote,
  bonus: Gift,
  investment: TrendingUp,
};

export function CategoryIcon({ id }: { id: string }) {
  const Icon = ICONS[id] ?? Ellipsis;
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-raised text-ink" aria-hidden>
      <Icon size={19} />
    </span>
  );
}
