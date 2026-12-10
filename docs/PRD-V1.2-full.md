|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 1   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |

|  |  |  |  | Internal |
| --- | --- | --- | --- | --- |
| 1. Document Control |  |  |  |  |
| 1.1. Sign-Off |  |  |  |  |
| Role | Nam | e | S ig nature |  |
| Project Manager | Imran |  |  |  |
| Head Of Kerinci IT | Ananda Setiabudi |  |  |  |
| 1.2. Document History |  |  |  |  |
| Version | Date |  | Changes |  |
| v1.0 | 10 / | 8 /2026 | The first step in |  |
|  |  |  | preparing a product |  |
|  |  |  | design document. |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 2   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |

Internal

### 2. UI/UX Wireframe

### A. Mockup Website

    1. Login Page
A. Overview The Login Screen ( Sign In ) serves as the main authentication gateway to ensure that only authorized users can access the transaction and reporting modules within

| the APRIL Contingency Warehouse System. |  |  |
| --- | --- | --- |
| B.   Input Controls: |  |  |
| Username Input: |  |  |
| o   Label: | USERNAME / ID |  |
| o   Placeholder: |  | Username |
| o   Left Icon: |  | User Silhouette (user-icon) |
| 2.   Password Input: |  |  |
| o   Label: | PASSWORD |  |
| o   Placeholder: •••••••••••• |  |  |
| o   Left Icon: |  | Padlock (lock-icon) |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 3   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |

|  |  | Internal |
| --- | --- | --- |
| o   Right Action Icon: | Show/Hide Password Toggle (eye-icon / eye-off-icon) |  |
| Action Controls: |  |  |
| •   Link: Forgot password or change password?. |  |  |
| •   Primary Button: Login. |  |  |
| C.   Field Specification & Validation Rules |  |  |
| Field  Component | Mandatory |  |
| Name  Type |  |  |
| Username   Text Field | YES | Trigger: On Blur / |
|  |  | On Submit |
|  |  | Validation: |
|  |  | Cannot be empty. |
|  |  | Inline Error: |
|  |  | "Username is |
|  |  | required" |
| Password   Password | YES | Trigger: On Blur / |
| Field |  | On Submit |
|  |  | Validation: |
|  |  | Cannot be empty. |
|  |  | Inline Error: |
|  |  | "Password is |
|  |  | required" |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 4   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |

Internal

### 2. Reset Password

A. Overview
The Reset Password modal popup allows authorized personnel (such as Administrators or users with User Management access) to update the password for a specific user account (USER ID). This feature ensures a secure password update

| process through mandatory password confirmation. |  |  |
| --- | --- | --- |
| B.   Form Input Controls |  |  |
| USER ID Input: |  |  |
| •   Label: | USER ID |  |
| •   Placeholder: |  | User id |
| •   Status: | Read-Only / Disabled (automatically populated based on the user |  |
| selected from the User Management table) or Editable if triggered |  |  |
| independently. |  |  |
| NEW PASSWORD Input (Mandatory): |  |  |
| •   Label: | NEW PASSWORD * |  |
| •   Placeholder: •••••••••••• |  |  |
| •   Left Icon: |  | Lock icon |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 5   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |

|  |  | Internal |
| --- | --- | --- |
| •   Right Action Icon: S |  |  |
| CONFIRM NEW PASSWORD Input (Mandatory): |  |  |
| •   Label: | CONFIRM NEW PASSWORD * |  |
| •   Placeholder: •••••••••••• |  |  |
| •   Left Icon: | Shield / Security Check icon |  |
| C.   Action Buttons |  |  |
| Cancel Button: | Secondary Light Gray Button (Cancel). |  |
| Reset Password Button: |  |  |
| D.   Field Specification & Validation Rules |  |  |
| Field | Component |  |
| Name | Type |  |
| USER ID | Text |  |

|  |  |  |  | •   Inline Error: "User ID is |  |
| --- | --- | --- | --- | --- | --- |
|  |  |  |  | required" |  |
| Password | Password | YES | 8 - 50 | •   Validation: | Minimum 8 |
|  | Field |  | chars | characters (adjustable |  |
|  |  |  |  | according to password |  |
|  |  |  |  | policy). Cannot be empty. |  |
|  |  |  |  | •   Inline Error: | "New password |
|  |  |  |  | must be at least 8 characters" |  |
| CONFIRM | Password | YES | 8-50 | •   Validation: | Must match the |
| NEW |  |  | chars | NEW PASSWORD field |  |
| PASSWORD |  |  |  | exactly. |  |
|  |  |  |  | •   Inline Error: | "Passwords do |
|  |  |  |  | not match" |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 6 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  | Internal |  |  |
| --- | --- | --- | --- |
| 3.   Data Extraction for FG/Sodium |  | Commented [MM1]: | Untuk upload file nya, tervalidasi |
|  |  | tidak boleh data duplicate.( insert batch id) |  |
| A.   Overview |  |  |  |
| The Data Extraction for FG/Sodium module allows authorized personnel to upload |  |  |  |
| predefined Excel template files (FGTemplate.xlsx) to extract, preview, validate, and |  |  |  |
| bulk-load Finished Goods (FG) and Sodium inventory stock data into the |  |  |  |
| FGInventory table. |  |  |  |
| B.   Form Section: Data Extraction Parameters |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 7   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |

|  |  | Internal |
| --- | --- | --- |
| Section Title: | Data Extraction for FG/Sodium |  |
| Form Controls: |  |  |
| 1.   WH Code Dropdown (Mandatory): |  |  |
| o   Label: | WH Code * |  |
| o   Default Value: | Populated from logged-in user context |  |
| (MasterUser.WHCode). |  |  |
| o   Options: | Selectable list of Warehouse Codes accessible by the user. |  |
| 2.   File Upload Control (Mandatory): |  |  |
| o   Label: | File to Upload * |  |
| o   Button: | Primary Mint Green Button (Upload). |  |
| o   Helper Text: | Upload the predefined FGTemplate.xlsx file |  |
| o   Accepted File Formats: |  |  |
| Form Action Buttons: |  |  |
| •   Cancel Button: | Secondary Light Gray Button (Cancel). |  |
| •   Execute Button: | Primary Blue Button (Execute). |  |
| C.   Review Section: Data Preview Table |  |  |
| Section Title: | FG Inventory Upload Review |  |
| Table Layout: | Responsive data table displaying extracted rows from the uploaded |  |
| file prior to final database execution. |  |  |
| Table Headers: |  |  |
| •   WH Code (With sorting/filter control) |  |  |
| •   Plant |  |  |
| •   Sloc |  |  |
| •   Storage Type |  |  |
| •   Material |  |  |
| •   Batch |  |  |
| •   Prod Date |  |  |
| •   Description |  |  |
| •   UOM |  |  |
| •   Stock |  |  |
| •   Sorting |  |  |
| •   Moisture |  |  |
| •   Status |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 8 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  |  | Internal |
| --- | --- | --- | --- | --- | --- |
| D.   Field Specification & Validation Rules |  |  |  |  |  |
| Field | Component | Mandatory | Data | Validations & Error |  |
| Name | Type |  | Type | Messages |  |
| WH Code | Dropdown | YES | String | •   Cannot be empty. |  |
|  |  |  |  | •   Must match user |  |
|  |  |  |  | authorization |  |
|  |  |  |  | (MasterUser.WHCode). |  |
| File to | File Input | YES | File | •   File is required before |  |
| Upload |  |  | (.xlsx) | clicking Execute. |  |
|  |  |  |  | •   File format must be .xlsx or |  |
|  |  |  |  | .xls. |  |
|  |  |  |  | •   Inline Error: "Please select a |  |
|  |  |  |  | valid FGTemplate.xlsx file" |  |
| Plant | Table Cell | YES | String | •   Predefined valid values: 5100, |  |
|  |  |  |  | 5120, 5103, 5700, 5900. |  |
| Sloc | Table Cell | YES | String | •   Predefined valid values: 1201, |  |
|  |  |  |  | 7201, 9201, 7202, 7205, |  |
|  |  |  |  | 7200, 7203, 7204. |  |
| Storage | Table Cell | YES | String | •   Max length 10 chars (e.g., |  |
| Type |  |  |  | MKW, PFW, RAW, LCR, FGW). |  |
| Material | Table Cell | YES | String | •   Material code string. |  |
| Batch | Table Cell | YES | String | •   Batch identifier string. |  |
| Prod Date | Table Cell | NO | Date | •   Format: DD/MM/YYYY |  |
| Stock / | Table Cell | YES | Decimal | •   Numeric value, non-negative. |  |
| Quantity |  |  |  | Format: #,##0.00. |  |
| Status | Table Cell | YES | String | •   Default value: Active (A). |  |
| E.   Excel template files Upload (FGTemplate.xlsx) |  |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 9 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  | Internal |  |  |
| --- | --- | --- | --- |
| 4.   Sodium APR WH |  | Commented [MM2]: | Material no: input text |
|  |  | Commented [MM2R2]: | FG inventory (master table) |
|  |  | Commented [MM2R3]: | Done |
| A.   Overview |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 10   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | The   Sodium - APR WH |  | module enables authorized operators (MasterUser.Loading |  |  |  |
|  | = 'X' or MasterUser.Admin = 'X') to record and post Sodium Delivery Note (DN) |  |  |  |  |  |
|  | transactions into the MasterLoading database table during contingency operations. |  |  |  |  |  |
| B. | Form Section: Filter Parameters |  |  |  |  |  |
|  | Section Title: | Sodium - APR WH |  |  |  |  |
|  | Form Inputs: |  |  |  |  |  |
|  | • | WH Code (Mandatory): |  | Dropdown select, auto-filled based on logged- |  |  |
|  |  | in user context (MasterUser.WHCode). |  |  |  |  |
|  | • | WH Location (Mandatory): |  | Dropdown select, default MILL. |  |  |
|  | • | Plant (Mandatory): |  | Dropdown select (5100, 5120, 5103, 5700, 5900). |  |  |
|  | • | Sloc (Mandatory): |  | Dropdown select (1201, 7201, 9201, 7202, 7205). |  |  |
|  | • | OD Number: | Text input field. |  |  |  |
|  | • | Material No. (Mandatory): |  | Text input with magnifying glass search |  |  |
|  |  | icon trigger ( |    | ). |  |  |
|  | • | Truck No.: | Text input field. |  |  |  |
|  | • | Bag Type (Mandatory): |  | Dropdown select. |  |  |
|  | • | Transport Type (Mandatory): |  |  | Dropdown select. |  |
|  | • | Tare Weight: | Numeric text input. |  |  |  |
|  | • | Container ID: | Text input field. |  |  |  |
|  | • | Container Type (Mandatory): |  |  | Dropdown select. |  |
|  | • | Seal No. (Mandatory): |  | Dropdown select / input field. |  |  |
|  | • | ETD Buatan: | Date picker input field (dd/mm/yyyy). |  |  |  |
|  | • | ETA Order: | Date picker input field (dd/mm/yyyy). |  |  |  |
|  | • | Vessel ID: | Text input field. |  |  |  |
|  | • | Port ID: | Dropdown select. |  |  |  |
|  | • | Quantity (KG/MT): |  | Numeric input field. |  |  |
|  | Action Buttons: |  |  |  |  |  |
|  | • | Cancel Button: |  | Secondary Light Gray Button (Cancel). Clears all input |  |  |
|  |  | fields. |  |  |  |  |
|  | • | Save Button: | Primary Blue Button (Save). Triggers validation and |  |  |  |
|  |  | confirmation modal. |  |  |  |  |
|  | Modal Pop up: |  |  |  |  |  |
|  | • | Confirmation Modal Popup: |  |  |  |  |
|  |  | • | Title:   Confirm Save |  |  |  |
|  |  | • | Message: | "Are you sure you want to save this Sodium Delivery |  |  |
|  |  |  | Note record?" |  |  |  |
|  |  | • | Buttons: | [Save] (Primary Blue) and [Cancel] (Secondary Gray). |  |  |
|  | • | Success Modal Popup: |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 11   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  |  | • | Icon:   Green Checkmark ( |  | ✔ ). |  |
|  |  | • | Title:   Success |  |  |  |
|  |  | • | Body Message: | Sodium DN Succesfully posted. |  |  |
|  |  | • | Sub-text: | DN Noted #[DocID] (e.g., DN Noted #10012345). |  |  |
|  |  | • | Button: | [Ok] (Primary Blue). |  |  |
|  | • | Error Modal Popup: |  |  |  |  |
|  |  | • | Icon:   Red Exclamation Mark (!). |  |  |  |
|  |  | • | Title:   Error |  |  |  |
|  |  | • | Body Message: | Specific error detail (e.g., "Material not found" |  |  |
|  |  |  | or "Failed to post transaction"). |  |  |  |
|  |  | • | Button: | [Ok] (Primary Blue). |  |  |
| C. | Field Specification & Validation Rules |  |  |  |  |  |
|  | Field | Component |  | Mandatory   Data | Validations & Error |  |
|  | Name | Type |  | Type | Messages |  |
|  | WH Code | Dropdown |  | YES   String | Pre - filled from |  |
|  |  |  |  |  | MasterUser.WHCode |  |
|  | WH | Dropdown |  | YES   String | Pre-filled from |  |
|  | Location |  |  |  | MasterUser.WHLoc |  |
|  | Plant | Dropdown |  | YES   String | Selected Plant Code |  |
|  | Sloc | Dropdown |  | YES   String | Selected Storage Location |  |
|  | OD | String |  | NO   String | Outbound Delivery Number |  |
|  | Number |  |  |  |  |  |
|  | Material . | Text Field |  | YES   String | Master Material lookup |  |
|  | No |  |  |  | validation |  |
|  | Truck No. | Text Field |  | NO   String | Transport Vehicle License |  |
|  |  |  |  |  | Plate |  |
|  | Bag Type | Dropdown |  | YES   String | Dropdown selection |  |
|  | Transport | Dropdown |  | YES   String | Dropdown selection |  |
|  | Type |  |  |  |  |  |
|  | Tare | Text Field |  | NO   Decimal | Vehicle Tare Weight |  |
|  | Weight |  |  |  |  |  |
|  | Container | Text Field |  | NO   String | Container Identification |  |
|  | ID |  |  |  | Number |  |
|  | Container | Dropdown |  | YES   String | Dropdown selection |  |
|  | Type |  |  |  |  |  |
|  | Seal No | Dropdown |  | YES   String | Container Seal Number |  |
|  | ETD | Date |  | NO   Date | Estimated Time of Departure |  |
|  | Buatan |  |  |  | (YYYY-MM-DD) |  |
|  | ETA Order | Date |  | NO   Date | Estimated Time of Departure |  |
|  |  |  |  |  | (YYYY-MM-DD) |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 12   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | Vessel ID | Text Field |  | NO   String | Vessel Identification |  |
|  | Port ID | Dropdown |  | NO   String | Target Port Code |  |
|  | Quantity | Text Field |  | NO   Decimal | Weight / Quantity value |  |
|  | (KG/MT) |  |  |  |  |  |
| D. | Technical Specifications & Business Logic |  |  |  |  |  |
|  | 1.   Form Validation: |  |  |  |  |  |
|  | • | When user enters a value in Material No. and clicks search or triggers |  |  |  |  |
|  |  | blur, call Material Validation API. |  |  |  |  |
|  | • | If material code is invalid, display Error Modal: "Material not found". |  |  |  |  |
|  | 2.   Submit & Confirmation Flow: |  |  |  |  |  |
|  | • | Clicking | Save   triggers client-side validation for all mandatory fields (WH |  |  |  |
|  |  | Code, WH Location, Plant, Sloc, Material No., Bag Type, Transport Type, |  |  |  |  |
|  |  | Container Type, Seal No.). |  |  |  |  |
|  | • | If mandatory fields are complete, display Confirmation Popup with [Save] |  |  |  |  |
|  |  | and [Cancel] buttons. |  |  |  |  |
|  | • | Selecting | [Cancel] | closes the confirmation modal without executing API. |  |  |
|  | • | Selecting | [Save]   calls the posting API endpoint. |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 13 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  | Internal |  |  |
| --- | --- | --- | --- | --- |
| 5.   Cancel Document |  |  |  |  |
| 6.1. | Cancel Document – Table list data |  | Commented [MM3]: | Ketika cancel document table |
|  |  |  | master loading nya di delete, di table Fginventory akan |  |
|  |  |  | mengupdate status menjadi free trigger nya yang di |  |
|  |  |  | simpan NULL |  |
|  |  |  | Commented [MM3R2]: | Status free (NULL) maka akan |
|  |  |  | bisa melakukan scanner kembali |  |
|  |  |  | Commented [MM3R3]: | • Hapus action update |
|  |  |  | dan delete nya. Trigger update nya dari button |  |
|  |  |  | proses jika param loading type = 3 maka akan |  |
|  |  |  | menjalan kan kondisi : FGInventory.LastDocID |  |
|  |  |  | MasterLoading.OriginalIWI |  |
|  |  |  |  | FGInventory.UpdUser |
|  |  |  |  | FGInventory.UpdDate |
|  |  |  | Date] |  |
|  |  |  | FGInventory.UpdTime | = [Current Time] |
|  |  |  | Jika tidak maka akan menjalan kan kondisi else |  |
|  |  |  | Commented [MM3R4]: | Urutan nya maka akan |
|  |  |  | dilakukan update terlebih dahulu maka delete. Jika update |  |
|  |  |  | nya failed maka function delete nya tidak terproses |  |
|  |  |  | Commented [MM3R5]: | done |
| A.   Overview |  |  |  |  |
| Modul | Cancel Document |  |  |  |
| transaksi muatan ( |  |  |  |  |
| List | ). Pembatalan dokumen ini secara otomatis menghapus record transaksi terkait |  |  |  |
| dari database MasterLoading dan mengembalikan ( |  |  |  |  |
| tabel FGInventory. |  |  |  |  |
| B.   Form Section: Filter Parameter |  |  |  |  |
| WH Code*: | Dropdown / Disabled Input (Default dari MasterUser.WHCode). |  |  |  |
| WH Location*: |  |  |  |  |
| Plant*: | Dropdown pilihan Plant (Opsi: 5100, 5120, 5103, 5700, 5900). |  |  |  |
| Sloc*: | Dropdown pilihan Storage Location (Opsi: 1201, 7201, 9201, 7202). |  |  |  |
| Loading Type*: |  |  |  |  |
| LCR Container, 4 = Sodium, 5 = Packing List). |  |  |  |  |
| Document ID: | Free text input untuk pencarian atau pemilihan ID Dokumen. |  |  |  |
| Action Buttons: |  |  |  |  |
|  | •   Cancel Button: |  |  |  |
|  | •   Save Button: |  |  |  |
|  | process. |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 14   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| C. | Field Specification & Validation Rules |  |  |  |  |  |
|  | Field | Component |  | Mandatory   Data | Validations & Error |  |
|  | Name | Type |  | Type | Messages |  |
|  | WH Code | Dropdown |  | YES   String | Pre-filled from |  |
|  |  |  |  |  | MasterUser.WHCode |  |
|  | WH | Dropdown |  | YES   String | Pre - filled from |  |
|  | Location |  |  |  | MasterUser.WHLoc |  |
|  | Plant | Dropdown |  | YES   String | Selected Plant Code |  |
|  | Sloc | Dropdown |  | YES   String | Selected Storage Location |  |
|  | Loading | Dropdowm |  | YES   String | Selected ID Loading Type |  |
|  | Type |  |  |  |  |  |
|  | Document | Text Input |  | YES   String | Target transaction Document |  |
|  | ID |  |  |  | ID to be canceled. |  |
| E. | Technical Specifications & Business Logic |  |  |  |  |  |
|  | 1.   Validation: |  |  |  |  |  |
|  | • | Execution Order: |  | The system performs the | update | process first, |
|  |  | followed by the | delete | process. |  |  |
|  | • | Validation Rule: |  | If the update process fails, the delete function will |  |  |
|  |  | be executed to protect data integrity. |  |  |  |  |
|  | • | Flow: |  |  |  |  |
|  |  | •   The system updates the document status (e.g., changing the active |  |  |  |  |
|  |  | status to "Cancel"). |  |  |  |  |
|  |  | •   The system checks if the update is successful. |  |  |  |  |
|  |  | •   If successful, it proceeds to delete or clear the related record. If it |  |  |  |  |
|  |  | fails, the process stops immediately. |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 15 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

Internal
A. Modal Successfully
Displays a notification when a document cancellation is completed successfully, including the relevant Document ID. The OK button closes the modal.
B. Modal Delete Data

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 16 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

Internal
Displays a confirmation prompt before the user deletes a record. The Yes button proceeds with the deletion, while the No button cancels the action and closes the modal without modifying the data.

### 6. Master Data Table

### 6.1 Warehouse Code – Table List Data

A. Overview
The Warehouse Code master data module allows authorized administrators to view, manage, search, and export predefined warehouse codes and names within the system. This master data acts as a foundational reference for warehouse operations and transaction filtering.

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 17 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| B.   UI/UX Wireframe & Layout Specification |  |  |  |
| Page Title: | Warehouse Code |  |  |
| Action Buttons: |  |  |  |
| • | + Add New Warehouse Code: | Primary blue button located on the top left to |  |
|  | trigger the creation of a new entry. |  |  |
| • | Export Excel:   Secondary button with an icon on the top right to download |  |  |
|  | the table data into an Excel spreadsheet. |  |  |
| Search Bar: | Input field on the top right with placeholder "Search" for real-time |  |  |
| keyword filtering. |  |  |  |
| 6.2   Warehouse Code – Form Add & Update |  |  |  |
| A.   Overview |  |  |  |
| This popup modal module serves to add new data ( |  |  | ) or |
| update existing data ( | Update Warehouse Code | ) within the warehouse code master |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 18   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | data. This feature ensures master data integrity is maintained through mandatory |  |  |  |  |  |
|  | field validations and active/inactive operational statuses. |  |  |  |  |  |
| B. | Add New Warehouse Code Modal |  |  |  |  |  |
|  | Header Title: | Add New Warehouse Code (accompanied by a close X button in the |  |  |  |  |
|  | top right corner). |  |  |  |  |  |
|  | Form Fields: |  |  |  |  |  |
|  | 1.   WAREHOUSE CODE * |  | : Free text input with placeholder "e.g. A01, A04, Z90". |  |  |  |
|  | Mandatory field. |  |  |  |  |  |
|  | 2.   WAREHOUSE NAME * |  | : Free text input with placeholder "e.g. PULP, SODIUM". |  |  |  |
|  | Mandatory field. |  |  |  |  |  |
|  | 3.   ACTIVE / INACTIVE |  | : Toggle switch component to define operational status |  |  |  |
|  | (Default: | Active | /   On ). |  |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | •   Cancel | : Secondary button to close the modal without saving. |  |  |  |  |
|  | •   Save Warehouse Code |  |  | : Primary blue button to submit new data. |  |  |
| C. | Update Warehouse Code Modal |  |  |  |  |  |
|  | Header Title: | Update Warehouse Code (accompanied by a close X button in the top |  |  |  |  |
|  | right corner). |  |  |  |  |  |
|  | Form Fields: |  |  |  |  |  |
|  | 1.   WAREHOUSE CODE * |  | : Text input in a | Read-Only | /   Disabled | state (automatically |
|  | populated by the selected data, e.g., A01). Accompanied by helper text |  |  |  |  |  |
|  | underneath: | "Warehouse code cannot be modified once created." |  |  |  |  |
|  | 2.   WAREHOUSE NAME * |  | : Editable text input, pre-populated with current values |  |  |  |
|  | (e.g., PULP). Mandatory field. |  |  |  |  |  |
|  | 3.   ACTIVE / INACTIVE |  | : Toggle switch component reflecting current record |  |  |  |
|  | status. |  |  |  |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | •   Cancel | : Secondary button to close the modal. |  |  |  |  |
|  | •   Update Warehouse Code |  |  | : Primary blue button to save data modifications. |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 19 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  | Internal |
| --- | --- | --- |
| 6.3   Warehouse Location – Table List Data |  |  |
| A.   Overview |  |  |
| The   Warehouse Location | module manages physical warehouse location master |  |
| data within the system. Administrators can view the location list, perform keyword |  |  |
| searches, add/update records, delete data, and export warehouse location details |  |  |
| into an Excel spreadsheet. This data serves as a core reference for warehouse |  |  |
| operations and logistic validations. |  |  |
| B.   UI/UX Wireframe & Layout Specification |  |  |
| Page Title: Warehouse Location |  |  |
| Action Buttons: |  |  |
| •   + Add New Warehouse Location: |  |  |
| open the creation modal for a new location. |  |  |
| •   Export Excel: | Secondary button with an icon on the top right to download |  |
| table data into an Excel file. |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 20 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

Internal
Search Bar : Input field on the top right with placeholder “Search” for real-time data filtering.

### 6.4 Warehouse Location – Form Add & Update

A. Overview
This popup modal module is used to add new warehouse location data ( Add New Warehouse Location ) or update existing location data ( Update Warehouse Location ) within the system. This module ensures proper input validation and handles location operational statuses through an active/inactive toggle component.
B. Add New Warehouse Location Modal
Header Title: Add New Warehouse Location (equipped with a close X button in the top right corner).

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 21   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | Form Fields: |  |  |  |  |  |
|  | •   LOCATION CODE *: |  |  | Free-text input with placeholder "e.g. LOC-PULP-01, |  |  |
|  | LOC-APR-02". Mandatory field. |  |  |  |  |  |
|  | •   LOCATION NAME *: |  |  | Free-text input with placeholder "e.g. Pulp Finished |  |  |
|  | Goods Staging". Mandatory field. |  |  |  |  |  |
|  | •   ACTIVE / INACTIVE: |  |  | Toggle switch component to manage operational |  |  |
|  | status (Default: |  | Active | /   On ). |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | •   Cancel: | Secondary button to cancel and close the modal. |  |  |  |  |
|  | •   Save Warehouse Location: |  |  | Primary blue button to save new data. |  |  |
| C. | Update Warehouse Location Modal |  |  |  |  |  |
|  | Header Title: | Update Warehouse Location (equipped with a close X button in the |  |  |  |  |
|  | top right corner). |  |  |  |  |  |
|  | Form Fields: |  |  |  |  |  |
|  | •   LOCATION CODE *: |  | Text input in | Read-Only | /   Disabled | state (auto-populated, |
|  | e.g., LOC-PULP-01). Accompanied by helper text underneath: |  |  |  |  | "Location code |
|  | cannot be modified once created." |  |  |  |  |  |
|  | •   LOCATION NAME *: |  | Editable text input, pre-populated with current data (e.g., |  |  |  |
|  | Pulp Finished Goods Staging). Mandatory field. |  |  |  |  |  |
|  | •   ACTIVE / INACTIVE: |  | Toggle switch component reflecting current record |  |  |  |
|  | status. |  |  |  |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | •   Cancel: | Secondary button to close the modal. |  |  |  |  |
|  | •   Update Warehouse Location: |  |  | Primary blue button to save data changes. |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 22 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  | Internal |
| --- | --- | --- |
| 6.5   Plant Code – Table List Data |  |  |
| A.   Overview |  |  |
| The   Plant Code | module manages manufacturing unit/plant master data within the |  |
| system. This module is used by administrators to view plant code listings, perform |  |  |
| real-time searches, add, update, and delete plant entries, and export plant listings |  |  |
| into Excel format. This master data serves as a validation reference across |  |  |
| transaction forms ( | IWI, LCR, Sodium DN, Packing List, etc. |  |
| B.   UI/UX Wireframe & Layout Specification |  |  |
| Page Title: Plant Code |  |  |
| Action Buttons: |  |  |
| •   + Add New Plant Code: |  |  |
| plant modal. |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 23 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| •   Export Excel: |  | Secondary icon button on the top right to download table |  |
| data into an .xlsx file. |  |  |  |
| Search Field: | Input field on the top right with placeholder “Search”. |  |  |
| 6.6   Plant Code – Form Add & Update |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 24   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| A. | Overview |  |  |  |  |  |
|  | This popup modal module is used to add new plant code data ( |  |  |  |  | Add New Plant Code |
|  | or update existing plant information ( |  |  | Update Plant Code | ) into the system. This |  |
|  | module ensures master data integrity is maintained through mandatory input |  |  |  |  |  |
|  | validations and operational active/inactive status management. |  |  |  |  |  |
| B. | Add New Plant Code Modal |  |  |  |  |  |
|  | Header Title: | Add New Plant Code (equipped with an X close icon button in the top |  |  |  |  |
|  | right corner). |  |  |  |  |  |
|  | Form Controls: |  |  |  |  |  |
|  | •   PLANT CODE *: |  | Free-text input with placeholder "e.g. 5100, 5200, 5700". |  |  |  |
|  | Mandatory field. |  |  |  |  |  |
|  | •   PLANT NAME *: |  | Free-text input with placeholder "e.g. Pulp, IHP, Viscose, |  |  |  |
|  | APY/Yarn". Mandatory field. |  |  |  |  |  |
|  | •   ACTIVE / INACTIVE: |  |  | Toggle switch component to manage operational |  |  |
|  | status (Default: |  | Active | /   On ). |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | •   Cancel: | Secondary button to close the modal without saving. |  |  |  |  |
|  | •   Save Plant Code: |  | Primary blue button to submit and save new data. |  |  |  |
| C. | Update Warehouse Location Modal |  |  |  |  |  |
|  | Header Title: | Update Plant Code (equipped with an X close icon button in the top |  |  |  |  |
|  | right corner). |  |  |  |  |  |
|  | Form Controls: |  |  |  |  |  |
|  | 1.   PLANT CODE *: |  | Text input with a padlock icon in a |  | Read-Only | /   Disabled |
|  | state (automatically populated by the selected data, e.g., 5100). Plant codes |  |  |  |  |  |
|  | cannot be modified after creation. |  |  |  |  |  |
|  | 2.   PLANT NAME *: |  | Editable text input pre-populated with current data (e.g., |  |  |  |
|  | Pulp). Mandatory field. |  |  |  |  |  |
|  | 3.   ACTIVE / INACTIVE: |  |  | Toggle switch component reflecting current |  |  |
|  | operational record status. |  |  |  |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | •   Cancel: | Secondary button to close the modal. |  |  |  |  |
|  | •   Update Plant Code: |  |  | Primary blue button to save data changes. |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 25 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| 6.7   Storage Location – Table List Data |  |  |  |
| A.   Overview |  |  |  |
| The   Storage Location |  | module manages storage location master data ( | Storage |
| Location | or   Sloc ) within the system. Administrators can view the storage location |  |  |
| list, perform real-time searches, add, update, or delete records, and export data |  |  |  |
| listings into Excel format. This data serves as a vital validation reference during |  |  |  |
| warehouse transactions (such as selecting Slocs in transaction forms). |  |  |  |
| B.   UI/UX Wireframe & Layout Specification |  |  |  |
| Page Title: Storage Location |  |  |  |
| Action Buttons: |  |  |  |
| • | + Add New Storage Location: |  |  |
|  | open the add new data modal. |  |  |
| • | Export Excel: | Secondary icon button on the top right to download table |  |
|  | data into an Excel file. |  |  |
| Search Field: | Input field on the top right with placeholder “Search” |  | . |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 26 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

Internal

### 6.8 Storage Location – Form Add & Update

A. Overview
This popup modal module is used to add new storage location data ( Add New Storage Location ) or update existing storage location data ( Update Storage Location ) within the system. This module ensures storage location master data integrity is maintained through mandatory field validations and active/inactive operational status management.

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 27   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| B. | Add New Storage Location Modal |  |  |  |  |  |
|  | Header Title: | Add New Storage Location (equipped with an X close icon in the top |  |  |  |  |
|  | right corner). |  |  |  |  |  |
|  | Form Controls: |  |  |  |  |  |
|  | •   STORAGE LOCATION CODE *: |  |  | Free-text input with placeholder "e.g. 1201, |  |  |
|  | 7201, 9201". Mandatory field. |  |  |  |  |  |
|  | •   STORAGE LOCATION NAME *: |  |  | Free-text input with placeholder "e.g. Pulp, |  |  |
|  | Viscose, APY/Yarn, Sodium, Finishing". Mandatory field. |  |  |  |  |  |
|  | •   ACTIVE / INACTIVE: |  |  | Toggle switch component to manage operational |  |  |
|  | status (Default: |  | Active | /   On ). |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | •   Cancel: | Secondary button to close the modal without saving changes. |  |  |  |  |
|  | •   Save Storage Location: |  |  | Primary blue button to submit and save new data. |  |  |
| C. | Update Storage Location Modal |  |  |  |  |  |
|  | Header Title: | Update Storage Location (equipped with an X close icon in the top |  |  |  |  |
|  | right corner). |  |  |  |  |  |
|  | Form Controls: |  |  |  |  |  |
|  | •   STORAGE LOCATION CODE *: |  |  | Text input with a padlock icon and a |  |  |
|  | LOCKED badge on the right in a |  |  | Read-Only | /   Disabled | state (automatically |
|  | populated by the selected data, e.g., 1201). Location codes cannot be |  |  |  |  |  |
|  | modified after creation. |  |  |  |  |  |
|  | •   STORAGE LOCATION NAME *: |  |  | Editable text input pre-populated with |  |  |
|  | current data values (e.g., Pulp). Mandatory field. |  |  |  |  |  |
|  | •   ACTIVE / INACTIVE: |  |  | Toggle switch component reflecting current |  |  |
|  | operational record status. |  |  |  |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | •   Cancel: | Secondary button to close the modal. |  |  |  |  |
|  | •   Update Storage Location: |  |  | Primary blue button to save data updates. |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 28 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  | Internal |
| --- | --- | --- |
| 6.9   Source Storage Type – Table List Data |  |  |
| A.   Overview |  |  |
| The   Source Storage Type | module manages source storage type master data within |  |
| the system. Administrators can view the source storage type list, perform real-time |  |  |
| searches, add, update, or delete records, and export data listings into Excel format. |  |  |
| This data serves as a vital validation reference during warehouse and logistics |  |  |
| transactions. |  |  |
| B.   UI/UX Wireframe & Layout Specification |  |  |
| Page Title: Source Storage Type |  |  |
| Action Buttons: |  |  |
| •   + Add New Source Storage Type: |  |  |
| open the add new data modal. |  |  |
| •   Export Excel: | Secondary icon button on the top right to download table |  |
| data into an Excel file. |  |  |
| Search Field: | Input field on the top right with placeholder “Search”. |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 29 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  | Internal |
| --- | --- | --- |
| 6.10 | Source Storage Type – Form Add & Update |  |
| A.   Overview |  |  |
| This popup modal module is used to add new source storage type data ( |  | Add New |
| Source Storage Type |  | Update Source |
| Storage Type | ) within the system. This module ensures master data integrity is |  |
| maintained through mandatory input validations and operational active/inactive |  |  |
| status management. |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 30   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| B. | Add New Storage Location Modal |  |  |  |  |  |
|  | Header Title: | Add New Source Storage Type (equipped with an X close icon button |  |  |  |  |
|  | in the top right corner). |  |  |  |  |  |
|  | Form Controls: |  |  |  |  |  |
|  | 1.   SOURCE STORAGE TYPE CODE *: |  |  | Free-text input with placeholder "E.G. |  |  |
|  | MKW, PFW, MRW, 2403". Mandatory field. |  |  |  |  |  |
|  | 2.   SOURCE STORAGE TYPE NAME *: |  |  |  | Free-text input with placeholder "e.g. |  |
|  | Mill Kerinci WH, Port Futong Container Yard". Mandatory field. |  |  |  |  |  |
|  | 3.   ACTIVE / INACTIVE: |  |  | Toggle switch component to manage operational |  |  |
|  | status (Default: |  | Active | /   On ). |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | •   Cancel: | Secondary button to close the modal without saving changes. |  |  |  |  |
|  | •   Save Source Storage Type: |  |  | Primary blue button to submit and save new |  |  |
|  | data. |  |  |  |  |  |
| C. | Update Source Storage Type Modal |  |  |  |  |  |
|  | Header Title: | Update Source Storage Type (equipped with an X close icon button |  |  |  |  |
|  | in the top right corner). |  |  |  |  |  |
|  | Form Controls: |  |  |  |  |  |
|  | 1.   SOURCE STORAGE TYPE CODE *: |  |  | Text input with a padlock icon on the |  |  |
|  | right in a |  | Read-Only | /   Disabled   state (automatically populated by the |  |  |
|  | selected data, e.g., MKW). Source storage type codes cannot be modified |  |  |  |  |  |
|  | after creation. |  |  |  |  |  |
|  | 2.   SOURCE STORAGE TYPE NAME *: |  |  |  | Editable text input pre-populated with |  |
|  | current data (e.g., Mill Kerinci WH). Mandatory field. |  |  |  |  |  |
|  | 3.   ACTIVE / INACTIVE: |  |  | Toggle switch component reflecting current |  |  |
|  | operational record status. |  |  |  |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | •   Cancel: | Secondary button to close the modal. |  |  |  |  |
|  | •   Update Source Storage Type: |  |  | Primary blue button to save data updates. |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 31 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  | Internal |
| --- | --- | --- |
| 6.11   Destination Storage Type – Table List Data |  |  |
| A.   Overview |  |  |
| The   Destination Storage Type | module manages destination storage type master |  |
| data within the system. Administrators can view the destination storage type list, |  |  |
| perform real-time searches, add, update, or delete records, and export data listings |  |  |
| into Excel format. This data serves as a vital validation reference during logistics |  |  |
| and warehouse shipping transactions. |  |  |
| B.   UI/UX Wireframe & Layout Specification |  |  |
| Page Title: Destination Storage Type |  |  |
| Action Buttons: |  |  |
| •   + Add New Destination Storage Type: |  |  |
| left to open the add new data modal. |  |  |
| •   Export Excel: | Secondary icon button on the top right to download table |  |
| data into an Excel file. |  |  |
| Search Field: | Input field on the top right with placeholder “Search”. |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 32 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  | Internal |
| --- | --- | --- |
| 6.12 | Destination Storage Type – Form Add & Update |  |
| A.   Overview |  |  |
| This popup modal module is used to add new destination storage type data ( |  | Add |
| New Destination Storage Type |  |  |
| ( Update Destination Storage Type |  |  |
| data integrity is maintained through mandatory field validations and |  |  |
| active/inactive operational status management. |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 33   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| B. | Add New Storage Location Modal |  |  |  |  |  |
|  | Header Title: | Add New Destination Storage Type (equipped with an X close icon |  |  |  |  |
|  | button in the top right corner). |  |  |  |  |  |
|  | Form Controls: |  |  |  |  |  |
|  | •   DESTINATION STORAGE TYPE CODE *: |  |  |  | Free-text input with placeholder |  |
|  | "E.G. MKW, PFW, MRW, 2403". Mandatory field. |  |  |  |  |  |
|  | •   DESTINATION STORAGE TYPE NAME *: |  |  |  | Free-text input with placeholder |  |
|  | "e.g. Mill Kerinci WH, Port Futong Container Yard". Mandatory field. |  |  |  |  |  |
|  | •   ACTIVE / INACTIVE: |  |  | Toggle switch component to manage operational |  |  |
|  | status (Default: |  | Active | /   On ). |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | •   Cancel: | Secondary button to close the modal without saving changes. |  |  |  |  |
|  | •   Save Destination Storage Type: |  |  | Primary blue button to submit and save |  |  |
|  | new data. |  |  |  |  |  |
| C. | Update Source Storage Type Modal |  |  |  |  |  |
|  | Header Title: | Update Destination Storage Type (equipped with an X close icon |  |  |  |  |
|  | button in the top right corner). |  |  |  |  |  |
|  | Form Controls: |  |  |  |  |  |
|  | •   DESTINATION STORAGE TYPE CODE *: |  |  |  | Text input with a padlock icon on |  |
|  | the right in a |  | Read-Only | /   Disabled   state (automatically populated by the |  |  |
|  | selected data, e.g., MKW). Destination storage type codes cannot be |  |  |  |  |  |
|  | modified after creation. |  |  |  |  |  |
|  | •   DESTINATION STORAGE TYPE NAME *: |  |  |  | Editable text input pre- |  |
|  | populated with current data values (e.g., Mill Kerinci WH). Mandatory |  |  |  |  |  |
|  | field. |  |  |  |  |  |
|  | •   ACTIVE / INACTIVE: |  |  | Toggle switch component reflecting current |  |  |
|  | operational record status. |  |  |  |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | •   Cancel: | Secondary button to close the modal. |  |  |  |  |
|  | •   Update Destination Storage Type: |  |  |  | Primary blue button to save data |  |
|  | updates. |  |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 34 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  | Internal |
| --- | --- | --- |
| 6.13   Loading Type – Table List Data |  |  |
| A.   Overview |  |  |
| The   Loading Type | module is used to manage and maintain warehouse loading |  |
| configurations and identifiers. Administrators can view the loading type list, |  |  |
| perform real-time searches, add, update, or delete records, and export data listings |  |  |
| into Excel format. This data serves as an essential reference in warehouse shipping |  |  |
| and loading operational workflows. |  |  |
| B.   UI/UX Wireframe & Layout Specification |  |  |
| Page Title: | Loading Type with a description underneath: |  |
| warehouse loading configurations and identifiers." |  |  |
| Action Buttons: |  |  |
| •   + Add New Loading Type: |  |  |
| the add new data modal. |  |  |
| •   Export Excel: | Secondary icon button on the top right to download table |  |
| data into an Excel file. |  |  |
| Search Field: | Input field on the top right with placeholder “Search”. |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 35 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  | Internal |
| --- | --- | --- |
| 6.14   Loading Type – Form Add & Update |  |  |
| A.   Overview |  |  |
| This popup modal module is used to add new loading type data ( | Add New Loading |  |
| Type ) or update existing loading type data ( | ) within the |  |
| system. This module ensures master data integrity is maintained through |  |  |
| mandatory field validations and active/inactive operational status management. |  |  |
| B.   Add New Loading Type Modal |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 36   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | Header Title: | Add New Loading Type (equipped with an X close icon button in the |  |  |  |  |
|  | top right corner). |  |  |  |  |  |
|  | Form Controls: |  |  |  |  |  |
|  | 1. | LOADING TYPE CODE *: |  | Free-text input with placeholder "E.g. 1, 2, 10, |  |  |
|  |  | LT-01". Mandatory field. |  |  |  |  |
|  | 2. | LOADING TYPE NAME *: |  | Free-text input with placeholder "e.g. IWI, LCR |  |  |
|  |  | BreakBulk, Special Loading". Mandatory field. |  |  |  |  |
|  | 3. | ACTIVE / INACTIVE: |  | Toggle switch component to manage operational |  |  |
|  |  | status (Default: | Active | /   On ). |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | • | Cancel: | Secondary button to close the modal without saving changes. |  |  |  |
|  | • | Save Loading Type: |  | Primary blue button to submit and save new data. |  |  |
| C. | Update Loading Type Modal |  |  |  |  |  |
|  | Header Title: | Update Loading Type (equipped with an X close icon button in the top |  |  |  |  |
|  | right corner). |  |  |  |  |  |
|  | Form Controls: |  |  |  |  |  |
|  | 1. | LOADING TYPE CODE *: |  | Text input with a padlock icon on the right in a |  |  |
|  |  | Read-Only | /   Disabled | state (automatically populated by the selected data, |  |  |
|  |  | e.g., 1). Loading type codes cannot be modified after creation. |  |  |  |  |
|  | 2. | LOADING TYPE NAME *: |  | Editable text input pre-populated with current |  |  |
|  |  | data values (e.g., IWI). Mandatory field. |  |  |  |  |
|  | 3. | ACTIVE / INACTIVE: |  | Toggle switch component reflecting current |  |  |
|  |  | operational record status. |  |  |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | • | Cancel: | Secondary button to close the modal. |  |  |  |
|  | • | Update Loading Type: |  | Primary blue button to save data updates. |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 37 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  | Internal |
| --- | --- | --- |
| 6.15   Bag Type – Table List Data |  |  |
| A.   Overview |  |  |
| The   Bag Type | module is used to manage and maintain warehouse bag packaging |  |
| types, capacity specifications, and inventory tare weights. Administrators can view |  |  |
| the bag type list, perform real-time searches, add, update, or delete records, and |  |  |
| export data listings into Excel format. This data serves as a vital validation |  |  |
| reference in material handling and warehouse packaging transactions. |  |  |
| B.   UI/UX Wireframe & Layout Specification |  |  |
| Page Title: | Bag Type with a description underneath: |  |
| warehouse bag packaging types, capacity specifications, and inventory tare weights." |  |  |
| Action Buttons: |  |  |
| • | + Add New Bag Type: |  |
|  | new data modal. |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 38 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| •   Export Excel: |  | Secondary icon button on the top right to download table |  |
| data into an Excel file. |  |  |  |
| Search Field: | Input field on the top right with placeholder “Search”. |  |  |
| 6.16   Bag Type – Form Add & Update |  |  |  |
| A.   Overview |  |  |  |
| This popup modal module is used to add new bag type data ( |  |  | ) or |
| update existing bag type data ( |  | Update Bag Type |  |
| ensures master data integrity is maintained through mandatory input validations |  |  |  |
| and operational active/inactive status management. |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 39   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| B. | Add New Loading Type Modal |  |  |  |  |  |
|  | Header Title: | Add New Bag Type (equipped with an X close icon in the top right |  |  |  |  |
|  | corner). |  |  |  |  |  |
|  | Form Controls: |  |  |  |  |  |
|  | 1. | BAG TYPE CODE * |  | : Free-text input with placeholder "e.g. 00025, 00050, |  |  |
|  |  | 01000". Mandatory field. |  |  |  |  |
|  | 2. | BAG TYPE NAME * |  | : Free-text input with placeholder "e.g. Bag 25 KG, |  |  |
|  |  | Bag 50 KG, Bag 1000 KG". Mandatory field. |  |  |  |  |
|  | 3. | ACTIVE / INACTIVE |  | : Toggle switch component to manage operational |  |  |
|  |  | status (Default: | Active | /   On ). |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | • | Cancel | : Secondary button to close the modal without saving changes. |  |  |  |
|  | • | Save Bag Type | : Primary blue button with a checkmark icon to submit |  |  |  |
|  |  | and save new data. |  |  |  |  |
| C. | Update Loading Type Modal |  |  |  |  |  |
|  | Header Title: | Update Bag Type (equipped with an X close icon in the top right |  |  |  |  |
|  | corner). |  |  |  |  |  |
|  | Form Controls: |  |  |  |  |  |
|  | 1. | BAG TYPE CODE *: |  | Text input with a padlock icon on the right in a |  |  |
|  |  | Only   / | Disabled   state (automatically populated by the selected data, e.g., |  |  |  |
|  |  | 00025). Bag type codes cannot be modified after creation. |  |  |  |  |
|  | 2. | BAG TYPE NAME *: |  | Editable text input pre-populated with current data |  |  |
|  |  | values (e.g., Bag 25 KG). Mandatory field. |  |  |  |  |
|  | 3. | ACTIVE / INACTIVE: |  | Toggle switch component reflecting current |  |  |
|  |  | operational record status. |  |  |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | • | Cancel: | Secondary button to close the modal. |  |  |  |
|  | • | Update Bag Type: |  | Primary blue button with a checkmark icon to save |  |  |
|  |  | data updates. |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 40 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  | Internal |
| --- | --- | --- |
| 6.17   Container Type – Table List Data |  |  |
| C.   Overview |  |  |
| The   Container Type | module is used to manage and maintain container types |  |
| master data within the system. Administrators can view the container type list, |  |  |
| perform real-time searches, add, update, or delete records, and export data listings |  |  |
| into Excel format. This data serves as an essential validation reference in logistics, |  |  |
| shipping, and warehouse container management workflows. |  |  |
| D.   UI/UX Wireframe & Layout Specification |  |  |
| Page Title: Container Type |  |  |
| Action Buttons: |  |  |
| •   + + Add New Container Type: |  |  |
| the add new data modal. |  |  |
| •   Export Excel: | Secondary icon button on the top right to download table |  |
| data into an Excel file. |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 41 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| Search Field: |  | Input field on the top right with placeholder “Search”. |  |
| 6.18 | Container Type – Form Add & Update |  |  |
| 1.   Overview |  |  |  |
| This popup modal module is used to add new container type data ( |  |  | Add New |
| Container Type |  | ) or update existing container type data ( | ) |
| within the system. This module ensures master data integrity is maintained |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 42   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | through mandatory input validations and operational active/inactive status |  |  |  |  |  |
|  | management. |  |  |  |  |  |
| 2. | Add New Loading Type Modal |  |  |  |  |  |
|  | Header Title: | Add New Container Type (equipped with an X close icon in the top |  |  |  |  |
|  | right corner). |  |  |  |  |  |
|  | Form Controls: |  |  |  |  |  |
|  | 1. | CONTAINER TYPE CODE * |  | : Free-text input with placeholder "e.g. |  |  |
|  |  | 999999920, 999999940, 999999945". Mandatory field. |  |  |  |  |
|  | 2. | CONTAINER TYPE NAME * |  | : Free-text input with placeholder "e.g. 20FT |  |  |
|  |  | (Standard Dry Cargo), 40FT (High Cube Freight)". Mandatory field. |  |  |  |  |
|  | 3. | ACTIVE / INACTIVE |  | : Toggle switch component to manage operational |  |  |
|  |  | status (Default: |  | Active   /   On ). |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | • | Cancel | : Secondary button to close the modal without saving changes. |  |  |  |
|  | • | Save Container Type |  | : Primary blue button with a checkmark icon to |  |  |
|  |  | submit and save new data. |  |  |  |  |
| 3. | Update Loading Type Modal |  |  |  |  |  |
|  | Header Title: | Update Container Type (equipped with an X close icon in the top right |  |  |  |  |
|  | corner). |  |  |  |  |  |
|  | Form Controls: |  |  |  |  |  |
|  | 1. | CONTAINER TYPE CODE *: |  | Text input with a padlock icon on the right |  |  |
|  |  | in a   Read-Only | / | Disabled   state (automatically populated by the selected |  |  |
|  |  | data, e.g., 999999920). Container type codes cannot be modified after |  |  |  |  |
|  |  | creation. |  |  |  |  |
|  | 2. | CONTAINER TYPE NAME *: |  | Editable text input pre-populated with |  |  |
|  |  | current data values (e.g., 20FT (Standard Dry Cargo)). Mandatory field. |  |  |  |  |
|  | 3. | ACTIVE / INACTIVE: |  | Toggle switch component reflecting current |  |  |
|  |  | operational record status. |  |  |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | • | Cancel: | Secondary button to close the modal. |  |  |  |
|  | • | Update Container Type: |  | Primary blue button with a checkmark icon to |  |  |
|  |  | save data updates. |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 43 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  | Internal |
| --- | --- | --- | --- | --- |
| 8.   User Management – User Authorization |  |  |  |  |
| A.   Overview |  |  |  |  |
| The   User Authorization | module under the | User Management | menu is used to |  |
| manage user access rights, warehouse code assignments (WH Code), warehouse |  |  |  |  |
| locations (WH Location), user roles (Role), departments (Department), and user |  |  |  |  |
| account operational statuses within the system. Administrators can view the user |  |  |  |  |
| authorization list, perform real-time searches, add new users via the + Add New |  |  |  |  |
| User button, export data listings to Excel using the Export Excel button, and |  |  |  |  |
| navigate pages through a pagination system supporting up to 142 total entries. |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 44 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| B.   Data Table Columns |  |  |  |
| The table displays user authorization entries with a total of 142 entries (displaying |  |  |  |
| the first 7 entries on the active page) consisting of the following columns: |  |  |  |
|  | 1.   User ID: | Unique sequential user identification number (e.g., 1 through 7). |  |
|  | 2.   Username: | User account name (e.g., | ,   Putra ,   Putri , |
|  | Sakinah | ,   Ariel ). |  |
|  | 3.   WH Code: | Associated warehouse code (e.g., AAA, BBB, CCC, DDD, EEE, FFF, |  |
|  | GGG). |  |  |
|  | 4.   WH Location: | Warehouse location label or badge (e.g., | MILL ,   PWH ,   PULP , |
|  | APR | ,   APY ,   CY ,   RAK ). |  |
|  | 5.   Role: | User access right or system role (e.g., | ,   Grading , |
|  | Reporting | ). |  |
|  | 6.   Department: | User department origin (e.g., | PULP ,   APR ,   APY , |
|  | CY , | RAK ). |  |
|  | 7.   Status: | Account activity status ( |  |
|  | 8.   Action: | Row-level action column providing delete (trash icon) and edit |  |
|  | (pencil icon) buttons. |  |  |
| C.   Modal Add & Update – User Authorization |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 45 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| 1.   Overview |  |  |  |
| This popup modal module is used to add new user data ( | Add New User | ) or update |  |
| existing user authorization information ( | /   Update User | ) within the |  |
| system. This module covers account identity configuration, access control |  |  |  |
| permissions, security credentials, and account activity status. |  |  |  |
| 2.   Add New User |  |  |  |
| Header Title: |  |  |  |
| Section 1: Account Identity |  |  |  |
| 1. |  |  |  |

(placeholder: Userid).
      2. USERNAME * : Text input field for the user account name (placeholder:
Username).
      3. DEPARTMENT * : Text input field for the user department (placeholder:
Department).

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 46   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | 4. | WH CODE * | : Dropdown selection for warehouse codes (placeholder: |  |  |  |
|  |  | WH Code). |  |  |  |  |
|  | 5. | WH LOCATION * |  | : Dropdown selection for warehouse locations |  |  |
|  |  | (placeholder: WH Location). |  |  |  |  |
|  | Section 2: Access Control Permission |  |  |  |  |  |
|  | • | Role/permission checkboxes: |  | Loading | ,   Grading | ,   Reporting , and |
|  |  | Admin | . |  |  |  |
|  | Section 3: Security Credentials |  |  |  |  |  |
|  | 1. | PASSWORD * | : Password input with a padlock icon and an eye visibility |  |  |  |
|  |  | toggle button (default masked as ••••••••). |  |  |  |  |
|  | 2. | CONFIRM PASSWORD * |  | : Password confirmation input with a padlock |  |  |
|  |  | icon and an eye visibility toggle button. |  |  |  |  |
|  | 3. | ACTIVE/INACTIVE |  | : Toggle switch component to manage account |  |  |
|  |  | operational status (Default: Active). |  |  |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | • | Cancel | : Secondary button to close the modal. |  |  |  |
|  | • | Create User Account |  | : Primary blue button to save the new user data. |  |  |
| 3. | Update User |  |  |  |  |  |
|  | Header Title: Edit New User (equipped with an X close icon in the top right |  |  |  |  |  |
|  | corner). |  |  |  |  |  |
|  | Section 1: Account Identity |  |  |  |  |  |
|  | 1. | USER ID *: | Pre-populated text input (e.g., 20034000). |  |  |  |
|  | 2. | USERNAME *: | Pre-populated text input (e.g., Mukhlis). |  |  |  |
|  | 3. | DEPARTMENT *: |  | Pre-populated text input (e.g., PULP). |  |  |
|  | 4. | WH CODE *: | Pre-selected warehouse code dropdown (e.g., AAA). |  |  |  |
|  | 5. | WH LOCATION *: |  | Pre-selected warehouse location dropdown (e.g., |  |  |
|  |  | MILL). |  |  |  |  |
|  | Section 2: Access Control Permission |  |  |  |  |  |
|  | • | Adjustable permission checkboxes (e.g., Loading checked). |  |  |  |  |
|  | Section 3: Security Credentials |  |  |  |  |  |
|  | 1. | PASSWORD * & CONFIRM PASSWORD *: |  |  | Password credential input |  |
|  |  | fields. |  |  |  |  |
|  | 2. | ACTIVE/INACTIVE: |  | Account activity status toggle switch. |  |  |
|  | Footer Actions: |  |  |  |  |  |
|  | • | Cancel: | Secondary button to close the modal. |  |  |  |
|  | • | Update | User Account: Primary blue button to save user data updates. |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 47 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  | Internal |
| --- | --- | --- | --- | --- |
| 9.   Reporting |  |  |  |  |
| 9.1.   Reporting – Review Transaction |  |  |  |  |
| A.   Overview |  |  |  |  |
| The   Review Transaction by WH | module under the | Reporting | menu provides a |  |
| comprehensive summary and tracking report of warehouse transactions based on |  |  |  |  |
| specific filters. Users can select dynamic filter parameters such as warehouse code |  |  |  |  |
| (WH Code), warehouse location (WH Location), Plant range, Sloc range, loading |  |  |  |  |
| type range (Loading Type), Document ID range, and Transaction Date range. This |  |  |  |  |
| report facilitates warehouse operational transaction audits, document status |  |  |  |  |
| monitoring, and data export into Excel format. |  |  |  |  |
| B.   Data Table Columns |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 48 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| The table displays transaction result entries totaling 142 entries (showing the first 5 |  |  |  |
| entries on the active page) consisting of 9 main columns: |  |  |  |
|  | 1.   Document ID: | Unique transaction document identification number |  |
|  | (e.g., IWI-0091, IWI-0092, LCR-0042, DN-0043, DN-0044). |  |  |
|  | 2.   Document Status: | Document activity status (e.g., Active). |  |
|  | 3.   WH Code: | Transaction warehouse code (AAA). |  |
|  | 4.   WH Location: | Transaction warehouse location (MILL). |  |
|  | 5.   Loading Type: | Transaction loading type (e.g., 1 - IWI, 2 - LCR |  |
|  | BreakBulk, 3 - LCR Container, 4 - Sodium, 5 - Packing List). |  |  |
|  | 6.   Plant: | Operational Plant code (5700, 5900). |  |
|  | 7.   Sloc:   Storage Location code (7200, 7205, 7203, 7204, 1201). |  |  |
|  | 8.   Source Sloc (TP): | Source storage location code (SL-SRC-01). |  |
|  | 9.   Dest Sloc (TP): | Destination storage location code (SL-DST-01). |  |
| 9.2.   Finish Good Inventory (FG Inventory) |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 49   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| A. | Overview |  |  |  |  |  |
|  | The   FG Inventory |  | module allows authorized personnel to search, filter, review |  |  |  |
|  | Finished Goods stock data, and generate reports from the FGInventory database |  |  |  |  |  |
|  | table based on a set of defined input parameters. |  |  |  |  |  |
| B. | Form Section: Filter Parameters |  |  |  |  |  |
|  | Section Title: | Data Extraction for FG/Sodium |  |  |  |  |
|  | 1.   WH Code (Mandatory): |  |  |  |  |  |
|  | • | Label: WH Code * |  |  |  |  |
|  | • | Control Type: Dropdown Select |  |  |  |  |
|  | • | Default Value: Auto-populated based on active logged-in user context |  |  |  |  |
|  |  | (MasterUser.WHCode). |  |  |  |  |
|  | 2.   Plant (Mandatory): |  |  |  |  |  |
|  | • | Label: Plant * |  |  |  |  |
|  | • | Control Type: Dropdown Select (Predetermined values: 5100, 5120, |  |  |  |  |
|  |  | 5103, 5700, 5900). |  |  |  |  |
|  | 3.   Sloc (Mandatory): |  |  |  |  |  |
|  | • | Label: Sloc * |  |  |  |  |
|  | • | Control Type: Dropdown Select (Predetermined values: 1201, 7201, |  |  |  |  |
|  |  | 9201, 7202, 7205). |  |  |  |  |
|  | 4.   Storage Type (Mandatory): |  |  |  |  |  |
|  | • | Label: Storage Type * |  |  |  |  |
|  | • | Control Type: Dropdown Select (e.g., MKW, PFW, RAW, LCR, FGW). |  |  |  |  |
|  | 5.   Material (Mandatory): |  |  |  |  |  |
|  | • | Label: Material * |  |  |  |  |
|  | • | Control Type: Text Input Field |  |  |  |  |
|  | • | Placeholder: Material test |  |  |  |  |
|  | 6.   Status (Mandatory): |  |  |  |  |  |
|  | • | Label: Status * |  |  |  |  |
|  | • | Control Type: Dropdown Select (Options: Active (A), Inactive (X), All). |  |  |  |  |
|  | 7.   LastDocID (Mandatory): |  |  |  |  |  |
|  | • | Label: LastDocID * |  |  |  |  |
|  | • | Control Type: Text Input Field |  |  |  |  |
|  | • | Placeholder: IWI5700-2602-000105 |  |  |  |  |
|  | Form Action Buttons: |  |  |  |  |  |
|  | • | Reset Button: |  | Secondary Light Gray Button (Reset Form). |  |  |
|  | • | Submit Button: |  | Primary Blue Button (Generate Report). |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 50   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| C. | Field Specification & Validation Rules |  |  |  |  |  |
|  | Field | Component |  | Mandatory   Data | Validations & Error |  |
|  | Name | Type |  | Type | Messages |  |
|  | WH Code | Dropdown |  | YES   String | • Cannot be empty. |  |
|  |  |  |  |  | • Must match user authorization |  |
|  |  |  |  |  | (MasterUser.WHCode). |  |
|  | Plant | Dropdown |  | YES   String | • Cannot be empty. |  |
|  |  |  |  |  | • Predefined values: 5100, 5120, |  |
|  |  |  |  |  | 5103, 5700, 5900. |  |
|  | Sloc | Dropdown |  | YES   String | • Cannot be empty. |  |
|  |  |  |  |  | • Predefined values: 1201, 7201, |  |
|  |  |  |  |  | 9201, 7202, 7205. |  |
|  | Storage | Dropdown |  | YES   String | • Cannot be empty. |  |
|  | Type |  |  |  |  |  |
|  | Material | Text Field |  | YES   String | • Cannot be empty. |  |
|  |  |  |  |  | • Inline Error: "Material |  |
|  |  |  |  |  | parameter is required" |  |
|  | Status | Dropdown |  | YES   String | • Default: Active (A). |  |
|  | LastDocID | Text Field |  | YES   String | • Cannot be empty. |  |
|  |  |  |  |  | • Inline Error: "LastDocID is |  |
|  |  |  |  |  | required" |  |
| F. | Technical Specifications & Business Logic |  |  |  |  |  |
|  | 1.   Form Validation: |  |  |  |  |  |
|  | • | When the Generate Report button is clicked, the frontend validates all |  |  |  |  |
|  |  | mandatory inputs. If any required field is empty, submission is halted and |  |  |  |  |
|  |  | an inline validation error is displayed. |  |  |  |  |
|  | 2.   Reset Form Action: |  |  |  |  |  |
|  | •   Clicking Reset Form resets all parameter fields back to their default values |  |  |  |  |  |
|  | and clears the results table. |  |  |  |  |  |
|  | 3.   Client-Side Table Controls: |  |  |  |  |  |
|  | •   Sorting: Users can click column headers to toggle ascending or descending |  |  |  |  |  |
|  | sorting for any field. |  |  |  |  |  |
|  | •   Global Search: Entering text into the Search field dynamically filters |  |  |  |  |  |
|  | displayed table rows in real-time. |  |  |  |  |  |
|  | Export Handling: Clicking Export Excel or Export CSV triggers a download |  |  |  |  |  |
|  | containing all matching records and all FGInventory columns |  |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 51 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  | Internal |  |  |
| --- | --- | --- | --- |
| 9.   System Setting – Contigency Activation |  | Commented [MM5]: | Jika not active hanya monitoring |
|  |  | saja (website) jika di mobile semua transaction tidak bisa |  |
|  |  | di lakukan. |  |
| A.   Overview |  |  |  |
| The   Contingency Activation |  |  |  |
| administrators to toggle the global contingency status of the warehouse system. |  |  |  |
| Enabling contingency mode switches the system to localized database processing, |  |  |  |
| bypassing S/4HANA middleware to ensure continuity during network isolation or |  |  |  |
| maintenance windows. This module manages global system states and records |  |  |  |
| audit trails upon configuration updates. |  |  |  |
| B.   Backend Business Logic & Execution Rules |  |  |  |
| The following logic will be executed if the Save Configuration button is selected: |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 52 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

Internal
      1. If the ACTIVE radio button is selected and no data exists yet in the table
ContingencyStatus: o Insert record where ActiveStat = 'X', UpdUser = [Active User], UpdDate = [Current Date], and UpdTime = [Current Time].
      2. If the NOT ACTIVE radio button is selected and no data exists yet in the table
ContingencyStatus: o Insert record where ActiveStat = '', UpdUser = [Active User], UpdDate = [Current Date], and UpdTime = [Current Time].

| 3.   Existing Record Handling (Update Mode): |  |  |
| --- | --- | --- |
| o   The exact same method will be applied in case the record already exists, |  |  |
| performing an update on the existing row with the respective ActiveStat |  |  |
| value ('X' or '') alongside the audit trail fields (UpdUser, UpdDate, UpdTime). |  |  |
| B.   Mockup Mobile | Commented [MM6]: | Semua transaction dari mobile |
|  | data nya akan masuk ke table master loading |  |
| 1.   Login Page |  |  |
|    Overview |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 53   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | The   Login Screen |  | ( Sign In ) serves as the main authentication gateway to ensure |  |  |  |
|  | that only authorized users can access the transaction and reporting modules within |  |  |  |  |  |
|  | the APRIL Contingency Warehouse System. |  |  |  |  |  |
|  | Visual Layout |  |  |  |  |  |
|  | Card Container: | Centered modal/card layout on the screen. |  |  |  |  |
|  | Header Section: |  |  |  |  |  |
|  | •   Title: SAP Login |  | Logo |  |  |  |
|  | •   Subtitle: | Sign in to continue (Color: Muted Gray). |  |  |  |  |
|  | Input Controls: |  |  |  |  |  |
|  | 1.   Username Input: |  |  |  |  |  |
|  | o   Label: | USERNAME / ID |  |  |  |  |
|  | o   Placeholder: |  | Username |  |  |  |
|  | 2.   Password Input: |  |  |  |  |  |
|  | o   Password Input: |  |  |  |  |  |
|  | o   Label: | PASSWORD |  |  |  |  |
|  | o   Placeholder: •••••••••••• |  |  |  |  |  |
|  | o   Right Action Icon: |  | Show/Hide Password Toggle (eye-icon / eye-off-icon) |  |  |  |
|  | Action Controls: |  |  |  |  |  |
|  | •   Primary Button: Login |  |  |  |  |  |
|  | Field Specification & Validation Rules |  |  |  |  |  |
|  | Field | Component |  | Mandatory   Data | Min/Max | Validations & |
|  | Name | Type |  | Type | Length | Error Messages |
|  | Username | Text Field |  | YES   String | 3 - 30 | •   Trigger: On Blur / |
|  |  |  |  |  | chars | On Submit |
|  |  |  |  |  |  | •   Validation: |
|  |  |  |  |  |  | Cannot be empty. |
|  |  |  |  |  |  | •   Inline Error: |
|  |  |  |  |  |  | "Username is |
|  |  |  |  |  |  | required" |
|  | Password | Password |  | YES   String | 6   -   50 | •   Trigger: On Blur / |
|  |  | Field |  |  | chars | On Submit |
|  |  |  |  |  |  | •   Validation: |
|  |  |  |  |  |  | Cannot be empty. |
|  |  |  |  |  |  | •   Inline Error: |
|  |  |  |  |  |  | "Password is |
|  |  |  |  |  |  | required" |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 54 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  | Internal |
| --- | --- | --- |
| 2.   Home Page |  |  |
|    Overview |  |  |
| The   Home Page | is the first page displayed after the user successfully logs in. On this |  |
| page, users can select the transaction category they want to perform. Each selection |  |  |
| directs the user to its corresponding module. Users are expected to select the |  |  |
| category that matches their operational requirements. |  |  |
|    Visual Layout |  |  |
| Card Container: | Centered modal/card layout on the screen. |  |
| Header Section: |  |  |
| •   Title: Homepage |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 55 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  | Internal |
| --- | --- | --- |
| •   Subtitle: | Click to continue |  |
| o   Position: | At the bottom of the card container. |  |
| o   Color: | Muted gray |  |
| Action Controls (Button): |  |  |
| •   Pulp |  |  |
| •   APR |  |  |
| •   APR SMG |  |  |
| •   APY |  |  |
| •   BIN TO BIN |  |  |
| •   IHP |  |  |
| Each button directs the user to its corresponding module. The detailed functionality |  |  |
| of each module is described in the subsequent sections of this document |  |  |
| PULP: Loading IWI, Loading LCR Breakbulk, Loading LCR Container |  |  |
| The 3 menus below are only applicable/visible to the online user who is having |  |  |
| MasterUser.WHCode = ‘A01’ | and MasterUser.Loading |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 56 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  | Internal |  |  |
| --- | --- | --- | --- | --- |
| 3.1. | PULP: Loading IWI |  | Commented [MM7]: | Ganti semua tampilan batch jadi |
|  |  |  | (NO) dan quantity (Batch) |  |
|  |  |  | Commented [MM7R2]: | List tampilan data table |
|  |  |  | menggunakan DESC |  |
| A. | Overview |  |  |  |
|  | The   Loading IWI |  |  |  |
|  | transactions | required   loading |  |  |
|  | information. This menu is available only to online users whose MasterUser.WHCode |  |  |  |
|  | = 'A01' and MasterUser.Loading = 'X' |  |  |  |
|  | All input fields are mandatory. Users must scan batches until the total number of |  |  |  |
|  | scanned batches matches the specified quantity. Once the required quantity is |  |  |  |
|  | reached, the application prompts the user to save or cancel the transaction. Upon |  |  |  |
|  | successful posting, the transaction data is inserted into MasterLoading, and the |  |  |  |
|  | corresponding batch statuses in FGInventory are updated to Loaded. |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 57 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| B.   Visual Layout |  |  |  |
| Header Section: |  |  |  |
| •   Title: | Loading IWI |  |  |
| •   Navigation Page: |  | < Pulp/Loading IWI |  |
| C.   Form Fields |  |  |  |
| Field | Component | Mandatory |  |
| Name | Type |  |  |
| WH Code | Dropdown | Yes |  |
|  | list |  |  |

|  |  |  | WHCode | the logged-in user’s |
| --- | --- | --- | --- | --- |
|  |  |  |  | warehouse code |
| WH | Dropdown | Yes | Retrieved from | Automatically |
| Location | list |  | MasterUser. | populated based on |
|  |  |  | WHLoc | the logged-in user’s |
|  |  |  |  | warehouse location |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 58   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | Plant | Dropdown |  | Yes   5100, 5103, |  | The user must select |
|  |  |  |  | 5120 |  | one of the predefined |
|  |  |  |  |  |  | plant entries |
|  | SLoc | Text field |  | Yes   e.g. 1201 |  | Prepopulated with |
|  |  |  |  |  |  | the default value |
|  |  |  |  |  |  | 1201. Default Entry |
|  | Trans ID | Text field |  | Yes   User input (truck |  | The user must enter |
|  |  | (String) |  | number) |  | the truck number |
|  | Quantity | Numberic |  | Yes   User input |  | Specifies the required |
|  |  | input field |  |  |  | quantity of batches to |
|  |  |  |  |  |  | be scanned. The |
|  |  |  |  |  |  | scanning process |
|  |  |  |  |  |  | continues until the |
|  |  |  |  |  |  | total number of |
|  |  |  |  |  |  | scanned batches |
|  |  |  |  |  |  | matches the specified |
|  |  |  |  |  |  | quantity |
|  | Material | Text Field |  | Yes   User Input |  | The material must |
|  | Number | (String) |  |  |  | exist in FGinventory |
|  | Special | Dropdown |  | Yes   Entries retrieved |  | The user must select a |
|  | Grade |  |  | from the |  | predefined special |
|  |  |  |  | SpecialGrade |  | grade |
|  |  |  |  | table |  |  |
|  | Source | Dropdown |  | Yes   MKW, MKC, |  | The user must select |
|  | Storage |  |  | PFW, PFC |  | one of the predefined |
|  | Type |  |  |  |  | source storage types |
|  | Destination | Dropdown |  | Yes   MKW, MKC, |  | The user must select |
|  | Storage |  |  | PFW, PFC |  | one of the predefined |
|  | Type |  |  |  |  | source storage types |
|  | Printer | Dropdown |  | Yes   KC19, KC21, |  | The user must |
|  |  |  |  | KC24 |  | selectone of the |
|  |  |  |  |  |  | predefined printer |
|  |  |  |  |  |  | entries |
|  | Batch | Barcode |  | Yes   Scanned barcode |  | Each scanned batch is |
|  |  | scanning |  | value |  | validated against |
|  |  | input |  |  |  | FGInventory using |
|  |  |  |  |  |  | WHCode, Plant, SLoc, |
|  |  |  |  |  |  | Material, and |
|  |  |  |  |  |  | SpecialGrade, with |
|  |  |  |  |  |  | status blank. If the |
|  |  |  |  |  |  | batch is not found, |
|  |  |  |  |  |  | display “Batch not in |
|  |  |  |  |  |  | inventory”. Each valid |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 59   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  |  |  |  |  |  | scanned batch is |
|  |  |  |  |  |  | added to the batch list |
|  | Mapping Table |  |  |  |  |  |
|  | •   WHCode must be populated from MasterUser.WHCode. |  |  |  |  |  |
|  | •   WHLoc must be populated from MasterUser.WHLoc. |  |  |  |  |  |
|  | •   Plant, | Sloc, | SourceStrg, | DestStrg,   Material, | Batch, | TransID,   Quantity, |
|  | SpecialGrade, and Printer must |  |  | use their respective parameter values as |  |  |
|  | defined in the mapping table. |  |  |  |  |  |
|  | •   DocID must follow the IWI document naming standard using the IWI prefix and |  |  |  |  |  |
|  | the applicable Plant code (5100, 5103, or 5120). |  |  |  |  |  |
|  | •   DocStatus must be set to A and LoadingType must be set to 1. |  |  |  |  |  |
|  | •   UpdUser, UpdDate, and UpdTime must be populated from the current user, |  |  |  |  |  |
|  | current date, and current time, respectively. |  |  |  |  |  |
| D. | Batch List and Transaction Actions |  |  |  |  |  |
|  | Scanned Barcode |  |  |  |  |  |
|  | The scanned barcode section displays the batch information scanned by the user in |  |  |  |  |  |
|  | a table |  |  |  |  |  |
|  | Table Structure: |  |  |  |  |  |
|  | Column Name |  | Description |  |  |  |
|  | Number |  | Displays descending number |  |  |  |
|  | Batch |  | Displays the batch number successfully scanned by the user |  |  |  |
|  | Batch Scanning Behaviour |  |  |  |  |  |
|  | •   The user enters the batch number by scanning its barcode |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 60   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | •   The application validates the scanned batch against |  |  |  |  | FGInventory |
|  | WHCode, |  | Plant, | SLoc,   Material, | and | SpecialGrade |
|  | Status = blank |  |  |  |  |  |
|  | •   If the batch is not found, the application displays the error message “ |  |  |  |  |  |
|  | not in inventory |  | ” |  |  |  |
|  | •   If the batch is valid, its confirmation is added to the |  |  |  | Scanned Barcode |  |
| E. | Field Specification & Validation Rules |  |  |  |  |  |
|  |    User Access |  |  |  |  |  |
|  | The Loading IWI menu is visible and accessible only to online users who meet |  |  |  |  |  |
|  | both of the following conditions: |  |  |  |  |  |
|  | •   MasterUser.WHCode |  |  | = 'A01' |  |  |
|  | •   MasterUser.Loading |  |  | = 'X' |  |  |
|  |    Material Number Validation |  |  |  |  |  |
|  | The | application | must | validate   the | entered   Material | Number |
|  | FGInventory |  | using the following fields: |  |  |  |
|  | •   FGInventory.Material |  |  |  |  |  |
|  | •   FGInventory.WHCode |  |  |  |  |  |
|  | •   FGInventory.Plant |  |  |  |  |  |
|  | If the material is not found, the application must display: |  |  |  |  |  |
|  | Error Message: |  | Material not found |  |  |  |
|  |    Batch Validation |  |  |  |  |  |
|  | When the user scans a batch barcode, the application must check the batch |  |  |  |  |  |
|  | against | FGInventory | using the following criteria: |  |  |  |
|  | •   WHCode |  |  |  |  |  |
|  | •   Plant |  |  |  |  |  |
|  | •   SLoc |  |  |  |  |  |
|  | •   Material |  |  |  |  |  |
|  | •   SpecialGrade |  |  |  |  |  |
|  | •   Status | = blank |  |  |  |  |
|  | If the batch is found, it is added to the batch list. |  |  |  |  |  |
|  |    Transaction Posting |  |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 61 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

Internal
When the gun success scanned the barcode, and the total quantity already

| reached, the application must display a confirmation prompt containing Save |  |  |  |
| --- | --- | --- | --- |
| and Cancel |  |  |  |
| If the user select Save: |  |  |  |
| a.   Insert the transaction data into | MasterLoading |  |  |
| b.   Update the status of all scanned batches |  | FGInventory | to Loaded |
| c.   Set   FGInventory.LastDocID | to | MasterLoading.DocId |  |
| corresponding batches, using the following conditions: |  |  |  |
| Field | Condition |  |  |
| FGInventory.WHCode | Equals MasterUser.WHCode |  |  |
| FGInventory.Plant | Equals the transaction parameter |  | Plant |
| FGInventory.SLoc | Equals the transaction parameter |  | SLoc |
| FGInventory.Material | Equals the transaction parameter |  | Material |
|  | Number |  |  |
| FGInventory.SLoc | Is   included | in | the   scanned   batch |
|  | (Parameter.Batch) |  |  |
| If no errors occur, display the following success message: |  |  |  |
| IWI successfully posted. IWI# |  | + MasterLoading.DocId |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 62 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| 3.2.   PULP: Loading LCR Breakbulk |  |  |  |
| A.   Overview |  |  |  |
| The   Loading LCR Breakbulk | module allows users to record loading transactions |  |  |
| by entering required information and scanning |  | batch barcodes. The system |  |
| validates the Material Number and scanned batches against |  | FGInventory | . Valid |
| batches are listed until the scanned quantity meets the required quantity. Upon |  |  |  |
| confirmation, the transaction is saved to |  | MasterLoading   and the corresponding |  |
| batch statuses in | are updated to | Loaded . |  |
| B.   Visual Layout |  |  |  |
| Header Section: |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 63 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  |  | Internal |
| --- | --- | --- | --- | --- | --- |
| •   Title: | Loading LCR Breakbulk |  |  |  |  |
| •   Navigation Page: |  | < Pulp/Loading LCR Breakbulk |  |  |  |
| Form Fields |  |  |  |  |  |
| Field | Component | Mandatory | Default | Validations & Error |  |
| Name | Type |  | Value/ | Messages |  |
|  |  |  | Entries |  |  |
| WH Code | Dropdown | Yes | Retrieved | Automatically populated |  |
|  | list |  | from | based on the logged-in |  |
|  |  |  | MasterUser. | user’s warehouse code |  |
|  |  |  | WHCode |  |  |
| WH | Dropdown | Yes | Retrieved | Automatically populated |  |
| Location | list |  | from | based on the logged-in |  |
|  |  |  | MasterUser. | user’s warehouse |  |
|  |  |  | WHCode | location |  |
| Plant | Dropdown | Yes | 5100, 5103, | The user must select one |  |
|  |  |  | 5120 | of the predefined plant |  |
|  |  |  |  | entries |  |
| SLoc | Text field | Yes | e.g. 1201 | Prepopulated with the |  |
|  |  |  |  | default value 1201. |  |
|  |  |  |  | Default Entry |  |
| Trans ID | Text field | Yes | User input | The user must enter the |  |
|  | (String) |  | (truck | truck number |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 64   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  |  |  |  | number) |  |  |
|  | Deliver To | Text field |  | Yes   Free Text | The user must enter the |  |
|  |  | (String) |  |  | delivery destination or |  |
|  |  |  |  |  | recipient information |  |
|  | Source | Dropdown |  | Yes   MKW, MKC, | The user must select one |  |
|  | Storage |  |  | PFW, PFC | of the predefined source |  |
|  | Type |  |  |  | storage types |  |
|  | Special | Dropdown |  | Yes   Entries | The user must select a |  |
|  | Grade |  |  | retrieved | predefined special grade |  |
|  |  |  |  | from the |  |  |
|  |  |  |  | SpecialGrade |  |  |
|  |  |  |  | table |  |  |
|  | OD | Numeric |  | Yes   User input | Accepts a numeric value |  |
|  | Number | Input Field |  |  |  |  |
|  | OD Item | Numeric |  | Yes   User input | Accepts a numeric value |  |
|  | Number | Input Field |  |  |  |  |
|  | Quantity | Numeric |  | Yes   User input | Specifies the required |  |
|  |  | input field |  |  | quantity of batches to be |  |
|  |  |  |  |  | scanned |  |
|  | Nota No | Text Field |  | Yes   Free Text | The user must enter the |  |
|  |  |  |  |  | nota number |  |
|  | Material | Text Field |  | Yes   User Input | Validated against |  |
|  | Number | (String) |  |  | FGInventory.Material |  |
|  |  |  |  |  | FGInventory.WHCode |  |
|  |  |  |  |  | and |  |
|  |  |  |  |  | FGInventory.Plant |  |
|  |  |  |  |  | the material is not found, |  |
|  |  |  |  |  | display | "Material not |
|  |  |  |  |  | found" |  |
|  | Batch | Barcode |  | Yes   Scanned | Validated against |  |
|  |  | scanning |  | barcode | FGInventory | using |
|  |  | input |  | value | WHCode | ,   Plant ,   SLoc |
|  |  |  |  |  | Material | , and |
|  |  |  |  |  | SpecialGrade | , with |
|  |  |  |  |  | Status = | blank |
|  |  |  |  |  | batch is not found, |  |
|  |  |  |  |  | display | "Batch not in |
|  |  |  |  |  | inventory" |  |
|  | Mapping Table |  |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 65 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  |  |  | Internal |
| --- | --- | --- | --- | --- | --- | --- |
| •   WHCode | and   WHLoc | must | be   populated | from | MasterUser.WHCode | and |
| MasterUser.WHLoc. |  |  |  |  |  |  |
| •   Plant, Sloc, SourceStrg, Material, ODNo, ODItem, TransID, DeliverTo, NotaNo, |  |  |  |  |  |  |
| Quantity, SpecialGrade, and Printer must use the corresponding parameter |  |  |  |  |  |  |
| values. |  |  |  |  |  |  |
| •   DocID must use the LCR prefix and the applicable Plant code (5100, 5103, or |  |  |  |  |  |  |
| 5120). |  |  |  |  |  |  |
| •   DocStatus must be set to A and LoadingType must be set to 2. |  |  |  |  |  |  |
| •   Audit fields must use the current user, current date, and current time. |  |  |  |  |  |  |
| C.   Scanned Barcode and Transaction Actions |  |  |  |  |  |  |
| Scanned Barcode |  |  |  |  |  |  |
| The Scanned Barcode section displays the batch information scanned by the user |  |  |  |  |  |  |
| in a table |  |  |  |  |  |  |
| Table Structure |  |  |  |  |  |  |
| Column Name | Description |  |  |  |  |  |
| Number | Display | descending number |  |  |  |  |
| Batch | Displays the batch number successfully scanned by the user |  |  |  |  |  |
| Batch Scanning Behaviour |  |  |  |  |  |  |
| •   The user scans the batch barcode using the barcode scanning input. |  |  |  |  |  |  |
| •   The application validates the scanned batch against FGInventory using the |  |  |  |  |  |  |
| criteria specified in Section C. |  |  |  |  |  |  |
| •   If the batch is not found, display |  |  | "Batch not in inventory" |  | . |  |
| •   If the batch is valid, add its information to the |  |  |  | Scanned Barcode |  | table. |
| •   Continue | scanning | batches until the total scanned quantity reaches |  |  |  | the |
| specified Quantity. |  |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 66   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| D. | Field Specification & Validation Rules |  |  |  |  |  |
|  | 1.   Material Number Validation |  |  |  |  |  |
|  | The application must validate the entered Material Number against |  |  |  |  |  |
|  | FGInventory using the following fields: |  |  |  |  |  |
|  | • | FGInventory.Material |  |  |  |  |
|  | • | FGInventory.WHCode |  |  |  |  |
|  | • | FGInventory.Plant |  |  |  |  |
|  | If the material is not found, the application must display the following error |  |  |  |  |  |
|  | message: |  |  |  |  |  |
|  | Error Message: |  | Material not found |  |  |  |
|  | 2.   Batch Validation |  |  |  |  |  |
|  | When the user scans a batch barcode, the application must validate the batch |  |  |  |  |  |
|  | against FGInventory using the following criteria: |  |  |  |  |  |
|  | • | WHCode |  |  |  |  |
|  | • | Plant |  |  |  |  |
|  | • | SLoc |  |  |  |  |
|  | • | Material |  |  |  |  |
|  | • | SpecialGrade |  |  |  |  |
|  | • | Status | = blank |  |  |  |
|  | If the batch is not found, the application must display the following error |  |  |  |  |  |
|  | message: |  |  |  |  |  |
|  | Error Message: |  | Batch | not   in inventory |  |  |
|  | If the batch is valid, its information is added to the |  |  |  | Scanned Barcode | table. |
|  | The scanning process continues until the total scanned quantity reaches the |  |  |  |  |  |
|  | specified Quantity |  |  |  |  |  |
|  | 3.   Transaction Posting |  |  |  |  |  |
|  | When | the | total   scanned | quantity | reaches   the   specified | Quantity, |
|  | application must display a confirmation popup with |  |  |  | Save | and   Cancel   actions. |
|  | If the user selects |  | Save | , the application must perform the following |  |  |
|  | operations: |  |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 67 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| 1.   Insert the transaction data into MasterLoading. |  |  |  |
| 2.   Update the corresponding records in FGInventory as follows: |  |  |  |
| o   FGInventory.Status | = 'Loaded' |  |  |
| o   FGInventory.LastDocID = |  | MasterLoading.DocId |  |
| The update applies to all scanned batches matching the following conditions: |  |  |  |
| Field | Condition |  |  |
| FGInventory.WHCode | Equals | MasterUser.WHCode |  |
| FGInventory.Plant | Equals the transaction |  |  |
| FGInventory.SLoc | Equals the transaction |  |  |
| FGInventory.Material | Equals | Parameter |  |
| FGInventory.SLoc | Is | included   in | batch   list |
|  | (Parameter.Batch) |  |  |
| If no errors occur, the application must display the following success message: |  |  |  |
| LCR Breakbulk | posted. | LCR   Breakbulk# | + |
| MasterLoading.DocId |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 68 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  | Internal |
| --- | --- | --- |
| 3.3.   PULP: Loading LCR Container |  |  |
| A.   Overview |  |  |
| The   Loading LCR Container | module allows users to record loading transactions |  |
| using batch inventory from a previously processed IWI transaction. The system |  |  |
| validates the | No . and Material Number against | and retrieves |
| the related batch list for display. Upon confirmation, the transaction is saved to |  |  |
| MasterLoading |  | is updated |
| with the generated | MasterLoading.DocID |  |
| generated   LCR Container document number |  |  |
| B.   Visual Layout |  |  |
| Header Section: |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 69 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  | Internal |
| --- | --- | --- | --- | --- |
| •   Title: | Loading LCR Container |  |  |  |
| •   Navigation Page: |  | < Pulp/Loading LCR Container |  |  |
| Form Fields |  |  |  |  |
| Field | Component | Mandatory | Default |  |
| Name | Type |  | Value/ |  |
|  |  |  | Entries |  |
| WH Code | Dropdown | Yes | Retrieved |  |
|  | list |  | from |  |
|  |  |  | MasterUser. |  |
|  |  |  | WHCode |  |
| WH | Dropdown | Yes | Retrieved |  |
| Location | list |  | from |  |
|  |  |  | MasterUser. |  |
|  |  |  | WHCode |  |
| Plant | Dropdown | Yes | 5100, 5103, |  |
|  |  |  | 5120 |  |

|  |  |  | entries |
| --- | --- | --- | --- |
| SLoc | Numeric | Yes | Prepopulated with the |
|  | field |  | default value 1201. |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 70   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  |  |  |  |  | Default Entry |  |
|  | Port Id | Dropdown | Yes | IDKRC | =  The user must select one |  |
|  |  |  |  | Kerinci; | of the predefined port |  |
|  |  |  |  | IDFTG | = entries |  |
|  |  |  |  | Futong= |  |  |
|  | Trans ID | Text field | Yes | User input | The user must enter the |  |
|  |  | (String) |  | (truck | truck number |  |
|  |  |  |  | number) |  |  |
|  | Container | Numeric | Yes | User input | The user must enter the |  |
|  | ID | field |  | (container | container number |  |
|  |  |  |  | number) |  |  |
|  | Container | Dropdown | Yes | 999999920 | The user must select one |  |
|  | Type |  |  | = 20FT; | of the predefined |  |
|  |  |  |  | 999999940 | container types |  |
|  |  |  |  | = 40FT |  |  |
|  | Seal No | Text Field | Yes | Free Text | The user must enter the |  |
|  |  |  |  |  | container seal number |  |
|  | Deliver To | Text field | Yes | Free Text | The user must enter the |  |
|  |  | (String) |  |  | delivery destination or |  |
|  |  |  |  |  | recipient information |  |
|  | Source | Dropdown | Yes | MKW, MKC, | The user must select one |  |
|  | Storage |  |  | PFW, PFC | of the predefined source |  |
|  | Type |  |  |  | storage types |  |
|  | IWI No | Numeric | Yes | User Input | Validated against |  |
|  |  | Field |  |  | FGInventory.LastDocID |  |
|  |  |  |  |  | using the specified |  |
|  |  |  |  |  | warehouse, plant, storage |  |
|  |  |  |  |  | location, source storage |  |
|  |  |  |  |  | type, and | Status = |
|  |  |  |  |  | 'Loaded' | . If no matching |
|  |  |  |  |  | record is found, display |  |
|  |  |  |  |  | "IWI No. not valid" |  |
|  | OD | Numeric | Yes | User input | Accepts a numeric value |  |
|  | Number | Input Field |  |  |  |  |
|  | OD Item | Numeric | Yes | User input | Accepts a numeric value |  |
|  | Number | Input Field |  |  |  |  |
|  | Material | Text Field | Yes | User Input | Validated against |  |
|  | Number | (String) |  |  | FGInventory.Material |  |
|  |  |  |  |  | FGInventory.WHCode |  |
|  |  |  |  |  | and | FGInventory.Plant |
|  |  |  |  |  | If the material is not |  |
|  |  |  |  |  | found, display | "Material |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 71 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  |  |  | Internal |
| --- | --- | --- | --- | --- | --- | --- |
|  |  |  |  | not found" |  |  |
| Batch | Barcode | Yes | Scanned | Validated against |  |  |
|  | scanning |  | barcode | FGInventory |  | using |
|  | input |  | value | WHCode | ,   Plant | ,   SLoc , |
|  |  |  |  | Material | , and |  |
|  |  |  |  | SpecialGrade |  | , with |
|  |  |  |  | Status | = blank | . If the |
|  |  |  |  | batch is not found, display |  |  |
|  |  |  |  | "Batch not in inventory" |  |  |
| Mapping Table |  |  |  |  |  |  |
| •   WHCode and WHLoc must be populated from MasterUser. |  |  |  |  |  |  |
| •   Plant, | Sloc,   SourceStrg, | Material, | OriginalIWI, | PortID, | ODNo, | ODItem, |
| ContainerId, ContainerType, SealNo, TransID, DeliverTo, and Quantity must |  |  |  |  |  |  |
| use their corresponding parameter values. |  |  |  |  |  |  |
| •   Batch must be sourced from FGInventory.Batch. |  |  |  |  |  |  |
| •   NotaNo must be sourced from FGInventory.Stock. |  |  |  |  |  |  |
| •   SpecialGrade must be sourced from FGInventory.SpecialGrade. |  |  |  |  |  |  |
| •   DocID must use the LCRC prefix and the applicable Plant code (5100, 5103, or |  |  |  |  |  |  |
| 5120). |  |  |  |  |  |  |
| •   DocStatus must be set to A and LoadingType must be set to 3. |  |  |  |  |  |  |
| •   Audit fields must use the current user, current date, and current time. |  |  |  |  |  |  |
| C.   Scanned Barcode and Transaction Actions |  |  |  |  |  |  |
| Scanned Barcode |  |  |  |  |  |  |
| The Scanned Barcode section displays the batch information scanned by the user |  |  |  |  |  |  |
| in a table |  |  |  |  |  |  |
| Table Structure |  |  |  |  |  |  |
| Column Name |  | Description |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 72   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | Number |  | Displays descending number |  |  |  |
|  | Batch |  | Displays the batch number successfully scanned by the user |  |  |  |
|  | Batch Scanning Behaviour |  |  |  |  |  |
|  | •   Retrieve the batch list from FGInventory where FGInventory.LastDocID = |  |  |  |  |  |
|  | Parameter.IWI No. |  |  |  |  |  |
|  | •   Display the retrieved batch information in the |  |  |  | Scanned Barcode | table. |
| D. | Field Specification & Validation Rules |  |  |  |  |  |
|  | 1.   IWI No. Validation |  |  |  |  |  |
|  | The application must validate the entered IWI No. against FGInventory using |  |  |  |  |  |
|  | the following criteria: |  |  |  |  |  |
|  | • | FGInventory.WHCode |  | = MasterUser.WHCode |  |  |
|  | • | FGInventory.Plant |  | = Parameter.Plant |  |  |
|  | • | FGInventory.SLoc = |  | Parameter.SLoc |  |  |
|  | • | FGInventory.StrgType = |  | Parameter.Source Strg Type |  |  |
|  | • | FGInventory.LastDocID |  | = Parameter.IWI | No |  |
|  | • | FGInventory.Status |  | = 'Loaded' |  |  |
|  | If no matching record is found, the application must display the following |  |  |  |  |  |
|  | error message: |  |  |  |  |  |
|  | Error Message: |  | IWI No. not valid |  |  |  |
|  | 2.   Material Number Validation |  |  |  |  |  |
|  | The | application | must | validate   the | entered   Material | Number |
|  | FGInventory |  | using the following criteria: |  |  |  |
|  | • | FGInventory.WHCode |  | = MasterUser.WHCode |  |  |
|  | • | FGInventory.Plant |  | = Parameter.Plant |  |  |
|  | • | FGInventory.SLoc = |  | Parameter.SLoc |  |  |
|  | • | FGInventory.StrgType = |  | Parameter.Source Strg Type |  |  |
|  | • | FGInventory.LastDocID |  | = Parameter.IWI | No |  |
|  | • | FGInventory.Material = |  | Parameter.Material |  | Number |
|  | If no matching record is found, the application must display the following |  |  |  |  |  |
|  | error message: |  |  |  |  |  |
|  | Error Message: |  | Material not Valid |  |  |  |
|  | 3.   Batch List Retrieval |  |  |  |  |  |
|  | The application must retrieve the batch list from |  |  |  | FGInventory | where: |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 73 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  |  |  | Internal |
| --- | --- | --- | --- | --- | --- | --- |
| FGInventory.LastDocID |  | = Parameter.IWI |  | No |  |  |
| The retrieved batch information must be displayed in the |  |  |  |  | Scanned Barcode |  |
| table, containing the | Batch | and   Quantity | columns |  |  |  |
| 4.   Transaction Posting |  |  |  |  |  |  |
| When the user selects |  | Save   in the transaction confirmation popup, the |  |  |  |  |
| application must: |  |  |  |  |  |  |
| 1.   Insert the transaction data into MasterLoading. |  |  |  |  |  |  |
| 2.   Update | FGInventory.LastDocID |  | to   MasterLoading.DocId |  |  | for records |
| matching the following conditions: |  |  |  |  |  |  |
| o   WHCode | = MasterUser.WHCode |  |  |  |  |  |
| o   Plant | = Parameter.Plant |  |  |  |  |  |
| o   SLoc = | Parameter.SLoc |  |  |  |  |  |
| o   Material = | Parameter.Material Number |  |  |  |  |  |
| o   LastDocID | = Parameter.IWI No |  |  |  |  |  |
| 3.   If no errors occur, display the following success message: |  |  |  |  |  |  |
| LCR | Container | successfully | posted. |  | LCR   Container# | + |
| MasterLoading.DocId |  |  |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 74 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

Internal

### 4. APR: Loading IWI (TRN by Container), Loading LCR Truck, Loading LCR

### Container

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 75   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| 4.1.   APR: Loading IWI (TRN by Container) |  |  |  |  |  |  |
| A. | Overview |  |  |  |  |  |
|  | The   Loading IWI (TRN by Container) |  |  | module allows authorized A04 loading users |  |  |
|  | to record IWI loading transactions by entering required container information and |  |  |  |  |  |
|  | scanning batch barcodes. The system validates the Material Number, scanned |  |  |  |  |  |
|  | batches, Product Aging, and Aging Gap against |  |  |  | FGInventory | . Valid batches are |
|  | displayed until the required quantity is reached. Upon confirmation, the transaction |  |  |  |  |  |
|  | is saved to | MasterLoading |  | and the corresponding batch statuses in |  | FGInventory |
|  | are updated to | Loaded | . |  |  |  |
| B. | Visual Layout |  |  |  |  |  |
|  | Header Section: |  |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 76 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  |  | Internal |
| --- | --- | --- | --- | --- | --- |
| •   Title: | Loading IWI – TRN by Container |  |  |  |  |
| •   Navigation Page: |  | < APR/Loading IWI – TRN by Container |  |  |  |
| Form Fields |  |  |  |  |  |
| Field | Component | Mandatory | Default | Validations & Error |  |
| Name | Type |  | Value/ | Messages |  |
|  |  |  | Entries |  |  |
| WH Code | Dropdown | Yes | Retrieved | Automatically populated |  |
|  | list |  | from | based on the logged-in |  |
|  |  |  | MasterUser. | user’s warehouse code |  |
|  |  |  | WHCode |  |  |
| WH | Dropdown | Yes | Retrieved | Automatically populated |  |
| Location | list |  | from | based on the logged-in |  |
|  |  |  | MasterUser. | user’s warehouse location |  |
|  |  |  | WHCode |  |  |
| Plant | Dropdown | Yes | 5100, 5103, | The user must select one |  |
|  |  |  | 5120 | of the predefined plant |  |
|  |  |  |  | entries |  |
| SLoc | Numeric | Yes | e.g. 1201 | Prepopulated with the |  |
|  | field |  |  | default value 1201. |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 77   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  |  |  |  |  | Default Entry |  |
|  | Port Id | Dropdown |  | Yes   IDKRC | =  The user must select one |  |
|  |  |  |  | Kerinci; | of the predefined port |  |
|  |  |  |  | IDFTG | = entries |  |
|  |  |  |  | Futong= |  |  |
|  | Trans ID | Text field |  | Yes   User input | The user must enter the |  |
|  |  | (String) |  | (truck | truck number |  |
|  |  |  |  | number) |  |  |
|  | DO TRN | Text field |  | Yes   Free Text | The user must enter the |  |
|  |  | (String) |  |  | DO TRN value |  |
|  | Container | Numeric |  | Yes   User input | The user must enter the |  |
|  | ID | field |  | (container | container number |  |
|  |  |  |  | number) |  |  |
|  | Container | Dropdown |  | Yes   999999920 | The user must select one |  |
|  | Type |  |  | = | 20FT; of the predefined |  |
|  |  |  |  | 999999940 | container types |  |
|  |  |  |  | = | 40FT |  |
|  | Seal No | Text Field |  | Yes   Free Text | The user must enter the |  |
|  |  |  |  |  | container seal number |  |
|  | Tare | Numeric |  | Yes   User Input | Accepts a numeric value |  |
|  | Weight | Input Filed |  |  |  |  |
|  | Target | Numeric |  | Yes   User Input | Accepts a numeric value |  |
|  | Quantity | Input Field |  |  | representing the target |  |
|  |  |  |  |  | quantity |  |
|  | Quantity | Numeric |  | Yes   User Input | Specifies the total quantity |  |
|  |  | Input Field |  |  | to be reached through |  |
|  |  |  |  |  | batch scanning |  |
|  | Material | Text Field |  | Yes   User Input | Validated against |  |
|  | Number | (String) |  |  | FGInventory.Material |  |
|  |  |  |  |  | FGInventory.WHCode |  |
|  |  |  |  |  | and | FGInventory.Plant |
|  |  |  |  |  | If the material is not |  |
|  |  |  |  |  | found, display | "Material |
|  |  |  |  |  | not found" |  |
|  | Source | Dropdown |  | Yes   MKW, MKC, | The user must select one |  |
|  | Storage |  |  | PFW, PFC | of the predefined source |  |
|  | Type |  |  |  | storage types |  |
|  | Destination | Dropdown |  | Yes   MRW, MRC, | The user must select one |  |
|  | Storage |  |  | SRC, SRW | of the predefined |  |
|  | Type |  |  |  | destination storage types |  |
|  | Prod Line | Dropdown |  | Yes   1,2,3,4,ALL | The user must select one |  |
|  |  |  |  |  | of the predefined |  |
|  |  |  |  |  | production line entries |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 78 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  |  |  | Internal |
| --- | --- | --- | --- | --- | --- | --- |
| Product | Numeric | Yes | User Input |  | Accepts a numeric value |  |
| Aging | Input Field |  |  |  | used in the batch aging |  |
|  |  |  |  |  | validation |  |
| Aging Gap | Numeric | Yes | User Input |  | Accepts a numeric value |  |
|  | Input Field |  |  |  | used to calculate the lower |  |
|  |  |  |  |  | limit of the valid aging |  |
|  |  |  |  |  | range |  |
| Batch | Barcode | Yes | Scanned |  | Validated against |  |
|  | scanning |  | barcode |  | FGInventory | using |
|  | input |  | value |  | WHCode ,   Plant | ,   SLoc , |
|  |  |  |  |  | Material | , and |
|  |  |  |  |  | SpecialGrade | , with |
|  |  |  |  |  | Status = | blank . If the |
|  |  |  |  |  | batch is not found, display |  |
|  |  |  |  |  | "Batch not in inventory" |  |
| Mapping Table |  |  |  |  |  |  |
| •   WHCode and WHLoc must be populated from MasterUser. |  |  |  |  |  |  |
| •   Plant, Sloc, SourceStrg, DestStrg, Material, Batch, PortID, DOTRN, ContainerId, |  |  |  |  |  |  |
| ContainerType, SealNo, TransID, Quantity, ProdLine, ProdAging, and AgingGap |  |  |  |  |  |  |
| must use their corresponding parameter values. |  |  |  |  |  |  |
| •   DocID must use the IWI prefix and Plant 5700. |  |  |  |  |  |  |
| •   DocStatus must be set to A and LoadingType must be set to 1. |  |  |  |  |  |  |
| •   Audit fields must use the current user, current date, and current time. |  |  |  |  |  |  |
| C.   Scanned Barcode and Transaction Actions |  |  |  |  |  |  |
| Scanned Barcode |  |  |  |  |  |  |
| The Scanned Barcode section displays the batch information scanned by the user in |  |  |  |  |  |  |
| a table |  |  |  |  |  |  |
| Table Structure |  |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 79   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | Column Name |  | Description |  |  |  |
|  | Number |  | Displays descending number |  |  |  |
|  | Batch |  | Displays the batch number successfully scanned by the user |  |  |  |
|  | Batch Scanning Behaviour |  |  |  |  |  |
|  | •   The user scans the batch barcode through the barcode scanning input. |  |  |  |  |  |
|  | •   The application validates the batch against FGInventory using the criteria |  |  |  |  |  |
|  | specified in Section C. |  |  |  |  |  |
|  | •   The application checks the Product Aging and Aging Gap conditions for every |  |  |  |  |  |
|  | scanned batch. |  |  |  |  |  |
|  | •   If the batch is not found in inventory, display |  |  |  | "Batch not in inventory" |  |
|  | •   If the batch fails the aging validation, display |  |  |  | "Aging Batch is not valid" |  |
|  | •   Successfully scanned batches are added to the |  |  |  | Scanned Barcode | table. |
|  | •   Continue scanning |  | until the total scanned quantity equals the specified |  |  |  |
|  | Quantity. |  |  |  |  |  |
| D. | Field Specification and Validation Rules |  |  |  |  |  |
|  | 1.   User Access |  |  |  |  |  |
|  | The Loading IWI (TRN by Container) menu is available only to online users who |  |  |  |  |  |
|  | meet both of the following conditions: |  |  |  |  |  |
|  | •   MasterUser.WHCode |  |  | = 'A04' |  |  |
|  | •   MasterUser.Loading |  |  | = 'X' |  |  |
|  | 2.   Material Number Validation |  |  |  |  |  |
|  | The application must validate the entered Material No. against |  |  |  |  | FGInventory |
|  | using the following fields: |  |  |  |  |  |
|  | •   FGInventory.Material |  |  |  |  |  |
|  | •   FGInventory.WHCode |  |  |  |  |  |
|  | •   FGInventory.Plant |  |  |  |  |  |
|  | If the material is not found, the application must display: |  |  |  |  |  |
|  | Error Message: |  | Material not found |  |  |  |
|  | 3.   Batch Validation |  |  |  |  |  |
|  | When the user scans a batch barcode, the application must validate the batch |  |  |  |  |  |
|  | against | FGInventory | using the following criteria: |  |  |  |
|  | •   FGInventory.WHCode |  |  | = Parameter.WHCodess |  |  |
|  | •   FGInventory.Plant |  |  | = Parameter.Plant |  |  |
|  | •   FGInventory.SLoc = |  |  | Parameter.SLoc |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 80   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | •   FGInventory.Material = |  |  | Parameter.Material |  | No |
|  | •   FGInventory.Status |  |  | = blank |  |  |
|  | If the batch is not found, the application must display: |  |  |  |  |  |
|  | Error Message: |  | Batch | not   in inventory |  |  |
|  | 4.   Product Aging and Aging Gap Validation |  |  |  |  |  |
|  | The application must validate Product Aging and Aging Gap for every scanned |  |  |  |  |  |
|  | batch. |  |  |  |  |  |
|  | Step 1: Retrieve LastDate |  |  |  |  |  |
|  | Retrieve LastDate from |  | FGInventory.QDatu |  | using the following conditions: |  |
|  | •   FGInventory.WHCode |  |  | = Parameter.WHCode |  |  |
|  | •   FGInventory.Plant |  |  | = Parameter.Plant |  |  |
|  | •   FGInventory.SLoc = |  |  | Parameter.SLoc |  |  |
|  | •   FGInventory.Material = |  |  | Parameter.Material |  | No |
|  | •   FGInventory.Batch |  |  | = Parameter.Batch |  |  |
|  | Step 2: Calculate Aging Values |  |  |  |  |  |
|  | Calculate the following values: |  |  |  |  |  |
|  | •   lv_aging = |  | Current | Date -   LastDate |  |  |
|  | •   lv_aging1 |  | = Parameter.Product |  | Aging -   Parameter.Aging |  |
|  | Step 3: Validate the Aging Range |  |  |  |  |  |
|  | The batch is valid when both conditions are met: |  |  |  |  |  |
|  | •   lv_aging <= Parameter.Product |  |  |  | Aging |  |
|  | •   lv_aging >= lv_aging1 |  |  |  |  |  |
|  | If either condition is not met, the application must display: |  |  |  |  |  |
|  | Error Message: |  | Aging | Batch is   not | valid |  |
|  | Only batches that pass the applicable validation checks should be accepted into |  |  |  |  |  |
|  | the successfully scanned batch list. |  |  |  |  |  |
|  | 5.   Transaction Posting |  |  |  |  |  |
|  | When the total scanned quantity equals the specified Quantity, the application |  |  |  |  |  |
|  | must display a confirmation popup with |  |  |  | Save   and   Cancel | actions. |
|  | If the user selects |  | Save , the application must: |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 81 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  | Internal |
| --- | --- | --- | --- | --- |
| 1.   Insert the transaction data into | MasterLoading |  | . |  |
| 2.   Update the corresponding scanned batch records in |  |  | FGInventory | : |
| o   Set   FGInventory.Status | = 'Loaded'. |  |  |  |
| o   Set   FGInventory.LastDocID = |  | MasterLoading.DocId. |  |  |
| o |  |  |  |  |
| The update applies to all scanned batches matching the following conditions: |  |  |  |  |
| Field | Condition |  |  |  |
| FGInventory.WHCode | Equals | MasterUser.WHCode |  |  |
| FGInventory.Plant | Equals | Parameter.Plant |  |  |
| FGInventory.SLoc | Equals | Parameter.SLoc |  |  |
| FGInventory.Material | Equals | Parameter | .   MaterialNumber |  |
| Batch | Is included | Parameter.Batch |  |  |
| If no errors occur, the application must display: |  |  |  |  |
| IWI successfully | IWI#   + MasterLoading.DocId |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 82   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| 4.2. | APR: Loading LCR Truck |  |  |  |  |  |
| A. | Overview |  |  |  |  |  |
|  | The   Loading LCR Truck |  | module allows users to record loading transactions by |  |  |  |
|  | entering required delivery information and scanning batch barcodes. The system |  |  |  |  |  |
|  | validates the Material No. and scanned batches against |  |  |  | FGInventory | . Valid batches |
|  | are displayed until the required |  |  | quantity is | reached. Upon confirmation, the |  |
|  | transaction is saved to |  | MasterLoading | and the corresponding batch statuses in |  |  |
|  | FGInventory | are updated to |  | Loaded |  |  |
| B. | Visual Layout |  |  |  |  |  |
|  | Header Section: |  |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 83 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  |  | Internal |
| --- | --- | --- | --- | --- | --- |
| •   Title: | Loading LCR Truck |  |  |  |  |
| •   Navigation Page: |  | < APR/Loading LCR Truck |  |  |  |
| Form Fields |  |  |  |  |  |
| Field | Component | Mandatory | Default | Validations & Error |  |
| Name | Type |  | Value/ | Messages |  |
|  |  |  | Entries |  |  |
| WH Code | Dropdown | Yes | Retrieved | Automatically populated |  |
|  | list |  | from | based on the logged-in |  |
|  |  |  | MasterUser. | user’s warehouse code |  |
|  |  |  | WHCode |  |  |
| WH | Dropdown | Yes | Retrieved | Automatically populated |  |
| Location | list |  | from | based on the logged-in |  |
|  |  |  | MasterUser. | user’s warehouse location |  |
|  |  |  | WHCode |  |  |
| Plant | Dropdown | Yes | 5100, 5103, | The user must select one |  |
|  |  |  | 5120 | of the predefined plant |  |
|  |  |  |  | entries |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 84   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | SLoc | Numeric |  | Yes   e.g. 1201 | Prepopulated with the |  |
|  |  | field |  |  | default value 1201. |  |
|  |  |  |  |  | Default Entry |  |
|  | Trans ID | Text field |  | Yes   User input | The user must enter the |  |
|  |  | (String) |  | (truck | truck number |  |
|  |  |  |  | number) |  |  |
|  | Delivery | Text field |  | Yes   Free Text | The user must enter the |  |
|  | To | (String) |  |  | delivery destination or |  |
|  |  |  |  |  | recipient information |  |
|  | Source | Dropdown |  | Yes   MKW, MKC, | The user must select one |  |
|  | Storage |  |  | PFW, PFC | of the predefined source |  |
|  | Type |  |  |  | storage types |  |
|  | OD | Numeric |  | Yes   User input | Accepts a numeric value |  |
|  | Number | Input Field |  |  |  |  |
|  | OD Item | Numeric |  | Yes   User input | Accepts a numeric value |  |
|  | Number | Input Field |  |  |  |  |
|  | Quantity | Numeric |  | Yes   User Input | Specifies the total quantity |  |
|  |  | Input Field |  |  | to be reached through |  |
|  |  |  |  |  | batch scanning |  |
|  | Material | Text Field |  | Yes   User Input | Validated against |  |
|  | Number | (String) |  |  | FGInventory.Material |  |
|  |  |  |  |  | FGInventory.WHCode |  |
|  |  |  |  |  | and | FGInventory.Plant |
|  |  |  |  |  | If the material is not |  |
|  |  |  |  |  | found, display | "Material |
|  |  |  |  |  | not found" |  |
|  | IWI TRN | Text Field |  | Yes   Free Text | The user must enter the |  |
|  |  | (String) |  |  | IWI TRN Value |  |
|  | Nota No | Text Field |  | Yes   Free Text | The user must enter the |  |
|  |  | (String) |  |  | nota number |  |
|  | Batch | Barcode |  | Yes   Scanned | Validated against |  |
|  |  | scanning |  | barcode | FGInventory | using |
|  |  | input |  | value | WHCode | ,   Plant ,   SLoc |
|  |  |  |  |  | Material | , and |
|  |  |  |  |  | SpecialGrade | , with |
|  |  |  |  |  | Status | = blank . If the |
|  |  |  |  |  | batch is not found, display |  |
|  |  |  |  |  | "Batch not in inventory" |  |
|  | Mapping Table |  |  |  |  |  |
|  | •   WHCode and WHLoc must be populated from MasterUser. |  |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 85 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

Internal
      - Plant, Sloc, SourceStrg, Material, Batch, ODNo, ODItem, TransID, DeliverTo,
NotaNo, Quantity, and IWITRN must use their corresponding parameter values.
      - DocID must use the LCR prefix and Plant 5700.
      - DocStatus must be set to A and LoadingType must be set to 2.
      - Audit fields must use the current user, current date, and current time.
C. Scanned Barcode and Transaction Actions Scanned Barcode The Scanned Barcode section displays successfully scanned batch information in a

| table. |  |  |
| --- | --- | --- |
| Table Structure: |  |  |
| Column Name |  | Description |
| Number |  | Displays descending number |
| Batch |  | Displays the batch number successfully scanned by the user |
| Batch Scanning Behaviour |  |  |
| • | The user scans the batch barcode using the barcode scanning input. |  |
| • | The application validates the scanned batch against |  |
|  | criteria specified in Section C. |  |
| • | If the batch is not found, display |  |
| • | If the batch is valid, add its information to the |  |
| • | Continue | scanning   until |
|  | Parameter.Quantity | . |
| D.   Field Specification & Validation Rules |  |  |
| 1. | Material Number Validation |  |
|  | The application must validate the entered Material No. against |  |
|  | using the following fields: |  |
|  | •   FGInventory.Material |  |
|  | •   FGInventory.WHCode |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 86 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| •   FGInventory.Plantss |  |  |  |
| If the material is not found, the application must display: |  |  |  |
| Error Message: | Material | not   found |  |
| 2.   Batch Validation |  |  |  |
| When the user scans a batch barcode, the application must validate the batch |  |  |  |
| against   FGInventory | using the following criteria: |  |  |
| •   FGInventory.WHCode = |  | Parameter.WHCode |  |
| •   FGInventory.Plant |  | = Parameter.Plant |  |
| •   FGInventory.SLoc |  | = Parameter.SLoc |  |
| •   FGInventory.Material |  | = Parameter.Material |  |
| •   FGInventory.Status = |  | blank |  |
| If the batch is not found, the application must display: |  |  |  |
| Error Message: | Batch not in | inventory |  |
| If the batch is valid, its information must be added to the |  |  | Scanned Barcode |
| table. |  |  |  |
| The   scanning | process | continues   until | quantity   equals |
| Parameter.Quantity | . |  |  |
| 3.   Transaction Posting |  |  |  |
| When the total scanned quantity reaches |  |  | , the |
| application must display a confirmation popup with |  |  | Cancel   actions. |
| If the user selects | Save , the application must: |  |  |
| 1.   Insert the transaction data into |  | MasterLoading |  |
| 2.   Update the corresponding scanned batch records in F |  |  | : |
| o | Set   FGInventory.Status | = 'Loaded'. |  |
| o | Set   FGInventory.LastDocID = |  |  |
| The update applies to all scanned batches matching the following conditions: |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 87 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| Field |  | Condition |  |
| WHCode |  | Equals MasterUser.WHCode |  |
| Plant |  | Equals Parameter.Plant |  |
| SLoc |  | Equals Parameter.SLoc |  |
| Material |  | Equals Parameter.Material |  |
| Batch |  | Is included in |  |
| If no errors occur, the application must display the following success message: |  |  |  |
| LCR Truck | successfully posted. LCR# + |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 88   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| 4.3. | APR: Loading LCR Container |  |  |  |  |  |
| A. | Overview |  |  |  |  |  |
|  | The Loading LCR Container module allows authorized users to record and post LCR |  |  |  |  |  |
|  | Container | loading | transactions | by   entering | container,   delivery, | material, |
|  | product information and scanning batch barcodes. |  |  |  |  |  |
|  | All input fields are mandatory. The system validates the Material No. against |  |  |  |  |  |
|  | FGInventory | and validates each scanned batch based on inventory availability, |  |  |  |  |
|  | production line, Product Aging, and Aging Gap. |  |  |  |  |  |
|  | Successfully scanned batches are displayed in the |  |  |  | Scanned Barcode | table. Once the |
|  | total   scanned | quantity reaches |  | the   specified | Quantity, | the   system   displays |
|  | confirmation message with |  |  | Save   and   Cancel | options. If the user selects | Save |
|  | transaction data is inserted into |  |  | MasterLoading | , and the corresponding inventory |  |
|  | batches are updated in |  | FGInventory | . |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 89 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| B.   Visual Layout |  |  |  |
| Header Section: |  |  |  |
| •   Title: | Loading LCR Container |  |  |
| •   Navigation Page: |  | < APR/Loading LCR Container |  |
| Form Fields |  |  |  |
| Field | Component | Mandatory |  |
| Name | Type |  |  |

|  |  |  | Entries |  |
| --- | --- | --- | --- | --- |
| WH Code | Dropdown | Yes | Retrieved | Automatically populated |
|  | list |  | from | based on the logged-in |
|  |  |  | MasterUser. | user’s warehouse code |
|  |  |  | WHCode |  |
| WH | Dropdown | Yes | Retrieved | Automatically populated |
| Location | list |  | from | based on the logged-in |
|  |  |  | MasterUser. | user’s warehouse location |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 90   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  |  |  |  | WHCode |  |  |
|  | Plant | Dropdown |  | Yes   5100, 5103, | The user must select one |  |
|  |  |  |  | 5120 | of the predefined plant |  |
|  |  |  |  |  | entries |  |
|  | SLoc | Numeric |  | Yes   e.g. 1201 | Prepopulated with the |  |
|  |  | field |  |  | default value 1201. |  |
|  |  |  |  |  | Default Entry |  |
|  | Trans ID | Text field |  | Yes   User input | The user must enter the |  |
|  |  | (String) |  | (truck | truck number |  |
|  |  |  |  | number) |  |  |
|  | OD | Text Field |  | Yes   User input | Free-text input |  |
|  | Number |  |  |  |  |  |
|  | OD | Text Field |  | Yes   User input | Free-text input |  |
|  | Number |  |  |  |  |  |
|  | Container | Numeric |  | Yes   User input | The user must enter the |  |
|  | ID | fields |  | (container | container number |  |
|  |  |  |  | number) |  |  |
|  | Container | Dropdown |  | Yes   999999920 | The user must select one |  |
|  | Type |  |  | = | 20FT;  of the predefined |  |
|  |  |  |  | 999999940 | container types |  |
|  |  |  |  | = | 40FT |  |
|  | Seal No | Text Field |  | Yes   Free Text | The user must enter the |  |
|  |  |  |  |  | container seal number |  |
|  | Quantity | Numeric |  | Yes   User Input | Specifies the total quantity |  |
|  |  | Input Field |  |  | to be reached through |  |
|  |  |  |  |  | batch scanning |  |
|  | Material | Text Field |  | Yes   User Input | Validated against |  |
|  | Number | (String) |  |  | FGInventory.Material |  |
|  |  |  |  |  | FGInventory.WHCode |  |
|  |  |  |  |  | and | FGInventory.Plant |
|  |  |  |  |  | If the material is not |  |
|  |  |  |  |  | found, display | "Material |
|  |  |  |  |  | not found" |  |
|  | Source | Dropdown |  | Yes   MKW, MKC, | The user must select one |  |
|  | Storage |  |  | PFW, PFC | of the predefined source |  |
|  | Type |  |  |  | storage types |  |
|  | Destination | Dropdown |  | Yes   MRW, MRC, | The user must select one |  |
|  | Storage |  |  | SRC, SRW | of the predefined |  |
|  | Type |  |  |  | destination storage types |  |
|  | Prod Line | Dropdown |  | Yes   1,2,3,4,ALL | The user must select one |  |
|  |  |  |  |  | of the predefined |  |
|  |  |  |  |  | production line entries |  |
|  | Product | Numeric |  | Yes   User Input | Accepts a numeric value |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 91 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  | Internal |
| --- | --- | --- | --- | --- |
| Aging | Input Field |  | used in the batch aging |  |
|  |  |  | validation |  |
| Aging Gap | Numeric | Yes | Accepts a numeric value |  |
|  | Input Field |  | used to calculate the lower |  |
|  |  |  | limit of the valid aging |  |
|  |  |  | range |  |
| Batch | Barcode | Yes | Validated against |  |
|  | scanning |  | FGInventory | using |
|  | input |  | WHCode ,   Plant | ,   SLoc , |
|  |  |  | Material | , and |
|  |  |  | SpecialGrade | , with |
|  |  |  | Status = | blank . If the |
|  |  |  | batch is not found, display |  |
|  |  |  | "Batch not in inventory" |  |
| Mapping Table |  |  |  |  |
| •   WHCode and WHLoc must be populated from MasterUser. |  |  |  |  |
| •   Plant, Sloc, SourceStrg, DestStrg, Material, Batch, ODNo, ODItem, ContainerId, |  |  |  |  |
| ContainerType, |  | SealNo,   TransID, | NotaNo,   Quantity, | ProdLine, |
| ProdAging, and AgingGap must use their corresponding parameter values. |  |  |  |  |
| •   DocID must use the LCRC prefix and Plant 5700. |  |  |  |  |
| •   DocStatus must be set to A and LoadingType must be set to 3. |  |  |  |  |
| •   Audit fields must use the current user, current date, and current time. |  |  |  |  |
| C.   Scanned Barcode and Transaction Actions |  |  |  |  |
| Scanned Barcode Table |  |  |  |  |
| The system displays successfully scanned batches in a table titled |  |  | Scanned Barcode |  |
| Column Name |  | Description |  |  |
| Number |  | Displays descending number |  |  |
| Batch |  | Displays the batch number successfully scanned by the user |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 92 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

Internal
Batch Scanning Behaviour
      - The user scans a batch barcode.
      - The system validates the batch against FGInventory using the specified WH
Code, Plant, SLoc, Material No., and blank Status criteria.
      - If the batch is not found, the system displays Batch not in inventory.
      - If Prod. Line is 1, 2, 3, or 4, the system checks whether the first scanned batch
parameter matches the selected production line. If it does not match, the system

| displays Batch is not valid. |  |  |
| --- | --- | --- |
| •   The system validates Product Aging and Aging Gap for each batch. If the aging |  |  |
| criteria are not met, the system displays Aging Batch is not valid. |  |  |
| •   If no validation issue is found, the scanned batch is added to the |  | Scanned |
| Barcode | table. |  |
| •   Scanning continues until the total scanned quantity equals the value specified in |  |  |
| Parameter.Quantity |  |  |
| Transaction Confirmation and Posting |  |  |
| When the total scanned quantity reaches the specified Quantity, the system displays |  |  |
| a confirmation prompt with the following options: |  |  |
| •   Save | — Inserts the transaction data into | , then updates the |
| corresponding records in |  |  |
| •   Cancel | — Cancels the confirmation action. The subsequent behaviour after |  |
| cancellation is not specified in the FDD. |  |  |
| After a successful save, the system updates the matching FGInventory records as |  |  |
| follows: |  |  |
| •   FGInventory.Status = |  |  |
| •   FGInventory.LastDocID |  |  |
| The update applies to batches matching the following conditions: |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 93 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| •   WHCode = | MasterUser.WHCode |  |  |
| •   Plant | = Parameter.Plant |  |  |
| •   SLoc | = Parameter.SLoc |  |  |
| •   Material | = Parameter.Material | Number |  |
| •   Batch | IN   Parameter.Batch |  |  |
| If posting succeeds without errors, the system displays the following success |  |  |  |
| message: |  |  |  |
| LCR | Container | posted. | Container#   + |
| MasterLoading.DocId |  |  |  |
| D.   Field Specification & Validation Rules |  |  |  |
| 1.   Material Number Validation |  |  |  |
| The system checks the entered Material No. against |  |  | using the |
| following fields: |  |  |  |
| • | FGInventory.Material |  |  |
| • | FGInventory.WHCode |  |  |
| • | FGInventory.Plant |  |  |
| If no matching record is found, the system displays: |  |  |  |
| Material | not   found |  |  |
| 2.   Batch Inventory Validation |  |  |  |
| Each scanned batch is checked against FGInventory using the following criteria: |  |  |  |
| • | WH Code |  |  |
| • | Plant |  |  |
| • | SLoc |  |  |
| • | Material   No. |  |  |
| • | Status =   blank |  |  |
| If no matching batch is found, the system displays: |  |  |  |
| Batch | not   in   inventory |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 94   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | 3.   Production Line Validation |  |  |  |  |  |
|  | The system applies the following logic based on |  |  |  | Parameter.Prod.Line |  |
|  | •   If | Parameter.Prod.Line |  | = ALL, the production-line comparison is not |  |  |
|  | applied. |  |  |  |  |  |
|  | •   If | Parameter.Prod.Line |  | is 1, 2, 3, or 4, | Parameter.Batch | must equal |
|  | Parameter.Prod.Line |  |  | . |  |  |
|  | •   If the values are not equal, the system displays: |  |  |  |  |  |
|  | Batch | is not valid |  |  |  |  |
|  | 4.   Product Aging and Aging Gap Validation |  |  |  |  |  |
|  | The system performs aging validation for every scanned batch. |  |  |  |  |  |
|  | Step 1: Retrieve the batch date |  |  |  |  |  |
|  | Retrieve | LastDate | from | FGInventory.QDatu | using the following criteria: |  |
|  | •   FGInventory.WHCode |  |  | = Parameter.WHCode |  |  |
|  | •   FGInventory.Plant |  |  | = Parameter.Plant |  |  |
|  | •   FGInventory.SLoc = |  |  | Parameter.SLoc |  |  |
|  | •   FGInventory.Material = |  |  | Parameter.Material |  | No. |
|  | •   FGInventory.Batch |  |  | = Parameter.Batch |  |  |
|  | Step 2: Calculate aging values |  |  |  |  |  |
|  | •   lv_aging = |  | Current | date −   LastDate |  |  |
|  | •   lv_aging1 |  | = Parameter.Product |  | Aging −   Parameter.Aging |  |
|  | Step 3: Validate the aging range |  |  |  |  |  |
|  | The batch is valid when both conditions are met: |  |  |  |  |  |
|  | •   lv_aging |  | ≤   Parameter.ssProduct |  | Aging |  |
|  | •   lv_aging |  | ≥   lv_aging1 |  |  |  |
|  | If either condition is not met, the system displays: |  |  |  |  |  |
|  | Aging Batch |  | is   not | valid |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 95 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

Internal

### 5. APR SMG: Loading LCR & Packing List

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 96   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| 5.1. | APR SMG: Loading LCR |  |  |  |  |  |
| A. | Overview |  |  |  |  |  |
|  | The APR SMG Loading LCR module allows authorized users to record and post LCR |  |  |  |  |  |
|  | loading   transactions |  | by   entering | truck, | delivery ,   material, | and   quantity |
|  | information and scanning batch barcodes. |  |  |  |  |  |
|  | The menu is visible only to users who meet the following access conditions: |  |  |  |  |  |
|  | •   MasterUser.WHCode = |  |  | 'A04' |  |  |
|  | •   MasterUser.Loading |  |  | = 'X' |  |  |
|  | All input fields are mandatory. The system validates the Material No. against |  |  |  |  |  |
|  | FGInventory and checks each scanned batch against inventory records based on WH |  |  |  |  |  |
|  | Code, Plant, SLoc, Material, and blank Status. |  |  |  |  |  |
|  | Successfully scanned batches are displayed in the |  |  |  | Scanned Barcode | table. Scanning |
|  | continues until the total scanned quantity equals the specified Quantity. The user |  |  |  |  |  |
|  | can then confirm the transaction by selecting |  |  |  | Save   or   Cancel | . |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 97 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  |  |  |  | Internal |
| --- | --- | --- | --- | --- | --- | --- | --- |
| When | the   user | selects | Save | ,   the   system | inserts | the   transaction | data   into |
| MasterLoading and updates the corresponding inventory records in FGInventory. |  |  |  |  |  |  |  |
| B.   Visual Layout |  |  |  |  |  |  |  |
| Header Section: |  |  |  |  |  |  |  |
| • | Title: | Loading LCR |  |  |  |  |  |
| • | Navigation Page: |  | < APR SMG/Loading LCR |  |  |  |  |
| Form Fields |  |  |  |  |  |  |  |
| Field |  | Component | Mandatory |  | Default | Validations & Error |  |
| Name |  | Type |  |  | Value/ | Messages |  |
|  |  |  |  |  | Entries |  |  |
| WH Code |  | Dropdown | Yes |  | Retrieved | Automatically populated |  |
|  |  | list |  |  | from | based on the logged | - in |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 98   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  |  |  |  | MasterUser. | user’s warehouse code |  |
|  |  |  |  | WHCode |  |  |
|  | WH | Dropdown |  | Yes   Retrieved | Automatically populated |  |
|  | Location | list |  | from | based on the logged-in |  |
|  |  |  |  | MasterUser. | user’s warehouse location |  |
|  |  |  |  | WHCode |  |  |
|  | Plant | Dropdown |  | Yes   5100, 5103, | The user must select one |  |
|  |  |  |  | 5120 | of the predefined plant |  |
|  |  |  |  |  | entries |  |
|  | SLoc | Numeric |  | Yes   e.g. 1201 | Prepopulated with the |  |
|  |  | field |  |  | default value 1201. |  |
|  |  |  |  |  | Default Entry |  |
|  | Trans ID | Text field |  | Yes   User input | The user must enter the |  |
|  |  | (String) |  | (truck | truck number |  |
|  |  |  |  | number) |  |  |
|  | Deliver To | Text field |  | Yes   User Input | Free-text input |  |
|  |  | (String) |  |  |  |  |
|  | Source | Dropdown |  | Yes   MKW, MKC, | The user must select one |  |
|  | Storage |  |  | PFW, PFC | of the predefined source |  |
|  | Type |  |  |  | storage types |  |
|  | OD | Text Field |  | Yes   User input | Free-text input |  |
|  | Number |  |  |  |  |  |
|  | OD Item | Text Field |  | Yes   User input | Free | - text input |
|  | Number |  |  |  |  |  |
|  | Nota No | Text Field |  | Yes   User Input | Specifies the target total |  |
|  |  |  |  |  | quantity for scanned |  |
|  |  |  |  |  | batches |  |
|  | Quantity | Numeric |  | Yes   User Input | Specifies the total quantity |  |
|  |  | Input Field |  |  | to be reached through |  |
|  |  |  |  |  | batch scanning |  |
|  | Material | Text Field |  | Yes   User Input | Validated against |  |
|  | Number | (String) |  |  | FGInventory.Material |  |
|  |  |  |  |  | FGInventory.WHCode |  |
|  |  |  |  |  | and | FGInventory.Plant |
|  |  |  |  |  | If the material is not |  |
|  |  |  |  |  | found, display | "Material |
|  |  |  |  |  | not found" |  |
|  | Batch | Barcode |  | Yes   Scanned | Validated against |  |
|  |  | scanning |  | barcode | FGInventory | using |
|  |  | input |  | value | WHCode | ,   Plant ,   SLoc |
|  |  |  |  |  | Material | , and |
|  |  |  |  |  | SpecialGrade | , with |
|  |  |  |  |  | Status | = blank . If the |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 99   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  |  |  |  |  | batch is not found, display |  |
|  |  |  |  |  | "Batch not in inventory" |  |
|  | Mapping Table |  |  |  |  |  |
|  | •   WHCode and WHLoc must be populated from MasterUser. |  |  |  |  |  |
|  | •   Plant, Sloc, Material, Batch, ODNo, ODItem, TransID, DeliverTo, NotaNo, and |  |  |  |  |  |
|  | Quantity must use their corresponding parameter values. |  |  |  |  |  |
|  | •   DocID must use the LCR prefix and Plant 5700. |  |  |  |  |  |
|  | •   DocStatus must be set to A and LoadingType must be set to 2. |  |  |  |  |  |
|  | •   Audit fields must use the current user, current date, and current time. |  |  |  |  |  |
| C. | Scanned Barcode and Transaction Actions |  |  |  |  |  |
|  | Scanned Barcode Table |  |  |  |  |  |
|  | The   system | displays | successfully | scanned | batches   in   a | table   titled   Scanned |
|  | Barcode . |  |  |  |  |  |
|  | Column Name |  | Description |  |  |  |
|  | Number |  | Displays descending number |  |  |  |
|  | Batch |  | Displays the batch number successfully scanned by the user |  |  |  |
|  | Batch Scanning Behaviour |  |  |  |  |  |
|  | 1.   The user scans a batch barcode. |  |  |  |  |  |
|  | 2.   The system validates the batch against |  |  |  | FGInventory | using WH Code, Plant, |
|  | SLoc, Material, and Status = blank. |  |  |  |  |  |
|  | 3.   If the batch is not found, the system displays Batch not in inventory. |  |  |  |  |  |
|  | 4.   If the batch passes validation, it is added to the |  |  |  | Scanned Barcode | table. |
|  | 5.   Scanning continues until the total scanned quantity equals |  |  |  |  |  |
|  | Parameter.Quantity |  | . |  |  |  |
|  | Transaction Confirmation and Posting |  |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 100 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  |  | Internal |
| --- | --- | --- | --- | --- | --- |
| When the total scanned quantity reaches the specified Quantity, the system displays |  |  |  |  |  |
| a confirmation prompt with the following options: |  |  |  |  |  |
| •   Save | — Inserts the transaction data into |  | MasterLoading | and updates the |  |
| corresponding inventory records in |  | FGInventory | . |  |  |
| •   Cancel | — Cancels the confirmation action. The subsequent behaviour after |  |  |  |  |
| cancellation is not specified in the FDD. |  |  |  |  |  |
| After a successful save, the system updates |  | FGInventory |  | as follows: |  |
| •   FGInventory.Status = |  | Loaded |  |  |  |
| •   FGInventory.LastDocID |  | = MasterLoading.DocId |  |  |  |
| The update applies to records matching all of the following conditions: |  |  |  |  |  |
| •   WHCode = | MasterUser.WHCode |  |  |  |  |
| •   Plant | = Parameter.Plant |  |  |  |  |
| •   SLoc | = Parameter.SLoc |  |  |  |  |
| •   Material | = Parameter.Material | Number |  |  |  |
| •   Batch | IN   Parameter.Batch |  |  |  |  |
| If posting succeeds without errors, the system displays the success message |  |  |  |  |  |
| specified in the FDD: |  |  |  |  |  |
| LCR | Container | posted. | LCR | Container# | + |
| MasterLoading.DocId |  |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 101 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  | Internal |
| --- | --- | --- |
| D.   Field Specification and Validation Rules |  |  |
| 1.   Menu Access Validation |  |  |
| The   APR SMG – Loading LCR | menu is visible only when both conditions are |  |
| met: |  |  |
| •   MasterUser.WHCode | = 'A04' |  |
| •   MasterUser.Loading = | 'X' |  |
| 2.   Material Number Validation |  |  |
| The system validates the entered Material No. against |  | using: |
| •   FGInventory.Material |  |  |
| •   FGInventory.WHCode |  |  |
| •   FGInventory.Plant |  |  |
| If no matching record is found, the system displays: |  |  |
| Material |  |  |
| 3.   Batch Inventory Validation |  |  |
| Each scanned batch is checked against | FGInventory |  |
| •   WH Code |  |  |
| •   Plant |  |  |
| •   SLoc |  |  |
| •   Material |  |  |
| •   Status = |  |  |
| If no matching batch is found, the system displays: |  |  |
| Batch   not |  |  |
| Successfully validated batches are displayed in the |  | table with |
| their Batch and Quantity values. |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 102   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| 6.   APR SMG: Packing List |  |  |  |  |  |  |
| A. | Overview |  |  |  |  |  |
|  | The APR SMG Packing List module allows users to create and post packing list |  |  |  |  |  |
|  | transactions by entering truck, delivery order, material, and quantity details, then |  |  |  |  |  |
|  | scanning batch barcodes. All fields are mandatory. The system validates the Material |  |  |  |  |  |
|  | No. against FGInventory and verifies each batch by WH Code, Plant, SLoc, Material, |  |  |  |  |  |
|  | and blank Status. |  |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 103 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| B.   Visual Layout |  |  |  |
| Header Section: |  |  |  |
| •   Title: | Packing List |  |  |
| •   Navigation Page: |  | < APR SMG/Packing List |  |
| Form Fields |  |  |  |
| Field | Component | Mandatory |  |
| Name | Type |  |  |

|  |  |  | Entries |  |
| --- | --- | --- | --- | --- |
| WH Code | Dropdown | Yes | Retrieved | Automatically populated |
|  | list |  | from | based on the logged-in |
|  |  |  | MasterUser. | user’s warehouse code |
|  |  |  | WHCode |  |
| WH | Dropdown | Yes | Retrieved | Automatically populated |
| Location | list |  | from | based on the logged-in |
|  |  |  | MasterUser. | user’s warehouse location |
|  |  |  | WHCode |  |
| Plant | Dropdown | Yes | 5100, 5103, | The user must select one |
|  |  |  | 5120 | of the predefined plant |
|  |  |  |  | entries |
| SLoc | Numeric | Yes | e.g. 1201 | Prepopulated with the |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 104   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  |  | field |  |  | default value 1201. |  |
|  |  |  |  |  | Default Entry |  |
|  | Trans ID | Text field |  | Yes   User input | The user must enter the |  |
|  |  | (String) |  | (truck | truck number |  |
|  |  |  |  | number) |  |  |
|  | OD | Text Field |  | Yes   User input | Free | - text input |
|  | Number |  |  |  |  |  |
|  | OD Item | Text Field |  | Yes   User input | Free-text input |  |
|  | Number |  |  |  |  |  |
|  | Quantity | Numeric |  | Yes   User Input | Specifies the total quantity |  |
|  |  | Input Field |  |  | to be reached through |  |
|  |  |  |  |  | batch scanning |  |
|  | Material | Text Field |  | Yes   User Input | Validated against |  |
|  | Number | (String) |  |  | FGInventory.Material |  |
|  |  |  |  |  | FGInventory.WHCode |  |
|  |  |  |  |  | and | FGInventory.Plant |
|  |  |  |  |  | If the material is not |  |
|  |  |  |  |  | found, display | "Material |
|  |  |  |  |  | not found" |  |
|  | Batch | Barcode |  | Yes   Scanned | Validated against |  |
|  |  | scanning |  | barcode | FGInventory | using |
|  |  | input |  | value | WHCode | ,   Plant ,   SLoc |
|  |  |  |  |  | Material | , and |
|  |  |  |  |  | SpecialGrade | , with |
|  |  |  |  |  | Status | = blank . If the |
|  |  |  |  |  | batch is not found, display |  |
|  |  |  |  |  | "Batch not in inventory" |  |
|  | Mapping Table |  |  |  |  |  |
|  | •   WHCode and WHLoc must be populated from MasterUser. |  |  |  |  |  |
|  | •   Plant, Sloc, Material, Batch, ODNo, ODItem, TransID, and Quantity must use |  |  |  |  |  |
|  | their corresponding parameter values. |  |  |  |  |  |
|  | •   DocID must use the PACK prefix and Plant 5700. |  |  |  |  |  |
|  | •   DocStatus must be set to A and LoadingType must be set to 5. |  |  |  |  |  |
|  | •   Audit fields must use the current user, current date, and current time. |  |  |  |  |  |
| C. | Scanned Barcode and Transaction Actions |  |  |  |  |  |
|  | Scanned Barcode Table |  |  |  |  |  |
|  | The system displays successfully scanned batches in a table title Scanned Barcode |  |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 105 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| Column Name |  | Description |  |
| Number |  | Displays descending number |  |
| Batch |  | Displays the batch number successfully scanned by the user |  |
| Batch Scanning Behaviour |  |  |  |
| 1. | The user scans a batch barcode. |  |  |
| 2. | The system validates the batch against |  |  |
|  | SLoc, Material, and Status = blank. |  |  |
| 3. | If the batch is not found, the system displays Batch not in inventory. |  |  |
| 4. | If the batch passes validation, it is added to the |  | table. |
| 5. | Scanning | continues   until | quantity   equals |
|  | Parameter.Quantity | . |  |
| Transaction Confirmation and Posting |  |  |  |
| When the total scanned quantity reaches the specified Quantity, the system displays |  |  |  |
| a confirmation prompt with the following options: |  |  |  |
| • | Save   — Inserts the transaction data into |  | and updates the |
|  | corresponding inventory records in |  |  |
| • | Cancel   — Cancels the confirmation action. The subsequent behaviour after |  |  |
|  | cancellation is not specified in the FDD. |  |  |
| After a successful save, the system updates |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 106 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| •   FGInventory.Status = |  | Loaded |  |
| •   FGInventory.LastDocID |  | = MasterLoading.DocId |  |
| The update applies to records matching all of the following conditions: |  |  |  |
| •   WHCode = | MasterUser.WHCode |  |  |
| •   Plant | = Parameter.Plant |  |  |
| •   SLoc | = Parameter.SLoc |  |  |
| •   Material | = Parameter.Material |  |  |
| •   Batch | IN   Parameter.Batch |  |  |
| If posting succeeds without errors, the system displays the following success |  |  |  |
| message: |  |  |  |
| Packing | List successfully posted. Pack No. + |  |  |
| D.   Field Specification & Validation Rules |  |  |  |
| 1.   Material Number Validation |  |  |  |
| The system validates the entered Material No. against |  |  | using: |
| • | FGInventory.Material |  |  |
| • | FGInventory.WHCode |  |  |
| • | FGInventory.Plant |  |  |
| If no matching record is found, the system displays: |  |  |  |
| Material | not found |  |  |
| 2.   Batch Inventory Validation |  |  |  |
| • | Each scanned batch is checked against |  |  |
| • | WH Code |  |  |
| • | Plant |  |  |
| • | SLoc |  |  |
| • | Material |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 107 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| •   Status = | blank |  |  |
| If no matching batch is found, the system displays: |  |  |  |
| Batch not in inventory |  |  |  |
| Successfully validated batches are displayed in the |  | Scanned Barcode | table |
| with their Batch and Quantity values. |  |  |  |
| APY: Loading LCR Breakbulk and Container |  |  |  |
| A.   Overview |  |  |  |
| The APY Loading LCR Breakbulk and Container module allows authorized users to |  |  |  |
| record and post LCR loading transactions by entering truck, container, material, and |  |  |  |
| quantity information and scanning batch barcodes. |  |  |  |
| The menu is visible only to users who meet the following access conditions: |  |  |  |
| •   MasterUser.WHCode | = 'A06' |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 108 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  |  | Internal |
| --- | --- | --- | --- | --- | --- |
| •   MasterUser.Loading = |  | 'X' |  |  |  |
| The form supports loading transactions for breakbulk and container operations. All |  |  |  |  |  |
| input   fields | are   mandatory. | The   system | validates | the   Material | No.   against |
| FGInventory | and validates each scanned batch based on WH Code, Plant, SLoc, |  |  |  |  |
| Material, and blank Status. |  |  |  |  |  |
| B.   Visual Layout |  |  |  |  |  |
| Header Section: |  |  |  |  |  |
| •   Title: | Loading LCR Breakbulk |  |  |  |  |
| •   Navigation Page: |  | < APY/Loading LCR Breakbulk |  |  |  |
| •   Title: | Loading LCR Container |  |  |  |  |
| •   Navigation Page: |  | < APY/Loading LCR Container |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 109 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  |  | Internal |
| --- | --- | --- | --- | --- | --- |
| Form Fields |  |  |  |  |  |
| Field | Component | Mandatory | Default | Validations & Error |  |
| Name | Type |  | Value/ | Messages |  |
|  |  |  | Entries |  |  |
| WH Code | Dropdown | Yes | Retrieved | Automatically populated |  |
|  | list |  | from | based on the logged-in |  |
|  |  |  | MasterUser. | user’s warehouse code |  |
|  |  |  | WHCode |  |  |
| WH | Dropdown | Yes | Retrieved | Automatically populated |  |
| Location | list |  | from | based on the logged-in |  |
|  |  |  | MasterUser. | user’s warehouse |  |
|  |  |  | WHCode | location |  |
| Plant | Dropdown | Yes | 5100, 5103, | The user must select one |  |
|  |  |  | 5120 | of the predefined plant |  |
|  |  |  |  | entries |  |
| SLoc | Text field | Yes | e.g. 1201 | Prepopulated with the |  |
|  |  |  |  | default value 1201. |  |
|  |  |  |  | Default Entry |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 110   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | Trans ID | Text field |  | Yes   User input | The user must enter the |  |
|  |  | (String) |  | (truck | truck number |  |
|  |  |  |  | number) |  |  |
|  | Container | Numeric |  | Yes   User input | The user must enter the |  |
|  | ID | field |  | (container | container number |  |
|  |  |  |  | number) |  |  |
|  | Container | Dropdown |  | Yes   999999920 | The user must select one |  |
|  | Type |  |  | = | 20FT; of the predefined |  |
|  |  |  |  | 999999940 | container types |  |
|  |  |  |  | = | 40FT |  |
|  | Seal No | Text Field |  | Yes   Free Text | The user must enter the |  |
|  |  |  |  |  | container seal number |  |
|  | Tare | Numeric |  | Yes   User Input | Accepts a numeric value |  |
|  | Weight | Input Filed |  |  |  |  |
|  | Source | Dropdown |  | Yes   MKW, MKC, | The user must select one |  |
|  | Storage |  |  | PFW, PFC | of the predefined source |  |
|  | Type |  |  |  | storage types |  |
|  | Special | Dropdown |  | Yes   Entries | The user must select a |  |
|  | Grade |  |  | retrieved | predefined special grade |  |
|  |  |  |  | from the |  |  |
|  |  |  |  | SpecialGrade |  |  |
|  |  |  |  | table |  |  |
|  | OD | Numeric |  | Yes   User input | Accepts a numeric value |  |
|  | Number | Input Field |  |  |  |  |
|  | OD Item | Numeric |  | Yes   User input | Accepts a numeric value |  |
|  | Number | Input Field |  |  |  |  |
|  | Quantity | Numeric |  | Yes   User input | Specifies the required |  |
|  |  | input field |  |  | quantity of batches to be |  |
|  |  |  |  |  | scanned |  |
|  | Material | Text Field |  | Yes   User Input | Validated against |  |
|  | Number | (String) |  |  | FGInventory.Material |  |
|  |  |  |  |  | FGInventory.WHCode |  |
|  |  |  |  |  | and |  |
|  |  |  |  |  | FGInventory.Plant |  |
|  |  |  |  |  | the material is not found, |  |
|  |  |  |  |  | display | "Material not |
|  |  |  |  |  | found" |  |
|  | Batch | Barcode |  | Yes   Scanned | Validated against |  |
|  |  | scanning |  | barcode | FGInventory | using |
|  |  | input |  | value | WHCode | ,   Plant ,   SLoc |
|  |  |  |  |  | Material | , and |
|  |  |  |  |  | SpecialGrade | , with |
|  |  |  |  |  | Status = | blank . If the |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 111 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
|  | batch is not found, |  |  |
|  | display | "Batch not in |  |
|  | inventory" |  |  |
| Mapping Table |  |  |  |
| •   WHCode and WHLoc must be populated from MasterUser. |  |  |  |
| •   Plant, Sloc, SourceStrg, DestStrg, Material, Batch, ODNo, ODItem, ContainerId, |  |  |  |
| ContainerType, SealNo, TransID, and Quantity must use their corresponding |  |  |  |
| parameter values. |  |  |  |
| •   DocID must use the LCRC prefix and Plant 5900, as specified in the supplied |  |  |  |
| mapping table. |  |  |  |
| •   DocStatus must be set to A and LoadingType must be set to 3. |  |  |  |
| •   Audit fields must use the current user, current date, and current time. |  |  |  |
| C.   Scanned Barcode and Transaction Action |  |  |  |
| Scanned Barcode Table |  |  |  |
| The   system | in   a   table | titled | Scanned |
| Barcode . |  |  |  |
| Column Name |  |  |  |
| Number |  |  |  |
| Batch |  |  |  |
| Batch Scanning Behaviour |  |  |  |
| 1.   The user scans a batch barcode. |  |  |  |
| 2.   The system validates the batch against | using WH Code, Plant, |  |  |
| SLoc, Material, and Status = blank. |  |  |  |
| 3.   If the batch is not found, the system displays Batch not in inventory. |  |  |  |
| 4.   If the batch passes validation, it is added to the | Scanned Barcode | table. |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 112 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  |  |  | Internal |
| --- | --- | --- | --- | --- | --- | --- |
| 5.   Scanning | continues | until | the   total | scanned | quantity | equals |
| Parameter.Quantity |  | . |  |  |  |  |
| Transaction Confirmation and Posting |  |  |  |  |  |  |
| When the total scanned quantity reaches the specified Quantity, the system displays |  |  |  |  |  |  |
| a confirmation prompt with the following options: |  |  |  |  |  |  |
| •   Save | — Inserts the transaction data into |  |  | MasterLoading | and updates the |  |
| corresponding inventory records in |  |  | FGInventory | . |  |  |
| •   Cancel | — Cancels the confirmation action. The subsequent behaviour after |  |  |  |  |  |
| cancellation is not specified in the FDD. |  |  |  |  |  |  |
| After a successful save, the system updates |  |  | FGInventory | as follows: |  |  |
| •   FGInventory.Status = |  | Loaded |  |  |  |  |
| •   FGInventory.LastDocID |  | = MasterLoading.DocId |  |  |  |  |
| The update applies to records matching all of the following conditions: |  |  |  |  |  |  |
| •   WHCode = | MasterUser.WHCode |  |  |  |  |  |
| •   Plant | = Parameter.Plant |  |  |  |  |  |
| •   SLoc | = Parameter.SLoc |  |  |  |  |  |
| •   Material | = Parameter.Material |  | Number |  |  |  |
| •   Batch | IN   Parameter.Batch |  |  |  |  |  |
| If posting succeeds without errors, the system displays the following success |  |  |  |  |  |  |
| message: |  |  |  |  |  |  |
| LCR   APY | successfully | posted. | LCR   # + | MasterLoading.DocId |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 113 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  | Internal |
| --- | --- | --- |
| D.   Field Specification & Validation Rules |  |  |
| 1.   Menu Access Validation |  |  |
| The   APY – Loading LCR Breakbulk and Container | menu is visible only when |  |
| both conditions are met: |  |  |
| •   MasterUser.WHCode |  |  |
| •   MasterUser.Loading = |  |  |
| 2.   Material Number Validation |  |  |
| The system validates the entered Material No. against FGInventory using: |  |  |
| •   FGInventory.Material |  |  |
| •   FGInventory.WHCode |  |  |
| •   FGInventory.Plant |  |  |
| If no matching record is found, the system displays: |  |  |
| Material |  |  |
| 3.   Batch Inventory Validation |  |  |
| Each scanned batch is checked against | using: |  |
| •   WH Code |  |  |
| •   Plant |  |  |
| •   SLoc |  |  |
| •   Material |  |  |
| •   Status = |  |  |
| If no matching batch is found, the system displays: |  |  |
| Batch   not |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 114   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | Successfully validated batches are displayed in the |  |  |  | Scanned Barcode | table with |
|  | their Batch and Quantity values. |  |  |  |  |  |
| 8.   Bin to Bin |  |  |  |  |  |  |
| A. | Overview |  |  |  |  |  |
|  | The Bin To Bin module allows authorized users to change the bin location of |  |  |  |  |  |
|  | inventory batches in |  | FGInventory | . |  |  |
|  | The module is accessible only to users whose |  |  |  | MasterUser.Loading | value is X. |
|  | Users select the Plant and Storage Location (SLoc), enter the destination bin, |  |  |  |  |  |
|  | provide the material number, and scan the batch barcode. Successfully scanned |  |  |  |  |  |
|  | batches are displayed in the Scanned Barcode list. |  |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 115 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| B.   Visual Layout |  |  |  |
| Header Section: |  |  |  |
| •   Title: | Bin To Bin |  |  |
| •   Navigation Page: |  | < Bin To Bin |  |
| Form Fields |  |  |  |
| Field | Component | Mandatory |  |
| Name | Type |  |  |

Entries

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 116   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | WH Code | Dropdown |  | Yes   Retrieved | Automatically populated |  |
|  |  | list |  | from | based on the logged-in |  |
|  |  |  |  | MasterUser. | user’s warehouse code |  |
|  |  |  |  | WHCode |  |  |
|  | WH | Dropdown |  | Yes   Retrieved | Automatically populated |  |
|  | Location | list |  | from | based on the logged-in |  |
|  |  |  |  | MasterUser. | user’s warehouse |  |
|  |  |  |  | WHCode | location |  |
|  | Plant | Dropdown |  | Yes   5100, 5103, | The user must select one |  |
|  |  |  |  | 5120 | of the predefined plant |  |
|  |  |  |  |  | entries |  |
|  | SLoc | Text field |  | Yes   e.g. 1201 | Prepopulated with the |  |
|  |  |  |  |  | default value 1201. |  |
|  |  |  |  |  | Default Entry |  |
|  | Destination | Text field |  | Yes   Free text | User enters the |  |
|  | Bin |  |  |  | destination bin |  |
|  | Material | Text Field |  | Yes   User Input | Validated against |  |
|  | Number | (String) |  |  | FGInventory.Material |  |
|  |  |  |  |  | FGInventory.WHCode |  |
|  |  |  |  |  | and |  |
|  |  |  |  |  | FGInventory.Plant |  |
|  |  |  |  |  | the material is not found, |  |
|  |  |  |  |  | display | "Material not |
|  |  |  |  |  | found" |  |
|  | Batch | Barcode |  | Yes   Scanned | Validated against |  |
|  |  | scanning |  | barcode | FGInventory | using |
|  |  | input |  | value | WHCode | ,   Plant ,   SLoc |
|  |  |  |  |  | Material | , and |
|  |  |  |  |  | SpecialGrade | , with |
|  |  |  |  |  | Status = | blank . If the |
|  |  |  |  |  | batch is not found, |  |
|  |  |  |  |  | display | "Batch not in |
|  |  |  |  |  | inventory" |  |
| C. | Scanned Barcode List & Transaction Action |  |  |  |  |  |
|  | Scanned Barcode List |  |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 117 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| Column Name |  | Description |  |
| Number |  | Displays descending number |  |
| Batch |  | Displays the batch number successfully scanned by the user |  |
| Transaction Action |  |  |  |
| Action |  | Trigger |  |
| Save |  | F2 button |  |
| Transaction |  |  |  |

|  |  | the specified WH Code, Plant, Material No., and |
| --- | --- | --- |
|  |  | Batch. |
| Success | After a | Display Bin had been changed. |
| Message | successful |  |
|  | update |  |
| D.   Field Specification & Validation Rules |  |  |
| 1.   Menu Access |  |  |
| The Bin To Bin menu is visible only when: |  |  |
| MasterUser.Loading = |  | 'X' |
| 2.   Material Number Validation |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 118   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | The system validates the entered Material No. against FGInventory using the |  |  |  |  |  |
|  | following criteria: |  |  |  |  |  |
|  | •   FGInventory.Material |  |  |  |  |  |
|  | •   FGInventory.WHCode |  |  |  |  |  |
|  | •   FGInventory.Plant |  |  |  |  |  |
|  | If no matching record exists, the system displays: |  |  |  |  |  |
|  | Material not found |  |  |  |  |  |
|  | 3.   Batch Barcode Validation |  |  |  |  |  |
|  | When a user scans a batch barcode, the system checks FGInventory using the |  |  |  |  |  |
|  | following criteria: |  |  |  |  |  |
|  | •   WH | Code |  |  |  |  |
|  | •   Plant |  |  |  |  |  |
|  | •   SLoc |  |  |  |  |  |
|  | •   Material |  |  |  |  |  |
|  | •   Status | = blank |  |  |  |  |
|  | If no matching record exists, the system displays: |  |  |  |  |  |
|  | Batch not in inventory |  |  |  |  |  |
|  | Each successfully scanned batch is added to the Scanned Barcode list, which |  |  |  |  |  |
|  | displays the Batch and Material columns. |  |  |  |  |  |
|  | 4.   Save Transaction and Inventory Update |  |  |  |  |  |
|  | When the user presses F2, the system updates |  |  |  | FGInventory | as follows: |
|  | Update operation |  |  |  |  |  |
|  | Set: |  |  |  |  |  |
|  | FGInventory.BIN |  | = Parameter.Dest. Bin |  |  |  |
|  | Where conditions |  |  |  |  |  |
|  | •   FGInventory.WHCode |  |  | = Parameter.WHCode |  |  |
|  | •   FGInventory.Plant |  |  | = Parameter.Plant |  |  |
|  | •   FGInventory.Material = |  |  | Parameter.Material |  | No. |
|  | •   FGInventory.Batch |  |  | = Parameter.Batch |  |  |
|  | If no error occurs, the system displays: |  |  |  |  |  |
|  | Bin   had | been changed |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 119 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

Internal

### 9. Intercompany

A. Overview The Intercompany module allows authorized users to record and post intercompany loading transactions by entering the required transaction details and scanning inventory batch barcodes.

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 120 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  |  | Internal |
| --- | --- | --- | --- | --- | --- |
| The menu is visible only to users whose |  | MasterUser | . Loading | value is X. |  |
| All input fields are mandatory. The system validates the Material Number against |  |  |  |  |  |
| FGInventory | and validates each scanned batch based on WH Code, Plant, SLoc, |  |  |  |  |
| Material, Special Grade, and Status = blank. |  |  |  |  |  |
| B.   Visual Layout |  |  |  |  |  |
| Header Section: |  |  |  |  |  |
| • | Title:   Intercompany |  |  |  |  |
| • | Navigation Page: |  |  |  |  |
| Form Fields |  |  |  |  |  |
| Field | Component | Default |  | Validations & Error |  |
| Name | Type | Value/ |  | Messages |  |
|  |  | Entries |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 121   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | WH Code | Dropdown |  | Yes   Retrieved | Automatically populated |  |
|  |  | list |  | from | based on the logged-in |  |
|  |  |  |  | MasterUser. | user’s warehouse code |  |
|  |  |  |  | WHCode |  |  |
|  | WH | Dropdown |  | Yes   Retrieved | Automatically populated |  |
|  | Location | list |  | from | based on the logged-in |  |
|  |  |  |  | MasterUser. | user’s warehouse |  |
|  |  |  |  | WHCode | location |  |
|  | Plant | Dropdown |  | Yes   5100, 5103, | The user must select one |  |
|  |  |  |  | 5120 | of the predefined plant |  |
|  |  |  |  |  | entries |  |
|  | Dest Plant | Dropdown |  | Yes   5200 | ,   5220 ,  User selects a destination |  |
|  |  |  |  | 5230 | ,   5700 Plant from the predefined |  |
|  |  |  |  |  | entries |  |
|  | SLoc | Text field |  | Yes   e.g. 1201 | Prepopulated with the |  |
|  |  |  |  |  | default value 1201. |  |
|  |  |  |  |  | Default Entry |  |
|  | Trans ID | Text field |  | Yes   User input | The user must enter the |  |
|  |  | (String) |  | (truck | truck number |  |
|  |  |  |  | number) |  |  |
|  | Deliver To | Text field |  | Yes   Free Text | The user must enter the |  |
|  |  | (String) |  |  | delivery destination or |  |
|  |  |  |  |  | recipient information |  |
|  | Source | Dropdown |  | Yes   MKW, MKC, | The user must select one |  |
|  | Storage |  |  | PFW, PFC | of the predefined source |  |
|  | Type |  |  |  | storage types |  |
|  | Special | Dropdown |  | Yes   Entries | The user must select a |  |
|  | Grade |  |  | retrieved | predefined special grade |  |
|  |  |  |  | from the |  |  |
|  |  |  |  | SpecialGrade |  |  |
|  |  |  |  | table |  |  |
|  | OD | Numeric |  | Yes   User input | Accepts a numeric value |  |
|  | Number | Input Field |  |  |  |  |
|  | OD Item | Numeric |  | Yes   User input | Accepts a numeric value |  |
|  | Number | Input Field |  |  |  |  |
|  | Quantity | Numeric |  | Yes   User input | Specifies the required |  |
|  |  | input field |  |  | quantity of batches to be |  |
|  |  |  |  |  | scanned |  |
|  | Nota No | Text Field |  | Yes   Free Text | The user must enter the |  |
|  |  |  |  |  | nota number |  |
|  | Material | Text Field |  | Yes   User Input | Validated against |  |
|  | Number | (String) |  |  | FGInventory.Material |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 122 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  | Internal |  |
| --- | --- | --- |
| FGInventory.WHCode |  | , |
| and |  |  |
| FGInventory.Plant |  | . If |
| the material is not found, |  |  |
| display   "Material not |  |  |
| found" |  |  |
| Validated against |  |  |
| FGInventory | using |  |
| WHCode , | Plant ,   SLoc | , |
| Material | , and |  |
| SpecialGrade | , with |  |
| Status = | blank . If the |  |
| batch is not found, |  |  |
| display   "Batch not in |  |  |
| inventory" |  |  |

| Mapping Table |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| •   WHCode, WHLoc, and SourceStrg must be populated from MasterUser. |  |  |  |  |  |  |  |  |
| •   Plant, | Sloc, | Material, | Batch, | ODNo, | ODItem, | TransID, | DeliverTo, | NotaNo, |
| Quantity, SpecialGrade, and DestPlant must use their corresponding parameter |  |  |  |  |  |  |  |  |
| values. |  |  |  |  |  |  |  |  |
| •   DocID must use the INT prefix and Plant 5100. |  |  |  |  |  |  |  |  |
| •   DocStatus must be set to A and LoadingType must be set to 6. |  |  |  |  |  |  |  |  |
| •   Audit fields must use the current user, current date, and current time. |  |  |  |  |  |  |  |  |
| C.   Scanned Barcode List & Transaction Actions |  |  |  |  |  |  |  |  |
| Scanned Barcode List |  |  |  |  |  |  |  |  |
| Column Name |  |  | Description |  |  |  |  |  |
| Number |  |  | Displays descending number |  |  |  |  |  |
| Batch |  |  | Displays the batch number successfully scanned by the user |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 123   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| D. | Field Specification & Validation Rules |  |  |  |  |  |
|  | 1.   Menu Access |  |  |  |  |  |
|  | The Intercompany menus is visible only when: |  |  |  |  |  |
|  | MasterUser.Loading |  |  | = ‘X’ |  |  |
|  | 2.   Material Number Validation |  |  |  |  |  |
|  | The system validates the entered Material Number against FGInventory using |  |  |  |  |  |
|  | the following criteria: |  |  |  |  |  |
|  | •   FGInventory.Material |  |  |  |  |  |
|  | •   FGInventory.WHCode |  |  |  |  |  |
|  | •   FGInventory.Plant |  |  |  |  |  |
|  | If no matching record exists, the system displays the following error message: |  |  |  |  |  |
|  | Material | not | found |  |  |  |
|  | 3.   Batch Barcode Validation |  |  |  |  |  |
|  | When a user scans a batch barcode, the system checks FGInventory using the |  |  |  |  |  |
|  | following criteria: |  |  |  |  |  |
|  | •   WHCode | = Parameter.WHCode |  |  |  |  |
|  | •   Plant | = Parameter.Plant |  |  |  |  |
|  | •   Sloc = | Parameter.Sloc |  |  |  |  |
|  | •   Material = |  | Parameter.MaterialNumber |  |  |  |
|  | •   SpecialGrade = |  | Parameter.SpecialGrade |  |  |  |
|  | •   Status | = Blank |  |  |  |  |
|  | If no matching record exist, the system display: |  |  |  |  |  |
|  | Batch | not   in | inventory |  |  |  |
|  | Each successfully scanned batch is added to Scanned Barcode list, which |  |  |  |  |  |
|  | displays the Batch and Material columns. Scanning continues until the total |  |  |  |  |  |
|  | scanned quantity equals the specified Quantity. Once the target is reached, the |  |  |  |  |  |
|  | system displays the [Save] and [Cancel] confirmation popup |  |  |  |  |  |
|  | 4.   Save Transaction |  |  |  |  |  |
|  | When the user selects [Save], the system inserts all transaction data into |  |  |  |  |  |
|  | MasterLoading |  | . |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 124 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  | Internal |
| --- | --- | --- |
| For field-to-parameter mapping, refer to: |  |  |
| •   File: | Mapping Table Field and Parameter.xlsx |  |
| •   Sheet: | INTERCOMPANY |  |
| 5.   Inventory Update |  |  |
| After inserting the transaction into |  |  |
| corresponding inventory batches in |  |  |
| Update operation |  |  |
| Set: |  |  |
| •   FGInventory.Status = |  |  |
| •   FGInventory.LastDocID |  |  |
| Where conditions |  |  |
| •   FGInventory.WHCode = |  |  |
| •   FGInventory.Plant |  |  |
| •   FGInventory.SLoc |  |  |
| •   FGInventory.Material |  |  |
| •   FGInventory.Batch |  |  |
| 6.   Success Message |  |  |
| If no error occurs, display the following success message: |  |  |
| Intercompany | Breakbulk successfully posted. LCR# + |  |
| MasterLoading.DocId |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 125 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

Internal

### 10. IHP

A. Overview The IHP module provides three transaction functions for managing IHP inventory operations:

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 126   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | a.   IHP Scan Receive – |  | Records scanned batches received into the IHP inventory |  |  |  |
|  | process |  |  |  |  |  |
|  | b.   IHP Surat Jalan – |  | Records scanned batches received into the IHP inventory |  |  |  |
|  | process |  |  |  |  |  |
|  | c.   IHP Stock Transfer – |  |  | Records stock transfer transactions between storage |  |  |
|  | locations and updates the inventory Storage Location (SLoc) to the destination |  |  |  |  |  |
|  | 1.   Menu Access |  |  |  |  |  |
|  | The IHP menu and its submodule are accessible only to users who meet both |  |  |  |  |  |
|  | conditions: |  |  |  |  |  |
|  | •   MasterUser.WHCode = ‘A05’ |  |  |  |  |  |
|  | •   MasterUser.Loading = ‘X’ |  |  |  |  |  |
|  | 2.   General Transaction Behaviour |  |  |  |  |  |
|  | •   WH Code and WH Location are automatically populated from |  |  |  |  | MasterUser |
|  | •   Plant defaults to 5200 for all three submodules |  |  |  |  |  |
|  | •   Batch input is performed by scanning a barcode |  |  |  |  |  |
|  | •   Successfully scanned batches are displayed in the corresponding list |  |  |  |  |  |
|  | •   The user can press |  | F3 Back | to return to the previous screen |  |  |
|  | •   When the user presses |  |  | F2 Save,   the system displays a confirmation popup |  |  |
|  | with [Save] and [Cancel] |  |  |  |  |  |
|  | •   If the user selects [Save], the system inserts the transaction data into |  |  |  |  |  |
|  | MasterLoading |  |  |  |  |  |
|  | •   After successful processing, the system displays the corresponding success |  |  |  |  |  |
|  | message and generated document ID |  |  |  |  |  |
| B. | Visual Layout |  |  |  |  |  |
|  | 1.   IHP Scan Receive |  |  |  |  |  |
|  | Form Fields |  |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 127 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  |  | Internal |
| --- | --- | --- | --- | --- | --- |
| Field | Component | Mandatory | Default | Validations & Error |  |
| Name | Type |  | Value/ | Messages |  |
|  |  |  | Entries |  |  |
| WH | Dropdown | Yes | Retrieved | Automatically |  |
| Code | list |  | from | populated based on the |  |
|  |  |  | MasterUser. | logged-in user’s |  |
|  |  |  | WHCode | warehouse code |  |
| WH | Dropdown | Yes | Retrieved | Automatically |  |
| Location | list |  | from | populated based on the |  |
|  |  |  | MasterUser. | logged-in user’s |  |
|  |  |  | WHCode | warehouse location |  |
| Plant | Dropdown | Yes | 5100, 5103, | The user must select |  |
|  |  |  | 5120 | one of the predefined |  |
|  |  |  |  | plant entries |  |
| Batch | Barcode | Yes | Scanned | Validated against |  |
|  | scanning |  | barcode | FGInventory | using |
|  | input |  | value | WHCode | ,   Plant ,   SLoc , |
|  |  |  |  | Material | , and |
|  |  |  |  | SpecialGrade | , with |
|  |  |  |  | Status = | blank . If |
|  |  |  |  | the batch is not found, |  |
|  |  |  |  | display | "Batch not in |
|  |  |  |  | inventory" |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 128 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

Internal
Mapping Table
      - WHCode and WHLoc must be populated from MasterUser.
      - Plant must use the parameter value.
      - Batch must use the parameter value.
      - DocID must use the SR prefix and Plant 5200.
      - DocStatus must be set to A and LoadingType must be set to 8.
      - Audit fields must use the current user, current date, and current time.

| Scanned Batch List |  |  |
| --- | --- | --- |
| Column Name |  | Description |
| Number |  | Displays descending number |
| Batch |  | Displays the batch number successfully scanned by the user |
| Transaction Processing |  |  |
| When the user presses F2 Save, the system displays the confirmation popup |  |  |
| If the user select [Save]: |  |  |
| 1. | Insert the transactisson data into |  |
| 2. | Use the field-to-parameter mapping defined in Mapping Table Field and |  |
|  | Parameter.xlsx, sheet IHP-RECEIVE. |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 129 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

Internal
      3. If no error occurs, display the success message:

| Scan Received processed completely. Document ID# + |  |  |  |  |
| --- | --- | --- | --- | --- |
| MasterLoading.DocId |  |  |  |  |
| 2.   IHP Surat Jalan |  |  |  |  |
| Form Fields |  |  |  |  |
| Field | Component | Mandatory | Default | Validations & Error |
| Name | Type |  | Value/ | Messages |
|  |  |  | Entries |  |
| WH Code | Dropdown | Yes | Retrieved | Automatically populated |
|  | list |  | from | based on the logged-in |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 130   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  |  |  |  |  | MasterUser. | user’s warehouse code |
|  |  |  |  |  | WHCode |  |
|  | WH |  | Dropdown | Yes | Retrieved | Automatically populated |
|  | Location |  | list |  | from | based on the logged-in |
|  |  |  |  |  | MasterUser. | user’s warehouse |
|  |  |  |  |  | WHCode | location |
|  | Plant |  | Dropdown | Yes | 5100, 5103, | The user must select one |
|  |  |  |  |  | 5120 | of the predefined plant |
|  |  |  |  |  |  | entries |
|  | Source |  | Dropdown | Yes | IHP | Default Source Value. |
|  | Storage |  |  |  |  | Retrieved from |
|  |  |  |  |  |  | SourceStrg |
|  | Destination |  | Dropdown | Yes | APY, BM1, | User selects a destination |
|  | Storage |  |  |  | CY, PACK, | from the predefined |
|  |  |  |  |  | PULP | entries. Retrieved from |
|  |  |  |  |  |  | DestStrg |
|  | Batch |  | Barcode | Yes | Scanned | Validated against |
|  |  |  | scanning |  | barcode | FGInventory |
|  |  |  | input |  | value | WHCode ,   Plant |
|  |  |  |  |  |  | Material , and |
|  |  |  |  |  |  | SpecialGrade |
|  |  |  |  |  |  | Status   = blank |
|  |  |  |  |  |  | batch is not found, |
|  |  |  |  |  |  | display   "Batch not in |
|  |  |  |  |  |  | inventory" |
|  | Mapping Table |  |  |  |  |  |
|  | •   WHCode and WHLoc must be populated from MasterUser. |  |  |  |  |  |
|  | •   Plant and Batch must use their corresponding parameter values. |  |  |  |  |  |
|  | •   SourceStrg and DestStrg must be populated from MasterUser.Source and |  |  |  |  |  |
|  | MasterUser.Destination, respectively. |  |  |  |  |  |
|  | •   DocID must use the SJ prefix and Plant 5200. |  |  |  |  |  |
|  | •   DocStatus must be set to A and LoadingType must be set to 9. |  |  |  |  |  |
|  | •   Audit fields must use the current user, current date, and current time. |  |  |  |  |  |
|  | Scanned Barcode List |  |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 131 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| Column Name |  | Description |  |
| Number |  | Displays descending number |  |
| Batch |  | Displays the batch number successfully scanned by the user |  |
| Transaction Processing |  |  |  |
| When the user presses F2 Save, the system displays the confirmation popup. |  |  |  |
| If the user selects [Save]: |  |  |  |
| 1. | Insert the transaction data into |  |  |
| 2. | Use the field-to-parameter mapping defined in Mapping Table Field and |  |  |
|  | Parameter.xlsx, sheet IHP-SURAT JALAN. |  |  |
| 3. | If no error occurs, display the success message: |  |  |
|  | Surat | Jalan   processed | ID#   + |
|  | MasterLoading.DocId |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 132 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  | Internal |
| --- | --- | --- | --- | --- |
| 3.IHP Stock Transfer |  |  |  |  |
| Form Fields |  |  |  |  |
| Field | Component | Default | Validations & Error |  |
| Name | Type | Value/ | Messages |  |
|  |  | Entries |  |  |
| WH Code | Dropdown | Retrieved | Automatically populated |  |
|  | list | from | based on the logged-in |  |
|  |  | MasterUser. | user’s warehouse code |  |
|  |  | WHCode |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 133   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | WH |  | Dropdown | Yes | Retrieved | Automatically populated |
|  | Location |  | list |  | from | based on the logged-in |
|  |  |  |  |  | MasterUser. | user’s warehouse |
|  |  |  |  |  | WHCode | location |
|  | Plant |  | Dropdown | Yes | 5200 | The user must select one |
|  |  |  |  |  |  | of the predefined plant |
|  |  |  |  |  |  | entries |
|  | Source |  | Dropdown | Yes | 2403 ,   2404 , | Default Source Value. |
|  | Storage |  |  |  | 2407 ,   2408 , | Retrieved from |
|  |  |  |  |  | 2409 ,   2501 , | SourceStrg |
|  |  |  |  |  | 2504 |  |
|  | Destination |  | Dropdown | Yes | 2403 ,   2404 , | User selects a destination |
|  | Storage |  |  |  | 2407 ,   2408 , | from the predefined |
|  |  |  |  |  | 2409 ,   2501 , | entries. Retrieved from |
|  |  |  |  |  | 2504 | DestStrg |
|  | Batch |  | Barcode | Yes | Scanned | Validated against |
|  |  |  | scanning |  | barcode | FGInventory |
|  |  |  | input |  | value | WHCode ,   Plant |
|  |  |  |  |  |  | Material , and |
|  |  |  |  |  |  | SpecialGrade |
|  |  |  |  |  |  | Status   = blank |
|  |  |  |  |  |  | batch is not found, |
|  |  |  |  |  |  | display   "Batch not in |
|  |  |  |  |  |  | inventory" |
|  | Mapping Table |  |  |  |  |  |
|  | •   WHCode and WHLoc must be populated from MasterUser. |  |  |  |  |  |
|  | •   Plant and Batch must use their corresponding parameter values. |  |  |  |  |  |
|  | •   Sloc must be populated from MasterUser.Destination. |  |  |  |  |  |
|  | •   SourceStrg must be populated from MasterUser.Source. |  |  |  |  |  |
|  | •   DestStrg must be populated from MasterUser.Destination. |  |  |  |  |  |
|  | •   DocID must use the TP prefix and Plant 5200. |  |  |  |  |  |
|  | •   DocStatus must be set to A and LoadingType must be set to 7. |  |  |  |  |  |
|  | •   Audit fields must use the current user, current date, and current time. |  |  |  |  |  |
|  | Scanned Barcode List |  |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 134 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| Column Name |  | Description |  |
| Number |  | Displays descending number |  |
| Batch |  | Displays the batch number successfully scanned by the user |  |
| Transaction Processing |  |  |  |
| When the user presses F2 Save, the system displays the confirmation popup. |  |  |  |
| If the user selects [Save]: |  |  |  |
| 1. | Insert the transaction data into |  |  |
| 2. | Use the field-to-parameter mapping defined in Mapping Table Field and |  |  |
|  | Parameter.xlsx, sheet IHP-STOCK TRANSFER. |  |  |
| 3. | Update | FGInventory.SLoc | for   the |
|  | transferred inventory batches. |  |  |
| 4. | If no error occurs, display the success message: |  |  |
|  | Transfer | posting   processed | ID#   + |
|  | MasterLoading.DocId |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 135 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

Internal
C. Field Specification & Validation Rules
      1. Access Control
All three IHP submodules are restricted to users satisfying the following conditions:

| •   MasterUser.WHCode |  | = 'A05' |
| --- | --- | --- |
| •   MasterUser.Loading = |  | 'X' |
| 2.   IHP Scan Receive — Batch Validation |  |  |
| When a batch barcode is scanned, the system searches FGInventory using: |  |  |
| •   WHCode = | Parameter.WHCode |  |
| •   Plant = | Parameter.Plant |  |
| •   Batch = | Parameter.Batch |  |
| •   Status = | blank |  |
| If no matching record exists, display: |  |  |
| Batch not in inventory |  |  |
| Successfully scanned batches are added to the batch list. The scanning process |  |  |
| continues until the user presses F2 Save. |  |  |
| 3.   IHP Surat Jalan — Batch Validation |  |  |
| When a batch barcode is scanned, the system searches FGInventory using: |  |  |
| •   WH Code |  |  |
| •   Plant |  |  |
| •   Batch |  |  |
| If no matching record exists, display: |  |  |
| Batch not in inventory / |  | not   grading |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 136   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | The | FDD   does | not   specify an additional Status |  | condition or a separate |  |
|  | validation rule for grading eligibility. |  |  |  |  |  |
|  | 4.   IHP Stock Transfer — Batch Validation |  |  |  |  |  |
|  | When a batch barcode is scanned, the system searches FGInventory using: |  |  |  |  |  |
|  | •   WHCode | = Parameter.WHCode |  |  |  |  |
|  | •   Plant | = Parameter.Plant |  |  |  |  |
|  | •   Batch | = Parameter.Batch |  |  |  |  |
|  | •   SLoc = | Parameter.Source |  |  |  |  |
|  | If no matching record exists, display: |  |  |  |  |  |
|  | Batch | not   in | source location | / not grading yet |  |  |
|  | Successfully scanned batches are added to the Scanned Barcode list. |  |  |  |  |  |
|  | 5.   IHP Stock Transfer — Inventory Update |  |  |  |  |  |
|  | After the transaction is inserted into MasterLoading, the system updates the |  |  |  |  |  |
|  | Storage Location of the transferred inventory batches: |  |  |  |  |  |
|  | FGInventory.SLoc = |  |  | Parameter.Destination |  |  |
|  | 6.   Success Messages |  |  |  |  |  |
|  | Submodule |  |  | Success Message |  |  |
|  |  |  |  | Scan Received processed completely. Document ID# |  |  |
|  | IHP Scan Receive |  |  | + MasterLoading.DocId |  |  |
|  | IHP Surat Jalan |  |  | Surat Jalan processed completely. Document ID# + |  |  |
|  |  |  |  | MasterLoading.DocId |  |  |
|  | IHP Stock Transfer |  |  | Transfer posting processed completely. Document  ID# + MasterLoading.DocId |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 137 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| 11. System Architecture |  |  |  |
| 1.   Login |  |  |  |
| 1.   Submit Credentials: | The User submits login credentials via the | Web Portal / |  |
| Android App | . |  |  |
| 2.   Credential & Status Verification: |  |  |  |
| •   The app validates credentials against the |  | , which returns |  |
| the user's information and assigned role. |  |  |  |
| •   The app then queries the database for the user's contingency status (Active / |  |  |  |
| Inactive). |  |  |  |
| 3.   Branching (alt): |  |  |  |
| •   If Authorized: | The app grants access and displays the permitted menus based |  |  |
| on the user's role and status. |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 138 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  | Internal |
| --- | --- | --- | --- | --- |
| •   If Not Authorized: |  | Access is denied or menus are restricted accordingly. |  |  |
| 2.   Inventory Snapshot Upload |  |  |  |  |
| 1.   Extract Data: | The Admin exports the inventory snapshot file (Excel) from |  |  | SAP . |
| 2.   Upload & Validate: |  | The Admin uploads the file to the | Web Portal | , which performs |
| an internal validation check on both template structure and data integrity. |  |  |  |  |
| 3.   Branching (alt): |  |  |  |  |
| •   If Valid: | The portal renders a preview |  | Admin confirms   →   Records are |  |
| persisted into the |  | Contingency Database | →   Success response is displayed to |  |
| the Admin. |  |  |  |  |
| •   If Invalid: | The portal aborts the flow and displays validation error details to the |  |  |  |
| Admin |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 139 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  |  | Internal |
| --- | --- | --- | --- | --- | --- |
| 3.   Mobile Warehouse Transaction |  |  |  |  |  |
| 1.   Authorization Check: |  |  | The   Warehouse Operator | opens the warehouse transaction |  |
| menu on the | Android Gun Scanner |  | , which checks authorization and contingency |  |  |
| status against the |  | Contingency Database |  | . |  |
| 2.   Scan & Validate Barcode: |  |  | The operator scans the batch barcode. The |  | Android Gun |
| Scanner | validates the scanned batch against the inventory records in the |  |  |  |  |
| Contingency Database |  |  | . |  |  |
| 3.   Branching (alt): |  |  |  |  |  |
| •   If Batch is Valid: |  |  |  |  |  |
| o | The scanner displays the batch details to the operator. |  |  |  |  |
| o | The operator submits the transaction. |  |  |  |  |
| o | The   Contingency Database |  |  |  |  |
|  | updates the inventory status along with LastDocID as applicable. |  |  |  |  |
| o | The transaction result is displayed back to the operator. |  |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 140 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  | Internal |
| --- | --- | --- | --- |
| •   If Batch is Invalid: |  |  |  |
| o   The scanner displays a validation error message to the operator. |  |  |  |
| 4.   Transaction Review And Export |  |  |  |
| 1.   Load Transaction List: | The   Authorized User | opens the transaction review menu on |  |
| the   Web Portal | , which retrieves transaction records from the |  |  |
| Database   and displays the list to the user. |  |  |  |
| 2.   Data Filtering: | The user applies filters or selects specific records. The |  | Web Portal |
| fetches the matching records from the |  | Contingency Database |  |
| filtered results. |  |  |  |
| 3.   Export / Print: | The user requests to export or print transactions. The |  | Web Portal |
| generates and returns the exported file or print output to the user. |  |  |  |

---

|  | APRIL DIGITAL IT |  |  |  |
| --- | --- | --- | --- | --- |
|  | Product Requirement Document |  |  |  |
|  | SAP HANA Contigency |  |  |  |
| Revision No.: 1.0 |  | Date: 10/8/2026 |  | Page 141 of 197 |
| Prepared by: Mukhlis |  | Reviewed by: Imran |  | Approved by: Freddy |
|  |  |  |  | Wijaya |

|  |  |  |  |  | Internal |
| --- | --- | --- | --- | --- | --- |
| 5.   Overall System Flow |  |  |  |  |  |
| 1.   Inventory Setup & Upload: |  |  | SAP ECC / S/4HANA | provides an inventory snapshot |  |
| to the | Admin | . The Admin uploads the file via the |  | Web Portal |  |
| saves it to the |  | Contingency Database | . |  |  |
| 2.   Contingency Activation: |  |  | The Admin activates contingency mode on the |  | Web |
| Portal | , updating the contingency status in the |  |  | Contingency Database | . |
| 3.   Login & Mobile Scanning: |  |  | The   Warehouse User | logs in via the |  |
| Scanner | (which validates user role and warehouse against the |  |  |  |  |
| Database |  | ). The user scans barcodes and submits transactions; the scanner validates |  |  |  |
| inventory and saves transactions to the |  |  |  | Contingency Database |  |
| 4.   Review, Export & Reconciliation: |  |  | The Admin reviews and exports transaction |  |  |
| reports on the |  | Web Portal | by fetching records from the | Contingency Database | . |
| Finally, the Admin manually uploads the transaction file back into |  |  |  |  | SAP ECC / |
| S/4HANA |  | . |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 142   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| 5.   Feature List With Prioritas (MoSCoW) |  |  |  |  |  |  |
| 5.1. | Web Application |  |  |  |  |  |
| Module / Area |  |  | Feature Name & Description |  |  | Priority |
| User Access & Administration |  |  | • | User Authentication and Authorization |  | Must Have |
|  |  |  |  | — Validate user credentials and restrict |  |  |
|  |  |  |  | access based on assigned roles and |  |  |
|  |  |  |  | warehouse permissions. |  |  |
|  |  |  | • | Contingency Status Control | — Allow |  |
|  |  |  |  | authorized administrators to activate |  |  |
|  |  |  |  | contingency mode. |  |  |
| Inventory |  |  | • | Inventory Snapshot Upload | — Upload the | Must Have |
|  |  |  |  | FG and Sodium inventory snapshot |  |  |
|  |  |  |  | extracted from SAP before downtime. |  |  |
|  |  |  | • | Inventory File Validation | — Validate the |  |
|  |  |  |  | file format, required fields, warehouse |  |  |
|  |  |  |  | details, and duplicate Material–Batch |  |  |
|  |  |  |  | combinations. |  |  |
|  |  |  | • | Inventory Preview and Storage | — |  |
|  |  |  |  | Preview validated inventory data before |  |  |
|  |  |  |  | confirmation and save the records to the |  |  |
|  |  |  |  | Contingency Database. |  |  |
|  |  |  | • | Inventory Display | — Display the |  |
|  |  |  |  | inventory snapshot stored in the |  |  |
|  |  |  |  | application. |  |  |
| Warehouse Operations – |  |  | Sodium Delivery Note |  | — Create and manage | Must Have |
| Sodium Z90 |  |  | delivery notes for breakbulk and container |  |  |  |
|  |  |  | shipments through the Web Portal. |  |  |  |
| Transaction |  |  | Transaction Cancellation |  | —   Allow | Must Have |
|  |  |  | authorized users to cancel eligible |  |  |  |
|  |  |  | transactions and apply the required inventory |  |  |  |
|  |  |  | updates. |  |  |  |
| Document |  |  | Document Printing | — Print predefined |  | Must Have |
|  |  |  | IWI/LCR forms and other applicable |  |  |  |
|  |  |  | documents. |  |  |  |
| Reporting & Export |  |  | • | Transaction Review | — Allow authorized | Must Have |
|  |  |  |  | users to view and review recorded |  |  |
|  |  |  |  | contingency transactions. |  |  |
|  |  |  | • | Transaction Export | — Export transaction |  |
|  |  |  |  | records to Excel for subsequent SAP |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 143   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  |  |  |  | S/4HANA processing. |  |  |
| 5.2. | Mobile Application (Android Gun Scanner) |  |  |  |  |  |
| Module / Area |  |  | Feature Name & Description |  |  | Priority |
| User Access & Authorization |  |  | • | User Login and Validation | — Validate | Must Have |
|  |  |  |  | user access and ensure the user has the |  |  |
|  |  |  |  | required Loading authorization. |  |  |
|  |  |  | • | Contingency Status Validation | — Allow |  |
|  |  |  |  | access to contingency transaction menus |  |  |
|  |  |  |  | only when contingency mode is active. |  |  |
| Warehouse Operations – Pulp |  |  | • | Loading IWI   — Record IWI loading |  | Must Have |
|  |  |  |  | transactions using the Android Gun |  |  |
|  |  |  |  | Scanner. |  |  |
|  |  |  | • | Loading LCR Breakbulk | — Record |  |
|  |  |  |  | breakbulk loading transactions. |  |  |
|  |  |  | • | Loading LCR Container | — Record |  |
|  |  |  |  | container loading transactions. |  |  |
| Warehouse Operations |  |  | –   APR   • | Loading IWI (TRN by Container) | — | Must Have |
|  |  |  |  | Record IWI transactions for container- |  |  |
|  |  |  |  | based TRN movements. |  |  |
|  |  |  | • | Loading LCR Truck | — Record truck |  |
|  |  |  |  | loading transactions. |  |  |
|  |  |  | • | Loading LCR Container | — Record |  |
|  |  |  |  | container loading transactions. |  |  |
| Warehouse Operations – APR |  |  | Loading LCR and Packing List |  | — Record | Must Have |
| SMG |  |  | loading transactions and support the required |  |  |  |
|  |  |  | packing list workflow. |  |  |  |
| Warehouse Operations |  |  | –   APY   Loading LCR Breakbulk and Container |  |  | —  Must Have |
|  |  |  | Record breakbulk and container loading |  |  |  |
|  |  |  | transactions. |  |  |  |
| Warehouse Operations |  |  | –   IHP   • | IHP Scan Receive   — Scan and record |  | Must Have |
|  |  |  |  | received stock according to the defined |  |  |
|  |  |  |  | workflow. |  |  |
|  |  |  | • | IHP Surat Jalan   — Record IHP movements |  |  |
|  |  |  |  | according to the Surat Jalan workflow. |  |  |
|  |  |  | • | IHP Stock Transfer | — Record stock |  |
|  |  |  |  | transfer transactions between applicable |  |  |
|  |  |  |  | locations. |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 144   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| Warehouse Operations |  |  | –  • | Bin-to-Bin Transfer | — Record stock | Must Have |
| Common |  |  |  | movements between bins. |  |  |
|  |  |  | • | Intercompany Transfer | — Record |  |
|  |  |  |  | intercompany stock movement |  |  |
|  |  |  |  | transactions. |  |  |
| Transaction |  |  | • | Barcode Scanning and Batch Validation |  | Must Have |
|  |  |  |  | —   Scan batch barcodes and validate them |  |  |
|  |  |  |  | against the stored inventory snapshot |  |  |
|  |  |  |  | before accepting transactions. |  |  |
|  |  |  | • | Transaction Recording — | Save valid |  |
|  |  |  |  | warehouse transactions in the Contingency |  |  |
|  |  |  |  | Database. |  |  |
|  |  |  | • | Document ID Generation — | Generate a |  |
|  |  |  |  | unique document ID for transaction |  |  |
|  |  |  |  | traceability. |  |  |
|  |  |  | • | Inventory Status Update — | Update the |  |
|  |  |  |  | applicable inventory status and LastDocID |  |  |
|  |  |  |  | based on the transaction rules. |  |  |
| 6.   Input - Validation – Output |  |  |  |  |  |  |
| 6.1. | Web Application |  |  |  |  |  |
| Form / |  | Input Parameter | Validation Rule |  | Error Condition | System Output & |
| Module |  |  |  |  | / Message | Side Effect |
| User Login |  | User ID, Password | User credentials must |  | Invalid credentials. | User is granted |
|  |  |  | match the user |  | Exact message to | access according to |
|  |  |  | master. |  | be confirmed. | assigned |
|  |  |  |  |  |  | permissions. |
| User |  | User ID, Name, | Required user |  | Duplicate user ID. | User information is |
| Management |  | Department, WH | information must be |  |  | saved or updated in |
|  |  | Code, WH Location, | provided. User ID |  |  | the user |
|  |  | Loading, Grading, | must be unique. |  |  | management. |
|  |  | Reporting, Admin |  |  |  |  |
| Contingency |  | Active / Not Active | Only an authorized |  | Unauthorized user | Contingency status |
| Status |  |  | Admin can change the |  | attempts to change | is updated, last |
|  |  |  | status. |  | the status. | update user, date, |
|  |  |  |  |  |  | and time are |
|  |  |  |  |  |  | recorded. |
| Inventory |  | Inventory Excel | File must use the |  | Invalid sheet name | Upload is rejected; |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 145   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| Snapshot |  | file, WH Code | standard template |  | or file format. | inventory is not |
| Upload |  | selection | and contain the |  |  | saved. |
|  |  |  | Template sheet. |  |  |  |
| Inventory |  | WH Code, Plant | Selected WH Code |  | Invalid WH Code or | Validation error is |
| Snapshot |  |  | must match the |  | plant. | displayed; inventory |
| Upload |  |  | uploaded data. Plant |  |  | is not saved. |
|  |  |  | must be one of the |  |  |  |
|  |  |  | permitted values: |  |  |  |
|  |  |  | 5100, 5120, 5103, |  |  |  |
|  |  |  | 5200, 5700, or 5900. |  |  |  |
| Inventory |  | Storage Location | SLoc and storage type |  | Invalid SLoc or | Validation error is |
| Snapshot |  | (SLoc), Storage | must comply with the |  | storage type. | displayed; inventory |
| Upload |  | Type | configured valid |  |  | is not saved. |
|  |  |  | values. Storage types |  |  |  |
|  |  |  | include MKW, MKC, |  |  |  |
|  |  |  | PFW, PFC, MRW, MRC, |  |  |  |
|  |  |  | SRW, SRC, MYW, MYC, |  |  |  |
|  |  |  | and SOD. |  |  |  |
| Inventory |  | Material, Batch | Material and Batch |  | Duplicate batch. | Duplicate record is |
| Snapshot |  |  | combination must not |  |  | rejected; inventory |
| Upload |  |  | already exist in the |  |  | is not saved. |
|  |  |  | inventory data. |  |  |  |
| Inventory |  | Validated | User must confirm |  | Upload is not | Records are not |
| Snapshot |  | inventory data | before records are |  | confirmed. | inserted. |
| Upload |  |  | inserted. |  |  |  |
| Inventory |  | Confirmed | All required |  | Any validation | On success, |
| Snapshot |  | inventory data | validations must pass. |  | error remains. | inventory records |
| Upload |  |  |  |  |  | are saved to |
|  |  |  |  |  |  | FGInventory and a |
|  |  |  |  |  |  | completion message |
|  |  |  |  |  |  | is displayed. |
| Inventory |  | WH Code, Plant, | Search and filter |  | No matching | Matching inventory |
| Display |  | SLoc, Production | criteria must use |  | records found, if | records are |
|  |  | Date, Storage Type, | supported fields and |  | applicable. | displayed with |
|  |  | Material, Status, | values. |  |  | sorting, filtering, |
|  |  | Last Document ID |  |  |  | and export options. |
| Sodium |  | Plant, SLoc, OD | Authorized Sodium |  | Invalid material or | Valid delivery note |
| Delivery Note |  | Number, Material, | user (WH Code Z90 |  | field validation | is saved and its |
| (Z90) |  | Truck, Bag Type, | with Loading access) |  | failure. Exact field- | document number is |
|  |  | Transport Type, | or Admin only. Plant |  | level messages to | displayed. |
|  |  | Tare Weight, | must be 5700; SLoc |  | be confirmed. |  |
|  |  | Container ID/Type, | must be 7202 or |  |  |  |
|  |  | Seal Number, ETD, | 7205; material must |  |  |  |
|  |  | ETA, Vessel, Port, | be validated. Bag type |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 146   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  |  | Quantity | must be 25, 50, or |  |  |  |
|  |  |  | 1000 KG. |  |  |  |
| Master Data | – | WH Code |  | The selected value | Invalid or missing | The selected |
| Warehouse |  |  |  | must be one of the | Warehouse Code. | Warehouse Code is |
| Code |  |  |  | predefined codes: |  | displayed and |
|  |  |  |  | A01, A04, A05, A06, |  | stored with the |
|  |  |  |  | or Z90. |  | relevant record. |
| Master Data | – | WH Loc | The selected value |  | Invalid or missing | The selected |
| Warehouse |  |  | must be Kerinci, |  | Warehouse | location is |
| Location |  |  | Futong, or Semarang. |  | Location. | displayed and |
|  |  |  |  |  |  | stored with the |
|  |  |  |  |  |  | relevant record. |
| Master Data | – | Plant | The selected value |  | Invalid or missing | The selected Plant |
| Plant Code |  |  | must be 5100, 5120, |  | Plant Code. | Code is displayed |
|  |  |  | 5103, 5200, 5700, or |  |  | and stored with the |
|  |  |  | 5900. |  |  | relevant record. |
| Master Data – |  | Sloc | The selected value |  | Invalid or missing | The selected Storage |
| Storage |  |  | must be one of the |  | Storage Location. | Location is |
| Location |  |  | predefined codes: |  |  | displayed and |
|  |  |  | 1201, 7201, 9201, |  |  | stored with the |
|  |  |  | 7202, 2403, 2404, |  |  | relevant record. |
|  |  |  | 2407, 2408, 2409, |  |  |  |
|  |  |  | 2501, or 2504. |  |  |  |
| Master Data | – | SourceStrg | The selected value |  | Invalid or missing | The selected source |
| Source Storage |  |  | must match one of the |  | Source Storage | storage type is |
| Type |  |  | predefined Source |  | Type. | displayed and |
|  |  |  | Storage Type codes. |  |  | stored with the |
|  |  |  |  |  |  | relevant record. |
| Master Data | – | DestStrg | The selected value |  | Invalid or missing | The selected |
| Destination |  |  | must match one of the |  | Destination Storage | destination storage |
| Storage Type |  |  | predefined |  | Type. | type is displayed |
|  |  |  | Destination Storage |  |  | and stored with the |
|  |  |  | Type codes. |  |  | relevant record. |
|  |  |  | The selected value |  |  | The selected |
| Master Data – |  |  | must be one of the  predefined codes 1–9, |  | Invalid or missing | Loading Type code  and description are |
| Loading Type |  | LoadingType | mapped to the |  | Loading Type. | displayed and |
|  |  |  | specified loading type. |  |  | stored with the |
|  |  |  |  |  |  | relevant record. |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 147   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  |  |  | The selected value |  |  |  |
| Master Data – |  |  | must be  00050 | , or   00025   01000 , . | Invalid or missing | The selected Bag |
| Bag Type |  | BagType | Leading zeros must be |  | Bag Type. | Type is displayed  and stored using the |
|  |  |  | preserved. |  |  | original code. |
|  |  |  |  |  |  | The selected |
| Master Data – |  |  | The selected value |  | Invalid or missing | Container Type is |
| Container |  | ContainerType | must be | 999999920 | Container Type. | displayed as 20FT or |
| Type |  |  | or | 999999940 . |  | 40FT and stored |
|  |  |  |  |  |  | using its original |
|  |  |  |  |  |  | code. |
| Document |  | WH Code, WH | User must have |  | Document not | The applicable |
| Printing |  | Location, Plant, | Reporting or Admin |  | found or document | predefined |
|  |  | SLoc, Loading | access. The selected |  | is not active. | contingency form is |
|  |  | Type, Document ID | document must exist |  |  | prepared for |
|  |  |  | and have Active |  |  | printing. |
|  |  |  | status. |  |  |  |
| Cancel |  | Document ID | User must have |  | Document is not | Transaction is |
| Document |  |  | Loading or Admin |  | active, cannot be | cancelled and |
|  |  |  | access. The document |  | found, or | related inventory |
|  |  |  | must be active, and |  | cancellation is not | batches are |
|  |  |  | cancellation must be |  | confirmed. | released. For LCR |
|  |  |  | confirmed. |  |  | Container, the last |
|  |  |  |  |  |  | document reference |
|  |  |  |  |  |  | is reset to the |
|  |  |  |  |  |  | original IWI as |
|  |  |  |  |  |  | specified in the BRD |
| Review |  | Plant, SLoc, | Search criteria must |  | No matching | Matching records |
| Transactions |  | Source/Destination | use supported fields |  | records found, if | are displayed as |
|  |  | SLoc, Loading | and values. |  | applicable. | Contingency |
|  |  | Type, Status, |  |  |  | Transactions by |
|  |  | Document ID |  |  |  | WH   and can be |
|  |  | Range, Date Range |  |  |  | downloaded to Excel |
|  |  |  |  |  |  | or printed. |
| 6.2. | Mobile Application (Android Gun Scanner) |  |  |  |  |  |
| Form / | Input Parameter |  | Validation Rule |  | Error Condition / | System Output & |
| Module |  |  |  |  | Message | Side Effect |
| User Login | User ID, Password |  | Credentials must |  | Invalid | User can access |
|  |  |  | match the user master. |  | credentials or | authorized |
|  |  |  | User must have |  |  |  |
|  |  |  | Loading = X and the |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 148   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  |  |  | correct warehouse |  | insufficient | mobile functions |
|  |  |  | assignment. |  | access. | only. |
| Warehouse | Selected |  | Contingency status |  | Contingency is | Restricted menus are |
| Menu | transaction menu |  | must be active. The |  | inactive or user is | hidden or access is |
|  |  |  | user must have the |  | not authorized. | denied. |
|  |  |  | required Loading |  |  |  |
|  |  |  | permission and |  |  |  |
|  |  |  | warehouse |  |  |  |
|  |  |  | assignment. |  |  |  |
| Loading IWI | –  Plant, SLoc, |  | Plant must be 5100, |  | Invalid plant, SLoc, | Valid batches are |
| Pulp A01 | Source/Destination |  | 5103, or 5120; SLoc |  | storage type, | listed for loading. On |
|  | Storage Type, |  | must be 1201. Storage |  | material, or batch. | confirmed save, a |
|  | Special Grade, |  | types must follow the |  | Relevant validation | unique IWI document |
|  | Printer, Truck |  | permitted values |  | message is | is created and |
|  | Number, Quantity |  | MKW, MKC, PFW, or |  | displayed. | inventory status is |
|  |  |  | PFC. Required fields |  |  | updated. |
|  |  |  | must be completed. |  |  |  |
| Loading LCR | Deliver | - to, Source | Required fields must |  | Material not | Valid batches are |
| Breakbulk – | Storage Type, |  | be provided. Material |  | found   or   Batch | recorded under a new |
| Pulp A01 | Special Grade, OD |  | and batch must exist in |  | not in | LCR Breakbulk |
|  | Number/Item, |  | the inventory |  | inventory , where | document after save |
|  | Nota Number, |  | snapshot, and the |  | applicable. | confirmation. |
|  | Quantity, Batch |  | batch must be |  |  |  |
|  |  |  | available. |  |  |  |
| Loading LCR | Port, Container |  | Port must be IDKRC or |  | Invalid IWI or | Batches are taken |
| Container – | ID/Type, Seal |  | IDFTG; container type |  | material/batch | from the referenced |
| Pulp A01 | Number, IWI |  | must be 20FT or 40FT. |  | mismatch. | IWI rather than |
|  | Number |  | Referenced IWI must |  |  | scanned individually. |
|  |  |  | exist and have Loaded |  |  | A valid container |
|  |  |  | status. Material must |  |  | loading document is |
|  |  |  | belong to the |  |  | created after |
|  |  |  | referenced IWI. |  |  | confirmation. |
| Loading IWI | Plant, SLoc, |  | Plant must be 5700; |  | Aging Batch is | Valid batches are |
| (TRN by | DO/TRN, Container |  | SLoc must be 7201. |  | not valid   or | listed and saved |
| Container) – | Data, Tare Weight, |  | Storage type must be |  | relevant field/batch | under the applicable |
| APR A04 | Target Quantity, |  | MRW, MRC, SRC, or |  | validation error. | IWI/TRN transaction. |
|  | Storage Type, |  | SRW. Production line |  |  |  |
|  | Production Line |  | must be 1–4 or ALL. |  |  |  |
|  |  |  | Product aging and |  |  |  |
|  |  |  | aging gap must be |  |  |  |
|  |  |  | checked against each |  |  |  |
|  |  |  | batch's last movement |  |  |  |
|  |  |  | date. |  |  |  |
| Loading LCR | Deliver-to, OD |  | Required fields must |  | Invalid or missing | Valid truck loading |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 149   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| Truck | –   APR  Number/Item, IWI |  | be provided. Material |  | transaction data; | transaction is saved |
| A04 | TRN, Nota Number, |  | and batch must be |  | exact field-level | under a unique |
|  | Source Storage |  | validated against the |  | messages to be | document ID. |
|  | Type, Batch |  | inventory snapshot. |  | confirmed. |  |
| Loading LCR | IWI/TRN, |  | Follow the applicable |  | Batch is not | Valid batches are |
| Container – | Container Data, |  | APR IWI/TRN rules. |  | valid   when the | recorded and a |
| APR A04 | Tare Weight, |  | When a specific |  | first batch does not | container loading |
|  | Target Quantity, |  | production line is |  | match the selected | document is created |
|  | Storage Type, |  | selected, the first batch |  | production line. | after confirmation. |
|  | Production Line, |  | must match that line. |  |  |  |
|  | Batch |  |  |  |  |  |
| Loading LCR | Truck, OD |  | Required fields must |  | Invalid or missing | Loading transaction |
| and Packing | Number/Item, |  | be completed and |  | input; exact field- | and Packing List are |
| List – APR | Nota Number, |  | batches must be valid |  | level messages to be | recorded as separate |
| SMG A04 | Quantity, Batch |  | and available. Packing |  | confirmed. | documents, as |
|  |  |  | List is recorded as a |  |  | applicable. |
|  |  |  | separate document. |  |  |  |
| Loading LCR | Plant, SLoc, Source |  | Plant must be 5900; |  | Invalid plant, SLoc, | Valid transaction is |
| Breakbulk / | Storage Type, |  | SLoc must be 9201. |  | storage type, | saved and inventory |
| Container – | Destination, |  | Source storage type |  | destination, or | status is updated. |
| APY A06 | Container Data, |  | must be MYW or MYC, |  | batch. |  |
|  | Tare Weight, |  | and destination must |  |  |  |
|  | Quantity, Batch |  | be 916. |  |  |  |
| Bin - | to - Bin  Plant, SLoc, |  | User must have |  | Batch is not | Pressing F2 saves the |
| Transfer | Destination Bin, |  | Loading access. |  | available or | transaction and |
|  | Batch |  | Scanned batches must |  | required input is | updates the bin for |
|  |  |  | be valid and available |  | invalid. | each batch. |
|  |  |  | in the inventory |  |  |  |
|  |  |  | snapshot. |  |  |  |
| Intercompany | Source Plant, |  | Source plant must be |  | Invalid plant, | Valid intercompany |
| Transfer | Destination Plant, |  | 5100, 5103, or 5120. |  | missing transaction | transaction is saved |
|  | OD Data, Nota |  | Destination plant must |  | data, or invalid | under a unique |
|  | Number, Batch |  | be 5200, 5220, 5230, |  | batch. | document ID. |
|  |  |  | or 5700. Required |  |  |  |
|  |  |  | fields and batches |  |  |  |
|  |  |  | must be valid. |  |  |  |
| IHP Scan | Plant, Batch |  | Plant must be 5200. |  | Invalid batch or | After scanning, |
| Receive |  |  | Scanned batches must |  | transaction input. | pressing F2 and |
|  |  |  | meet the applicable |  |  | confirming saves the |
|  |  |  | validation rules. |  |  | receive transaction. |
| IHP Surat | Destination, Batch |  | Destination must be |  | Batch does not exist | Valid Surat Jalan |
| Jalan |  |  | APY, BM1, CY, PACK, or |  | or has not been | transaction is saved |
|  |  |  | PULP. Batch must exist |  | graded. | under a unique |
|  |  |  | and be graded. |  |  | document ID. |
| IHP Stock | Source SLoc, |  | Source and destination |  | Invalid SLoc or | On save, the |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 150   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| Transfer | Destination SLoc, |  | SLoc must be among |  | batch is not | transaction is |
|  | Batch |  | 2403, 2404, 2407, |  | available in the | recorded and the |
|  |  |  | 2408, 2409, 2501, and |  | source SLoc. | batch SLoc is updated |
|  |  |  | 2504. Batch must exist |  |  | to the destination. |
|  |  |  | in the selected source |  |  |  |
|  |  |  | SLoc. |  |  |  |
| Common | Material Number, |  | Material must exist in |  | Material not | Valid scanned batches |
| Batch | Batch Barcode |  | the inventory |  | found   or   Batch | appear in the on- |
| Validation |  |  | snapshot. Batch must |  | not in | screen list until the |
|  |  |  | exist and have a |  | inventory . | required quantity is |
|  |  |  | blank/free status. A |  |  | reached. |
|  |  |  | batch cannot be loaded |  |  |  |
|  |  |  | twice. |  |  |  |
| Transaction | Scanned Batch List, |  | All required fields |  | Required quantity | On save, a unique |
| Save | Quantity, |  | must be completed and |  | not reached, invalid | document ID is |
|  | Transaction Details |  | scanned quantity must |  | input, or save is | generated, the |
|  |  |  | meet the required |  | cancelled. | transaction is stored |
|  |  |  | quantity. User |  |  | in   MasterLoading |
|  |  |  | confirms Save/Cancel |  |  | and applicable |
|  |  |  | when prompted. |  |  | batches are marked |
|  |  |  |  |  |  | Loaded with the |
|  |  |  |  |  |  | document ID |
|  |  |  |  |  |  | recorded as |
|  |  |  |  |  |  | LastDocID. A success |
|  |  |  |  |  |  | message displays the |
|  |  |  |  |  |  | document ID. |
| 7.   Technical Specifications |  |  |  |  |  |  |
| This section defines the proposed API specifications for the Contingency Application, |  |  |  |  |  |  |
| which consists of the Web Application and the Android Gun Scanner. The APIs support |  |  |  |  |  |  |
| user authentication and authorization, contingency status management, inventory |  |  |  |  |  |  |
| snapshot upload and validation, warehouse transactions, transaction cancellation, |  |  |  |  |  |  |
| document printing, and transaction reporting. |  |  |  |  |  |  |
| The API endpoints and payloads below are proposed interfaces based on the functional |  |  |  |  |  |  |
| requirements and table structure. Final endpoint paths, server URLs, and field-level |  |  |  |  |  |  |
| requirements must be confirmed during technical design. |  |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 151   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| 7.1. | Website API Specifications |  |  |  |  |  |
|  | A.   Login |  |  |  |  |  |
|  | Endpoint: | POST /api/v1/auth/login |  |  |  |  |
|  | Description: |  | Authenticates a user to obtain a system access token. |  |  |  |
|  | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "username": "Mukhlis", |  |  |  |  |  |
|  | "password": |  |  |  |  |  |
|  | "SecurePassword123" |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Login |  |  | successful", |  |  |
|  | "data": { |  |  |  |  |  |
|  |  | "accessToken": |  |  |  |  |
|  | "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...", |  |  |  |  |  |
|  |  | "user": { |  |  |  |  |
|  |  | "userId": "20034000", |  |  |  |  |
|  |  | "username": "Mukhlis", |  |  |  |  |
|  |  | "role": "Admin", |  |  |  |  |
|  |  | "department": |  | "PULP", |  |  |
|  |  | "whCode": "AAA", |  |  |  |  |
|  |  | "whLocation": |  | "MILL" |  |  |
|  |  | } |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Error Response (401 Unauthorized): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "status": 401, |  |  |  |  |  |
|  | "error": { |  |  |  |  |  |
|  |  | "message": "Invalid username |  |  | or password." |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 152   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| B. | Reset Password |  |  |  |  |  |
|  | Endpoint: | POST /api/v1/auth/reset-password |  |  |  |  |
|  | Description: | Processes a user password reset request. |  |  |  |  |
|  | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "username": "Mukhlis", |  |  |  |  |  |
|  | "email": |  |  |  |  |  |
|  | "mukhlis@aprilasia.com " |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "message": "Password reset instructions sent successfully", |  |  |  |  |  |
|  | "data": { |  |  |  |  |  |
|  | "username": "Mukhlis", |  |  |  |  |  |
|  | "status": "Reset Link Sent" |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Error Response (404 Not Found): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "error": { |  |  |  |  |  |
|  | "message": "The specified |  |  | username or email does not |  |  |
|  | exist." |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 153   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| C. | Data Extraction |  |  |  |  |  |
|  | Endpoint: /api/v1/fg-inventory/upload |  |  |  |  |  |
|  | Method: POST |  |  |  |  |  |
|  | Content-Type: application/json |  |  |  |  |  |
|  | Description | :   This API is used to upload or update ( |  |  | upsert ) finished goods inventory |  |
|  | data into the | FG Inventory |  | table based on the template fields. |  |  |
|  | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "data": [ |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "whCode": |  | "AAA", |  |  |  |
|  | "plant": "5700", |  |  |  |  |  |
|  | "sloc": "7200", |  |  |  |  |  |
|  | "strgType": "MKW", |  |  |  |  |  |
|  | "material": "MAT-SO-D-001", |  |  |  |  |  |
|  | "batch": "B20260901", |  |  |  |  |  |
|  | "prodDate": "01.09.2026", |  |  |  |  |  |
|  | "description": "Sodium |  |  | Carbonate Dense 50KG", |  |  |
|  | "uom": "BAG", |  |  |  |  |  |
|  | "stock": 200.00, |  |  |  |  |  |
|  | "sorting": |  | "A", |  |  |  |
|  | "moisture": 0.15, |  |  |  |  |  |
|  | "gwOri": 205.50, |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 154   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "gwFinal": |  | 205.00, |  |  |  |
|  | "specialGrade": "SG-01", |  |  |  |  |  |
|  | "specialGrade2": "SG2-A", |  |  |  |  |  |
|  | "qDatu": "05.09.2026", |  |  |  |  |  |
|  | "bin": "BIN-A10", |  |  |  |  |  |
|  | "status": |  | "", |  |  |  |
|  | "lastDocId": "-IWI5700-2602-0001", |  |  |  |  |  |
|  | "updUser": |  | "Mukhlis", |  |  |  |
|  | "updDate": |  | "05.11.2026", |  |  |  |
|  | "updTime": |  | "13:45:00" |  |  |  |
|  | } |  |  |  |  |  |
|  | ] |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "code": 200, |  |  |  |  |  |
|  | "message": "FG Inventory data successfully uploaded and |  |  |  |  |  |
|  | processed.", |  |  |  |  |  |
|  | "data": { |  |  |  |  |  |
|  | "totalProcessed": 3, |  |  |  |  |  |
|  | "totalSuccess": 3, |  |  |  |  |  |
|  | "totalFailed": 0 |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 155   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Error Response (500 Internal Server Error): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "code": 400, |  |  |  |  |  |
|  | "message": "Validation failed on row 2.", |  |  |  |  |  |
|  | "errors": [ |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "field": "material", |  |  |  |  |  |
|  | "message": |  | "Material code cannot be empty." |  |  |  |
|  | } |  |  |  |  |  |
|  | ] |  |  |  |  |  |
|  | } |  |  |  |  |  |
| D. | FG Inventory |  |  |  |  |  |
|  | Endpoint: /api/v1/reporting/fg-inventory |  |  |  |  |  |
|  | Method: GET |  |  |  |  |  |
|  | Content-Type: application/json |  |  |  |  |  |
|  | Description: This API retrieves the filtered FG Inventory reporting data based on |  |  |  |  |  |
|  | search criteria such as Warehouse Code, Plant, Storage Location, Storage Type, |  |  |  |  |  |
|  | Material, Status, and Last Document ID, complete with pagination support. |  |  |  |  |  |
|  | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "code": 200, |  |  |  |  |  |
|  | "message": "FG inventory report data retrieved |  |  |  |  |  |
|  | successfully.", |  |  |  |  |  |
|  | "data": { |  |  |  |  |  |
|  | "totalRecords": 142, |  |  |  |  |  |
|  | "totalPages": 15, |  |  |  |  |  |
|  | "currentPage": 1, |  |  |  |  |  |
|  | "perPage": 5, |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 156   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "items": [ |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  |  | "whCode": "V01", |  |  |  |  |
|  |  | "plant": | "P101", |  |  |  |
|  |  | "sloc": | "S001", |  |  |  |
|  |  | "strotpy": "T01", |  |  |  |  |
|  |  | "material": "MAT-FG-0019283746", |  |  |  |  |
|  |  | "batch": | "B20231101", |  |  |  |
|  |  | "prodDate": "15.11.2023", |  |  |  |  |
|  |  | "description": "Standard Polymer Resin Grade A", |  |  |  |  |
|  |  | "uom": "KG", |  |  |  |  |
|  |  | "stock": | 12500.50, |  |  |  |
|  |  | "sorting": "S1" |  |  |  |  |
|  | }, |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  |  | "whCode": "V01", |  |  |  |  |
|  |  | "plant": | "P101", |  |  |  |
|  |  | "sloc": | "S002", |  |  |  |
|  |  | "strotpy": "T02", |  |  |  |  |
|  |  | "material": "MAT-FG-0019283747", |  |  |  |  |
|  |  | "batch": | "B20231102", |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 157   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  |  | "prodDate": "16.11.2023", |  |  |  |  |
|  |  | "description": "Industrial Grade Fiber - Type B", |  |  |  |  |
|  |  | "uom": "MT", |  |  |  |  |
|  |  | "stock": | 45.22, |  |  |  |
|  |  | "sorting": "S2" |  |  |  |  |
|  | } |  |  |  |  |  |
|  | ] |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Error Response (400 Bad Request): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "code": 400, |  |  |  |  |  |
|  | "message": "Missing required |  |  | filter parameters.", |  |  |
|  | "errors": [ |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "field": "whCode", |  |  |  |  |  |
|  | "message": |  | "WH Code is required to generate the |  |  |  |
|  | report." |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | ] |  |  |  |  |  |
|  | } |  |  |  |  |  |
| E. | Sodium APR WH |  |  |  |  |  |
|  | Endpoint: | /api/v1/transactions/sodium-apr-wh |  |  |  |  |
|  | Method:   POST |  |  |  |  |  |
|  | Content-Type: | application/json |  |  |  |  |
|  | Description: | This API creates a new transaction entry in the Warehouse Operations |  |  |  |  |
|  | system for | Sodium - APR WH |  | . |  |  |
|  | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "whCode": "AAA", |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 158   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "whLocation": |  | "MILL", |  |  |  |
|  | "plant": "5700", |  |  |  |  |  |
|  | "sloc": "1201", |  |  |  |  |  |
|  | "odNumber": "OD-2026-00123", |  |  |  |  |  |
|  | "materialNo": |  | "MAT-SO-D-001", |  |  |  |
|  | "truckNo": "BM 1234 XX", |  |  |  |  |  |
|  | "bagType": "BAG-01", |  |  |  |  |  |
|  | "transportType": "LAND", |  |  |  |  |  |
|  | "tareWeight": |  | 12500.00, |  |  |  |
|  | "containerId": "CONT-9988", |  |  |  |  |  |
|  | "containerType": "20FT", |  |  |  |  |  |
|  | "sealNo": "SEAL-554433", |  |  |  |  |  |
|  | "etdBuatan": |  | "2026-11-10", |  |  |  |
|  | "etaOrder": "2026-11-12", |  |  |  |  |  |
|  | "vesselId": "VESSEL-ALPHA", |  |  |  |  |  |
|  | "portId": "PORT-KERINCI", |  |  |  |  |  |
|  | "quantity": 25000.00 |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Success Response (201 Created): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "code": 201, |  |  |  |  |  |
|  | "message": "Sodium APR WH transaction saved |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 159   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | successfully.", |  |  |  |  |  |
|  | "data": { |  |  |  |  |  |
|  | "transactionId": "TRX-SOD-20261107-001", |  |  |  |  |  |
|  | "status": "Created", |  |  |  |  |  |
|  | "createdAt": |  | "2026-11-07T11:51:00Z" |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Error Response (400 Bad Request): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "code": 400, |  |  |  |  |  |
|  | "message": "Validation failed for required |  |  |  |  | fields.", |
|  | "errors": [ |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "field": "sealNo", |  |  |  |  |  |
|  | "message": |  | "Seal No is required." |  |  |  |
|  | }, |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "field": "materialNo", |  |  |  |  |  |
|  | "message": |  | "Material No | is required." |  |  |
|  | } |  |  |  |  |  |
|  | ] |  |  |  |  |  |
|  | } |  |  |  |  |  |
| F. | Cancel Document |  |  |  |  |  |
|  | Endpoint: /api/v1/transactions/cancel-document |  |  |  |  |  |
|  | Method: POST |  |  |  |  |  |
|  | Content-Type: application/json |  |  |  |  |  |
|  | Description: This API processes the document cancellation workflow. When the |  |  |  |  |  |
|  | "Proses" button is clicked, it validates the parameters, updates the FGInventory |  |  |  |  |  |
|  | table based on the conditional loadingType rule, and subsequently triggers the |  |  |  |  |  |
|  | deletion function only if the update succeeds. |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 160   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | Request Payload (JSON Body): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "whCode": "AAA", |  |  |  |  |  |
|  | "whLocation": |  | "MILL", |  |  |  |
|  | "plant": "5700", |  |  |  |  |  |
|  | "sloc": "1201", |  |  |  |  |  |
|  | "loadingType": "3", |  |  |  |  |  |
|  | "documentId": |  | "IWI5700-2610-023701", |  |  |  |
|  | "activeUser": |  | "Mukhlis" |  |  |  |
|  | } |  |  |  |  |  |
|  | Success Update Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "code": 200, |  |  |  |  |  |
|  | "message": "Document cancellation processed successfully. |  |  |  |  |  |
|  | Update and delete operations |  |  | completed.", |  |  |
|  | "data": { |  |  |  |  |  |
|  | "documentId": "IWI5700-2610-023701", |  |  |  |  |  |
|  | "loadingType": "3", |  |  |  |  |  |
|  | "updateStatus": "Success", |  |  |  |  |  |
|  | "deleteStatus": "Success", |  |  |  |  |  |
|  | "updatedAt": |  | "2026-11-07 | 12:00:00" |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 161   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | Error Response (404 Not Found): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "code": 400, |  |  |  |  |  |
|  | "message": "Update process failed. Delete |  |  |  |  | function was |
|  | aborted to protect data integrity.", |  |  |  |  |  |
|  | "errors": [ |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "field": "FGInventory", |  |  |  |  |  |
|  | "message": |  | "Failed to update LastDocID |  |  | for document |
|  | IWI5700-2610-023701." |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | ] |  |  |  |  |  |
|  | } |  |  |  |  |  |
| G. | Warehouse Code |  |  |  |  |  |
|  | Endpoints: |  |  |  |  |  |
|  | •   GET /api/v1/master/warehouse-codes |  |  |  | (Table List) |  |
|  | •   POST /api/v1/master/warehouse-codes |  |  |  | (Form Add) |  |
|  | •   PUT /api/v1/master/warehouse-codes/{whCode} |  |  |  | (Form Update) |  |
|  | •   DELETE /api/v1/master/warehouse-codes/{whCode} |  |  |  |  | (Delete) |
|  | Table List (GET Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Warehouse codes |  |  | retrieved successfully", |  |  |
|  | "data": [ |  |  |  |  |  |
|  | { "whCode": |  | "AAA", "whDescription": "Main Warehouse |  |  |  |
|  | Area A", "status": "Active" } |  |  |  |  |  |
|  | ] |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Form Add (POST Success / Error): |  |  |  |  |  |
|  | { |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 162   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "success": true, |  |  |  |  |  |
|  | "status": 201, |  |  |  |  |  |
|  | "message": "Warehouse code |  |  | created successfully", |  |  |
|  | "data": { "whCode": "AAA", |  |  | "whDescription": "Main |  |  |
|  | Warehouse Area A", "status": |  |  | "Active", "updUser": |  |  |
|  | "Mukhlis", "updDate": "2026-10-28", "updTime": "11:00:00" } |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "status": 409, |  |  |  |  |  |
|  | "error": { "message": "Warehouse code already exists." } |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Form Update (PUT Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Warehouse code updated successfully", |  |  |  |  |  |
|  | "data": { "whCode": "AAA", "whDescription": "Main |  |  |  |  |  |
|  | Warehouse Area A |  | (Updated)", "status": "Active", "updUser": |  |  |  |
|  | "Mukhlis", "updDate": "2026-10-28", "updTime": "11:05:00" |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Delete (DELETE Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Warehouse code deleted successfully", |  |  |  |  |  |
|  | "data": { "whCode": "AAA" } |  |  |  |  |  |
|  | } |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 163   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| H. | Warehouse Location |  |  |  |  |  |
|  | Endpoints: |  |  |  |  |  |
|  | •   GET /api/v1/master/warehouse-locations |  |  |  | (Table List) |  |
|  | •   POST /api/v1/master/warehouse-locations |  |  |  | (Form Add) |  |
|  | •   PUT /api/v1/master/warehouse-locations/{whLocationCode} |  |  |  |  | (Form |
|  | Update) |  |  |  |  |  |
|  | •   DELETE /api/v1/master/warehouse-locations/{whLocationCode} |  |  |  |  | (Delete) |
|  | Table List (GET Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Warehouse locations retrieved |  |  |  |  |  |
|  | successfully", |  |  |  |  |  |
|  | "data": [ |  |  |  |  |  |
|  | { "whLocationCode": "MILL", "whLocationName": "Mill |  |  |  |  |  |
|  | Production Plant |  | Location", "status": "Active" } |  |  |  |
|  | ] |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Form Add (POST Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 201, |  |  |  |  |  |
|  | "message": "Warehouse location created successfully", |  |  |  |  |  |
|  | "data": { "whLocationCode": |  |  | "MILL", "whLocationName": |  |  |
|  | "Mill Production |  | Plant Location", "status": |  |  | "Active", |
|  | "updUser": "Mukhlis", "updDate": "2026-10-28", "updTime": |  |  |  |  |  |
|  | "11:00:00" } |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Form Update (PUT Success): |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 164   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Warehouse location updated successfully", |  |  |  |  |  |
|  | "data": { "whLocationCode": |  |  | "MILL", "whLocationName": |  |  |
|  | "Mill Location Updated", "status": "Active", "updUser": |  |  |  |  |  |
|  | "Mukhlis", "updDate": "2026-10-28", "updTime": "11:05:00" |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Delete (DELETE Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Warehouse location deleted successfully", |  |  |  |  |  |
|  | "data": { "whLocationCode": |  |  | "MILL" } |  |  |
|  | } |  |  |  |  |  |
| I. | Plant Code |  |  |  |  |  |
|  | Endpoints: |  |  |  |  |  |
|  | •   GET /api/v1/master/plant-codes |  |  | (Table List) |  |  |
|  | •   POST /api/v1/master/plant-codes |  |  | (Form Add) |  |  |
|  | •   PUT /api/v1/master/plant-codes/{plantCode} |  |  |  | (Form Update) |  |
|  | •   DELETE /api/v1/master/plant-codes/{plantCode} |  |  |  | (Delete) |  |
|  | Table List (GET Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Plant codes retrieved successfully", |  |  |  |  |  |
|  | "data": [ |  |  |  |  |  |
|  | { "plantCode": "5700", "plantName": "Pulp Mill Plant |  |  |  |  |  |
|  | 5700", "status": |  | "Active" } |  |  |  |
|  | ] |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Form Add (POST Success): |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 165   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 201, |  |  |  |  |  |
|  | "message": "Plant code created successfully", |  |  |  |  |  |
|  | "data": { "plantCode": "5700", "plantName": "Pulp Mill |  |  |  |  |  |
|  | Plant 5700", "status": "Active", "updUser": |  |  |  |  | "Mukhlis", |
|  | "updDate": "2026-10-28", "updTime": "11:00:00" } |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Form Update (PUT Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Plant code updated successfully", |  |  |  |  |  |
|  | "data": { "plantCode": "5700", "plantName": "Pulp Mill |  |  |  |  |  |
|  | Plant 5700 (Updated)", "status": "Active", |  |  |  | "updUser": |  |
|  | "Mukhlis", "updDate": "2026-10-28", "updTime": "11:05:00" |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Delete (DELETE Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Plant code deleted successfully", |  |  |  |  |  |
|  | "data": { "plantCode": "5700" } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| J. | Storage Location |  |  |  |  |  |
|  | Endpoints: |  |  |  |  |  |
|  | •   GET /api/v1/master/storage-locations |  |  |  | (Table List) |  |
|  | •   POST /api/v1/master/storage-locations |  |  |  | (Form Add) |  |
|  | •   PUT /api/v1/master/storage-locations/{slocCode} |  |  |  | (Form Update) |  |
|  | •   DELETE /api/v1/master/storage-locations/{slocCode} |  |  |  |  | (Delete) |
|  | Table List (GET Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 166   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Storage locations retrieved |  |  |  | successfully", |  |
|  | "data": [ |  |  |  |  |  |
|  | { "plantCode": "5700", "slocCode": "7200", |  |  |  |  |  |
|  | "slocName": "Finished Goods Storage Location", "status": |  |  |  |  |  |
|  | "Active" } |  |  |  |  |  |
|  | ] |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Form Add (POST Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 201, |  |  |  |  |  |
|  | "message": "Storage location created successfully", |  |  |  |  |  |
|  | "data": { "plantCode": "5700", "slocCode": "7200", |  |  |  |  |  |
|  | "slocName": "Finished Goods Storage Location", "status": |  |  |  |  |  |
|  | "Active", "updUser": "Mukhlis", "updDate": |  |  |  |  | "2026-10-28", |
|  | "updTime": "11:00:00" } |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Form Update (PUT Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Storage location |  |  | updated successfully", |  |  |
|  | "data": { "plantCode": "5700", "slocCode": |  |  |  |  | "7200", |
|  | "slocName": "FG Storage Location Updated", |  |  |  | "status": |  |
|  | "Active", "updUser": "Mukhlis", "updDate": |  |  |  | "2026-10-28", |  |
|  | "updTime": "11:05:00" } |  |  |  |  |  |
|  | } |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 167   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | Delete (DELETE Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Storage location |  |  | deleted successfully", |  |  |
|  | "data": { "slocCode": "7200" |  |  | } |  |  |
|  | } |  |  |  |  |  |
| K. | Source Storage Type |  |  |  |  |  |
|  | Endpoints: |  |  |  |  |  |
|  | •   GET /api/v1/master/source-storage-types |  |  |  | (Table List) |  |
|  | •   POST /api/v1/master/source-storage-types |  |  |  | (Form Add) |  |
|  | •   PUT /api/v1/master/source-storage-types/{sourceStorageTypeCode} |  |  |  |  |  |
|  | (Form Update) |  |  |  |  |  |
|  | •   DELETE /api/v1/master/source-storage-types/{sourceStorageTypeCode} |  |  |  |  |  |
|  | (Delete) |  |  |  |  |  |
|  | Table List (GET Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Source storage |  |  | types retrieved |  |  |
|  | successfully", |  |  |  |  |  |
|  | "data": [ |  |  |  |  |  |
|  | { "sourceStorageTypeCode": "SRC-01", |  |  |  |  |  |
|  | "sourceStorageTypeName": "Standard Source Storage Type", |  |  |  |  |  |
|  | "status": "Active" } |  |  |  |  |  |
|  | ] |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Form Add (POST Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 201, |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 168   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "message": "Source storage |  |  | type created | successfully", |  |
|  | "data": { "sourceStorageTypeCode": "SRC-01", |  |  |  |  |  |
|  | "sourceStorageTypeName": "Standard Source Storage Type", |  |  |  |  |  |
|  | "status": "Active", "updUser": "Mukhlis", "updDate": "2026- |  |  |  |  |  |
|  | 10-28", "updTime": "11:00:00" |  |  | } |  |  |
|  | } |  |  |  |  |  |
|  | Form Update (PUT Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Source storage type updated successfully", |  |  |  |  |  |
|  | "data": { "sourceStorageTypeCode": "SRC-01", |  |  |  |  |  |
|  | "sourceStorageTypeName": "Source Storage Type Updated", |  |  |  |  |  |
|  | "status": "Active", "updUser": |  |  | "Mukhlis", "updDate": "2026- |  |  |
|  | 10-28", "updTime": "11:05:00" |  |  | } |  |  |
|  | } |  |  |  |  |  |
|  | Delete (DELETE Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Source storage type deleted successfully", |  |  |  |  |  |
|  | "data": { "sourceStorageTypeCode": "SRC-01" } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| L. | Destination Storage Type |  |  |  |  |  |
|  | Endpoints: |  |  |  |  |  |
|  | •   GET /api/v1/master/destination-storage-types |  |  |  | (Table List) |  |
|  | •   POST /api/v1/master/destination-storage-types |  |  |  | (Form Add) |  |
|  | •   PUT /api/v1/master/destination-storage- |  |  |  |  |  |
|  | types/{destinationStorageTypeCode} |  |  |  | (Form Update) |  |
|  | •   DELETE /api/v1/master/destination-storage- |  |  |  |  |  |
|  | types/{destinationStorageTypeCode} |  |  |  | (Delete) |  |
|  | Table List (GET Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 169   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Destination storage types retrieved |  |  |  |  |  |
|  | successfully", |  |  |  |  |  |
|  | "data": [ |  |  |  |  |  |
|  | { "destinationStorageTypeCode": "DST-01", |  |  |  |  |  |
|  | "destinationStorageTypeName": |  |  | "Standard Destination |  |  |
|  | Storage Type", "status": "Active" } |  |  |  |  |  |
|  | ] |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Form Add (POST Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 201, |  |  |  |  |  |
|  | "message": "Destination storage type created |  |  |  |  |  |
|  | successfully", |  |  |  |  |  |
|  | "data": { "destinationStorageTypeCode": |  |  |  | "DST-01", |  |
|  | "destinationStorageTypeName": |  |  | "Standard Destination Storage |  |  |
|  | Type", "status": |  | "Active", "updUser": "Mukhlis", "updDate": |  |  |  |
|  | "2026-10-28", "updTime": "11:00:00" } |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Form Update (PUT Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Destination storage type updated |  |  |  |  |  |
|  | successfully", |  |  |  |  |  |
|  | "data": { "destinationStorageTypeCode": "DST-01", |  |  |  |  |  |
|  | "destinationStorageTypeName": |  |  | "Destination | Storage Type |  |
|  | Updated", "status": "Active", |  |  | "updUser": "Mukhlis", |  |  |
|  | "updDate": "2026-10-28", "updTime": "11:05:00" } |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Delete (DELETE Success): |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 170   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Destination storage type deleted |  |  |  |  |  |
|  | successfully", |  |  |  |  |  |
|  | "data": { "destinationStorageTypeCode": "DST-01" } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| M. | Loading Type |  |  |  |  |  |
|  | Endpoints: |  |  |  |  |  |
|  | •   GET /api/v1/master/loading-types |  |  | (Table List) |  |  |
|  | •   POST /api/v1/master/loading-types |  |  |  | (Form Add) |  |
|  | •   PUT /api/v1/master/loading-types/{loadingTypeCode} |  |  |  |  | (Form Update) |
|  | •   DELETE /api/v1/master/loading-types/{loadingTypeCode} |  |  |  |  | (Delete) |
|  | Table List (GET Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Loading types retrieved successfully", |  |  |  |  |  |
|  | "data": [ |  |  |  |  |  |
|  | { "loadingTypeCode": "10", "loadingTypeName": "Direct |  |  |  |  |  |
|  | Delivery", "status": "Active" |  |  | } |  |  |
|  | ] |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Form Add (POST Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 201, |  |  |  |  |  |
|  | "message": "Loading type created successfully", |  |  |  |  |  |
|  | "data": { "loadingTypeCode": "10", "loadingTypeName": |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 171   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "Direct Delivery", "status": |  |  | "Active", "updUser": |  |  |
|  | "Mukhlis", "updDate": "2026-10-28", "updTime": "11:00:00" } |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Form Update (PUT Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Loading type updated successfully", |  |  |  |  |  |
|  | "data": { "loadingTypeCode": |  |  | "10", "loadingTypeName": |  |  |
|  | "Direct Delivery |  | Updated", "status": "Active", "updUser": |  |  |  |
|  | "Mukhlis", "updDate": "2026-10-28", "updTime": "11:05:00" |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Delete (DELETE Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Loading type deleted successfully", |  |  |  |  |  |
|  | "data": { "loadingTypeCode": |  |  | "10" } |  |  |
|  | } |  |  |  |  |  |
| N. | Bag Type |  |  |  |  |  |
|  | Endpoints: |  |  |  |  |  |
|  | •   GET /api/v1/master/bag-types |  |  | (Table List) |  |  |
|  | •   POST /api/v1/master/bag-types |  |  | (Form Add) |  |  |
|  | •   PUT /api/v1/master/bag-types/{bagTypeCode} |  |  |  | (Form Update) |  |
|  | •   DELETE /api/v1/master/bag-types/{bagTypeCode} |  |  |  | (Delete) |  |
|  | Table List (GET Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Bag types retrieved successfully", |  |  |  |  |  |
|  | "data": [ |  |  |  |  |  |
|  | { "bagTypeCode": "00500", |  |  | "bagTypeName": "Bag 500 |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 172   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | KG", "status": "Active" } |  |  |  |  |  |
|  | ] |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Form Add (POST Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 201, |  |  |  |  |  |
|  | "message": "Bag type created successfully", |  |  |  |  |  |
|  | "data": { "bagTypeCode": "00500", "bagTypeName": "Bag |  |  |  |  |  |
|  | KG", "status": "Active", "updUser": "Mukhlis", "updDate": |  |  |  |  |  |
|  | "2026-10-28", "updTime": "11:00:00" } |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Form Update (PUT Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Bag |  | type updated | successfully", |  |  |
|  | "data": { "bagTypeCode": "00500", "bagTypeName": "Bag 500 |  |  |  |  |  |
|  | KG   (Updated)", "status": "Active", "updUser": "Mukhlis", |  |  |  |  |  |
|  | "updDate": "2026-10-28", "updTime": "11:05:00" } |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Delete (DELETE Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Bag |  | type deleted | successfully", |  |  |
|  | "data": { "bagTypeCode": "00500" } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| O. | Container Type |  |  |  |  |  |
|  | Endpoints: |  |  |  |  |  |
|  | •   GET /api/v1/master/container-types |  |  |  | (Table List) |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 173   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | •   POST /api/v1/master/container-types |  |  |  | (Form Add) |  |
|  | •   PUT /api/v1/master/container-types/{containerTypeCode} |  |  |  |  | (Form |
|  | Update) |  |  |  |  |  |
|  | •   DELETE /api/v1/master/container-types/{containerTypeCode} |  |  |  |  | (Delete) |
|  | Table List (GET Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Container types |  |  | retrieved successfully", |  |  |
|  | "data": [ |  |  |  |  |  |
|  | { "containerTypeCode": "999999945", |  |  |  |  |  |
|  | "containerTypeName": "45FT (High Cube)", "status": |  |  |  |  |  |
|  | "Active" } |  |  |  |  |  |
|  | ] |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Form Add (POST Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 201, |  |  |  |  |  |
|  | "message": "Container type |  |  | created successfully", |  |  |
|  | "data": { "containerTypeCode": "999999945", |  |  |  |  |  |
|  | "containerTypeName": "45FT (High Cube)", "status": |  |  |  |  |  |
|  | "Active", "updUser": "Mukhlis", "updDate": |  |  |  |  | "2026-10-28", |
|  | "updTime": "11:00:00" } |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Form Update (PUT Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Container type updated successfully", |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 174   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "data": { "containerTypeCode": "999999945", |  |  |  |  |  |
|  | "containerTypeName": "45FT (High Cube Updated)", "status": |  |  |  |  |  |
|  | "Active", "updUser": "Mukhlis", "updDate": |  |  |  | "2026-10-28", |  |
|  | "updTime": "11:05:00" } |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Delete (DELETE Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Container type deleted successfully", |  |  |  |  |  |
|  | "data": { "containerTypeCode": "999999945" |  |  |  |  | } |
|  | } |  |  |  |  |  |
| P. | User Management – User Authorization |  |  |  |  |  |
|  | Endpoints: |  |  |  |  |  |
|  | •   GET /api/v1/users/authorizations |  |  | (Table List) |  |  |
|  | •   POST /api/v1/users/authorizations |  |  | (Form Add) |  |  |
|  | •   PUT /api/v1/users/authorizations/{userId} |  |  |  | (Form Update) |  |
|  | •   DELETE /api/v1/users/authorizations/{userId} |  |  |  | (Delete) |  |
|  | •   Query Parameters (Opsional): |  |  | page=1, limit=10, search=’’ |  |  |
|  | Table List (GET Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "User authorizations retrieved |  |  |  |  |  |
|  | successfully", |  |  |  |  |  |
|  | "pagination": |  | { |  |  |  |
|  | "totalEntries": 45, |  |  |  |  |  |
|  | "currentPage": 1, |  |  |  |  |  |
|  | "totalPages": 5, |  |  |  |  |  |
|  | "limit": 10 |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 175   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | }, |  |  |  |  |  |
|  | "data": [ |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "userId": |  | "20034000", |  |  |  |
|  | "username": "Mukhlis", |  |  |  |  |  |
|  | "department": "PULP", |  |  |  |  |  |
|  | "whCode": |  | "AAA", |  |  |  |
|  | "whLocation": "MILL", |  |  |  |  |  |
|  | "permissions": ["Loading", "Reporting"], |  |  |  |  |  |
|  | "status": |  | "Active", |  |  |  |
|  | "updUser": |  | "Admin User", |  |  |  |
|  | "updDate": |  | "2026-10-28", |  |  |  |
|  | "updTime": |  | "10:00:00" |  |  |  |
|  | }, |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "userId": |  | "20034001", |  |  |  |
|  | "username": "Budi Santoso", |  |  |  |  |  |
|  | "department": "LOGISTICS", |  |  |  |  |  |
|  | "whCode": |  | "AAB", |  |  |  |
|  | "whLocation": "PORT", |  |  |  |  |  |
|  | "permissions": ["Loading"], |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 176   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "status": |  | "Active", |  |  |  |
|  | "updUser": |  | "Admin User", |  |  |  |
|  | "updDate": |  | "2026-10-27", |  |  |  |
|  | "updTime": |  | "14:30:00" |  |  |  |
|  | } |  |  |  |  |  |
|  | ] |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Form Add (POST Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 201, |  |  |  |  |  |
|  | "message": "User account created successfully", |  |  |  |  |  |
|  | "data": { |  |  |  |  |  |
|  | "userId": "20034000", |  |  |  |  |  |
|  | "username": |  | "Mukhlis", |  |  |  |
|  | "department": "PULP", |  |  |  |  |  |
|  | "whCode": "AAA", |  |  |  |  |  |
|  | "whLocation": "MILL", |  |  |  |  |  |
|  | "permissions": ["Loading"], |  |  |  |  |  |
|  | "status": "Active" |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Form Update (PUT Success): |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 177   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "User authorization updated successfully", |  |  |  |  |  |
|  | "data": { |  |  |  |  |  |
|  | "userId": "20034000", |  |  |  |  |  |
|  | "username": "Mukhlis Updated", |  |  |  |  |  |
|  | "permissions": ["Loading", |  |  | "Reporting"], |  |  |
|  | "status": "Active" |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Delete (DELETE Success): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "User account deleted successfully", |  |  |  |  |  |
|  | "data": { |  |  |  |  |  |
|  | "userId": "20034000" |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| Q. | Reporting – Review Transaction |  |  |  |  |  |
|  | Endpoint: | POST /api/v1/reporting/review-transactions |  |  |  |  |
|  | Description: | Generates transaction reports based on specified filter parameters. |  |  |  |  |
|  | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "whCode": "AAA", |  |  |  |  |  |
|  | "whLocation": |  | "MILL", |  |  |  |
|  | "plantFrom": |  | "5100", |  |  |  |
|  | "plantTo": "5900", |  |  |  |  |  |
|  | "slocFrom": "1201", |  |  |  |  |  |
|  | "slocTo": "7202", |  |  |  |  |  |
|  | "loadingTypeFrom": "IWI", |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 178   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "loadingTypeTo": "Packing List", |  |  |  |  |  |
|  | "docStatus": |  | "Active", |  |  |  |
|  | "transactionDateFrom": "2026-01-01", |  |  |  |  |  |
|  | "transactionDateTo": "2026-10-27", |  |  |  |  |  |
|  | "page": 1, |  |  |  |  |  |
|  | "limit": 5 |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Report generated successfully", |  |  |  |  |  |
|  | "pagination": |  | { |  |  |  |
|  | "totalEntries": 142, |  |  |  |  |  |
|  | "currentPage": 1, |  |  |  |  |  |
|  | "totalPages": 29, |  |  |  |  |  |
|  | "limit": 5 |  |  |  |  |  |
|  | }, |  |  |  |  |  |
|  | "data": [ |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "documentId": "IWI-0091", |  |  |  |  |  |
|  | "documentStatus": "Active", |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 179   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "whCode": |  | "AAA", |  |  |  |
|  | "whLocation": "MILL", |  |  |  |  |  |
|  | "loadingType": "1 - IWI", |  |  |  |  |  |
|  | "plant": "5700", |  |  |  |  |  |
|  | "sloc": "7200" |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | ] |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Error Response (400 Bad Request): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "status": 400, |  |  |  |  |  |
|  | "error": { |  |  |  |  |  |
|  | "message": "The starting range value cannot be greater |  |  |  |  |  |
|  | than the ending range value." |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| R. | System Setting – Contigency Activation |  |  |  |  |  |
|  | Endpoints: |  |  |  |  |  |
|  | •   GET /api/v1/system/contingency-status |  |  |  |  |  |
|  | •   POST /api/v1/system/contingency-status |  |  |  |  |  |
|  | Description: | Retrieves or updates the global contingency mode status. |  |  |  |  |
|  | Request Payload (POST): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "activeStat": |  | "X", |  |  |  |
|  | "updUser": "Mukhlis" |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 180   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Contingency status updated successfully", |  |  |  |  |  |
|  | "data": { |  |  |  |  |  |
|  | "activeStat": "X", |  |  |  |  |  |
|  | "statusLabel": "ACTIVE", |  |  |  |  |  |
|  | "updUser": "Mukhlis", |  |  |  |  |  |
|  | "updDate": "2026-10-27", |  |  |  |  |  |
|  | "updTime": "16:00:00" |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| 7.2. | Mobile API Specifications |  |  |  |  |  |
| A. | Login |  |  |  |  |  |
| • | Endpoint: | POST /api/v1/mobile/auth/login |  |  |  |  |
| • | Description: | Authenticates the scanner user and returns user/warehouse |  |  |  |  |
|  | authorization information. Access is allowed only when MasterUser.Loading = "X"; |  |  |  |  |  |
|  | mobile menus are available only when ContingencyStatus.ActiveStat = "X". |  |  |  |  |  |
| • | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "username": "Theresia", |  |  |  |  |  |
|  | "password": "SecurePassword123" |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 181   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Login |  |  | successful", |  |  |
|  | "data": { |  |  |  |  |  |
|  |  | "accessToken": |  |  |  |  |
|  | "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...", |  |  |  |  |  |
|  |  | "user": { |  |  |  |  |
|  |  | "userId": "20034000", |  |  |  |  |
|  |  | "username": "Theresia", |  |  |  |  |
|  |  | "role": "Admin", |  |  |  |  |
|  |  | "department": |  | "PULP", |  |  |
|  |  | "whCode": "AAA", |  |  |  |  |
|  |  | "whLocation": |  | "MILL" |  |  |
|  |  | "loadingAuthorized": true, |  |  |  |  |
|  |  | "contingencyActive": true |  |  |  |  |
|  |  | } |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Error Response (401 Unauthorized): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "status": 401, |  |  |  |  |  |
|  | "error": { |  |  |  |  |  |
|  |  | "message": "Invalid username |  |  | or password." |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| B. | Mobile Menu Availability |  |  |  |  |  |
| • | Endpoint: | GET /api/v1/mobile/menus |  |  |  |  |
| • | Description: | Returns mobile modules available to the authenticated user based on |  |  |  |  |
|  | warehouse access, MasterUser.Loading, and ContingencyStatus.ActiveStat. |  |  |  |  |  |
| • | Request : Authorization: Bearer <accessToken> |  |  |  |  |  |
| • | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "data": { "contingencyActive": true, "menus": |  |  |  |  |  |
|  | ["PULP_IWI", "PULP_LCR_BREAKBULK"] } |  |  |  |  |  |
|  | } |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 182   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| C. | PULP IWI |  |  |  |  |  |
| • | Endpoint: | POST /api/v1/mobile/transactions/pulp-iwi |  |  |  |  |
| • | Description: | Creates a PULP IWI mobile transaction and writes the mapped values |  |  |  |  |
|  | to MasterLoading |  |  |  |  |  |
| • | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "plant": |  | "5100", |  |  |  |
|  | "transactionType": "IWI", |  |  |  |  |  |
|  | "loadingType": 1, |  |  |  |  |  |
|  | "quantity": "<quantity |  |  | where applicable>", |  |  |
|  | "batches": [ |  |  |  |  |  |
|  | "<batch-1>" |  |  |  |  |  |
|  | ], |  |  |  |  |  |
|  | "parameters": { |  |  |  |  |  |
|  | "sourceStrg": "<Source Storage Type>", |  |  |  |  |  |
|  | "destStrg": "<Destination Storage |  |  |  | Type>", |  |
|  | "transId": "<TransID>", |  |  |  |  |  |
|  | "specialGrade": "<Special Grade>", |  |  |  |  |  |
|  | "printer": "<Printer>" |  |  |  |  |  |
|  | }, |  |  |  |  |  |
|  | "material": "<material-number>", |  |  |  |  |  |
|  | "sloc": | "<sloc>", |  |  |  |  |
|  | "sourceStrg": "<source-storage-type>", |  |  |  |  |  |
|  | "destStrg": "<destination-storage-type>" |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | • |  |  |  |  |  |
| • | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "PULP IWI transaction processed |  |  |  |  |  |
|  | successfully", |  |  |  |  |  |
|  | "data": | { |  |  |  |  |
|  | "docId": "IWI5100-<YYMM>-<HHMM>", |  |  |  |  |  |
|  | "docStatus": "A", |  |  |  |  |  |
|  | "loadingType": 1 |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Error Response (401 Unauthorized): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "status": 401, |  |  |  |  |  |
|  | "error": |  | { |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 183   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "message": " VALIDATION_FAILED", |  |  |  | "message": |  |
|  | "Transaction validation |  |  | failed", "details": " |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| D.   PULP LCR Breakbulk |  |  |  |  |  |  |
| • | Endpoint: | POST /api/v1/mobile/transactions/pulp-lcr-breakbulk |  |  |  |  |
| • | Description: | Creates a PULP LCR Breakbulk mobile transaction and writes the |  |  |  |  |
|  | mapped values to MasterLoading |  |  |  |  |  |
| • | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "plant": |  | "5100", |  |  |  |
|  | "transactionType": "LCR", |  |  |  |  |  |
|  | "loadingType": 2, |  |  |  |  |  |
|  | "quantity": "<quantity |  |  | where applicable>", |  |  |
|  | "batches": [ |  |  |  |  |  |
|  | "<batch-1>" |  |  |  |  |  |
|  | ], |  |  |  |  |  |
|  | "parameters": { |  |  |  |  |  |
|  | "sourceStrg": "<Source Storage Type>", |  |  |  |  |  |
|  | "odNo": "<OD Number>", |  |  |  |  |  |
|  | "odItem": "<OD Item |  |  | Number>", |  |  |
|  | "transId": "<TransID>", |  |  |  |  |  |
|  | "deliverTo": "<Deliver To>", |  |  |  |  |  |
|  | "notaNo": "<Nota No>", |  |  |  |  |  |
|  | "specialGrade": "<Special Grade>", |  |  |  |  |  |
|  | "printer": "<Printer>" |  |  |  |  |  |
|  | }, |  |  |  |  |  |
|  | "material": "<material-number>", |  |  |  |  |  |
|  | "sloc": | "<sloc>", |  |  |  |  |
|  | "sourceStrg": "<source-storage-type>" |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "PULP LCR Breakbulk transaction processed |  |  |  |  |  |
|  | successfully", |  |  |  |  |  |
|  | "data": | { |  |  |  |  |
|  | "docId": "LCR5100-<YYMM>-<HHMM>", |  |  |  |  |  |
|  | "docStatus": "A", |  |  |  |  |  |
|  | "loadingType": 2 |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 184   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Error Response (401 Unauthorized): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "status": 400, |  |  |  |  |  |
|  | "error": |  | { "code": "VALIDATION_FAILED", "message": |  |  |  |
|  | "Transaction validation |  |  | failed", "details": [] } |  |  |
|  | } |  |  |  |  |  |
| E.   PULP LCR Container |  |  |  |  |  |  |
| • | Endpoint: | POST /api/v1/mobile/transactions/pulp-lcr-container |  |  |  |  |
| • | Description: | Creates a PULP LCR Container mobile transaction and writes the |  |  |  |  |
|  | mapped values to MasterLoading |  |  |  |  |  |
| • | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "plant": |  | "5100", |  |  |  |
|  | "transactionType": "LCRC", |  |  |  |  |  |
|  | "loadingType": 3, |  |  |  |  |  |
|  | "quantity": "<quantity |  |  | where applicable>", |  |  |
|  | "batches": [ |  |  |  |  |  |
|  | "<batch-1>" |  |  |  |  |  |
|  | ], |  |  |  |  |  |
|  | "parameters": { |  |  |  |  |  |
|  | "sourceStrg": "<Source Storage Type>", |  |  |  |  |  |
|  | "iwiNo": "<IWI No.>", |  |  |  |  |  |
|  | "portId": "<Port ID>", |  |  |  |  |  |
|  | "odNo": "<OD Number>", |  |  |  |  |  |
|  | "odItem": "<OD Item |  |  | Number>", |  |  |
|  | "containerId": "<Container ID>", |  |  |  |  |  |
|  | "containerType": "<Container Type>", |  |  |  |  |  |
|  | "sealNo": "<Seal No>", |  |  |  |  |  |
|  | "transId": "<TransID>", |  |  |  |  |  |
|  | "deliverTo": "<Deliver To>" |  |  |  |  |  |
|  | }, |  |  |  |  |  |
|  | "material": "<material-number>", |  |  |  |  |  |
|  | "sloc": | "<sloc>", |  |  |  |  |
|  | "sourceStrg": "<source-storage-type>" |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 185   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "PULP LCR Container transaction processed |  |  |  |  |  |
|  | successfully", |  |  |  |  |  |
|  | "data": | { |  |  |  |  |
|  | "docId": "LCRC5100-<YYMM>-<HHMM>", |  |  |  |  |  |
|  | "docStatus": "A", |  |  |  |  |  |
|  | "loadingType": 3 |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Error Response (401 Unauthorized): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "status": 400, |  |  |  |  |  |
|  | "error": |  | { "code": "VALIDATION_FAILED", "message": |  |  |  |
|  | "Transaction validation |  |  | failed", "details": [] } |  |  |
|  | } |  |  |  |  |  |
| F.   APR: Loading IWI – TRN by Container |  |  |  |  |  |  |
| • | Endpoint: | POST /api/v1/mobile/transactions/apr-loading-iwi |  |  |  |  |
| • | Description: | Creates a APR - Loading IWI (TRN By Container Container mobile |  |  |  |  |
|  | transaction and writes the mapped values to MasterLoading |  |  |  |  |  |
| • | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "plant": |  | "5700", |  |  |  |
|  | "transactionType": "IWI", |  |  |  |  |  |
|  | "loadingType": 1, |  |  |  |  |  |
|  | "quantity": "<quantity |  |  | where applicable>", |  |  |
|  | "batches": [ |  |  |  |  |  |
|  | "<batch-1>" |  |  |  |  |  |
|  | ], |  |  |  |  |  |
|  | "parameters": { |  |  |  |  |  |
|  | "sourceStrg": "<Source Storage Type>", |  |  |  |  |  |
|  | "destStrg": "<Destination Storage |  |  |  | Type>", |  |
|  | "portId": "<Port ID>", |  |  |  |  |  |
|  | "doTrn": "<DO TRN>", |  |  |  |  |  |
|  | "containerId": "<Container ID>", |  |  |  |  |  |
|  | "containerType": "<Container Type>", |  |  |  |  |  |
|  | "sealNo": "<Seal No>", |  |  |  |  |  |
|  | "transId": "<TransID>", |  |  |  |  |  |
|  | "prodLine": "<Prod. |  |  | Line>", |  |  |
|  | "prodAging": "<Product Aging>", |  |  |  |  |  |
|  | "agingGap": "<Aging |  |  | Gap>" |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 186   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | }, |  |  |  |  |  |
|  | "material": "<material-number>", |  |  |  |  |  |
|  | "sloc": | "<sloc>", |  |  |  |  |
|  | "sourceStrg": "<source-storage-type>", |  |  |  |  |  |
|  | "destStrg": "<destination-storage-type>" |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "APR DTR / |  |  | Loading IWI (TRN By Container) |  |  |
|  | transaction processed successfully", |  |  |  |  |  |
|  | "data": | { |  |  |  |  |
|  | "docId": "IWI5700-<YYMM>-<HHMM>", |  |  |  |  |  |
|  | "docStatus": "A", |  |  |  |  |  |
|  | "loadingType": 1 |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Error Response (401 Unauthorized): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "status": 400, |  |  |  |  |  |
|  | "error": |  | { "code": "VALIDATION_FAILED", "message": |  |  |  |
|  | "Transaction validation |  |  | failed", "details": [] } |  |  |
|  | } |  |  |  |  |  |
| G.   APR: Loading LCR Truck |  |  |  |  |  |  |
| • | Endpoint: | POST /api/v1/mobile/transactions/apr-loading-lcr-truck |  |  |  |  |
| • | Description: | Creates a APR – Loading LCR Truck mobile transaction and writes the |  |  |  |  |
|  | mapped values to MasterLoading |  |  |  |  |  |
| • | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "plant": |  | "5700", |  |  |  |
|  | "transactionType": "LCR", |  |  |  |  |  |
|  | "loadingType": 2, |  |  |  |  |  |
|  | "quantity": "<quantity |  |  | where applicable>", |  |  |
|  | "batches": [ |  |  |  |  |  |
|  | "<batch-1>" |  |  |  |  |  |
|  | ], |  |  |  |  |  |
|  | "parameters": { |  |  |  |  |  |
|  | "sourceStrg": "<Source Strg Type>", |  |  |  |  |  |
|  | "odNo": "<OD Number>", |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 187   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "odItem": "<OD Item |  |  | Number>", |  |  |
|  | "transId": "<TransID>", |  |  |  |  |  |
|  | "deliverTo": "<Deliver To>", |  |  |  |  |  |
|  | "notaNo": "<Nota No>", |  |  |  |  |  |
|  | "iwiTrn": "<IWI TRN>" |  |  |  |  |  |
|  | }, |  |  |  |  |  |
|  | "material": "<material-number>", |  |  |  |  |  |
|  | "sloc": | "<sloc>", |  |  |  |  |
|  | "sourceStrg": "<source-storage-type>" |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "APR LCR Truck transaction processed |  |  |  |  |  |
|  | successfully", |  |  |  |  |  |
|  | "data": | { |  |  |  |  |
|  | "docId": "LCR5700-<YYMM>-<HHMM>", |  |  |  |  |  |
|  | "docStatus": "A", |  |  |  |  |  |
|  | "loadingType": 2 |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Error Response (401 Unauthorized): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "status": 400, |  |  |  |  |  |
|  | "error": |  | { "code": "VALIDATION_FAILED", "message": |  |  |  |
|  | "Transaction validation |  |  | failed", "details": [] } |  |  |
|  | } |  |  |  |  |  |
| H.   APR: Loading LCR Container |  |  |  |  |  |  |
| • | Endpoint: | POST /api/v1/mobile/transactions/apr-loading-lcr-container |  |  |  |  |
| • | Description: | Creates a APR – Loading LCR Container mobile transaction and writes |  |  |  |  |
|  | the mapped values to MasterLoading |  |  |  |  |  |
| • | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "plant": |  | "5700", |  |  |  |
|  | "transactionType": "LCRC", |  |  |  |  |  |
|  | "loadingType": 3, |  |  |  |  |  |
|  | "quantity": "<quantity |  |  | where applicable>", |  |  |
|  | "batches": [ |  |  |  |  |  |
|  | "<batch-1>" |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 188   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | ], |  |  |  |  |  |
|  | "parameters": { |  |  |  |  |  |
|  | "sourceStrg": "<Source Strg Type>", |  |  |  |  |  |
|  | "destStrg": "<Dest. |  |  | Strg Type>", |  |  |
|  | "odNo": "<OD Number>", |  |  |  |  |  |
|  | "odItem": "<OD Item |  |  | Number>", |  |  |
|  | "containerId": "<Container ID>", |  |  |  |  |  |
|  | "containerType": "<Container Type>", |  |  |  |  |  |
|  | "sealNo": "<Seal No>", |  |  |  |  |  |
|  | "transId": "<TransID>", |  |  |  |  |  |
|  | "deliverTo": "<Deliver To>", |  |  |  |  |  |
|  | "notaNo": "<Nota No.>", |  |  |  |  |  |
|  | "prodLine": "<Prod. |  |  | Line>", |  |  |
|  | "prodAging": "<Product Aging>", |  |  |  |  |  |
|  | "agingGap": "<Aging |  |  | Gap>" |  |  |
|  | }, |  |  |  |  |  |
|  | "material": "<material-number>", |  |  |  |  |  |
|  | "sloc": | "<sloc>", |  |  |  |  |
|  | "sourceStrg": "<source-storage-type>", |  |  |  |  |  |
|  | "destStrg": "<destination-storage-type>" |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "APR LCR Container transaction processed |  |  |  |  |  |
|  | successfully", |  |  |  |  |  |
|  | "data": | { |  |  |  |  |
|  | "docId": "LCRC5700-<YYMM>-<HHMM>", |  |  |  |  |  |
|  | "docStatus": "A", |  |  |  |  |  |
|  | "loadingType": 3 |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Error Response (401 Unauthorized): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "status": 400, |  |  |  |  |  |
|  | "error": |  | { "code": "VALIDATION_FAILED", "message": |  |  |  |
|  | "Transaction validation |  |  | failed", "details": [] } |  |  |
|  | } |  |  |  |  |  |
| I.   APR SMG: Loading LCR |  |  |  |  |  |  |
| • | Endpoint: | POST /api/v1/mobile/transactions/aprsmg-lcr |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 189   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| • | Description: | Creates a APR SMG – Loading LCR mobile transaction and writes the |  |  |  |  |
|  | mapped values to MasterLoading |  |  |  |  |  |
| • | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "plant": |  | "5700", |  |  |  |
|  | "transactionType": "LCR", |  |  |  |  |  |
|  | "loadingType": 2, |  |  |  |  |  |
|  | "quantity": "<quantity |  |  | where applicable>", |  |  |
|  | "batches": [ |  |  |  |  |  |
|  | "<batch-1>" |  |  |  |  |  |
|  | ], |  |  |  |  |  |
|  | "parameters": { |  |  |  |  |  |
|  | "odNo": "<OD Number>", |  |  |  |  |  |
|  | "odItem": "<OD Item |  |  | Number>", |  |  |
|  | "transId": "<TransID>", |  |  |  |  |  |
|  | "deliverTo": "<Deliver To>", |  |  |  |  |  |
|  | "notaNo": "<Nota No.>" |  |  |  |  |  |
|  | }, |  |  |  |  |  |
|  | "material": "<material-number>", |  |  |  |  |  |
|  | "sloc": | "<sloc>" |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "SMG LCR transaction processed |  |  |  |  |  |
|  | successfully", |  |  |  |  |  |
|  | "data": | { |  |  |  |  |
|  | "docId": "LCR5700-<YYMM>-<HHMM>", |  |  |  |  |  |
|  | "docStatus": "A", |  |  |  |  |  |
|  | "loadingType": 2 |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Error Response (401 Unauthorized): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "status": 400, |  |  |  |  |  |
|  | "error": |  | { "code": "VALIDATION_FAILED", "message": |  |  |  |
|  | "Transaction validation |  |  | failed", "details": [] } |  |  |
|  | } |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 190   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| J.   APR SMG: Packing List |  |  |  |  |  |  |
| • | Endpoint: | POST /api/v1/mobile/transactions/aprsmg-packing-list |  |  |  |  |
| • | Description: | Creates a APR SMG – Packing List mobile transaction and writes the |  |  |  |  |
|  | mapped values to MasterLoading |  |  |  |  |  |
| • | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "plant": |  | "5700", |  |  |  |
|  | "transactionType": "PACK", |  |  |  |  |  |
|  | "loadingType": 5, |  |  |  |  |  |
|  | "quantity": "<quantity |  |  | where applicable>", |  |  |
|  | "batches": [ |  |  |  |  |  |
|  | "<batch-1>" |  |  |  |  |  |
|  | ], |  |  |  |  |  |
|  | "parameters": { |  |  |  |  |  |
|  | "odNo": "<OD Number>", |  |  |  |  |  |
|  | "odItem": "<OD Item |  |  | Number>", |  |  |
|  | "transId": "<TransID>" |  |  |  |  |  |
|  | }, |  |  |  |  |  |
|  | "material": "<material-number>", |  |  |  |  |  |
|  | "sloc": | "<sloc>" |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "SMG Packing List transaction processed |  |  |  |  |  |
|  | successfully", |  |  |  |  |  |
|  | "data": | { |  |  |  |  |
|  | "docId": "PACK5700-<YYMM>-<HHMM>", |  |  |  |  |  |
|  | "docStatus": "A", |  |  |  |  |  |
|  | "loadingType": 5 |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Error Response (401 Unauthorized): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "status": 400, |  |  |  |  |  |
|  | "error": |  | { "code": "VALIDATION_FAILED", "message": |  |  |  |
|  | "Transaction validation |  |  | failed", "details": [] } |  |  |
|  | } |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 191   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| K.   APY: Loading LCR Breakbulk |  |  |  |  |  |  |
| • | Endpoint: | POST /api/v1/mobile/transactions/apy-loading-lcr-breakbulk |  |  |  |  |
| • | Description: | Creates a APY – Loading LCR Breakbulk mobile transaction and writes |  |  |  |  |
|  | the mapped values to MasterLoading |  |  |  |  |  |
| • | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "plant": |  | "5900", |  |  |  |
|  | "transactionType": "LCRC", |  |  |  |  |  |
|  | "loadingType": 3, |  |  |  |  |  |
|  | "quantity": "<quantity |  |  | where applicable>", |  |  |
|  | "batches": [ |  |  |  |  |  |
|  | "<batch-1>" |  |  |  |  |  |
|  | ], |  |  |  |  |  |
|  | "parameters": { |  |  |  |  |  |
|  | "sourceStrg": "<Source Strg Type>", |  |  |  |  |  |
|  | "destStrg": "<Dest. |  |  | Strg Type>", |  |  |
|  | "odNo": "<OD Number>", |  |  |  |  |  |
|  | "odItem": "<OD Item |  |  | Number>", |  |  |
|  | "containerId": "<Container ID>", |  |  |  |  |  |
|  | "containerType": "<Container Type>", |  |  |  |  |  |
|  | "sealNo": "<Seal No>", |  |  |  |  |  |
|  | "transId": "<TransID>" |  |  |  |  |  |
|  | }, |  |  |  |  |  |
|  | "material": "<material-number>", |  |  |  |  |  |
|  | "sloc": | "<sloc>", |  |  |  |  |
|  | "sourceStrg": "<source-storage-type>", |  |  |  |  |  |
|  | "destStrg": "<destination-storage-type>" |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "APY LCR transaction processed |  |  |  |  |  |
|  | successfully", |  |  |  |  |  |
|  | "data": | { |  |  |  |  |
|  | "docId": "LCRC5900-<YYMM>-<HHMM>", |  |  |  |  |  |
|  | "docStatus": "A", |  |  |  |  |  |
|  | "loadingType": 3 |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Error Response (401 Unauthorized): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 192   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "status": 400, |  |  |  |  |  |
|  | "error": |  | { "code": "VALIDATION_FAILED", "message": |  |  |  |
|  | "Transaction validation |  |  | failed", "details": [] } |  |  |
|  | } |  |  |  |  |  |
| L.   APY Loading LCR Container |  |  |  |  |  |  |
| • | Endpoint: | POST /api/v1/mobile/transactions/apy-loading-lcr-container |  |  |  |  |
| • | Description: | Creates a APY – Loading LCR Container mobile transaction and writes |  |  |  |  |
|  | the mapped values to MasterLoading |  |  |  |  |  |
| • | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "plant": |  | "5900", |  |  |  |
|  | "transactionType": "LCRC", |  |  |  |  |  |
|  | "loadingType": 3, |  |  |  |  |  |
|  | "quantity": "<quantity |  |  | where applicable>", |  |  |
|  | "batches": [ |  |  |  |  |  |
|  | "<batch-1>" |  |  |  |  |  |
|  | ], |  |  |  |  |  |
|  | "parameters": { |  |  |  |  |  |
|  | "sourceStrg": "<Source Strg Type>", |  |  |  |  |  |
|  | "destStrg": "<Dest. |  |  | Strg Type>", |  |  |
|  | "odNo": "<OD Number>", |  |  |  |  |  |
|  | "odItem": "<OD Item |  |  | Number>", |  |  |
|  | "containerId": "<Container ID>", |  |  |  |  |  |
|  | "containerType": "<Container Type>", |  |  |  |  |  |
|  | "sealNo": "<Seal No>", |  |  |  |  |  |
|  | "transId": "<TransID>" |  |  |  |  |  |
|  | }, |  |  |  |  |  |
|  | "material": "<material-number>", |  |  |  |  |  |
|  | "sloc": | "<sloc>", |  |  |  |  |
|  | "sourceStrg": "<source-storage-type>", |  |  |  |  |  |
|  | "destStrg": "<destination-storage-type>" |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "APY LCR transaction processed |  |  |  |  |  |
|  | successfully", |  |  |  |  |  |
|  | "data": | { |  |  |  |  |
|  | "docId": "LCRC5900-<YYMM>-<HHMM>", |  |  |  |  |  |
|  | "docStatus": "A", |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 193   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "loadingType": 3 |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Error Response (401 Unauthorized): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "status": 400, |  |  |  |  |  |
|  | "error": |  | { "code": "VALIDATION_FAILED", "message": |  |  |  |
|  | "Transaction validation |  |  | failed", "details": [] } |  |  |
|  | } |  |  |  |  |  |
| M.   Bin To Bin |  |  |  |  |  |  |
| • | Endpoint: | POST /api/v1/mobile/transactions/bin-to-bin |  |  |  |  |
| • | Description: | Creates a Bin To Bin mobile transaction and writes the mapped values |  |  |  |  |
|  | to MasterLoading |  |  |  |  |  |
| • | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "plant": |  | "<plant>", |  |  |  |
|  | "transactionType": "TP", |  |  |  |  |  |
|  | "loadingType": 7, |  |  |  |  |  |
|  | "quantity": "<quantity |  |  | where applicable>", |  |  |
|  | "batches": [ |  |  |  |  |  |
|  | "<batch-1>" |  |  |  |  |  |
|  | ], |  |  |  |  |  |
|  | "parameters": {}, |  |  |  |  |  |
|  | "material": "<material-number>", |  |  |  |  |  |
|  | "sloc": | "<sloc>", |  |  |  |  |
|  | "sourceStrg": "<source-storage-type>" |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Bin to Bin |  |  | transaction | processed |  |
|  | successfully", |  |  |  |  |  |
|  | "data": | { |  |  |  |  |
|  | "docId": "TP<plant>-<YYMM>-<HHMM>", |  |  |  |  |  |
|  | "docStatus": "A", |  |  |  |  |  |
|  | "loadingType": 7 |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Error Response (401 Unauthorized): |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 194   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "status": 400, |  |  |  |  |  |
|  | "error": |  | { "code": "VALIDATION_FAILED", "message": |  |  |  |
|  | "Transaction validation |  |  | failed", "details": [] } |  |  |
|  | } |  |  |  |  |  |
| N.   Intercompany |  |  |  |  |  |  |
| • | Endpoint: | POST /api/v1/mobile/transactions/intercompany |  |  |  |  |
| • | Description: | Creates a Intercompany mobile transaction and writes the mapped |  |  |  |  |
|  | values to MasterLoading |  |  |  |  |  |
| • | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "plant": |  | "5100", |  |  |  |
|  | "transactionType": "INT", |  |  |  |  |  |
|  | "loadingType": 6, |  |  |  |  |  |
|  | "quantity": "<quantity |  |  | where applicable>", |  |  |
|  | "batches": [ |  |  |  |  |  |
|  | "<batch-1>" |  |  |  |  |  |
|  | ], |  |  |  |  |  |
|  | "parameters": { |  |  |  |  |  |
|  | "odNo": "<OD Number>", |  |  |  |  |  |
|  | "odItem": "<OD Item>", |  |  |  |  |  |
|  | "transId": "<Trans |  |  | ID>", |  |  |
|  | "deliverTo": "<Deliver To>", |  |  |  |  |  |
|  | "notaNo": "<Nota No>", |  |  |  |  |  |
|  | "specialGrade": "<Special Grade>", |  |  |  |  |  |
|  | "destPlant": "<Dest. Plant>" |  |  |  |  |  |
|  | }, |  |  |  |  |  |
|  | "material": "<material-number>", |  |  |  |  |  |
|  | "sloc": | "<sloc>", |  |  |  |  |
|  | "sourceStrg": "<source-storage-type>" |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "Intercompany transaction processed |  |  |  |  |  |
|  | successfully", |  |  |  |  |  |
|  | "data": | { |  |  |  |  |
|  | "docId": "INT5100-<YYMM>-<HHMM>", |  |  |  |  |  |
|  | "docStatus": "A", |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 195   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "loadingType": 6 |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Error Response (401 Unauthorized): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "status": 400, |  |  |  |  |  |
|  | "error": |  | { "code": "VALIDATION_FAILED", "message": |  |  |  |
|  | "Transaction validation |  |  | failed", "details": [] } |  |  |
|  | } |  |  |  |  |  |
| O.   IHP Receive |  |  |  |  |  |  |
| • | Endpoint: | POST /api/v1/mobile/transactions/ihp-receive |  |  |  |  |
| • | Description: | Creates a IHP Receive mobile transaction and writes the mapped |  |  |  |  |
|  | values to MasterLoading |  |  |  |  |  |
| • | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "plant": |  | "5200", |  |  |  |
|  | "transactionType": "SR", |  |  |  |  |  |
|  | "loadingType": 8, |  |  |  |  |  |
|  | "quantity": "<quantity |  |  | where applicable>", |  |  |
|  | "batches": [ |  |  |  |  |  |
|  | "<batch-1>" |  |  |  |  |  |
|  | ], |  |  |  |  |  |
|  | "parameters": {} |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "IHP Receive transaction |  |  |  | processed |  |
|  | successfully", |  |  |  |  |  |
|  | "data": | { |  |  |  |  |
|  | "docId": "SR5200-<YYMM>-<HHMM>", |  |  |  |  |  |
|  | "docStatus": "A", |  |  |  |  |  |
|  | "loadingType": 8 |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Error Response (401 Unauthorized): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "status": 400, |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 196   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
|  | "error": |  | { "code": "VALIDATION_FAILED", "message": |  |  |  |
|  | "Transaction validation |  |  | failed", "details": [] } |  |  |
|  | } |  |  |  |  |  |
| P.   IHP Surat Jalan |  |  |  |  |  |  |
| • | Endpoint: | POST /api/v1/mobile/transactions/ihp-surat-jalan |  |  |  |  |
| • | Description: | Creates a IHP Surat Jalan mobile transaction and writes the mapped |  |  |  |  |
|  | values to MasterLoading |  |  |  |  |  |
| • | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "plant": |  | "5200", |  |  |  |
|  | "transactionType": "SJ", |  |  |  |  |  |
|  | "loadingType": 9, |  |  |  |  |  |
|  | "quantity": "<quantity |  |  | where applicable>", |  |  |
|  | "batches": [ |  |  |  |  |  |
|  | "<batch-1>" |  |  |  |  |  |
|  | ], |  |  |  |  |  |
|  | "parameters": {}, |  |  |  |  |  |
|  | "sourceStrg": "<source-storage-type>", |  |  |  |  |  |
|  | "destStrg": "<destination-storage-type>" |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "IHP Surat |  |  | Jalan transaction processed |  |  |
|  | successfully", |  |  |  |  |  |
|  | "data": | { |  |  |  |  |
|  | "docId": "SJ5200-<YYMM>-<HHMM>", |  |  |  |  |  |
|  | "docStatus": "A", |  |  |  |  |  |
|  | "loadingType": 9 |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Error Response (401 Unauthorized): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "status": 400, |  |  |  |  |  |
|  | "error": |  | { "code": "VALIDATION_FAILED", "message": |  |  |  |
|  | "Transaction validation |  |  | failed", "details": [] } |  |  |
|  | } |  |  |  |  |  |

---

|  |  | APRIL DIGITAL IT |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
|  |  | Product Requirement Document |  |  |  |  |
|  |  | SAP HANA Contigency |  |  |  |  |
| Revision No.: | 1.0 |  | Date:   10 | / 8 /2026 | Page | 197   of   197 |
| Prepared by: | Mukhlis |  | Reviewed by: | Imran | Approved by: | Freddy |
|  |  |  |  |  | Wijaya |  |
|  |  |  |  |  |  | Internal |
| Q.   IHP Stock Transfer |  |  |  |  |  |  |
| • | Endpoint: | POST /api/v1/mobile/transactions/ihp-stock-transfer |  |  |  |  |
| • | Description: | Creates a IHP Stock Transfer mobile transaction and writes the |  |  |  |  |
|  | mapped values to MasterLoading |  |  |  |  |  |
| • | Request Payload (JSON): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "plant": |  | "5200", |  |  |  |
|  | "transactionType": "TP", |  |  |  |  |  |
|  | "loadingType": 7, |  |  |  |  |  |
|  | "quantity": "<quantity |  |  | where applicable>", |  |  |
|  | "batches": [ |  |  |  |  |  |
|  | "<batch-1>" |  |  |  |  |  |
|  | ], |  |  |  |  |  |
|  | "parameters": {}, |  |  |  |  |  |
|  | "sloc": | "<sloc>", |  |  |  |  |
|  | "sourceStrg": "<source-storage-type>", |  |  |  |  |  |
|  | "destStrg": "<destination-storage-type>" |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Success Response (200 OK): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": true, |  |  |  |  |  |
|  | "status": 200, |  |  |  |  |  |
|  | "message": "IHP Stock |  |  | Transfer transaction processed |  |  |
|  | successfully", |  |  |  |  |  |
|  | "data": | { |  |  |  |  |
|  | "docId": "TP5200-<YYMM>-<HHMM>", |  |  |  |  |  |
|  | "docStatus": "A", |  |  |  |  |  |
|  | "loadingType": 7 |  |  |  |  |  |
|  | } |  |  |  |  |  |
|  | } |  |  |  |  |  |
| • | Error Response (401 Unauthorized): |  |  |  |  |  |
|  | { |  |  |  |  |  |
|  | "success": false, |  |  |  |  |  |
|  | "status": 400, |  |  |  |  |  |
|  | "error": |  | { "code": "VALIDATION_FAILED", "message": |  |  |  |
|  | "Transaction validation |  |  | failed", "details": [] } |  |  |
|  | } |  |  |  |  |  |