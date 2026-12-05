import type { SessionSetView } from "@xiaotrack/contracts";
import type { SessionSet } from "../generated/prisma/client";

// What the API sends for a set (SessionSetView, from the contracts): the weights as numbers, not Decimal objects

export function toSetView({ targetWeight, actualWeight, ...set }: SessionSet): SessionSetView {
    return {
        ...set,
        targetWeight: targetWeight?.toNumber() ?? null,
        actualWeight: actualWeight?.toNumber() ?? null,
    };
}

// For anything that carries its sets (a session exercise): same object, sets converted
export function withSetViews<T extends { sessionSets: SessionSet[] }>({ sessionSets, ...rest }: T) {
    return { ...rest, sessionSets: sessionSets.map(toSetView) }; 
}