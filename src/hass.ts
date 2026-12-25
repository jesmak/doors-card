/** The little of Home Assistant the card needs, so the unmaintained custom-card-helpers isn't a dependency. */

export interface HassEntity {
    entity_id: string;
    state: string;
    last_changed: string;
    attributes: Record<string, unknown>;
}

/** One part of an entity's name, as `formatEntityName` puts them together. */
interface NamePart {
    type: "entity" | "device";
}

export interface HomeAssistant {
    states: Record<string, HassEntity | undefined>;
    entities?: Record<string, { device_id?: string | null } | undefined>;
    language?: string;
    /**
     * `time_zone` is the user's choice between the browser's zone and the server's, `time_format` their choice of a 12- or
     * 24-hour clock, or the language's own, or the system's.
     */
    locale?: { language?: string; time_zone?: "local" | "server"; time_format?: "language" | "system" | "12" | "24" };
    config?: { time_zone?: string };
    callWS<T>(message: Record<string, unknown>): Promise<T>;
    callService(domain: string, service: string, data: Record<string, unknown>): Promise<unknown>;
    /** An entity's name from its device's and its own, since Home Assistant 2026.11. */
    formatEntityName?(state: HassEntity, parts: NamePart[]): string;
}

export interface LovelaceCardConfig {
    type: string;
    [key: string]: unknown;
}

/** A door's name is its sensor's or its lock's device's, as the entity's own is only what it measures. */
export function entityName(hass: HomeAssistant | undefined, id: string): string {
    const state = hass?.states[id];
    if (!state) return id;
    const name =
        hass?.formatEntityName?.(state, [{ type: "device" }]) ||
        hass?.formatEntityName?.(state, [{ type: "entity" }]) ||
        state.attributes.friendly_name;
    return typeof name === "string" && name ? name : id;
}

export const deviceClass = (hass: HomeAssistant | undefined, id: string): unknown => hass?.states[id]?.attributes.device_class;
