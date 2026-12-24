# DarrenMemorial — Milk Run Scheduler

A local, offline web app that replaces the Excel/VBA Milk Run workflow.

- Paste the Dump data directly into the app, then click **🔄 Refresh**.
- Venue, contact, vehicle and run-order configuration is stored in the browser's `localStorage`.
- Configuration can be exported to and imported from a JSON file.
- The generated schedule can be copied to the clipboard (**📑 Copy All Schedules within Date Range**).
- Upload the transfer report (.xlsx, PowerBI export) on the Schedules page to build the schedule from transfers and load the booklet items in one step — no Dump paste needed for transfers. Then click **Download PDF** beside a vehicle's schedule to download its booklet. Pages use landscape A4, with that vehicle's schedule first. Stops are matched to booklet items by transfer order ID only (ignoring leading zeroes in its numeric part), regardless of date; each order in the booklet shows its transfer date(s) from the report. Consecutive stops at a venue share a page; returning to that venue after other stops starts a new page in schedule order. Identical product lines within a transfer are combined by summing their quantities. Missing transfer rows are flagged with an R2 warning without stopping the booklet.
- Upload the transfer CSV on the Schedules page instead if you only need booklet item details without changing the schedule. The CSV only shows one way of each transfer, so return transfers are inferred by incrementing the transfer ID and reversing the route, using the CSV return date. That inference only fills gaps: explicit report rows always win.
- **Driver QR** beside **Download PDF** shows a QR code carrying that run's front page inside the link itself (in the URL fragment, which browsers never send to the server, so the schedule is never uploaded). The driver scans it with the iPad camera and gets one landscape screen: map on the left, runsheet on the right scrolling in its own frame, current time big above the runsheet. Ticking a stop shifts every later stop by the same amount, earlier or later (planned time kept beside it; chain of responsibility, no penalty framing either way). Stops are numbered in order on the map with the route line drawn, a truck marker drives along the route to the next stop as each one is ticked off (ticks save on the iPad, done stops collapse to one line), tapping a venue name opens Apple Maps directions to its loading dock address (set per venue on the Configuration page; falls back to searching the venue name), and a **Call** button on stops whose contact contains a phone number shows a QR code the driver scans with their phone to call that number. The map uses each venue's exact loading dock pin when set (Configuration page, **📍 Map** beside a venue: search, click, drag the pin to the dock, Save pin), otherwise it geocodes venue addresses/names via OpenStreetMap (Nominatim, cached on the iPad), and draws the route via OSRM, so it needs internet; if either is unreachable the list still works. It is a morning snapshot: change the run and the driver needs a fresh scan. The iPad needs internet for the first load.
- Each Uber stop also has a **Download RTF** action. Its A4 form includes transfer IDs and configured site contacts when available; addresses remain blank because they are not in the source data. Uber transfers match by normalized transfer ID regardless of date, since urgent runs may not follow the scheduled date. Item rows are filled only when every transfer matches and shares one route; otherwise the form provides ten blank rows for handwriting. RTF files open in Word without an additional export library.
- No Dump data, configuration, or generated schedule is uploaded to any server.

## Run it

1. Download or clone this repository.
2. Open `index.html` in Chrome, Edge, Firefox or Safari.
3. Paste the Dump table into the **Paste Dump data** area (only base jobs are needed if you uploaded the transfer report), or upload the transfer report (.xlsx) instead for transfers.
4. Click **🔄 Refresh**.

No installation, build step, internet connection, or backend server is required.

The PDF export uses locally bundled jsPDF and jsPDF-AutoTable libraries; their MIT licenses are in `vendor/`.

## Dump input

The app expects the same tab-separated columns used by the existing Excel Dump sheet:

| Column | Use |
|---|---|
| A | Must contain `TRUE` or `FALSE` |
| E | Base-job time |
| F | Transfer type |
| G | `Ship` or `Receive` |
| H | Transfer / job number |
| I | Description |
| J | Date, preferably `dd-mm-yyyy` or `dd/mm/yyyy` |
| L | Ship-from venue |
| P | Managed-by / receive venue |
| Q | `CLOSED` exclusion flag |

Column H numbers are stored as pasted; leading zeroes are dropped only when displaying them in the runsheet and when matching transfers to booklet rows.

## Transfer report (.xlsx)

The PowerBI export has one row per item, with these columns: `DISPATCHDATE`, `TRANSFERORDERID`, `Transfer DESCRIPTION`, `SKU`, `Equipment DESCRIPTION`, `From SITENAME`, `To SITENAME`, `Managed by`, `ORDEREDQTY`.

- Each transfer becomes a Ship at its From site and a Receive at its To site, on the dispatch date. A base end is warehouse activity, not a stop — the same as a Dump transfer at the base.
- Dispatch times are ignored; the app calculates run order, so activities use a neutral midday time.
- Returns are explicit rows in the report (description starts `ReturnOrder`), so no return is derived from them.
- Blank rows, zero-quantity lines and the `Applied filters` footer row are skipped.
- Once a report is loaded it supplies the booklet item details and the initial transfer schedule. As soon as there is a Dump paste, the paste is the schedule: transfers come from the paste only, report transfers that do not appear in the paste drop out, and booklet items still come from the report. Clearing the paste box and hitting Refresh brings the report schedule back. Use the **✖️ Clear report** button next to **📊 Import Transfer Report** to go back to Dump-only scheduling.

## Picklist (.rtf)

Upload a picklist export on the Schedules page to build base jobs without pasting the Dump. Each order becomes two base jobs at the customer base (ref = order number, description = Order Desc): a Ship on the Delivery date/time and a Receive on the Pick up date/time. Repeated sections for one order are merged.

- EA Online Webinars orders are excluded entirely.
- S-Assign (subrental) items show in the unassigned base jobs area in dark green, with Qty, Description and Transfer/PO.
- Transfer items are kept with their kit grouping and the order they serve: in the booklet they appear grouped under their kit name, highlighted amber, with a Picklist order line on the transfer. Kit headers with no item rows contribute nothing. Transfer items with no transfer ID in Transfer/PO cannot be linked and show without the highlight.
- Picklist base jobs win over Dump base jobs with the same order, date and kind. Use the **✖️ Clear picklist** button next to **📝 Picklist** to go back to Dump base jobs.
- A base job assigned to a vehicle gets its own page in that vehicle's PDF booklet, listing all its picklist items grouped under their kit names, with Product ID, Description, Qty, Status and Transfer/PO. The page also shows the order's Ship to address. The runsheet keeps just the job number (leading zeroes dropped, e.g. `1008082`) and the job description; Dump base jobs have no items so they get no page.

## Runsheets

- In the Change run dialog, ticking **Crewed Transfer** assigns the chosen transport but gives that stop its own separate runsheet in the list, with its own booklet PDF. It has no effect for Unassigned or an external method (Uber, KIS, Live Event).
- When a vehicle has a crewed run, its milk run shows a **CREWED RUN - See separate schedule** block for those times, so the vehicle reads as unavailable there. Only a crewed stop with a set time blocks the run; an unlocked crewed stop shows no block.
- If a stop is locked to a time, the stops after it in the run continue from after that time instead of filling the gap before it.
- The front sheet of a vehicle PDF booklet is that run's runsheet, job number and description only. The subrental item lines stay on screen and on the base job pages, not on the front sheet.

## Configuration

Open **Config** to manage venues, vehicles and run order.

- Lunch break length (minutes) is set under **Schedule** in Config; it applies to the shared lunch on the next Refresh. Default 60.

Venue fields:

- Venue name
- Onsite contact
- Vehicle type: `TRUCK` or `VAN`
- Stops per day
- Truck AM order
- Truck PM order
- Van order

Changes are saved automatically to `localStorage` on the current computer.

Use **Export config JSON** to create a portable backup, and **Import config JSON** to restore it.

## Privacy

This is a fully local application:

- Pasted Dump data remains in browser memory only.
- Imported files are read locally by the browser.
- Configuration is saved in the browser's local storage.
- Exports are generated and downloaded locally.
- There is no backend, telemetry, cloud storage, or external API call.
