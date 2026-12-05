// TEMP 4.1: checks the wiring, replaced in 4.2
export type Ping = { at: Date };

export const PingStatus = {
    Ok: 'OK',
    Down: 'DOWN',
} as const;
export type PingStatus = (typeof PingStatus)[keyof typeof PingStatus];