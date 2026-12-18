# Test guide: the app with the real backend (Loading IWI and Loading LCR Breakbulk)

For the developer or tester who prepares and checks the real backend (end users use `USER-TEST-GUIDE.md`). It checks the app against the real backend and the real database. **This posts real documents.** Use the test stock in section 2,
never real stock. Work through the steps in order and write **Pass** or **Fail** in the last column; for a Fail write what you saw, the time, and add a screenshot.

The steps are the ones that the automatic test runs (`tools/e2e-report/run.mjs`, its last result is in `docs/E2E-REPORT-LIVE.md`, with a screenshot of every step).
Use that report to see what each screen should look like. Only Loading IWI and Loading LCR Breakbulk are covered. LCR Container posting is not built yet.

## 1. Before you start

| What | How |
|---|---|
| Backend | Running, and "PostgreSQL connection established" is in its log. The app must reach it: on a phone or the Zebra the address is the PC's IP, not `localhost` (`HOST=0.0.0.0` in the backend `.env`). |
| App | An APK built for the live backend (`EXPO_PUBLIC_API_MODE=live`, `EXPO_PUBLIC_API_URL=<the backend address>`), or the web build. |
| Contingency | Must be **active**, or every posting is refused. |
| User | `operator` / `Password!123`, warehouse A01, with the Loading role. |
| Scanning | On the Zebra the trigger works when the DataWedge profile is set. Otherwise type the code in the scan box and press Enter. "Scan" below can be done by typing. |
| Language | Top right: ID / EN. The steps use English. |
| Two people | Steps X1 and X2 need someone with access to the database (a DBA or developer). |

## 2. Test stock (a DBA runs this; it only touches batches that start with `UAT-`)

```sql
DELETE FROM masterloading WHERE batch LIKE 'UAT-%';
DELETE FROM fg_inventory  WHERE batch LIKE 'UAT-%';
INSERT INTO fg_inventory (fginv_id, wh_code, plant_code, sloc_code, src_strg_code, material, batch, special_grade, status, is_active, created_by)
VALUES
 ('FG_UAT0000001','A01','5100','1201','MKW','1000234','UAT-I01','SG1',NULL,'Y','uat'),
 ('FG_UAT0000002','A01','5100','1201','MKW','1000234','UAT-I02','SG1',NULL,'Y','uat'),
 ('FG_UAT0000003','A01','5100','1201','MKW','1000234','UAT-I03','SG1',NULL,'Y','uat'),
 ('FG_UAT0000004','A01','5100','1201','MKW','1000234','UAT-I04','SG1',NULL,'Y','uat'),
 ('FG_UAT0000005','A01','5100','1201','MKW','1000234','UAT-I05','SG1','Loaded','Y','uat'),
 ('FG_UAT0000006','A01','5103','1201','PFC','1000500','UAT-B01','SG2',NULL,'Y','uat'),
 ('FG_UAT0000007','A01','5103','1201','PFC','1000500','UAT-B02','SG2',NULL,'Y','uat'),
 ('FG_UAT0000008','A01','5103','1201','PFC','1000500','UAT-B03','SG2',NULL,'Y','uat'),
 ('FG_UAT0000009','A01','5103','1201','PFC','1000500','UAT-B04','SG2','Loaded','Y','uat');
```

| Batch | State | Use |
|---|---|---|
| `UAT-I01`, `I02`, `I03`, `I04` | free, SG1, plant 5100, material 1000234 | Loading IWI |
| `UAT-I05` | already Loaded | must be refused |
| `UAT-B01`, `B02`, `B03` | free, SG2, plant 5103, material 1000500 | Loading LCR Breakbulk |
| `UAT-B04` | already Loaded | must be refused |

To run the whole guide again, run the SQL again. When the test is over, run the first two `DELETE` lines to remove the test stock and its documents.

## 3. Log in

| # | Step | Expected | Result |
|---|---|---|---|
| L1 | Open the app. | The log-in screen. | |
| L2 | Log in as `operator` with a wrong password. | A message that the log-in failed. You stay on the log-in screen. | |
| L3 | Log in as `operator` / `Password!123`. | Home: "Test Operator", role "Loading", the menu tiles. | |
| L4 | Press Pulp. | Three tasks: Loading IWI, Loading LCR Breakbulk, Loading LCR Container. | |
| L5 | Press Back, log out, log in again. | Log out works, log in works. | |

## 4. Loading IWI

Form: Plant `5100`, SLoc `1201`, Trans ID `B 9123 XY`, Quantity `2`, Material `1000234`, Special Grade `SG1`, Source `MKW`, Destination `PFW`, Printer `KC19`.
WH Code (A01) and WH Location are filled from your account and cannot be changed.

| # | Step | Expected | Result |
|---|---|---|---|
| I1 | Open Loading IWI. | The empty form. Next is locked: "Complete the form before scanning". | |
| I2 | Open the Plant and Special Grade lists. | Plant: 5100, 5103, 5120. Special Grade: the grades of the stock (SG1, SG2). | |
| I3 | Plant `5100`, SLoc `1201`, Material `NO-SUCH-MATERIAL`, leave the field. | "Material not found". | |
| I4 | Fill the whole form as above (material `1000234`). | No error, Next opens. | |
| I5 | Press Next. | The scan step: "0 of 2 batches". | |
| I6 | Scan `UAT-NONE`. | "Batch not in inventory". The count stays 0. | |
| I7 | Scan `UAT-I05` (already Loaded). | "Batch not in inventory". | |
| I8 | Scan `UAT-I01`. | Accepted: "1 of 2 batches", the batch is in the list. | |
| I9 | Scan `UAT-I01` again. | "Batch already scanned". The count stays 1. | |
| I10 | Scan `UAT-I02`. | "2 of 2 batches". A window opens: "Save this loading? 2 batches will be posted." with Save and Cancel. | |
| I11 | Press Cancel in the window, then press the Save button at the bottom of the scan screen. | Cancel closes the window and posts nothing; both batches stay in the list. The Save button then posts at once: "IWI successfully posted. IWI# IWI5100-YYMM-HHMM". Write the number down: ______ | |
| I12 | Check the database (section 6, query A). | `UAT-I01` and `UAT-I02` are `Loaded` with `last_doc_id` = the IWI number. Two `masterloading` rows: loading code 1, status A, `dest_strg_code` PFW, printer KC19, `upd_user` operator, today's date and the time of the posting. | |

## 5. Loading LCR Breakbulk

Form: Plant `5103`, SLoc `1201`, Trans ID `B 1 AB`, Deliver To `PT Maju`, Source `PFC`, OD Number `0080012`, OD Item `10`, Quantity `2`, Nota No `N-77`, Material `1000500`, Special Grade `SG2`.
There is no destination and no printer on this form.

| # | Step | Expected | Result |
|---|---|---|---|
| B1 | Open Loading LCR Breakbulk. | The empty form with Deliver To, OD Number, OD Item Number and Nota No. Next is locked. | |
| B2 | Fill the form as above, press Next. | The scan step: "0 of 2 batches". | |
| B3 | Scan `UAT-B04` (already Loaded). | "Batch not in inventory". | |
| B4 | Scan `UAT-B01`, then `UAT-B02`. | "2 of 2 batches" and the "Save this loading?" window opens. | |
| B5 | In the "Save this loading?" window press Save. | "LCR Breakbulk successfully posted. LCR Breakbulk# LCR5103-YYMM-HHMM". Write the number down: ______ | |
| B6 | Check the database (query A). | `UAT-B01` and `UAT-B02` are `Loaded` with `last_doc_id` = the LCR number. Two `masterloading` rows: loading code 2, status A, OD 0080012 / 10, Deliver To `PT Maju`, Nota `N-77`, source PFC, destination empty, quantity 2. | |

## 6. Problem cases

| # | Step | Expected | Result |
|---|---|---|---|
| X1 | Loading IWI: fill the form, scan `UAT-I03` and `UAT-I04`. **Before** pressing Save, the DBA runs `UPDATE fg_inventory SET status='Loaded' WHERE batch='UAT-I04'`. Press Save. | "Some batches can no longer be loaded. Scan other batches." Nothing is posted (query A shows no new document; `UAT-I03` is still free). | |
| X2 | On a new posting (an IWI with `UAT-I03` and `UAT-I04`), press Save in the window twice quickly. | Only **one** document is made (query A). | |
| X3 | Turn the Wi-Fi off after the batches are scanned, press Save, then turn it on and press Save again. (Phone or Zebra only.) | A clear message ("Cannot reach the server..."), no endless spinner, the scanned batches stay on the list. After Save works, still **one** document. | |
| X4 | The DBA sets contingency to inactive, then you press Save. | "Contingency is not active. Transactions are blocked." Nothing is posted. Set contingency back to active afterwards. | |
| X5 | Leave the app for 2 minutes with a scan in progress, then come back. | The scanned batches are still there; you may need to log in again, and nothing is lost. | |
| X6 | Switch to the dark theme and look at the forms and the posted message. | Everything is readable, buttons keep their colours. | |

### Query A: what the database holds

```sql
SELECT batch, status, last_doc_id FROM fg_inventory WHERE batch LIKE 'UAT-%' ORDER BY batch;
SELECT doc_id, batch, doc_status, loading_code, plant_code, sloc_code, src_strg_code, dest_strg_code, trans_id, quantity, special_grade,
       od_no, od_item, deliver_to, nota_no, printer, upd_user, upd_date, upd_time
FROM masterloading WHERE batch LIKE 'UAT-%' ORDER BY doc_id, batch;
```

## 7. The scanner (Zebra only)

| # | Step | Expected | Result |
|---|---|---|---|
| Z1 | Press the scanner trigger on the scan step, with a barcode of a free batch. | The batch appears in the list and the device vibrates once. | |
| Z2 | Scan the same barcode twice quickly. | Only one entry. | |
| Z3 | Scan while on the log-in screen. | Nothing is scanned into a form. | |

## 8. Report

For every Fail: the step number, what you did, what you saw, the time, a screenshot, and the backend log of that minute.
The numbers of the documents you posted go in the table below, so that they can be found in the database.

| Document | Number | Time |
|---|---|---|
| Loading IWI | | |
| Loading LCR Breakbulk | | |

## 9. Known limits

- Only Loading IWI and Loading LCR Breakbulk post. Loading LCR Container posting is waiting for the PM's field mapping; the other menus are not built.
- The Save and Cancel window opens when the count is reached. After a Cancel, the Save button at the bottom posts at once, without a second window.
- The LCR number (`LCR` + plant + `-YYMM-HHMM`) and the empty destination of Breakbulk are not yet confirmed by the PM.
- Not covered by the automatic test, so check by hand: the scanner, the Wi-Fi drop (X3), contingency off (X4).
