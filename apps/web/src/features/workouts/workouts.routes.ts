import { DumbellIcon } from "@/components/icons/library";
import { DisplayMode, MainDomain, type RouteConfig } from "@/shared/types";
import WorkoutsLayout from "./screens/WorkoutsLayout";
import SessionsScreen from "./screens/sessions/SessionsScreen";
import SessionScreen from "./screens/session/SessionScreen";
import ExercisesScreen from "./screens/exercises/ExercisesScreen";
import { WorkoutsTab, type WorkoutsTabHandle } from "./workouts.tabs";

export const workoutsRoute = {
    id: "workouts",
    path: MainDomain.DomainWorkouts,
    Component: WorkoutsLayout,
    handle: { icon: DumbellIcon, title: "Workouts", displayMode: DisplayMode.Sidebar },
    children: [
        { index: true, Component: SessionsScreen, handle: { tab: WorkoutsTab.Sessions } satisfies WorkoutsTabHandle },
        // "sessions/" so that "exercises" can never be read as a session id
        { path: "sessions/:id", Component: SessionScreen, handle: { tab: WorkoutsTab.Sessions } satisfies WorkoutsTabHandle },
        { path: "exercises", Component: ExercisesScreen, handle: { tab: WorkoutsTab.Exercises } satisfies WorkoutsTabHandle },
    ],
} as const satisfies RouteConfig;
