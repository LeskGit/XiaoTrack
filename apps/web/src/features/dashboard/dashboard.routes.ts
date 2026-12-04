import { TrendingUpDownIcon } from "@/components/icons/library";
import { DisplayMode, MainDomain, type RouteConfig } from "@/shared/types";
import Dashboard from "./screens/Dashboard";

export const dashboardRoute = {
    id: "dashboard",
    path: MainDomain.DomainDashboard,
    Component: Dashboard,
    handle: { icon: TrendingUpDownIcon, title: "Dashboard", displayMode: DisplayMode.Sidebar },
} as const satisfies RouteConfig;
