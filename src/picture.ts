/** The doors as they are drawn. */
import { html, nothing, svg } from "lit";
import type { TemplateResult } from "lit";
import type { Door } from "./doors";

/** MDI's `help`. */
const QUESTION_MARK =
    "M10,19H13V22H10V19M12,2C17.35,2.22 19.68,7.62 16.5,11.67C15.67,12.67 14.33,13.33 13.67,14.17C13,15 13,16 13,17H10C10,15.33 10,13.92 10.67,12.92C11.33,11.92 12.67,11.33 13.5,10.67C15.92,8.43 15.32,5.26 12,5A3,3 0 0,0 9,8H6A6,6 0 0,1 12,2Z";
const unknown = (place: string, color: string) => svg`<path transform=${place} fill=${color} d=${QUESTION_MARK} />`;

/** How far a garage door's panel comes down in each position, and where its slats are. */
const PANEL = { open: 7, moving: 18, shut: 33 };
const SLATS = [23, 31, 39];
const ARROWS = { opening: "M19 45v-8m-4 4l4-4 4 4", closing: "M19 37v8m-4-4l4 4 4-4" };

/**
 * A door, open or shut, with its lock beside it, and a question mark for either one that nothing is known of. A door with
 * only a lock is a large padlock, as nothing says whether it is open.
 */
export function picture(door: Door): TemplateResult {
    const { open, locked, color, kind } = door;
    const line = open && color ? `var(--${color}-color)` : "var(--state-icon-color)";
    const lock = locked
        ? "var(--success-color)"
        : kind === "jammed" || kind === "late" || kind === "locking"
          ? `var(--${color}-color)`
          : "var(--secondary-text-color)";
    return html`<svg viewBox="0 0 46 50" aria-hidden="true">
        ${
            open === null
                ? padlock(locked, lock)
                : svg`${door.garage ? garage(door, line) : hinged(open, line)}
                      <path d="M2 48h42" stroke=${line} stroke-width="2.5" stroke-linecap="round" />
                      ${smallLock(locked, lock)}`
        }
    </svg>`;
}

function hinged(open: boolean | undefined, line: string) {
    return svg`<path d="M7 48V4h26v44" fill="none" stroke=${line} stroke-width="2.5" />
        ${
            open === undefined
                ? unknown("translate(9.8 16) scale(0.85)", line)
                : open
                  ? svg`<path class="leaf" d="M7 4l16 6v42L7 48z" fill=${line} fill-opacity="0.35" stroke=${line} stroke-width="1.5" />
                        <circle cx="19" cy="30" r="1.8" fill=${line} />`
                  : svg`<rect class="leaf shut" x="10" y="7" width="20" height="41" fill=${line} fill-opacity="0.18" />
                        <circle cx="26" cy="28" r="1.8" fill=${line} />`
        }`;
}

function garage({ open, moving }: Door, line: string) {
    const down = moving ? PANEL.moving : open ? PANEL.open : PANEL.shut;
    return svg`<path d="M3 48V12h32v36" fill="none" stroke=${line} stroke-width="2.5" />
        ${
            open === undefined
                ? unknown("translate(8.8 20) scale(0.85)", line)
                : svg`<rect class="leaf ${open ? "" : "shut"}" x="6" y="15" width="26" height=${down} fill=${line} fill-opacity=${open ? 0.35 : 0.18} />
                      ${SLATS.filter((y) => y < 15 + down).map((y) => svg`<path d="M6 ${y}h26" stroke=${line} stroke-opacity="0.6" />`)}
                      ${moving ? svg`<path d=${ARROWS[moving]} fill="none" stroke=${line} stroke-width="2" />` : nothing}`
        }`;
}

function smallLock(locked: boolean | null | undefined, color: string) {
    if (locked === null) return nothing;
    if (locked === undefined) return unknown("translate(29 25) scale(0.85)", color);
    return svg`<g transform="translate(31 26)">
        <rect x="1" y="7" width="13" height="10" rx="2" fill=${color} />
        <path d=${locked ? "M4 7V4.5a3.5 3.5 0 0 1 7 0V7" : "M4 7V4.5a3.5 3.5 0 0 1 7 0"} fill="none" stroke=${color} stroke-width="2" />
    </g>`;
}

function padlock(locked: boolean | null | undefined, color: string) {
    if (locked === undefined) return unknown("translate(5 6) scale(1.5)", color);
    return svg`<path d=${locked ? "M15.5 22v-6a7.5 7.5 0 0 1 15 0v6" : "M15.5 22v-6a7.5 7.5 0 0 1 15 0"} fill="none" stroke=${color} stroke-width="3.5" />
        <path fill=${color} fill-rule="evenodd" d="M14 22h18a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V26a4 4 0 0 1 4-4zM23 29.9a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2z" />`;
}
