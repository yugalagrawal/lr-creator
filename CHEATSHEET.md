# LR Creator — Cheatsheet

React + Vite + Tailwind app for creating, previewing, saving and printing Lorry Receipts (LRs) for the LetsTransport ops team. Print target: half-A4 (148mm wide).

## Dev
```
npm run dev        # runs on port 5177
```

## File map
```
src/
  App.jsx                  # shell — 3 views: list / create / preview
  components/
    LRForm.jsx             # form with Field + MultiSelect components
    LRPreview.jsx          # print-faithful LR layout (tables, mm sizing)
    LRList.jsx             # list view with Edit/Preview/Delete per row
  data/
    defaultLR.js           # field schema + calcFreightTotals() + numberToWords()
  hooks/
    useLRStore.js          # localStorage CRUD (key: lr_creator_records)
  index.css                # Tailwind + .lr-print-sheet + @media print
```

## Form sections
1. **LR Details** — LR#, Copy Type, Date, Issuing Office (addr/state/GSTIN/mobile), Delivery Office (addr/state/GSTIN/mobile), From, To, Vehicle No., Segment, Risk Type, Load Type (multi-select), Expected Delivery Date, Booking Basis
2. **Consignor** — Name, Address, State, GSTIN, PinCode, Mobile, Phone, Email, PAN, Code
3. **Consignee** — same fields
4. **Shipment** — Pkgs, Packing, Private Mark, Declared Value, Invoice No., Description, Product Code, Actual Wt, Charged Wt, Volume L/B/H (auto-CFT), E-way Bill, Valid Upto, Insurance Company, Policy No.
5. **Freight** — 10 line items + GST% → auto Sub Total / GST / Grand Total / Amount in Words

## Preview structure
**Header row:** Company (letstransport + Diptab Ventures) | FROM | TO | Vehicle No. | LORRY COPY block | LR No. + Date
**Row 2:** Address of Issuing Office + State/GSTIN/Mobile | Address of Delivery Office + State/GSTIN/Mobile
**Body (left 60%):** Consignor/Consignee shared-label table → Shipment rows → Insurance row → Declaration + Consignor Sig | Expected Delivery | Consignee Acknowledgment
**Body (right 40% sidebar):** Segment | Load Type | Risk | Particulars → totals → Booking Basis → Signatures

## Key design decisions
- `loadType` is `string[]` (multi-select); `segment` is a single string
- `copyType` options: Lorry Copy, Consignor Copy, Consignee Copy, File Copy
- LR Number = CNS No. (same thing, no separate CNS field)
- Vehicle No. auto-repeats in the Insurance row
- Print: `@media print` hides everything except `#lr-preview`
- Sample data (5 records) lives in localStorage — re-seed via `src/data/sampleSeed` or browser console if wiped

## What's built ✓
- [x] Create / Edit form
- [x] Live preview panel (side-by-side)
- [x] Full preview + print
- [x] Save Draft / Finalize
- [x] List view with badges, route, company names
- [x] localStorage persistence
- [x] Auto freight totals + GST + amount in words

## What's next (ideas)
- [ ] Search / filter on list view
- [ ] PDF download (jsPDF or html2canvas)
- [ ] Duplicate LR
- [ ] Auto-increment LR number
