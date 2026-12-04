import { AuthDomain, DisplayMode, type RouteConfig } from "@/shared/types";
import Login from "./screens/Login";
import Register from "./screens/Register";

// Public screens: outside MainLayout and outside the auth guard
export const loginRoute = {
    id: "login",
    path: AuthDomain.DomainLogin,
    Component: Login,
    handle: { title: "Login", displayMode: DisplayMode.Fullscreen },
} as const satisfies RouteConfig;

export const registerRoute = {
    id: "register",
    path: AuthDomain.DomainRegister,
    Component: Register,
    handle: { title: "Register", displayMode: DisplayMode.Fullscreen },
} as const satisfies RouteConfig;
