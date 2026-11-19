# Mockup Mobile – Spec Extract (APRIL Contingency Warehouse System)

> Source: "PRD SAP HANA Contigency V1.2.docx", Section 2 "UI/UX Wireframe", Part B "Mockup Mobile".
> Target: mobile app on a dedicated Android hardware scanner. Barcode scanning via the scanner.
> Scope of this file: B.1 Login → B.2 Home → B.3 PULP (3.1 Loading IWI, 3.2 Loading LCR Breakbulk, 3.3 Loading LCR Container).
> Screenshots are NOT included. Re-attach them if visuals are needed.

---

## Global Conventions
- DB names used: `MasterUser` (WHCode, WHLoc, Loading), `MasterLoading`, `FGInventory`, `SpecialGrade`.
- Audit fields (UpdUser, UpdDate, UpdTime) = current user, current date, current time.
- `DocStatus` = `A` on all loading documents.
- `LoadingType`: 1 = IWI, 2 = LCR BreakBulk, 3 = LCR Container (4 = Sodium, 5 = Packing List are in the web spec).
- Document ID format: `<prefix><Plant>` with prefix `IWI`, `LCR`, `LCRC`. Plant is 5100, 5103 or 5120.
- Pattern for all 3 loading screens: header with back navigation → form fields → batch list ("Scanned Barcode" table) → Save/Cancel confirmation popup → posting → success message.

---

## B.1 Login Page

### Overview
The Login Screen (Sign In) is the main authentication gateway. It ensures only authorized users can access the transaction and reporting modules.

### Visual Layout
- **Card Container:** centered modal/card on screen.
- **Header Section:**
  - Title: SAP Login Logo
  - Subtitle: "Sign in to continue" (muted gray)
- **Input Controls:**
  1. **Username Input**
     - Label: `USERNAME / ID`
     - Placeholder: `Username`
  2. **Password Input**
     - Label: `PASSWORD`
     - Placeholder: `••••••••••••`
     - Right action icon: show/hide password toggle (eye-icon / eye-off-icon)
- **Action Controls:** Primary button **Login**

### Field Specification & Validation Rules

| Field Name | Component Type | Mandatory | Data Type | Min/Max Length | Validations & Error Messages |
|---|---|---|---|---|---|
| Username | Text Field | YES | String | 3–30 chars | Trigger: On Blur / On Submit. Cannot be empty. Inline error: "Username is required" |
| Password | Password Field | YES | String | 6–50 chars | Trigger: On Blur / On Submit. Cannot be empty. Inline error: "Password is required" |

---

## B.2 Home Page

### Overview
First page shown after successful login. The user selects the transaction category to perform. Each selection opens the corresponding module.

### Visual Layout
- **Card Container:** centered modal/card on screen.
- **Header Section:**
  - Title: `Homepage`
  - Subtitle: "Click to continue" (position: bottom of the card container; color: muted gray)
- **Action Controls (Buttons):** Pulp, APR, APR SMG, APY, BIN TO BIN, IHP
- Each button opens its module. Module details are in later sections of the PRD.

---

## B.3 PULP: Loading IWI, Loading LCR Breakbulk, Loading LCR Container

**Visibility rule:** these 3 menus are only visible/applicable to an online user with
`MasterUser.WHCode = 'A01'` **and** `MasterUser.Loading = 'X'`.

---

### B.3.1 PULP: Loading IWI

#### A. Overview
Lets authorized users record and post pulp loading transactions by scanning batch numbers and entering the required loading information.
- All input fields are mandatory.
- The user scans batches until the number scanned equals the specified Quantity.
- Once the quantity is reached, the app prompts the user to **Save** or **Cancel**.
- On successful posting: the transaction is inserted into `MasterLoading`, and the batch statuses in `FGInventory` are updated to `Loaded`.

#### B. Visual Layout
- **Header:** Title `Loading IWI`; navigation `< Pulp/Loading IWI`

#### C. Form Fields

| Field Name | Component Type | Mandatory | Default Value / Entries | Validations & Error Messages |
|---|---|---|---|---|
| WH Code | Dropdown list | Yes | From `MasterUser.WHCode` | Auto-populated from the logged-in user's warehouse code |
| WH Location | Dropdown list | Yes | From `MasterUser.WHLoc` | Auto-populated from the logged-in user's warehouse location |
| Plant | Dropdown | Yes | 5100, 5103, 5120 | Must select one of the predefined plants |
| SLoc | Text field | Yes | e.g. 1201 | Prepopulated with default 1201 |
| Trans ID | Text field (String) | Yes | User input (truck number) | User must enter the truck number |
| Quantity | Numeric input | Yes | User input | Required number of batches to scan. Scanning continues until scanned total = Quantity |
| Material Number | Text field (String) | Yes | User input | Material must exist in FGInventory |
| Special Grade | Dropdown | Yes | Entries from `SpecialGrade` table | Must select a predefined special grade |
| Source Storage Type | Dropdown | Yes | MKW, MKC, PFW, PFC | Must select a predefined source storage type |
| Destination Storage Type | Dropdown | Yes | MKW, MKC, PFW, PFC | Must select a predefined storage type (source text says "source" – see Open Questions) |
| Printer | Dropdown | Yes | KC19, KC21, KC24 | Must select a predefined printer |
| Batch | Barcode scanning input | Yes | Scanned barcode value | Validated against FGInventory using WHCode, Plant, SLoc, Material, SpecialGrade, Status = blank. Not found → "Batch not in inventory". Valid batches are added to the batch list |

#### Mapping Table (to MasterLoading)
- `WHCode` ← `MasterUser.WHCode`; `WHLoc` ← `MasterUser.WHLoc`.
- `Plant, Sloc, SourceStrg, DestStrg, Material, Batch, TransID, Quantity, SpecialGrade, Printer` ← their respective form parameters.
- `DocID` = IWI document naming standard: `IWI` prefix + Plant code (5100 / 5103 / 5120).
- `DocStatus` = `A`; `LoadingType` = `1`.
- `UpdUser, UpdDate, UpdTime` ← current user, date, time.

#### D. Batch List and Transaction Actions
**Scanned Barcode table**

| Column | Description |
|---|---|
| Number | Descending number |
| Batch | Batch number successfully scanned |

**Batch scanning behaviour**
- The user scans the batch barcode.
- The app validates the batch against FGInventory (WHCode, Plant, SLoc, Material, SpecialGrade, Status = blank).
- Not found → error "Batch not in inventory".
- Valid → added to the Scanned Barcode table.

#### E. Field Specification & Validation Rules
1. **User Access:** visible only to online users with `MasterUser.WHCode = 'A01'` and `MasterUser.Loading = 'X'`.
2. **Material Number Validation:** validate against `FGInventory.Material`, `FGInventory.WHCode`, `FGInventory.Plant`. Not found → **"Material not found"**.
3. **Batch Validation:** check against FGInventory by WHCode, Plant, SLoc, Material, SpecialGrade, Status = blank. Found → add to the batch list.
4. **Transaction Posting:** when the scan succeeds and the total quantity is reached, show a confirmation prompt with **Save** and **Cancel**.
   If **Save**:
   - a. Insert the transaction into `MasterLoading`.
   - b. Update the status of all scanned batches in FGInventory to `Loaded`.
   - c. Set `FGInventory.LastDocID = MasterLoading.DocId` for the corresponding batches, using these conditions:

   | Field | Condition |
   |---|---|
   | FGInventory.WHCode | = MasterUser.WHCode |
   | FGInventory.Plant | = transaction Plant |
   | FGInventory.SLoc | = transaction SLoc |
   | FGInventory.Material | = transaction Material Number |
   | FGInventory.SLoc *(as written in source)* | Is included in the scanned batch list (Parameter.Batch) |

   - Success message: **"IWI successfully posted. IWI# " + MasterLoading.DocId**

---

### B.3.2 PULP: Loading LCR Breakbulk

#### A. Overview
Lets users record loading transactions by entering the required information and scanning batch barcodes. The system validates Material Number and scanned batches against FGInventory. Valid batches are listed until the scanned quantity meets the required quantity. On confirmation, the transaction is saved to `MasterLoading` and the batch statuses in FGInventory are updated to `Loaded`.

#### B. Visual Layout
- **Header:** Title `Loading LCR Breakbulk`; navigation `< Pulp/Loading LCR Breakbulk`

#### Form Fields

| Field Name | Component Type | Mandatory | Default Value / Entries | Validations & Error Messages |
|---|---|---|---|---|
| WH Code | Dropdown list | Yes | From `MasterUser.WHCode` | Auto-populated from logged-in user's warehouse code |
| WH Location | Dropdown list | Yes | Source says `MasterUser.WHCode` (likely `WHLoc`) | Auto-populated from logged-in user's warehouse location |
| Plant | Dropdown | Yes | 5100, 5103, 5120 | Must select a predefined plant |
| SLoc | Text field | Yes | e.g. 1201 | Prepopulated with default 1201 |
| Trans ID | Text field (String) | Yes | User input (truck number) | Must enter the truck number |
| Deliver To | Text field (String) | Yes | Free text | Must enter the delivery destination or recipient |
| Source Storage Type | Dropdown | Yes | MKW, MKC, PFW, PFC | Must select a predefined source storage type |
| Special Grade | Dropdown | Yes | From `SpecialGrade` table | Must select a predefined special grade |
| OD Number | Numeric input | Yes | User input | Numeric value |
| OD Item Number | Numeric input | Yes | User input | Numeric value |
| Quantity | Numeric input | Yes | User input | Required number of batches to scan |
| Nota No | Text field | Yes | Free text | Must enter the nota number |
| Material Number | Text field (String) | Yes | User input | Validated against `FGInventory.Material`, `.WHCode`, `.Plant`. Not found → "Material not found" |
| Batch | Barcode scanning input | Yes | Scanned barcode value | Validated against FGInventory (WHCode, Plant, SLoc, Material, SpecialGrade, Status = blank). Not found → "Batch not in inventory" |

#### Mapping Table (to MasterLoading)
- `WHCode`, `WHLoc` ← `MasterUser.WHCode`, `MasterUser.WHLoc`.
- `Plant, Sloc, SourceStrg, Material, ODNo, ODItem, TransID, DeliverTo, NotaNo, Quantity, SpecialGrade, Printer` ← corresponding parameter values.
- `DocID` = `LCR` prefix + Plant code (5100 / 5103 / 5120).
- `DocStatus` = `A`; `LoadingType` = `2`.
- Audit fields = current user, date, time.

#### C. Scanned Barcode and Transaction Actions
**Scanned Barcode table**

| Column | Description |
|---|---|
| Number | Descending number |
| Batch | Batch number successfully scanned |

**Batch scanning behaviour**
- The user scans the batch barcode using the scanning input.
- Validate against FGInventory using the criteria in the Batch Validation rule below (source says "Section C").
- Not found → "Batch not in inventory".
- Valid → add to the Scanned Barcode table.
- Continue until total scanned quantity reaches the specified Quantity.

#### D. Field Specification & Validation Rules
1. **Material Number Validation:** against `FGInventory.Material`, `.WHCode`, `.Plant`. Not found → **"Material not found"**.
2. **Batch Validation:** against FGInventory by WHCode, Plant, SLoc, Material, SpecialGrade, Status = blank. Not found → **"Batch not in inventory"**. Valid → add to the table. Continue until scanned quantity = Quantity.
3. **Transaction Posting:** when scanned quantity reaches Quantity, show a confirmation popup with **Save** and **Cancel**.
   If **Save**:
   1. Insert the transaction into `MasterLoading`.
   2. Update FGInventory: `Status = 'Loaded'`, `LastDocID = MasterLoading.DocId`, for all scanned batches matching:

   | Field | Condition |
   |---|---|
   | FGInventory.WHCode | = MasterUser.WHCode |
   | FGInventory.Plant | = transaction Parameter.Plant |
   | FGInventory.SLoc | = transaction Parameter.SLoc |
   | FGInventory.Material | = Parameter.MaterialNumber |
   | FGInventory.SLoc *(as written in source)* | Is included in the scanned batch list (Parameter.Batch) |

   3. Success message: **"LCR Breakbulk successfully posted. LCR Breakbulk# " + MasterLoading.DocId**

---

### B.3.3 PULP: Loading LCR Container

#### A. Overview
Lets users record loading transactions using batch inventory from a previously processed IWI transaction. The system validates IWI No. and Material Number against FGInventory and retrieves the related batch list for display. On confirmation, the transaction is saved to `MasterLoading` and the corresponding `FGInventory.LastDocID` is updated with the generated `MasterLoading.DocID`. A success message with the generated LCR Container document number is shown after posting.

#### B. Visual Layout
- **Header:** Title `Loading LCR Container`; navigation `< Pulp/Loading LCR Container`

#### Form Fields

| Field Name | Component Type | Mandatory | Default Value / Entries | Validations & Error Messages |
|---|---|---|---|---|
| WH Code | Dropdown list | Yes | From `MasterUser.WHCode` | Auto-populated from logged-in user's warehouse code |
| WH Location | Dropdown list | Yes | Source says `MasterUser.WHCode` (likely `WHLoc`) | Auto-populated from logged-in user's warehouse location |
| Plant | Dropdown | Yes | 5100, 5103, 5120 | Must select a predefined plant |
| SLoc | Numeric field | Yes | e.g. 1201 | Prepopulated with default 1201 |
| Port Id | Dropdown | Yes | `IDKRC` = Kerinci; `IDFTG` = Futong | Must select a predefined port |
| Trans ID | Text field (String) | Yes | User input (truck number) | Must enter the truck number |
| Container ID | Numeric field | Yes | User input (container number) | Must enter the container number |
| Container Type | Dropdown | Yes | `999999920` = 20FT; `999999940` = 40FT | Must select a predefined container type |
| Seal No | Text field | Yes | Free text | Must enter the container seal number |
| Deliver To | Text field (String) | Yes | Free text | Must enter the delivery destination or recipient |
| Source Storage Type | Dropdown | Yes | MKW, MKC, PFW, PFC | Must select a predefined source storage type |
| IWI No | Numeric field | Yes | User input | Validated against `FGInventory.LastDocID` using warehouse, plant, storage location, source storage type, and Status = 'Loaded'. No match → **"IWI No. not valid"** |
| OD Number | Numeric input | Yes | User input | Numeric value |
| OD Item Number | Numeric input | Yes | User input | Numeric value |
| Material Number | Text field (String) | Yes | User input | Validated against `FGInventory.Material`, `.WHCode`, `.Plant`. Not found → "Material not found" |
| Batch | Barcode scanning input | Yes | Scanned barcode value | Validated against FGInventory (WHCode, Plant, SLoc, Material, SpecialGrade, Status = blank). Not found → "Batch not in inventory" |

#### Mapping Table (to MasterLoading)
- `WHCode`, `WHLoc` ← `MasterUser`.
- `Plant, Sloc, SourceStrg, Material, OriginalIWI, PortID, ODNo, ODItem, ContainerId, ContainerType, SealNo, TransID, DeliverTo, Quantity` ← corresponding parameter values.
- `Batch` ← `FGInventory.Batch`.
- `NotaNo` ← `FGInventory.Stock`.
- `SpecialGrade` ← `FGInventory.SpecialGrade`.
- `DocID` = `LCRC` prefix + Plant code (5100 / 5103 / 5120).
- `DocStatus` = `A`; `LoadingType` = `3`.
- Audit fields = current user, date, time.

#### C. Scanned Barcode and Transaction Actions
**Scanned Barcode table**

| Column | Description |
|---|---|
| Number | Descending number |
| Batch | Batch number (source D.3 also mentions a Quantity column) |

**Batch retrieval behaviour (not scanned one by one)**
- Retrieve the batch list from FGInventory where `FGInventory.LastDocID = Parameter.IWI No.`
- Display the retrieved batches in the Scanned Barcode table.

#### D. Field Specification & Validation Rules
1. **IWI No. Validation** – validate against FGInventory:
   - `WHCode = MasterUser.WHCode`
   - `Plant = Parameter.Plant`
   - `SLoc = Parameter.SLoc`
   - `StrgType = Parameter.Source Strg Type`
   - `LastDocID = Parameter.IWI No`
   - `Status = 'Loaded'`
   - No match → **"IWI No. not valid"**
2. **Material Number Validation** – validate against FGInventory:
   - `WHCode = MasterUser.WHCode`
   - `Plant = Parameter.Plant`
   - `SLoc = Parameter.SLoc`
   - `StrgType = Parameter.Source Strg Type`
   - `LastDocID = Parameter.IWI No`
   - `Material = Parameter.Material Number`
   - No match → **"Material not Valid"**
3. **Batch List Retrieval:** get batches where `FGInventory.LastDocID = Parameter.IWI No`. Display them in the Scanned Barcode table with Batch and Quantity columns.
4. **Transaction Posting:** when the user selects **Save** in the confirmation popup:
   1. Insert the transaction into `MasterLoading`.
   2. Update `FGInventory.LastDocID = MasterLoading.DocId` for records where:
      - `WHCode = MasterUser.WHCode`
      - `Plant = Parameter.Plant`
      - `SLoc = Parameter.SLoc`
      - `Material = Parameter.Material Number`
      - `LastDocID = Parameter.IWI No`
   3. Success message: **"LCR Container successfully posted. LCR Container# " + MasterLoading.DocId**

---

## Open Questions / Inconsistencies in the Source (to confirm before building)
1. **WH Location default (3.2, 3.3):** says `MasterUser.WHCode`. Probably should be `MasterUser.WHLoc` (3.1 uses WHLoc).
2. **IWI "Destination Storage Type" (3.1):** validation text says "predefined *source* storage types". It is probably a copy-paste slip.
3. **FGInventory.SLoc "is included in the scanned batch list" (3.1, 3.2):** this condition should almost certainly be `FGInventory.Batch`, not `SLoc`.
4. **Printer (3.2):** the mapping lists `Printer`, but the form has no Printer field.
5. **3.2 section reference:** "criteria specified in Section C" should point to the Batch Validation rule in Section D.
6. **3.3 Batch field vs behaviour:** the form has a barcode scan input with "Batch not in inventory" validation, but the behaviour says the batch list is auto-retrieved from the IWI No. Clarify whether scanning is still needed in LCR Container.
7. **3.3 Scanned Barcode columns:** the table structure says Number + Batch, but D.3 says Batch + Quantity.
8. **3.3 error messages:** Material validation says "Material not Valid" in D.2 but "Material not found" in the form table.
9. **3.3 Container ID / SLoc:** both are typed "Numeric field". Confirm whether container IDs and SLoc can contain leading zeros or letters.
10. **3.3 `NotaNo` ← `FGInventory.Stock`:** the mapping looks odd and needs confirming.
11. **Quantity semantics:** in 3.1 and 3.2, "Quantity" means the number of batches to scan, not a weight or volume.
12. **IWI posting prompt wording:** "When the gun success scanned the barcode, and the total quantity already reached…" is unclear. It likely means the prompt appears on the last successful scan.