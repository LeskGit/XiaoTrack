import { createBrowserRouter, redirect } from "react-router";
import { authRoutes, sidebarRoutes } from "./routes";
import MainLayout from "@/layout/MainLayout";
import RequireAuth from "./RequireAuth";

export const router = createBrowserRouter([
    // Public, outside the shell: no header, no sidebar
    authRoutes.Login,
    authRoutes.Register,

    // Private: the pathless guard wraps the whole shell
    {
        Component: RequireAuth,
        children: [
            {
                path: "/",
                // The shell gets the route list as a prop: layout/ never imports app/ (conventions §7.4)
                element: <MainLayout sidebarRoutes={sidebarRoutes} />,
                children: [
                    {index: true, loader: () => redirect("/dashboard")},
                    ...sidebarRoutes
                ]
            },
        ],
    },
])
