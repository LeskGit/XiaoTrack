import { DumbellIcon } from "@/components/icons/library";
import { DisplayMode, MainDomain, type RouteConfig } from "@/shared/types";
import Workouts from "./screens/Workouts";

export const workoutsRoute = {
    id: "workouts",
    path: MainDomain.DomainWorkouts,
    Component: Workouts,
    handle: { icon: DumbellIcon, title: "Workouts", displayMode: DisplayMode.Sidebar },
} as const satisfies RouteConfig;
