# 5. Colour design system

All values are CSS variables in `:root`, `assets/css/styles.css`.

| Role | Token | HEX |
|---|---|---|
| Primary | `--ember` | `#F7451F` |
| Secondary | `--flame` | `#FB702B` |
| Accent | `--amber` | `#FBA53E` |
| Light background | `--paper` | `#FAF5EF` |
| Dark background | `--black`, `--cocoa` | `#0B0A0A`, `#2A1610` |
| Product surface | `--surface` | `#F5EFE8` |
| Muted background | `--ivory`, `--sand` | `#F2EAE0`, `#E6D8C8` |
| Border | `--line` (fields: `--field`) | `#E4DAD0`, `#8A7D73` |
| Primary text | `--ink` | `#17120F` |
| Secondary text | `--muted` (on dark: `--on-dark`) | `#62574F`, `#DDD0C4` |
| Success | `--wa`, `--ok-soft` | `#0B7A3E`, `#DCF0E2` |
| Warning | `--honey` with ink text | `#FFECCD` |
| Error | `--error` | `#A81C04` |
| Interactive | ember or ink at rest, amber or ember on hover, ink outline on focus (amber on dark) | |
| Tints and shades | `--ember-deep`, `--peach`, `--blush`, `--cocoa-2` | `#B12C0A`, `#FFC9AC`, `#FFE6DA`, `#46261B` |

## Measured contrast

| Pair | Ratio | Rule |
|---|---|---|
| ink on ember | 5.2:1 | All button text on ember |
| white on ember | 3.6:1 | **Large headings only** |
| ink on amber | 9.3:1 | |
| ink on peach | 12.6:1 | |
| muted on paper | 6.5:1 | |
| ember-deep on white | 6.5:1 | Ember as small text |
| on-dark on cocoa | 11.4:1 | |
| amber on black | 9.9:1 | Active link |
| white on WhatsApp green | 5.4:1 | |
| ember on black | 5.5:1 | |

Colour never carries meaning alone: the active page also has an underline, errors have a message, and badges have words.
