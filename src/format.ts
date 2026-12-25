/** Texts, times and percentages as the viewer reads them. */
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";

/** The viewer's language, time zone and clock. Its formatters are made once, as making one costs far more than using it. */
export class Viewer {
    private readonly language: string;
    private readonly time: Intl.DateTimeFormat;
    private readonly share: Intl.NumberFormat;

    public constructor(hass?: HomeAssistant) {
        this.language = hass?.locale?.language ?? hass?.language ?? browserLanguage();
        const choice = hass?.locale?.time_format;
        // "system" follows the browser's own locale, as Home Assistant itself does, not the language Home Assistant is in.
        const own = () =>
            new Intl.DateTimeFormat(choice === "system" ? undefined : this.language, { hour: "numeric" }).resolvedOptions().hour12;
        const half = choice === "12" || (choice !== "24" && own() === true);
        this.time = new Intl.DateTimeFormat(this.language, {
            hour: "numeric",
            minute: "2-digit",
            hourCycle: half ? "h12" : "h23",
            timeZone: hass?.locale?.time_zone === "server" ? hass.config?.time_zone : undefined,
        });
        this.share = new Intl.NumberFormat(this.language, { style: "percent", maximumFractionDigits: 0 });
    }

    /** A text with its `{name}`s filled in. */
    public text(key: string, values: Record<string, string | number> = {}): string {
        return translate(this.language, key).replace(/\{(\w+)\}/g, (whole, name: string) => String(values[name] ?? whole));
    }

    /** "14.21" in Finnish, "2:21 PM" in English. */
    public clock(time: number): string {
        return this.time.format(time);
    }

    /** "47 %" in Finnish, "47%" in English. */
    public percent(value: number): string {
        return this.share.format(value / 100);
    }
}
