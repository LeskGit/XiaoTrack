import type { ComponentType, SVGProps } from "react";
import type { MainDomain, RouteConfig } from "@/shared/types";

/**
 * Types/props of Main Layouts
 */

export type SBCategoriePprops = {
    readonly title: string;
    readonly icon: React.ComponentType;
    readonly path: string;
    // CSS colour of the entry's domain, for its icon tile (see domainToneMap)
    readonly tone: string;
}

/** A route the sidebar can show: a main domain, with a title and an icon. */
export type SidebarRoute = RouteConfig & {
    readonly path: MainDomain;
    readonly handle: {
        readonly title: string;
        readonly icon: ComponentType<SVGProps<SVGSVGElement>>;
    };
}

/** The shell receives its navigation from app/routing instead of importing it. */
export type MainLayoutProps = {
    readonly sidebarRoutes: ReadonlyArray<SidebarRoute>;
}

export type MainSidebarProps = {
    readonly routes: ReadonlyArray<SidebarRoute>;
}
