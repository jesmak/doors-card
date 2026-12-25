# Doors card

Home Assistant dashboard card for a home's doors and their locks, as they are now and over the last 24 hours.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<p>
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="https://raw.githubusercontent.com/jesmak/doors-card/main/docs/images/locked-dark.png"
    />
    <img
      src="https://raw.githubusercontent.com/jesmak/doors-card/main/docs/images/locked-light.png"
      width="400"
      alt="Three doors side by side, two of them locked and one without a lock closed, a switch that keeps them locked, and a strip for each door with its openings and locked times over the last 24 hours"
    />
  </picture>
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="https://raw.githubusercontent.com/jesmak/doors-card/main/docs/images/open-dark.png"
    />
    <img
      src="https://raw.githubusercontent.com/jesmak/doors-card/main/docs/images/open-light.png"
      width="400"
      alt="Six doors on two lines, with a warning that the garage door has been open for 42 minutes and nobody is home"
    />
  </picture>
</p>

## What is it?

A custom card that answers whether the doors are shut and locked. It shows up to six doors, each drawn as it is now, and
under them a strip for each with its openings and locked times over the last 24 hours. The line under the title is the
most pressing thing about all of them, such as a lock that has jammed or a door left open when nobody is home.

A door can have a contact sensor, a lock or both, and it can be a garage door. The card finds nothing out by itself. It
shows what these entities say in Home Assistant, whatever the integration behind them is.

The card never turns a lock and never moves a garage door. With a helper of your own it has a switch for keeping the
doors locked, and [an automation of yours](#keeping-the-doors-locked) does the locking.

## Installation

### With the Marketplace

1. Open Settings › Marketplace, choose Add from link and paste `https://github.com/jesmak/doors-card`
2. Open Doors card in the Marketplace and choose Install
3. Refresh your browser

### Manual

1. Take `dist/doors-card.js` from the source code of the [latest release][releases] and copy it to the `config/www`
   folder of your Home Assistant installation
2. In Home Assistant settings, open dashboards, click the three dots at the top right and open resources
3. Add a new resource with the path `/local/doors-card.js` and type JavaScript
4. Refresh your browser

## Options

Every option can be set in the card's visual editor.

| Name          | Type    | Description                                                                                                                          | Default                                   |
| ------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| `type`        | string  | `custom:doors-card`                                                                                                                  | required                                  |
| `doors`       | list    | The doors, from one to six ([below](#doors))                                                                                         | required                                  |
| `title`       | string  | Replaces the default title. A title of a space, or an empty one in YAML, hides it, and the state of the doors takes its place        | Doors                                     |
| `icon_mode`   | string  | `auto` is the icon of the doors' state. `custom` is `icon`, and no icon without one                                                  | `custom` with an `icon`, otherwise `auto` |
| `icon`        | string  | An icon of your own, such as `mdi:home`, with `icon_mode: custom`                                                                    |                                           |
| `icon_color`  | boolean | Whether the icon takes the colour of the doors' state                                                                                | `true`                                    |
| `keep_locked` | string  | An `input_boolean` or a `switch` that says whether the doors are to be locked ([below](#keeping-the-doors-locked))                   |                                           |
| `presence`    | string  | What says whether anyone is home, such as `zone.home`. An open door is then a warning when nobody is ([below](#when-nobody-is-home)) |                                           |

### Doors

Each door needs a `door`, a `lock` or both.

| Name      | Type   | Description                                                                                                       | Default                                   |
| --------- | ------ | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `door`    | string | The door's contact sensor, a `binary_sensor`, or a garage door or a gate, a `cover`                               |                                           |
| `lock`    | string | The door's lock                                                                                                   |                                           |
| `battery` | string | The battery level of its sensor or its lock, in per cent. The door shows a warning when 20% or less of it is left |                                           |
| `name`    | string | The door's name                                                                                                   | the name of the sensor's or lock's device |

## What it shows

- **The doors**, up to three side by side. Four are two and two, five are three and two. A door is drawn shut or open, with
  a padlock when it has a lock. A garage door, one whose device class is `garage` or `garage_door`, is drawn as one, with
  an arrow while it moves. A door with only a lock is a large padlock.
- **What each door says**, the first of these that applies:
  - Home Assistant doesn't have its sensor or its lock
  - Its lock is jammed
  - It is open, and for how long
  - Its sensor has no data
  - Its lock is locking, or hasn't locked though it should have
  - Its battery is low
  - It is locked or not, or closed when it has no lock, or its lock has no data
- **The last 24 hours**, a strip for each door. An opening is at least 2 pixels wide, however short it was. Time without
  data is hatched. Moving a pointer or a finger along a strip shows the times, and with the keyboard the arrow keys go
  from opening to opening.
- **The details** of a door's lock, or of its sensor when it has no lock, open with a tap on the door. That is where a lock
  is turned.

Missing data is never shown as closed or locked. A gap of less than three minutes in the data isn't shown at all, as a
sensor that drops out for a moment usually comes back as it was, and so does everything when Home Assistant restarts.

<p>
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="https://raw.githubusercontent.com/jesmak/doors-card/main/docs/images/locks-dark.png"
    />
    <img
      src="https://raw.githubusercontent.com/jesmak/doors-card/main/docs/images/locks-light.png"
      width="510"
      alt="Three doors with only a lock, drawn as large padlocks, one of them not locked"
    />
  </picture>
</p>

### Keeping the doors locked

`keep_locked` is a helper of your own, on when the doors are to be locked. The card gets a switch that turns it. While it
is on, a door that isn't locked is a warning, after the minute its lock is given to lock itself. Without `keep_locked` an
unlocked door is only shown as not locked.

The switch turns nothing but the helper. The locking is up to an automation, such as this one, which locks the front door
when the helper is turned on and whenever the door has been closed for 10 seconds:

```yaml
triggers:
  - trigger: state
    entity_id: input_boolean.keep_doors_locked
    to: "on"
  - trigger: state
    entity_id: binary_sensor.front_door
    to: "off"
    for: "00:00:10"
conditions:
  - condition: state
    entity_id: input_boolean.keep_doors_locked
    state: "on"
  - condition: state
    entity_id: binary_sensor.front_door
    state: "off"
actions:
  - action: lock.lock
    target:
      entity_id: lock.front_door
```

### When nobody is home

With `presence`, an open door is a warning when nobody is home. A garage door that is closing isn't. `presence` can be

- a zone, where the number of people in it counts. `zone.home` covers everyone who has a person in Home Assistant
- a person or a device tracker, away whenever it isn't `home`
- a group, a helper or a presence sensor, away when it is `off` or `not_home`

When it has no data, somebody is taken to be home.

## Sizes

The card takes a whole section. Its height follows from the number of doors, 4 rows of a sections view with one to three
doors and 6 rows with four to six, and is the same on other kinds of views.

## Examples

### A front door with a lock and a back door without

```yaml
type: custom:doors-card
doors:
  - door: binary_sensor.front_door
    lock: lock.front_door
    battery: sensor.front_door_battery
  - door: binary_sensor.back_door
```

### A switch that keeps the doors locked, and a warning when nobody is home

```yaml
type: custom:doors-card
keep_locked: input_boolean.keep_doors_locked
presence: zone.home
doors:
  - name: Front door
    door: binary_sensor.front_door
    lock: lock.front_door
  - name: Side door
    door: binary_sensor.side_door
    lock: lock.side_door
  - name: Garage
    door: cover.garage_door
```

### Only locks

```yaml
type: custom:doors-card
title: Locks
doors:
  - lock: lock.front_door
  - lock: lock.shed
```

## Data

Everything comes from your own Home Assistant, and the card sends nothing anywhere else. The last 24 hours come from its
recorder, so the doors' sensors and locks must not be excluded from it. The card reads them when it opens and every ten
minutes after that, and adds the changes in between itself. How long a door has been open comes from there too, so a
restart of Home Assistant doesn't start it over.

## Translating

The card's texts are in `src/localize/languages/`, one JSON file per language, named by its language code, such as
`en.json` and `fi.json`. To add a language, copy `en.json` to the new language's code, such as `sv.json`, and translate
the values. A file may name a region, such as `pt-br.json`. It is used for `pt-BR`, falling back to a file for the
language alone (`pt.json`), and then to English. Nothing else needs changing. The card finds the file by itself and uses
it when Home Assistant is set to that language.

| Language | State      |
| -------- | ---------- |
| English  | Up to date |
| Finnish  | Up to date |

A text left out falls back to English. The clock times follow the language, the time format and the time zone of the
viewer's Home Assistant profile.

## Development

Requires Node 22.13 or newer.

```
npm install
npm run check
```

`npm run check` typechecks, lints, checks formatting, runs the tests and builds `dist/doors-card.js`, which is the file the
Marketplace installs and is committed to the repository.

| Path                      | What it contains                                                |
| ------------------------- | --------------------------------------------------------------- |
| `src/doors-card.ts`       | The card itself                                                 |
| `src/editor.ts`           | The visual editor                                               |
| `src/doors.ts`            | How the doors are now, and what their last 24 hours held        |
| `src/picture.ts`          | The drawings of the doors                                       |
| `src/types.ts`            | The options, how the doors are laid out and the card's height   |
| `src/format.ts`           | Texts, times and numbers in the viewer's language and time zone |
| `src/hass.ts`             | The parts of Home Assistant's frontend the card uses            |
| `src/look.ts`             | The look shared with the author's other cards                   |
| `src/editor-parts.ts`     | The editor's parts, shared the same way                         |
| `src/localize/languages/` | The card's texts, one JSON file per language                    |
| `docs/screenshots.json`   | The made-up doors the README's screenshots are taken of         |
| `tests/`                  | Tests, run with vitest                                          |

## Contributing

Pull requests are welcome. Open them against the `dev` branch, where the work for the next release is collected.
`main` holds the latest release and moves only when a new one is made, so this README always describes the released
version.

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

<a href="https://www.buymeacoffee.com/jesmak"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-black.png" height="40" alt="Buy me a coffee"></a>

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/doors-card.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/doors-card?style=for-the-badge
[releases]: https://github.com/jesmak/doors-card/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/doors-card/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Custom-orange.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=doors-card&category=plugin
[license-shield]: https://img.shields.io/github/license/jesmak/doors-card.svg?style=for-the-badge
