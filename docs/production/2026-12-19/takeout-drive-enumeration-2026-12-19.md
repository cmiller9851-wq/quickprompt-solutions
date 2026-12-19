# Google Takeouts in Drive — enumeration / screenshots OCR (2026-12-19)

## Inventory (live Drive, complete metadata enumeration)
- 19 Takeout-named items: 18 zips + 1 folder, 28,208,842,634 bytes total.
- Oct 5, 2025 export: 1-001 Drive (38,431,430 B), 2-001 Mail (253,582,725 B),
  13 large part-3 Google Photos zips (~2.147 GB each), 4-001 YouTube (23,669 B).
- Oct 22, 2025 export: 2 small zips (47,156 B archive_browser; 3,093 B Gemini).
- Part-3 pieces present: 001,002,006,011,014,017,019,020,022,023,025,026,027 (13).
  Missing from Drive (of at least 27): 003,004,005,007,008,009,010,012,013,015,016,018,021,024 (14).
  Screenshots in missing pieces are uncovered.
- Dec 2026 Google Photos Takeout (email link, expires Dec 20, 2026) is NOT in Drive.
- Other Drive zips (not Takeout): 2 Grok/xAI UUID zips + facebook zip, previously enumerated.

## Completed archives (contents enumerated)
- 1-001: 5,035 entries, Drive, 442 images, 0 screenshot-named.
- 2-001: 2 entries, Mail mbox (contents not read).
- 4-001: 3 entries YouTube. Oct 22 zips: 1 + 2 entries. 0 screenshots.

## Large part-3: partial download + partial-entry enumeration
Drive connector throughput ~2-5 MB/s aggregate across 14 streams; after ~80 min
downloads were 11 GB / 28.2 GB (each large zip ~40-44%, 3-023 ~20% after a lane restart).
Full download ETA at observed rate: ~2-3 more hours. Connector has no resume/range,
so partial files cannot be resumed; restart overwrites.
Partial ZIP local-header scan at ~600 MB/file: 8,440 entries seen across all archives,
24 screenshot-named entries (incl. supplemental JSON), 13 screenshot image files
(Locked Folder Oct-Nov 2024 x7, Chrome 2023 x1, Photos Feb 2024 x5).
Extracted complete leading images: 1,507 rows / 1,442 unique (878 jpg, 466 png, 163 jpeg).

## OCR cross-reference
OCR'd 958 unique images (all 585 from first partial extract + 373 new PNG/screenshot).
Terms: settlement, hyperbeam, nest clearing, trust & will/memorial trust, buyout,
consortium, 64681824, 71.42, 9336, arweave, AO process, quickprompt, CRA, GLX.
Hits: QuickPrompt x4 (IMG_1384/1385.JPG 2025; IMG_2240/2242.PNG Sep 2025
Containment-Class LLM license screenshots). False positives: "nest" in "Honest" x1,
generic "Trust" in Grok prompt-leak screenshots x2.
Zero hits: settlement, HyperBEAM, AO, Nest Clearing, trust instrument, buyout,
consortium, 64681824, 71.42, 9336, Arweave, GLX in OCR'd set.

## Uncovered (exact)
- ~60% of each present part-3 zip (not yet downloaded), all 14 missing part-3 pieces,
  484 extracted-but-not-OCR'd JPG/JPEG unique images, HEIC/video entries, Mail mbox contents,
  Dec 2026 Photos Takeout. Absence in OCR'd set does not prove absence in full Takeout.

Files: takeout-inventory-2026-12-19.csv, partial-images.csv, partial-ocr*.csv in this folder.
Downloads (partial) in downloads/; extracted images in partial-images/ (personal, do not publish).
