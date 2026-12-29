import {
  ArrowLeftRight, Bell, Bot, Building2, CreditCard, Droplets, Ellipsis, Eye, Flame, Fuel, Gem, Gift,
  Globe, GraduationCap, HeartPulse, House, Landmark, LineChart, Phone, PiggyBank, Play, Plug,
  Receipt, Recycle, Router, Send, ShieldCheck, SquareParking, TrainFront, Tv, Umbrella, Wifi, Zap,
  type LucideIcon,
} from "lucide-react";

import type { IconKey } from "@/lib/demo-content";

export const ICONS: Record<IconKey, LucideIcon> = {
  send: Send, card: CreditCard, bill: Receipt, savings: PiggyBank, bot: Bot, globe: Globe, eye: Eye,
  chart: LineChart, shield: ShieldCheck, gem: Gem, phone: Phone, wifi: Wifi, power: Zap,
  water: Droplets, gas: Flame, waste: Recycle, router: Router, tv: Tv, play: Play, home: House,
  tax: Landmark, education: GraduationCap, insurance: Umbrella, health: HeartPulse,
  transport: TrainFront, fuel: Fuel, parking: SquareParking, building: Building2, gift: Gift,
  plug: Plug, landmark: ArrowLeftRight, more: Ellipsis, bell: Bell,
};

export function Icon({ name, className }: { name: IconKey; className?: string }) {
  const Glyph = ICONS[name];
  return <Glyph aria-hidden="true" className={className} />;
}
