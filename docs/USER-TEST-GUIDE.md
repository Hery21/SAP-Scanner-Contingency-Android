# Test guide for users: Loading IWI and Loading LCR Breakbulk

This guide is for you if you test the HANA contingency app. You only need a browser or the scanner device. You do not need to install or start anything.
The tests post **real documents** in a test area, using test batches that were prepared for you. Do not use real stock.

Work through the steps in order. After each step, write **Pass** if the screen shows what is expected, or **Fail** if it does not.
For a Fail, write what you saw and take a screenshot.

## 1. Open the app

| What | Value |
|---|---|
| Address | https://172.20.63.27:8081 |
| User name | `operator` |
| Password | `Password!123` |

- Use the language switch at the top right (**ID** / **EN**). The steps below use English.
- If the browser shows a security warning on the address, stop and ask the person who gave you this guide before you continue.
- No scanner? In the scan step, type the batch code in the scan box and press Enter. It works the same as a scan.

## 2. Log in

| # | What to do | What you should see | Result |
|---|---|---|---|
| L1 | Open the address. | The log-in screen. | |
| L2 | Type user name `operator` and a **wrong** password. Press Log in. | A message that the log-in failed. You stay on the log-in screen. | |
| L3 | Type user name `operator` and password `Password!123`. Press Log in. | The home screen with the name "Test Operator" and menu tiles. | |
| L4 | Press **Pulp**. | Three tasks: Loading IWI, Loading LCR Breakbulk, Loading LCR Container. | |

## 3. Loading IWI

Open **Pulp**, then **Loading IWI**. The fields **WH Code** and **WH Location** are filled in for you. You cannot change them.

| # | What to do | What you should see | Result |
|---|---|---|---|
| I1 | Look at the empty form. | The button **Next** is locked and says "Complete the form before scanning". | |
| I2 | Press the **Plant** list. | 5100, 5103, 5120. Choose **5100**. | |
| I3 | Type **SLoc** `1201`. In **Material Number** type `NO-SUCH-MATERIAL`, then tap another field. | The message "Material not found". | |
| I4 | Fill in the rest of the form: <br>Trans ID `B 9123 XY` <br>Quantity `2` <br>Material Number `1000234` (replace the wrong one) <br>Special Grade `SG1` <br>Source Storage Type `MKW` <br>Destination Storage Type `PFW` <br>Printer `KC19` | No error message. **Next** is open. | |
| I5 | Press **Next**. | The scan screen: "0 of 2 batches". | |
| I6 | Scan (or type) `UAT-NONE`. | "Batch not in inventory". The count stays at 0. | |
| I7 | Scan `UAT-I05`. | "Batch not in inventory" (this batch is already loaded). | |
| I8 | Scan `UAT-I01`. | "1 of 2 batches". The batch is in the list. | |
| I9 | Scan `UAT-I01` again. | "Batch already scanned". The count stays at 1. | |
| I10 | Scan UAT-I02. | "2 of 2 batches". A window opens: "Save this loading? 2 batches will be posted." with the buttons Save and Cancel. | |
| I11 | Press Cancel. | The window closes. Nothing is posted. The two batches stay in the list. | |
| I12 | Press the Save button at the bottom of the scan screen. | A green message: "IWI successfully posted. IWI# IWI5100-...". Write the number here: ______________ | |

## 4. Loading IWI, pressing Save twice

Go back to the menu and open **Loading IWI** again. Fill in the same form as in step I4.

| # | What to do | What you should see | Result |
|---|---|---|---|
| D1 | Press Next. Scan UAT-I03 and UAT-I04. | "2 of 2 batches" and the window "Save this loading?" opens. | |
| D2 | In the window press Save two times, quickly. | One green message with one IWI number (not two different numbers). Write it here: ______________ | |

## 5. Loading LCR Breakbulk

Go back to the menu. Open **Pulp**, then **Loading LCR Breakbulk**. There is no Destination Storage Type and no Printer on this form.

| # | What to do | What you should see | Result |
|---|---|---|---|
| B1 | Look at the empty form. | The fields Deliver To, OD Number, OD Item Number and Nota No are there. **Next** is locked. | |
| B2 | Fill in the form: <br>Plant `5103` <br>SLoc `1201` <br>Trans ID `B 1 AB` <br>Deliver To `PT Maju` <br>Source Storage Type `PFC` <br>OD Number `0080012` <br>OD Item Number `10` <br>Quantity `2` <br>Nota No `N-77` <br>Material Number `1000500` <br>Special Grade `SG2` | No error message. **Next** is open. | |
| B3 | Press **Next**. | The scan screen: "0 of 2 batches". | |
| B4 | Scan `UAT-B04`. | "Batch not in inventory" (this batch is already loaded). | |
| B5 | Scan UAT-B01, then UAT-B02. | "2 of 2 batches" and the window "Save this loading?" opens. | |
| B6 | In the window press Save once. | A green message: "LCR Breakbulk successfully posted. LCR Breakbulk# LCR5103-...". Write the number here: ______________ | |

## 6. Other things to look at

| # | What to do | What you should see | Result |
|---|---|---|---|
| O1 | Switch the language to **ID** and back to **EN**. | All the texts change language. | |
| O2 | Switch to the dark theme (the sun icon at the top right) on a form and on the scan screen. | Everything is easy to read. | |
| O3 | Press **Log out**, then log in again. | Log out works, log in works. | |
| O4 | *(Scanner device only)* Scan a real barcode of a free batch with the scanner trigger. | The batch appears in the list and the device vibrates once. | |

## 7. After the test

Write down here and send to the person who gave you this guide:

| Document | Number | Time you pressed Save |
|---|---|---|
| Loading IWI (step I12) | | |
| Loading IWI (step D2) | | |
| Loading LCR Breakbulk (step B6) | | |

For every **Fail**: the step number, what you did, what you saw, the time, and a screenshot.

## Good to know

- Each test batch can be posted **once**. If you need to test again, ask for the test batches to be reset.
- Loading LCR Container cannot be tested yet.
