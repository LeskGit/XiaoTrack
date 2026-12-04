import { loginRoute, registerRoute } from "@/features/auth";
import { dashboardRoute } from "@/features/dashboard";
import { habitsRoute } from "@/features/habits";
import { notesRoute } from "@/features/notes";
import { nutritionRoute } from "@/features/nutrition";
import { planningRoute } from "@/features/planning";
import { workoutsRoute } from "@/features/workouts";
import type { SidebarRoute } from "@/layout/layout.types";
import type { RouteConfig } from "@/shared/types";

// Each feature declares its own route; the order here is the order of the sidebar
export const sidebarRoutes = [
    dashboardRoute,
    nutritionRoute,
    workoutsRoute,
    planningRoute,
    habitsRoute,
    notesRoute,
] as const satisfies ReadonlyArray<SidebarRoute>;

export const authRoutes = {
    Login: loginRoute,
    Register: registerRoute,
} as const satisfies Readonly<Record<string, RouteConfig>>;
