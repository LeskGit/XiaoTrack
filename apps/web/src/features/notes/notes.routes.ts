import { NoteBookPenIcon } from "@/components/icons/library";
import { DisplayMode, MainDomain, type RouteConfig } from "@/shared/types";
import Notes from "./screens/Notes";

export const notesRoute = {
    id: "notes",
    path: MainDomain.DomainNotes,
    Component: Notes,
    handle: { icon: NoteBookPenIcon, title: "Notes", displayMode: DisplayMode.Sidebar },
} as const satisfies RouteConfig;
