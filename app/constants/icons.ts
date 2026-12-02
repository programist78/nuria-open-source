import ProteinIcon from "@/assets/images/protein.svg";
import CarbsIcon from "@/assets/images/carbs.svg";
import FatsIcon from "@/assets/images/fats.svg";
import { Flame } from "lucide-react-native";
import FiberIcon from "@/assets/images/fiber.svg";
import SugarIcon from "@/assets/images/sugar.svg";
import SodiumIcon from "@/assets/images/sodium.svg";
import ConsistencyIcon from "@/assets/images/consistency.svg";
import BurgerIcon from "@/assets/images/burger.svg";
import SupportIcon from "@/assets/images/support.svg";
import ScheduleIcon from "@/assets/images/schedule.svg";
import AppleIcon from "@/assets/images/apple.svg";
import FishIcon from "@/assets/images/fish.svg";
import LeafIcon from "@/assets/images/leaf.svg";
import DropIcon from "@/assets/images/drop.svg";
import OliveIcon from "@/assets/images/olive.svg";
import SunIcon from "@/assets/images/sun.svg";
import BicepsIcon from "@/assets/images/biceps.svg";
import MeditationIcon from "@/assets/images/meditation.svg";
import TimerIcon from "@/assets/images/timer.svg";
import AppleCompanyIcon from "@/assets/images/apple-company.svg";
import GoogleIcon from "@/assets/images/google.svg";

const ICONS = {
  protein: ProteinIcon,
  carbs: CarbsIcon,
  fats: FatsIcon,
  calories: Flame,
  fiber: FiberIcon,
  sugar: SugarIcon,
  sodium: SodiumIcon,
  consistency: ConsistencyIcon,
  burger: BurgerIcon,
  support: SupportIcon,
  schedule: ScheduleIcon,
  apple: AppleIcon,
  fish: FishIcon,
  leaf: LeafIcon,
  drop: DropIcon,
  olive: OliveIcon,
  sun: SunIcon,
  biceps: BicepsIcon,
  meditation: MeditationIcon,
  timer: TimerIcon,
  appleCompany: AppleCompanyIcon,
  google: GoogleIcon,
};

export type IconType = keyof typeof ICONS;

export default ICONS;

