/**
 * The card's visual editor, in one column in the order the card is read: the header, the doors, each opening its own
 * settings under it, and what says that they are to be locked and that somebody is home. Home Assistant's own forms draw
 * the fields. Only what differs from the defaults is written.
 */
import { LitElement, css, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { Typing, dropdown, editorList, editorListStyle, editorTools, helperOf, typedOnly } from "./editor-parts";
import { nameOf } from "./doors";
import { Viewer } from "./format";
import type { HomeAssistant } from "./hass";
import { ICON_MODES, MAX_DOORS, iconModeOf, wrongOption } from "./types";
import type { DoorConfig, DoorsCardConfig } from "./types";

type FormData = Record<string, unknown>;
type Schema = Record<string, unknown>[];

const entity = (...filter: Record<string, unknown>[]) => ({ entity: { filter } });

const DOOR: Schema = [
    {
        name: "door",
        selector: entity(
            { domain: "binary_sensor", device_class: ["door", "garage_door", "opening", "window"] },
            { domain: "cover", device_class: ["door", "garage", "gate"] },
        ),
    },
    { name: "lock", selector: entity({ domain: "lock" }) },
    { name: "battery", selector: entity({ domain: "sensor", device_class: "battery" }) },
    { name: "name", selector: { text: {} } },
];

const HOME: Schema = [
    { name: "keep_locked", selector: entity({ domain: ["input_boolean", "switch"] }) },
    {
        name: "presence",
        selector: entity(
            { domain: ["zone", "person", "group", "input_boolean", "device_tracker"] },
            { domain: "binary_sensor", device_class: ["presence", "occupancy"] },
        ),
    },
];

/** The fields typed into, whose changes wait for typing to pause. */
const TEXTS = ["title", "name"];

/** An object without what is empty. */
function filled<T extends object>(value: T): T {
    return Object.fromEntries(Object.entries(value).filter(([, given]) => given != null && given !== "")) as T;
}

export class DoorsCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: DoorsCardConfig = { type: "custom:doors-card" };
    /** The door whose settings are open. */
    @state() private door?: number;
    private readonly typing = new Typing(this, () => this.send());

    /** An option the form can't show sends Home Assistant to the YAML editor instead. */
    public setConfig(config: DoorsCardConfig): void {
        const wrong = wrongOption(config);
        if (wrong) throw new Error(new Viewer(this.hass).text("common.wrong_option", { option: wrong }));
        this.config = config;
    }

    private send(): void {
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    /** Sets options of the card, or takes out the ones that are undefined. */
    private set(options: Partial<DoorsCardConfig>, typed = false): void {
        const config = Object.fromEntries(Object.entries({ ...this.config, ...options }).filter(([, value]) => value !== undefined));
        this.config = config as DoorsCardConfig;
        this.typing.changed(typed);
    }

    private form(text: (key: string) => string, data: FormData, schema: Schema, changed: (value: FormData) => void): TemplateResult {
        return html`<ha-form
            .hass=${this.hass}
            .data=${data}
            .schema=${schema}
            .computeLabel=${({ name }: { name: string }) => text(`editor.${name}`)}
            .computeHelper=${({ name }: { name: string }) => helperOf(text, name, text("common.title"))}
            @value-changed=${(event: CustomEvent<{ value: FormData }>) => {
                event.stopPropagation();
                changed(event.detail.value);
            }}
        ></ha-form>`;
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) return nothing;
        const { config } = this;
        const viewer = new Viewer(this.hass);
        const text = (key: string) => viewer.text(key);
        const custom = iconModeOf(config) === "custom";
        const header: Schema = [
            { name: "title", selector: { text: {} } },
            dropdown("icon_mode", ICON_MODES, text),
            ...(custom ? [{ name: "icon", selector: { icon: {} } }] : []),
            ...(custom && !config.icon ? [] : [{ name: "icon_color", selector: { boolean: {} } }]),
        ];
        const shown = { title: config.title, icon_mode: iconModeOf(config), icon: config.icon, icon_color: config.icon_color ?? true };
        return html`${this.form(text, shown, header, (value) => this.setHeader(value))} ${this.renderDoors(text)}
        ${this.form(text, { keep_locked: config.keep_locked, presence: config.presence }, HOME, ({ keep_locked, presence }) =>
            this.set({ keep_locked: (keep_locked as string) || undefined, presence: (presence as string) || undefined }),
        )}`;
    }

    private setHeader(value: FormData): void {
        const custom = value.icon_mode === "custom";
        const header: Partial<DoorsCardConfig> = {
            // One set empty in YAML hides it, and stays until it is typed over.
            title: value.title === this.config.title ? this.config.title : (value.title as string) || undefined,
            // An empty custom icon is no icon, so the mode is written with it.
            icon_mode: custom ? "custom" : undefined,
            icon: (custom && (value.icon as string)) || undefined,
            icon_color: value.icon_color === false ? false : undefined,
        };
        this.set(header, typedOnly({ ...this.config, ...header }, this.config, TEXTS));
    }

    private renderDoors(text: (key: string) => string): TemplateResult {
        const doors = this.config.doors ?? [];
        const tools = { up: text("editor.up"), down: text("editor.down"), remove: text("editor.remove") };
        const list = editorList(
            doors.map((door, index) => ({
                icon: door.lock && !door.door ? "mdi:lock" : door.door?.startsWith("cover.") ? "mdi:garage" : "mdi:door",
                title: door.name || door.door || door.lock ? nameOf(this.hass, door) : text("editor.door_new"),
                open: this.door === index,
                toggle: () => (this.door = this.door === index ? undefined : index),
                tools: editorTools(
                    index,
                    doors.length,
                    tools,
                    (by) => this.moveDoor(index, by),
                    () => this.removeDoor(index),
                ),
                form: () =>
                    this.form(text, { ...door }, DOOR, (value) => {
                        const after = filled(value as DoorConfig);
                        this.set({ doors: doors.map((other, i) => (i === index ? after : other)) }, typedOnly(after, door, TEXTS));
                    }),
            })),
            { heading: text("editor.doors"), none: text("editor.doors_none"), add: text("editor.door_add") },
            () => {
                this.door = doors.length;
                this.set({ doors: [...doors, {}] });
            },
        );
        return html`<div class=${doors.length >= MAX_DOORS ? "full" : ""}>${list}</div>`;
    }

    private moveDoor(index: number, by: number): void {
        const doors = [...(this.config.doors ?? [])];
        const target = index + by;
        [doors[index], doors[target]] = [doors[target]!, doors[index]!];
        if (this.door === index) this.door = target;
        else if (this.door === target) this.door = index;
        this.set({ doors });
    }

    private removeDoor(index: number): void {
        if (this.door === index) this.door = undefined;
        else if (this.door !== undefined && this.door > index) this.door -= 1;
        this.set({ doors: this.config.doors!.filter((_, i) => i !== index) });
    }

    static styles = [
        editorListStyle,
        css`
            /* The card has room for no more. */
            .full .editor-add {
                display: none;
            }
        `,
    ];
}

if (!customElements.get("doors-card-editor")) customElements.define("doors-card-editor", DoorsCardEditor);
