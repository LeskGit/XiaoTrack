import { CalendarCheckIcon } from "@/components/icons/library";
import { DisplayMode, MainDomain, type RouteConfig } from "@/shared/types";
import Planning from "./screens/Planning";

export const planningRoute = {
    id: "planning",
    path: MainDomain.DomainPlanning,
    Component: Planning,
    handle: { icon: CalendarCheckIcon, title: "Planning", displayMode: DisplayMode.Sidebar },
} as const satisfies RouteConfig;
