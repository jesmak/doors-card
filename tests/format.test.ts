import { describe, expect, it } from "vitest";
import { Viewer } from "../src/format";
import type { HomeAssistant } from "../src/hass";

const AFTERNOON = Date.parse("2026-01-15T12:21:00Z");

/** The afternoon's time in Helsinki, the server's zone here, by a profile's language and time format. */
const clock = (language: string, time_format?: string) =>
    new Viewer({
        locale: { language, time_format, time_zone: "server" },
        config: { time_zone: "Europe/Helsinki" },
    } as unknown as HomeAssistant)
        .clock(AFTERNOON)
        .replace(/\s/g, " ");

describe("the clock", () => {
    it("is the language's own, or the 12 or 24 hours the profile has", () => {
        expect(["language", "12", "24"].map((format) => clock("en", format))).toEqual(["2:21 PM", "2:21 PM", "14:21"]);
        expect(["language", "24"].map((format) => clock("fi", format))).toEqual(["14.21", "14.21"]);
        expect(clock("fi", "12")).toMatch(/^2\.21 \D+$/);
    });

    it("follows the browser's clock, not the language, when the profile says so", () => {
        const half = new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12;
        for (const language of ["en", "fi"]) expect(clock(language, "system").startsWith("14")).toBe(!half);
    });
});
