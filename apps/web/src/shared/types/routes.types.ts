import type { ComponentType, SVGProps } from "react";
import type { RouteObject } from "react-router";

export const DisplayMode = {
    Sidebar: "sidebar",
    Modal: "modal",
    Fullscreen: "fullscreen"
} as const;

export type DisplayMode = typeof DisplayMode[keyof typeof DisplayMode];

/** A route as each feature declares it. `handle` feeds the sidebar and the header title. */
export type RouteConfig = {
    id: string;
    path: string;
    Component: ComponentType;
    handle?: {
        title?: string;
        icon?: ComponentType<SVGProps<SVGSVGElement>>;
        displayMode?: DisplayMode;
    };
    // Nested screens of a domain (e.g. /workouts/sessions/:id); never shown in the sidebar
    children?: RouteObject[];
}
