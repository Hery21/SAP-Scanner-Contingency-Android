# Live test report: Loading IWI and Loading LCR Breakbulk

Run on 18/12/2026, 14:36:20 by `tools/e2e-report/run.mjs`: the web build of the app (http://localhost:8081, live mode) against the real backend and the real database.
Operator `operator` (warehouse A01). The test stock is 5 batches named `RPT-*`; the script puts it in before the run and removes it, with the `masterloading` rows it made, after the run.

**Result: 21 of 21 steps as expected.** Documents posted: IWI `IWI5100-2612-1436`, LCR Breakbulk `LCR5103-2612-1436`.

## 1. Open the app

- Expected: The log-in screen shows
- Result: **PASS**
- Screen text: ID | EN | SAP HANA Contingency | User name | Password | Forgot password? | Log in

![Open the app](e2e-report/01.png)

## 2. Log in with the wrong password

- Expected: A refusal is shown and the user stays on the log-in screen
- Result: **PASS**
- Screen text: ID | EN | SAP HANA Contingency | The user name or password is not correct. | User name | Password | Forgot password? | Log in

![Log in with the wrong password](e2e-report/02.png)

## 3. Log in as operator

- Expected: The menu shows with the six categories
- Result: **PASS**
- Screen text: Test Operator | Loading | ID | EN | Choose a category | Pulp | APR | APR SMG | APY | BIN TO BIN | IHP | Intercompany

![Log in as operator](e2e-report/03.png)

## 4. Open Pulp

- Expected: Loading IWI, Loading LCR Breakbulk and Loading LCR Container are listed
- Result: **PASS**
- Screen text: Test Operator | Loading | ID | EN | Pulp | Loading IWI | Loading LCR Breakbulk | Loading LCR Container

![Open Pulp](e2e-report/04.png)

## 5. Open Loading IWI

- Expected: The empty form shows; Next is locked
- Result: **PASS**
- Screen text: Test Operator | Loading | ID | EN | Loading IWI | Warehouse Information | WH Code | A01 | From your account | WH Location | WL-KRC-01 | From your account | Plant | Choose | SLoc | Transaction Information | Trans ID | Quantity | Material Number | Storage Inform

![Open Loading IWI](e2e-report/05.png)

## 6. Material that is not in stock

- Expected: The message "Material not found" shows
- Result: **PASS**
- Screen text: Test Operator | Loading | ID | EN | Loading IWI | Warehouse Information | WH Code | A01 | From your account | WH Location | WL-KRC-01 | From your account | Plant | 5100 | SLoc | Transaction Information | Trans ID | Quantity | Material Number | Material not fou

![Material that is not in stock](e2e-report/06.png)

## 7. Fill the form

- Expected: Every field is filled and Next is open
- Result: **PASS**
- Screen text: Test Operator | Loading | ID | EN | Loading IWI | Warehouse Information | WH Code | A01 | From your account | WH Location | WL-KRC-01 | From your account | Plant | 5100 | SLoc | Transaction Information | Trans ID | Quantity | Material Number | Storage Informat

![Fill the form](e2e-report/07.png)

## 8. Press Next

- Expected: The scan screen shows: 0 of 2 batches
- Result: **PASS**
- Screen text: Test Operator | Loading | ID | EN | Loading IWI | 0 | of 2 batches | Scanner on | Batch | Ready to scan. Press the scan button on the device. | Recently scanned | Nothing scanned yet. | Save 0 batches

![Press Next](e2e-report/08.png)

## 9. Scan a batch that is not in stock

- Expected: "Batch not in inventory"
- Result: **PASS**
- Screen text: Test Operator | Loading | ID | EN | Loading IWI | 0 | of 2 batches | Scanner on | Batch not in inventory | Batch | Not ready. Tap here to scan. | Recently scanned | Nothing scanned yet. | Save 0 batches

![Scan a batch that is not in stock](e2e-report/09.png)

## 10. Scan the first batch

- Expected: Accepted: 1 of 2
- Result: **PASS**
- Screen text: Test Operator | Loading | ID | EN | Loading IWI | 1 | of 2 batches | Scanner on | Batch | Not ready. Tap here to scan. | Recently scanned | 1 | RPT-I001 | Save 1 batches

![Scan the first batch](e2e-report/10.png)

## 11. Scan the same batch again

- Expected: Refused, the count stays 1
- Result: **PASS**
- Screen text: Test Operator | Loading | ID | EN | Loading IWI | 1 | of 2 batches | Scanner on | Batch already scanned | Batch | Not ready. Tap here to scan. | Recently scanned | 1 | RPT-I001 | Save 1 batches

![Scan the same batch again](e2e-report/11.png)

## 12. Scan the second batch

- Expected: Accepted: 2 of 2, and the dialog "Save this loading?" opens
- Result: **PASS**
- Screen text: Test Operator | Loading | ID | EN | Loading IWI | 2 | of 2 batches | Recently scanned | 1 | RPT-I001 | 2 | RPT-I002 | Save 2 batches | Save this loading? | 2 batches will be posted. | Save | Cancel

![Scan the second batch](e2e-report/12.png)

## 13. Press Cancel in the dialog

- Expected: The dialog closes, nothing is posted, the two batches stay in the list
- Result: **PASS**
- Screen text: Test Operator | Loading | ID | EN | Loading IWI | 2 | of 2 batches | Recently scanned | 1 | RPT-I001 | 2 | RPT-I002 | Save 2 batches

![Press Cancel in the dialog](e2e-report/13.png)

## 14. Press the Save button on the scan screen

- Expected: After a Cancel, this button posts at once, with no second dialog: "IWI successfully posted" with an IWI number
- Result: **PASS**
- Screen text: Test Operator | Loading | ID | EN | Loading IWI | IWI successfully posted. | IWI# IWI5100-2612-1436 | Warehouse Information | WH Code | A01 | From your account | WH Location | WL-KRC-01 | From your account | Plant | 5100 | SLoc | Transaction Information | Tran

![Press the Save button on the scan screen](e2e-report/14.png)

## 15. Back to the menu and open Loading LCR Breakbulk

- Expected: The Breakbulk form shows with its own fields
- Result: **PASS**
- Screen text: Test Operator | Loading | ID | EN | Loading LCR Breakbulk | Warehouse Information | WH Code | A01 | From your account | WH Location | WL-KRC-01 | From your account | Plant | Choose | SLoc | Transaction Information | Trans ID | Deliver To | OD Number | OD Item 

![Back to the menu and open Loading LCR Breakbulk](e2e-report/15.png)

## 16. Fill the Breakbulk form

- Expected: Every field is filled and Next is open
- Result: **PASS**
- Screen text: Test Operator | Loading | ID | EN | Loading LCR Breakbulk | Warehouse Information | WH Code | A01 | From your account | WH Location | WL-KRC-01 | From your account | Plant | 5103 | SLoc | Transaction Information | Trans ID | Deliver To | OD Number | OD Item Nu

![Fill the Breakbulk form](e2e-report/16.png)

## 17. Press Next

- Expected: The scan screen shows: 0 of 2 batches
- Result: **PASS**
- Screen text: Test Operator | Loading | ID | EN | Loading LCR Breakbulk | 0 | of 2 batches | Scanner on | Batch | Ready to scan. Press the scan button on the device. | Recently scanned | Nothing scanned yet. | Save 0 batches

![Press Next](e2e-report/17.png)

## 18. Scan a batch that is already loaded

- Expected: "Batch not in inventory"
- Result: **PASS**
- Screen text: Test Operator | Loading | ID | EN | Loading LCR Breakbulk | 0 | of 2 batches | Scanner on | Batch not in inventory | Batch | Not ready. Tap here to scan. | Recently scanned | Nothing scanned yet. | Save 0 batches

![Scan a batch that is already loaded](e2e-report/18.png)

## 19. Scan the first batch

- Expected: Accepted: 1 of 2
- Result: **PASS**
- Screen text: Test Operator | Loading | ID | EN | Loading LCR Breakbulk | 1 | of 2 batches | Scanner on | Batch | Not ready. Tap here to scan. | Recently scanned | 1 | RPT-B001 | Save 1 batches

![Scan the first batch](e2e-report/19.png)

## 20. Scan the second batch

- Expected: Accepted: 2 of 2, and the dialog "Save this loading?" opens
- Result: **PASS**
- Screen text: Test Operator | Loading | ID | EN | Loading LCR Breakbulk | 2 | of 2 batches | Recently scanned | 1 | RPT-B001 | 2 | RPT-B002 | Save 2 batches | Save this loading? | 2 batches will be posted. | Save | Cancel

![Scan the second batch](e2e-report/20.png)

## 21. Press Save in the dialog

- Expected: The message "LCR Breakbulk successfully posted" with an LCR number
- Result: **PASS**
- Screen text: Test Operator | Loading | ID | EN | Loading LCR Breakbulk | LCR Breakbulk successfully posted. | LCR Breakbulk# LCR5103-2612-1436 | Warehouse Information | WH Code | A01 | From your account | WH Location | WL-KRC-01 | From your account | Plant | 5103 | SLoc | 

![Press Save in the dialog](e2e-report/21.png)

## Database after the run (before the test stock was removed)

fg_inventory:

| batch | status | last_doc_id |
|---|---|---|
| RPT-B001 | Loaded | LCR5103-2612-1436 |
| RPT-B002 | Loaded | LCR5103-2612-1436 |
| RPT-B003 | Loaded |  |
| RPT-I001 | Loaded | IWI5100-2612-1436 |
| RPT-I002 | Loaded | IWI5100-2612-1436 |

masterloading:

| doc_id | batch | doc_status | loading_code | plant_code | sloc_code | src_strg_code | dest_strg_code | trans_id | quantity | special_grade | od_no | od_item | deliver_to | nota_no | printer | upd_user | upd_date | upd_time |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| IWI5100-2612-1436 | RPT-I001 | A | 1 | 5100 | 1201 | MKW | PFW | B 9123 XY | 2.000 | SG1 |  |  |  |  | KC19 | operator | 2026-12-18 | 14:36:04 |
| IWI5100-2612-1436 | RPT-I002 | A | 1 | 5100 | 1201 | MKW | PFW | B 9123 XY | 2.000 | SG1 |  |  |  |  | KC19 | operator | 2026-12-18 | 14:36:04 |
| LCR5103-2612-1436 | RPT-B001 | A | 2 | 5103 | 1201 | PFC |  | B 1 AB | 2.000 | SG2 | 0080012 | 10 | PT Maju | N-77 |  | operator | 2026-12-18 | 14:36:17 |
| LCR5103-2612-1436 | RPT-B002 | A | 2 | 5103 | 1201 | PFC |  | B 1 AB | 2.000 | SG2 | 0080012 | 10 | PT Maju | N-77 |  | operator | 2026-12-18 | 14:36:17 |
