/** The doors of a home as they are now, with a switch that keeps them locked, over a strip of each door's last 24 hours. */
import { LitElement, css, html, nothing } from "lit";
import type { PropertyValues, TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import {
    DAY_MS,
    changesOf,
    doorNow,
    marksOf,
    merge,
    nameOf,
    openings,
    recorded,
    spansOf,
    stops,
    summary,
    tipLines,
    turnsOf,
    watched,
} from "./doors";
import type { Change, Day, Door, Summary } from "./doors";
import "./editor";
import { Viewer } from "./format";
import { deviceClass } from "./hass";
import type { HomeAssistant } from "./hass";
import { idsInfo, lookHeader, lookMessage, lookSwitch, lookTip, problem, slideSwitch } from "./look";
import { picture } from "./picture";
import { MAX_DOORS, doorsAcross, doorsOf, iconModeOf, sizeOf, titleOf, wrongOption } from "./types";
import type { DoorConfig, DoorsCardConfig } from "./types";

declare const __CARD_VERSION__: string;

const TICK_MS = 30_000;
/** Changes are followed as they come, and a refetch brings the ones a lost connection left out. */
const REFETCH_MS = 10 * 60_000;
/** How far from an opening the pointer still finds it. */
const NEAR_PX = 4;
const TIP_GAP_PX = 6;
const TIP_EDGE_PX = 8;
const STUB_DOORS = 3;

/**
 * A few of the doors Home Assistant knows of, each with the lock on the same device, or its locks when it has no doors.
 * The ones with a lock come first, as a cupboard or a letterbox may have a door sensor too.
 */
export function stubConfig(hass?: HomeAssistant): Record<string, unknown> {
    const ids = Object.keys(hass?.states ?? {}).sort();
    const device = (id: string) => hass?.entities?.[id]?.device_id;
    const locks = ids.filter((id) => id.startsWith("lock."));
    const doors = ids
        .filter((id) => id.startsWith("binary_sensor.") && ["door", "garage_door"].includes(String(deviceClass(hass, id))))
        .map((door): DoorConfig => {
            const lock = device(door) && locks.find((id) => device(id) === device(door));
            return lock ? { door, lock } : { door };
        })
        .sort((a, b) => Number(!!b.lock) - Number(!!a.lock));
    return { doors: (doors.length ? doors : locks.map((lock) => ({ lock }))).slice(0, STUB_DOORS) };
}

export class DoorsCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config?: DoorsCardConfig;
    /** The door and the moment the tooltip is about. */
    @state() private tip?: { door: number; time: number };
    @state() private failed = false;
    /** When the history was last read. */
    @state() private loadedAt?: number;
    private viewer = new Viewer();
    /** The entities the card shows something of, and those of them whose history it shows. */
    private watched: string[] = [];
    private recorded: string[] = [];
    /** The moment the card is drawn for. */
    private now = 0;
    private loading = false;
    private changes = new Map<string, Change[]>();
    private timer?: number;

    public static getConfigElement(): HTMLElement {
        return document.createElement("doors-card-editor");
    }

    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        return stubConfig(hass);
    }

    public setConfig(config: DoorsCardConfig): void {
        const wrong = config ? wrongOption(config) : "type";
        if (wrong) throw new Error(this.viewer.text("common.wrong_option", { option: wrong }));
        if (doorsOf(config).length > MAX_DOORS) throw new Error(this.viewer.text("common.too_many_doors", { count: MAX_DOORS }));
        this.config = config;
        this.watched = watched(config);
        this.tip = undefined;
        const ids = recorded(config);
        // The editor sets the options again on every change, most of which need no new history.
        if (ids.join() === this.recorded.join()) return;
        this.recorded = ids;
        this.changes = new Map();
        this.loadedAt = undefined;
        this.failed = false;
    }

    public getCardSize(): number {
        return Math.ceil(sizeOf(this.config ?? { type: "" }).height / 50);
    }

    /** The rows follow from the options, so the layout tab can't change them. The card has one layout, a whole section wide. */
    public getGridOptions(): Record<string, number> {
        const { rows } = sizeOf(this.config ?? { type: "" });
        return { columns: 12, min_columns: 12, max_columns: 12, rows, min_rows: rows, max_rows: rows };
    }

    public connectedCallback(): void {
        super.connectedCallback();
        this.timer = window.setInterval(this.tick, TICK_MS);
        document.addEventListener("visibilitychange", this.wake);
        this.wake();
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        window.clearInterval(this.timer);
        document.removeEventListener("visibilitychange", this.wake);
    }

    /** The open minutes and the strips move on, and a failed or an old history is read again. */
    private readonly tick = (): void => {
        if (document.visibilityState !== "visible") return;
        this.requestUpdate();
        if (this.failed || Date.now() - (this.loadedAt ?? 0) >= REFETCH_MS) void this.load();
    };

    /** Neither a page in the background nor the card of a view that isn't shown is sure to have got every change. */
    private readonly wake = (): void => {
        if (document.visibilityState !== "visible") return;
        this.requestUpdate();
        void this.load();
    };

    /** Home Assistant hands over every state change in the house, and only the card's own redraw it. */
    protected shouldUpdate(changed: PropertyValues): boolean {
        if (!this.config || !this.hass) return false;
        const old = changed.get("hass") as HomeAssistant | undefined;
        if (!old || changed.size > 1) return true;
        const { hass } = this;
        return (
            (["locale", "language", "config", "formatEntityName"] as const).some((key) => old[key] !== hass[key]) ||
            this.watched.some((id) => old.states[id] !== hass.states[id])
        );
    }

    protected willUpdate(changed: PropertyValues): void {
        const hass = this.hass!;
        const old = changed.get("hass") as HomeAssistant | undefined;
        if (changed.has("hass") && (["locale", "language", "config"] as const).some((key) => old?.[key] !== hass[key])) {
            this.viewer = new Viewer(hass);
        }
        this.now = Date.now();
        // The day moves on under a tooltip left at its start.
        const start = this.now - DAY_MS;
        if (this.tip && this.tip.time < start) this.tip = { ...this.tip, time: start };
        this.follow();
        if (this.loadedAt === undefined && !this.failed) void this.load();
    }

    /** Adds the states Home Assistant has now to the changes that lack them. An entity it no longer has is without data. */
    private follow(): void {
        for (const id of this.recorded) {
            const entity = this.hass!.states[id];
            const change = entity
                ? { time: Date.parse(entity.last_changed), state: entity.state }
                : { time: this.now, state: "unavailable" };
            const own = this.changes.get(id) ?? [];
            if (change.state !== own.at(-1)?.state) this.changes.set(id, [...own, change]);
        }
    }

    private async load(): Promise<void> {
        const { hass, recorded: ids } = this;
        if (!hass || !ids.length || this.loading) return;
        this.loading = true;
        try {
            const answer = await hass.callWS<Parameters<typeof changesOf>[0]>({
                type: "history/history_during_period",
                start_time: new Date(Date.now() - DAY_MS).toISOString(),
                entity_ids: ids,
                minimal_response: true,
                no_attributes: true,
                significant_changes_only: false,
            });
            if (ids !== this.recorded) return;
            for (const id of ids) this.changes.set(id, merge(changesOf(answer, id), this.changes.get(id) ?? []));
            this.loadedAt = Date.now();
            this.failed = false;
        } catch (error) {
            if (ids !== this.recorded) return;
            this.failed = true;
            console.error("doors-card: the history couldn't be read", error);
        } finally {
            this.loading = false;
            // The doors were changed while the old ones' history was on its way.
            if (ids !== this.recorded) void this.load();
        }
    }

    protected render(): TemplateResult {
        const { viewer, now } = this;
        const hass = this.hass!;
        const config = this.config!;
        const height = `height: ${sizeOf(config).height}px`;
        const chosen = doorsOf(config);
        if (!chosen.length) {
            return html`<ha-card style=${height}>
                ${this.header({ text: "", icon: "mdi:door" }, [])} ${problem("setup", viewer.text("common.no_doors"))}
            </ha-card>`;
        }
        const history = new Map([...this.changes].map(([id, changes]) => [id, turnsOf(id, changes, now)]));
        const doors = chosen.map((door) => doorNow(hass, config, door, history, now, viewer));
        const missing = this.watched.filter((id) => !hass.states[id]);
        const spans = (id: string | undefined) => (id ? spansOf(history.get(id) ?? [], now) : undefined);
        const days = chosen.map((door): Day => ({ name: nameOf(hass, door), contact: spans(door.door), lock: spans(door.lock) }));
        return html`<ha-card style=${height}>
            ${this.header(summary(doors, missing.length, viewer), missing)}
            <div class="give"></div>
            <div class="doors ${doors.length > 3 ? "two-lines" : ""}">
                ${doors.map((door, index) => this.door(door, 6 / doorsAcross(doors.length, index)))}
            </div>
            <div class="give"></div>
            ${
                this.failed && this.loadedAt === undefined
                    ? problem("unavailable", viewer.text("common.unavailable"), { beside: true })
                    : this.strips(days, now)
            }
        </ha-card>`;
    }

    /**
     * The title over the doors' state, or without a title the state in its place, and the switch, which a card without
     * doors has no use for.
     */
    private header({ text, icon: own, color }: Summary, missing: string[]): TemplateResult {
        const { viewer } = this;
        const config = this.config!;
        const title = titleOf(config, viewer.text("common.title"));
        const icon = iconModeOf(config) === "custom" ? config.icon : own;
        const keepLocked = doorsOf(config).length ? config.keep_locked : undefined;
        const keep = keepLocked ? this.hass!.states[keepLocked]?.state : undefined;
        const tint = color ? `color: var(--${color}-color)` : "";
        const ids = missing.length ? idsInfo(missing) : nothing;
        return html`<div class="look-header">
                ${
                    icon
                        ? html`<span
                              class="look-disc"
                              style=${color && config.icon_color !== false ? `--look-state: var(--${color}-color)` : ""}
                              ><ha-icon icon=${icon}></ha-icon
                          ></span>`
                        : nothing
                }
                <span class="look-title" title=${title || text} style=${title ? "" : tint}>${title || text}</span>
                ${title ? nothing : ids}
                ${
                    keepLocked
                        ? slideSwitch(
                              keep === "on" ? true : keep === "off" ? false : undefined,
                              viewer.text("common.keep_locked"),
                              () => void this.hass!.callService("homeassistant", "toggle", { entity_id: keepLocked }),
                          )
                        : nothing
                }
            </div>
            ${title && text ? html`<div class="look-sub"><span class="state" title=${text} style=${tint}>${text}</span>${ids}</div>` : nothing}`;
    }

    private door(door: Door, columns: number): TemplateResult {
        const { name, text, color, open, locked, facts, details } = door;
        const unknown = open === undefined || (open === null && locked === undefined);
        return html`<button
            class="door ${unknown ? "unknown" : ""}"
            style="grid-column: span ${columns}"
            title=${facts}
            @click=${() => this.open(details)}
        >
            ${picture(door)}
            <span class="name">${name}</span>
            <span class="text" style=${color ? `color: var(--${color}-color)` : ""}>${text}</span>
        </button>`;
    }

    private strips(days: Day[], now: number): TemplateResult {
        const { viewer } = this;
        const at = (time: number) => (((time - now) / DAY_MS + 1) * 100).toFixed(2);
        const key = (kind: "open" | "locked") => html`<span class="key"><i class=${kind}></i>${viewer.text(`day.key_${kind}`)}</span>`;
        return html`<div class="day">
            ${days.map(
                (day, index) =>
                    html`<div class="lane">
                        <span class="lane-name" title=${day.name}>${day.name}</span>
                        <div
                            class="strip"
                            tabindex="0"
                            role="img"
                            aria-label=${viewer.text(day.contact ? "day.openings" : "day.lock_only", { name: day.name, count: openings(day).length })}
                            @pointerdown=${(event: PointerEvent) => this.point(event, index)}
                            @pointermove=${(event: PointerEvent) => this.point(event, index)}
                            @pointerleave=${(event: PointerEvent) => event.pointerType === "mouse" && this.hide()}
                            @pointercancel=${this.hide}
                            @blur=${() => this.tip?.door === index && this.hide()}
                            @keydown=${(event: KeyboardEvent) => this.step(event, index, day)}
                        >
                            ${marksOf(day).map(
                                ({ kind, span }) =>
                                    html`<i
                                        class=${kind}
                                        style="--at: ${at(span.from)}%; width: ${(((span.to - span.from) / DAY_MS) * 100).toFixed(2)}%"
                                    ></i>`,
                            )}
                        </div>
                    </div>`,
            )}
            <div class="axis">
                <span class="wide">${viewer.text("day.yesterday", { time: viewer.clock(now - DAY_MS) })}</span>
                <span class="narrow">${viewer.clock(now - DAY_MS)}</span>
                <span class="keys">
                    ${days.some(({ contact }) => contact) ? key("open") : nothing}
                    ${days.some(({ lock }) => lock) ? key("locked") : nothing}
                </span>
                <span>${viewer.text("day.now")}</span>
            </div>
            ${
                this.tip
                    ? html`<div class="look-tip">
                          ${tipLines(days[this.tip.door]!, this.tip.time, this.near(this.tip.door), viewer).map((line) => html`<div>${line}</div>`)}
                      </div>`
                    : nothing
            }
        </div>`;
    }

    private strip(door: number): HTMLElement | undefined {
        return this.renderRoot.querySelectorAll<HTMLElement>(".strip")[door];
    }

    /** The time a few pixels of a strip stand for. */
    private near(door: number): number {
        return (NEAR_PX / (this.strip(door)?.clientWidth || Infinity)) * DAY_MS;
    }

    private point(event: PointerEvent, door: number): void {
        const { left, width } = (event.currentTarget as HTMLElement).getBoundingClientRect();
        this.tip = { door, time: Date.now() - DAY_MS * (1 - (event.clientX - left) / width) };
    }

    private hide = (): void => {
        this.tip = undefined;
    };

    /** The arrow keys go from an opening to the next one. */
    private step(event: KeyboardEvent, door: number, day: Day): void {
        if (event.key === "Escape") return this.hide();
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const back = event.key === "ArrowLeft";
        const time = this.tip?.door === door ? this.tip.time : back ? Infinity : -Infinity;
        const all = stops(day);
        const next = back ? all.filter(({ from }) => from < time).at(-1) : all.find(({ from }) => from > time);
        if (next) this.tip = { door, time: next.from };
    }

    /** The tooltip is over the moment it is about, inside the card. */
    protected updated(): void {
        const box = this.renderRoot.querySelector<HTMLElement>(".look-tip");
        const strip = this.tip && this.strip(this.tip.door);
        if (!box || !strip) return;
        const card = this.renderRoot.querySelector("ha-card")!.getBoundingClientRect();
        const { left, top, width } = strip.getBoundingClientRect();
        const middle = left - card.left + width * (1 - (this.now - this.tip!.time) / DAY_MS);
        const most = card.width - box.offsetWidth - TIP_EDGE_PX;
        box.style.left = `${Math.max(TIP_EDGE_PX, Math.min(middle - box.offsetWidth / 2, most))}px`;
        box.style.top = `${top - card.top - box.offsetHeight - TIP_GAP_PX}px`;
    }

    private open(entityId: string): void {
        this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    }

    static styles = [
        lookHeader,
        lookMessage,
        lookSwitch,
        lookTip,
        css`
            :host {
                display: block;
                container-type: inline-size;
            }
            ha-card {
                box-sizing: border-box;
                position: relative;
                display: flex;
                flex-direction: column;
                justify-content: center;
                padding: 16px;
                overflow: hidden;
                color: var(--primary-text-color);
                transition: none;
            }
            /* What whole rows leave over goes to the gaps first, and the rest above and below. */
            .give {
                flex: 0 1 12px;
            }
            .look-sub {
                display: flex;
                align-items: center;
                gap: 4px;
            }
            .look-sub .look-ids-button {
                margin-block: -4px;
            }
            /* In the title's place too, the button is right after the text, and the switch stays at the end. */
            .look-title:has(+ .look-ids-button) {
                flex-grow: 0;
            }
            .look-switch {
                margin-inline-start: auto;
            }
            /* One line each, as the card's height is fixed. */
            .state,
            .name,
            .text,
            .lane-name {
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
            /* Six columns, so that a line of two and a line of three both fill the width. */
            .doors {
                flex: none;
                display: grid;
                grid-template-columns: repeat(6, minmax(0, 1fr));
                gap: 8px;
                margin-top: 10px;
            }
            .door {
                min-width: 0;
                margin: 0;
                padding: 8px 2px 6px;
                border: 0;
                border-radius: 12px;
                background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                font: inherit;
                text-align: center;
                color: inherit;
                cursor: pointer;
            }
            .door svg {
                display: block;
                height: 43px;
                margin: 0 auto 3px;
            }
            .two-lines svg {
                height: 36px;
            }
            .unknown svg {
                opacity: 0.5;
            }
            .name,
            .text {
                display: block;
            }
            .name {
                font-size: 14px;
                line-height: 18px;
                font-weight: 500;
            }
            .text {
                font-size: 12px;
                line-height: 15px;
                color: var(--secondary-text-color);
            }
            /* The names take the room the longest one needs, up to a limit. */
            .day {
                flex: none;
                display: grid;
                grid-template-columns: fit-content(88px) minmax(0, 1fr);
                column-gap: 8px;
                margin-top: 8px;
            }
            .lane {
                display: grid;
                grid-column: 1 / -1;
                grid-template-columns: subgrid;
                align-items: center;
                height: 14px;
            }
            .lane-name {
                min-width: 0;
                font-size: 11px;
                line-height: 14px;
                color: var(--secondary-text-color);
            }
            .strip {
                position: relative;
                height: 10px;
                border-radius: 4px;
                overflow: hidden;
                background: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
            }
            .strip i {
                position: absolute;
                inset-block: 0;
                left: var(--at);
            }
            .locked {
                background: color-mix(in srgb, var(--success-color, #43a047) 38%, transparent);
            }
            /* Opaque, as the lock may have been locked while the door itself had no data. */
            .strip .unknown {
                background: repeating-linear-gradient(
                    135deg,
                    color-mix(in srgb, var(--secondary-text-color) 40%, var(--card-background-color, #fff)) 0 2px,
                    color-mix(in srgb, var(--secondary-text-color) 14%, var(--card-background-color, #fff)) 2px 5px
                );
            }
            .open {
                background: var(--info-color, #039be5);
            }
            /* A door opened just now is seen too, at the strip's very end. */
            .strip .open {
                left: min(var(--at), 100% - 2px);
                min-width: 2px;
            }
            .axis {
                grid-column: 2;
                display: flex;
                justify-content: space-between;
                gap: 8px;
                margin-top: 2px;
                font-size: 10.5px;
                line-height: 12px;
                white-space: nowrap;
                color: var(--secondary-text-color);
            }
            .keys,
            .key {
                display: flex;
                align-items: center;
            }
            .keys {
                gap: 12px;
            }
            .key i {
                width: 10px;
                height: 8px;
                margin-inline-end: 4px;
                border-radius: 2px;
            }
            .door:focus-visible,
            .strip:focus-visible {
                outline: 2px solid var(--primary-color);
                outline-offset: 1px;
            }
            @media (hover: hover) {
                .door:hover {
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }
            }
            .narrow {
                display: none;
            }
            @container (max-width: 399px) {
                ha-card {
                    padding: 12px;
                }
                .day {
                    grid-template-columns: fit-content(64px) minmax(0, 1fr);
                }
                .axis {
                    gap: 6px;
                }
                .keys {
                    gap: 8px;
                }
                .wide {
                    display: none;
                }
                .narrow {
                    display: inline;
                }
            }
        `,
    ];
}

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL: string;
    preview: boolean;
}

if (!customElements.get("doors-card")) {
    customElements.define("doors-card", DoorsCard);
    const registry = window as unknown as { customCards?: CardRegistration[] };
    registry.customCards = registry.customCards ?? [];
    const viewer = new Viewer();
    registry.customCards.push({
        type: "doors-card",
        name: viewer.text("common.name"),
        description: viewer.text("common.description"),
        documentationURL: "https://github.com/jesmak/doors-card",
        preview: true,
    });
    console.info(
        `%c DOORS-CARD %c ${__CARD_VERSION__} `,
        "color: orange; font-weight: bold; background: black",
        "color: white; font-weight: bold; background: dimgray",
    );
}
