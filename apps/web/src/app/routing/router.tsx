import { createBrowserRouter, redirect } from "react-router";
import { authRoutes, sidebarRoutes } from "./routes";
import MainLayout from "@/layout/MainLayout";
import RequireAuth from "./RequireAuth";
import { NotFound } from "@/components/not-found";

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
                // The shell gets the route list as a prop: layout/ never imports app/
                element: <MainLayout sidebarRoutes={sidebarRoutes} />,
                children: [
                    {index: true, loader: () => redirect("/dashboard")},
                    ...sidebarRoutes
                ]
            },
            {
                path: "*",
                element: <NotFound fullPage message="There's nothing at this address." backTo="/dashboard" backLabel="Back to dashboard" />,
            },
        ],
    },
])
