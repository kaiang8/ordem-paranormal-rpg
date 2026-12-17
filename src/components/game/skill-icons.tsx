import {
  PersonStanding,
  PawPrint,
  Palette,
  Dumbbell,
  Newspaper,
  FlaskConical,
  LockKeyholeOpen,
  Handshake,
  VenetianMask,
  HeartPulse,
  EyeOff,
  Timer,
  Skull,
  Lightbulb,
  Search,
  Sword,
  Stethoscope,
  Moon,
  Eye,
  Car,
  Crosshair,
  Briefcase,
  Wind,
  Church,
  Tent,
  Map,
  Cpu,
  Flame,
  CircleDot,
  type LucideIcon,
} from "lucide-react";
import type { Attribute } from "@/lib/game";
const icons: Record<string, LucideIcon> = {
  Acrobacia: PersonStanding,
  Adestramento: PawPrint,
  Artes: Palette,
  Atletismo: Dumbbell,
  Atualidades: Newspaper,
  Ciências: FlaskConical,
  Crime: LockKeyholeOpen,
  Diplomacia: Handshake,
  Enganação: VenetianMask,
  Fortitude: HeartPulse,
  Furtividade: EyeOff,
  Iniciativa: Timer,
  Intimidação: Skull,
  Intuição: Lightbulb,
  Investigação: Search,
  Luta: Sword,
  Medicina: Stethoscope,
  Ocultismo: Moon,
  Percepção: Eye,
  Pilotagem: Car,
  Pontaria: Crosshair,
  Profissão: Briefcase,
  Reflexos: Wind,
  Religião: Church,
  Sobrevivência: Tent,
  Tática: Map,
  Tecnologia: Cpu,
  Vontade: Flame,
};
/** Selo da perícia: ícone próprio dentro de um círculo na cor do atributo. */
export function SkillBadge({ name, attribute }: { name: string; attribute: Attribute }) {
  const Icon = icons[name] ?? (name.startsWith("Profissão") ? Briefcase : CircleDot);
  return (
    <span className={`skill-badge attr-${attribute}`} aria-hidden="true">
      <Icon strokeWidth={1.8} />
    </span>
  );
}
