import { HamIcon } from "@/components/icons/library";
import { DisplayMode, MainDomain, type RouteConfig } from "@/shared/types";
import Nutrition from "./screens/Nutrition";

export const nutritionRoute = {
    id: "nutrition",
    path: MainDomain.DomainNutrition,
    Component: Nutrition,
    handle: { icon: HamIcon, title: "Nutrition", displayMode: DisplayMode.Sidebar },
} as const satisfies RouteConfig;
