import { BookCheckIcon } from "@/components/icons/library";
import { DisplayMode, MainDomain, type RouteConfig } from "@/shared/types";
import Habits from "./screens/Habits";

export const habitsRoute = {
    id: "habits",
    path: MainDomain.DomainHabits,
    Component: Habits,
    handle: { icon: BookCheckIcon, title: "Habits", displayMode: DisplayMode.Sidebar },
} as const satisfies RouteConfig;
