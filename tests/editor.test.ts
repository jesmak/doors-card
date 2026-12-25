import { afterEach, describe, expect, it } from "vitest";
import "../src/editor";
import type { DoorsCardEditor } from "../src/editor";
import type { HomeAssistant } from "../src/hass";
import type { DoorsCardConfig } from "../src/types";

type Form = HTMLElement & { data: Record<string, unknown>; schema: { name: string }[] };

const hass = { states: {}, locale: { language: "en" } } as unknown as HomeAssistant;

async function open(options: Partial<DoorsCardConfig> = {}) {
    const editor = document.createElement("doors-card-editor") as DoorsCardEditor;
    let config: DoorsCardConfig = { type: "custom:doors-card", ...options };
    editor.setConfig(config);
    editor.hass = hass;
    editor.addEventListener("config-changed", (event) => (config = (event as CustomEvent).detail.config));
    document.body.append(editor);
    await editor.updateComplete;
    const find = (selector: string) => [...editor.renderRoot.querySelectorAll<HTMLElement>(selector)];
    const act = async (action: () => void) => {
        action();
        // Leaving a field sends what was typed in it.
        editor.dispatchEvent(new Event("focusout"));
        await editor.updateComplete;
        return config;
    };
    return {
        find,
        fields: (index: number) => (find("ha-form")[index] as Form).schema.map(({ name }) => name),
        click: (selector: string, index = 0) => act(() => find(selector)[index]!.click()),
        /** Changes a form as Home Assistant does, handing back all of its data with the change in it. */
        change: (index: number, value: Record<string, unknown>) => {
            const form = find("ha-form")[index] as Form;
            return act(() => form.dispatchEvent(new CustomEvent("value-changed", { detail: { value: { ...form.data, ...value } } })));
        },
    };
}

afterEach(() => document.body.replaceChildren());

const DOORS = [{ door: "binary_sensor.front" }, { lock: "lock.shed", name: "Shed" }];

describe("the editor", () => {
    it("writes nothing that is at its default", async () => {
        const editor = await open();
        expect(await editor.change(0, { title: "Home" })).toEqual({ type: "custom:doors-card", title: "Home" });
        expect(await editor.change(0, { title: undefined })).toEqual({ type: "custom:doors-card" });
        expect(await editor.change(1, { keep_locked: "input_boolean.keep", presence: "" })).toEqual({
            type: "custom:doors-card",
            keep_locked: "input_boolean.keep",
        });
    });

    it("has the icon's picker only for a custom one, and its colour only when there is an icon", async () => {
        const editor = await open();
        expect(editor.fields(0)).toEqual(["title", "icon_mode", "icon_color"]);
        expect(await editor.change(0, { icon_mode: "custom" })).toMatchObject({ icon_mode: "custom" });
        expect(editor.fields(0)).toEqual(["title", "icon_mode", "icon"]);
        expect(await editor.change(0, { icon: "mdi:home", icon_color: false })).toMatchObject({ icon: "mdi:home", icon_color: false });
        expect(await editor.change(0, { icon_mode: "auto", icon_color: true })).toEqual({ type: "custom:doors-card" });
    });

    it("adds a door, opens it and fills it in", async () => {
        const editor = await open({ doors: DOORS });
        await editor.click(".editor-add");
        expect(editor.fields(1)).toEqual(["door", "lock", "battery", "name"]);
        const { doors } = await editor.change(1, { door: "cover.garage", lock: "" });
        expect(doors).toEqual([...DOORS, { door: "cover.garage" }]);
    });

    it("moves and removes a door, and the open one stays open", async () => {
        const editor = await open({ doors: DOORS });
        await editor.click(".editor-pick", 1);
        expect((await editor.click('[title="Move up"]', 1)).doors).toEqual([DOORS[1], DOORS[0]]);
        expect((editor.find("ha-form")[1] as Form).data).toEqual(DOORS[1]);
        expect((await editor.click('[title="Remove"]', 1)).doors).toEqual([DOORS[1]]);
        expect((editor.find("ha-form")[1] as Form).data).toEqual(DOORS[1]);
        const below = await open({ doors: DOORS });
        await below.click(".editor-pick", 1);
        expect((await below.click('[title="Remove"]', 0)).doors).toEqual([DOORS[1]]);
        expect((below.find("ha-form")[1] as Form).data).toEqual(DOORS[1]);
    });

    it("offers no seventh door", async () => {
        const doors = Array.from({ length: 6 }, (_, index) => ({ lock: `lock.door_${index}` }));
        expect((await open({ doors })).find(".full")).toHaveLength(1);
        expect((await open({ doors: doors.slice(1) })).find(".full")).toHaveLength(0);
    });
});
