import { describe, expect, it } from "vitest";
import { doorsAcross, doorsOf, sizeOf, wrongOption } from "../src/types";
import type { DoorsCardConfig } from "../src/types";

const withDoors = (count: number): DoorsCardConfig => ({
    type: "custom:doors-card",
    doors: Array.from({ length: count }, (_, index) => ({ door: `binary_sensor.door_${index}` })),
});

describe("the size", () => {
    it("is four rows for one line of doors and six for two", () => {
        expect([0, 1, 3, 4, 6].map((count) => sizeOf(withDoors(count)).rows)).toEqual([4, 4, 4, 6, 6]);
        expect(sizeOf(withDoors(3)).height).toBe(248);
    });

    it("fills the lines of doors", () => {
        const across = (count: number) => Array.from({ length: count }, (_, index) => doorsAcross(count, index));
        expect([1, 2, 3, 4, 5, 6].map(across)).toEqual([[1], [2, 2], [3, 3, 3], [2, 2, 2, 2], [3, 3, 3, 2, 2], [3, 3, 3, 3, 3, 3]]);
    });
});

describe("the options", () => {
    it("leave out a door with neither a sensor nor a lock, which the editor has just added", () => {
        const doors = [{ door: "binary_sensor.front" }, { name: "New" }, { lock: "lock.shed" }, {}];
        expect(doorsOf({ type: "custom:doors-card", doors })).toEqual([doors[0], doors[2]]);
    });

    it("are named when the card can't use them", () => {
        const wrong = (options: Record<string, unknown>) => wrongOption({ ...withDoors(1), ...options } as DoorsCardConfig);
        expect(wrong({})).toBeUndefined();
        expect(wrong({ title: 5, icon: "mdi:door", icon_mode: "custom", icon_color: false })).toBeUndefined();
        expect(wrong({ icon_mode: "own" })).toBe("icon_mode");
        expect(wrong({ icon_color: "yes" })).toBe("icon_color");
        expect(wrong({ keep_locked: true })).toBe("keep_locked");
        expect(wrong({ doors: "binary_sensor.front" })).toBe("doors");
        expect(wrong({ doors: ["binary_sensor.front"] })).toBe("doors");
        expect(wrong({ doors: [{ door: "binary_sensor.front", lock: ["lock.front"] }] })).toBe("doors.lock");
    });
});
