# Test guide: the app with made-up data (mock, no backend)

For the person who checks the screens before the backend is ready. Nothing here reaches a server, and nothing is saved anywhere real.
Work through the steps in order. Write **Pass** or **Fail** in the last column; for a Fail write what you saw.

## Before you start

- The app runs with the mock. In a development build this is `EXPO_PUBLIC_API_MODE=mock`. In the demo APK it is built in.
- Scanning: on the Zebra the trigger works only when the DataWedge profile is set. Otherwise type the code in the scan box and press Enter.
  Steps that say "scan" can be done by typing.
- Log in with any password. The user name picks the behaviour (table below).

## Users

| User name | What it shows |
|---|---|
| `operator` | Full access: Pulp menu, all three loading forms, checks and posting. **Use this one for most steps.** |
| `admin` | Like `operator`, with an administrator role. |
| `noroles` | Logs in, but has no roles: no Pulp menu. |
| `noloading` | Warehouse A01 but no Loading flag: no Pulp menu, and the calls are refused. |
| `otherwh` | Warehouse B02: no Pulp menu. |
| `nocontingency` | Contingency off: Home offers no screen, and a posting is refused. |
| `invalid` | Wrong password answer. |
| `locked` | Account locked. Forgot password gives "locked". |
| `slow` | Answers after 20 seconds, to see a slow connection. |
| `apr`, `ihp`, `apy` | Other warehouses with their own menus. |

Any other name gives a wrong-password answer.

## Test data

| What | Value |
|---|---|
| Plants | 5100, 5103, 5120 |
| Source / destination storage | MKW, MKC, PFW, PFC |
| Printer | KC19, KC21, KC24 |
| Port | IDKRC (Kerinci), IDFTG (Futong) |
| Container type | 20FT, 40FT |
| Special grades | SG1, SG2 (Export), SG3 |
| Valid material | 1000234, 1000235, 1000500 |
| Batches | B001 to B200 (B999 is not valid) |
| IWI 17 | material 1000234, batches B001, B002, B003 |
| IWI 18 | material 1000234, batches B101 to B112 |

## 1. Log in and menus

| # | Step | Expected | Result |
|---|---|---|---|
| L1 | Log in as `operator`. | Home shows the menu tiles, with Pulp showing "3 loading tasks". | |
| L2 | Log in as `invalid`. | A wrong-password message, you stay on log-in. | |
| L3 | Log in as `noroles`. | Home opens, no Pulp tile. | |
| L4 | Log in as `otherwh`. | Home opens, no Pulp tile. | |
| L5 | Log in as `nocontingency`. | Home says contingency is not active and offers no screen. | |
| L6 | Log in as `locked`. | "The account is locked." | |
| L7 | Log out, log in as `operator`. | Home again. Log out works. | |
| L8 | Switch to English, then Bahasa Indonesia on the top right. | All texts change. | |
| L9 | Switch to the dark theme. | Screens stay readable, buttons keep their colours. | |

## 2. Pulp menu

| # | Step | Expected | Result |
|---|---|---|---|
| P1 | From Home, press Pulp. | Three tasks: Loading IWI, Loading LCR Breakbulk, Loading LCR Container. | |
| P2 | Press Back. | Back to Home. | |

## 3. Loading IWI

Form: Plant `5100`, SLoc `1201` (default), Trans ID `B 9123 XY`, Quantity `3`, Material `1000234`, Special Grade `SG1`, Source `MKW`, Destination `PFW`, Printer `KC19`.

| # | Step | Expected | Result |
|---|---|---|---|
| I1 | Open Loading IWI, press the Plant dropdown. | 5100, 5103, 5120. | |
| I2 | Open the Special Grade dropdown. | SG1, SG2 (Export), SG3. | |
| I3 | Fill the form as above, press Next. | The scan step: "0 dari 3 batch". | |
| I4 | Type material `9999999` on the form, leave the field. | "Material not found". | |
| I5 | Back to the form, enter material `1000234`. | Accepted. | |
| I6 | Scan `B001`, `B002`, `B003`. | "3 dari 3 batch", "Semua batch sudah dipindai". | |
| I7 | Scan `B999`. | "Batch not in inventory". | |
| I8 | Scan `B001` again. | Refused (already scanned). Count stays at 3. | |
| I9 | Press Save (Simpan). | "IWI berhasil diposting. IWI# IWI5100-000001" (or the next number). | |
| I10 | Press Save twice quickly on a new scan of B004 to B006. | Only one document is made. | |
| I11 | Scan `NETDOWN` as a batch. | A message that the connection failed. No spinner stays. | |

## 4. Loading LCR Breakbulk

| # | Step | Expected | Result |
|---|---|---|---|
| B1 | Open Breakbulk. Fill Plant `5103`, Trans ID `B 1 AB`, Deliver To `PT Maju`, Source `PFC`, Special Grade `SG1`, OD Number `80012`, OD Item `10`, Quantity `2`, Nota No `N-77`, Material `1000234`, then Next. | The scan step: "0 dari 2 batch". | |
| B2 | Scan `B001`, `B002`. | "2 dari 2 batch", "Semua batch sudah dipindai". | |
| B3 | Press Save. | "LCR Breakbulk berhasil diposting. LCR Breakbulk# LCR5103-000001" (or the next number). | |

## 5. Loading LCR Container

The batches are not scanned; they come from the IWI.

| # | Step | Expected | Result |
|---|---|---|---|
| C1 | Open Container. Fill Plant `5100`, Port `IDKRC`, Source `MKW`, Trans ID `B 5 CD`, Container ID `00123`, Container Type `40FT`, Seal No `S-9`, Deliver To `Port`, IWI No `17`, OD Number `80013`, OD Item `20`, Material `1000234`. | Leaving the material field, the list shows B001, B002, B003. | |
| C2 | Use IWI No `18` with material `1000234`. | The list shows B101 to B112 (12 batches). | |
| C3 | Use IWI No `99`. | "IWI No. not valid". | |
| C4 | Use IWI `17` with material `9999999`. | "Material not valid". | |
| C5 | Press Save. | "LCR Container berhasil diposting. LCR Container# LCRC5100-000001" (or the next number). | |

## 6. Problem cases in every form

| # | Step | Expected | Result |
|---|---|---|---|
| X1 | In any form, set Trans ID to `CONFLICT` and press Save. | "Batch conflict": the first batch is named, and nothing is posted. | |
| X2 | Log in as `slow`, open Loading IWI, scan `B001`. | The check takes a long time, then gives a timeout message, not an endless spinner. | |
| X3 | Log in as `noloading`, try the Pulp menu. | No Pulp tile, or the calls are refused. | |
| X4 | Turn the phone's Wi-Fi off, then scan or save. | A clear message. The scanned batches stay on the list. (Only on the Zebra or a phone, not the browser.) | |

## 7. The scanner (Zebra only)

| # | Step | Expected | Result |
|---|---|---|---|
| Z1 | Press the scanner trigger on the scan step, with a barcode. | The batch appears in the list and the device vibrates once. | |
| Z2 | Scan the same barcode twice quickly. | Only one entry. | |
| Z3 | Scan while on the log-in screen. | Nothing is scanned into a form (the log-in does not take scans). | |

## 8. What to note for every Fail

Case number, what you did, what you saw, a screenshot, and the device (browser, emulator, or Zebra model).

## Known limits of the mock (not failures)

- The document numbers are the mock's own: `IWI5100-000001`, a running number. The real backend makes `IWI5100-2612-1430` (year, month, hour and minute).
- The scan step of LCR Breakbulk is the same as Loading IWI.
- Nothing is saved. Every restart of the app starts over.
- The mock does not check the Idempotency-Key of a second app run, only of the same session.
- The mock has no upload of scans yet.
