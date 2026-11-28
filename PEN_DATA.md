# Pen data: where the physics numbers come from

All values are for a **capped** pen, as it lies on the desk in a pen fight.
Confidence: **High** = a manufacturer or single-pen spec; **Med** = a retailer listing, or several listings that agree; **Low** = worked out from pack weights, or my estimate.

| Preset | Weight | Length | Thickness | Source | Confidence |
|---|---|---|---|---|---|
| Use-and-throw (BIC-Cristal-type, hex) | 5.8 g | 14.7 cm | 8.3 mm | BIC's own [Cristal press kit](https://mediabic.bic.com/image/upload/v1758021347/Press_kit_BIC_Cristal_75_ans_EN_6d77fc7443.pdf) (5.8 g); [datasheet](https://www.loveoffice.it/wp-content/uploads/schede-tecniche/138530/2868456.pdf) (147 mm × 8.3 mm) | High |
| Blue 045 (Reynolds-type) | 6.5 g | 14.3 cm | 9 mm | No single-pen spec found. Pack listings: [10-pack ≈ 70 g](https://www.bigbasket.com/pd/40010778/reynolds-ball-pen-045-fine-carbure-blue-10-pcs/), [25-pack jar 200 g](https://www.amazon.in/Reynolds-CARBURE-Lightweight-Comfortable-Stationery/dp/B09YY8PVFL), both including packaging | Low |
| Grip King (Cello Gripper-type) | 8 g | 14.8 cm | 10 mm | Retailer listing ≈ 8 g, 15.3 cm ([desertcart](https://www.desertcart.us/products/97231882-cello-gripper-ball-pen-25-pens-jar-blue.md)) | Med |
| Natraj-type HB pencil (hex) | 4.5 g | 17.5 cm | 7 mm | HB pencil specs: [Faber-Castell 4.2 g, 175 mm](https://www.officeworks.com.au/shop/officeworks/p/faber-castell-grip-2001-pencil-hb-fa11317hb), [4.9 g, 175 mm](https://www.loveoffice.it/wp-content/uploads/schede-tecniche/137749/2821043.pdf) | Med |
| Parker-style Vector | 10 g | 14 cm | 8 mm | [Vistaprint Parker Vector ballpoint: 14 cm, 8 mm, 10 g](https://www.vistaprint.ie/promotional-products/writing-office/pens/parker-tm-vector-ballpoint-pen-with-long-imprint-area) | Med |
| Steel click pen (Jotter-type) | 15 g | 12.9 cm | 9.6 mm | Listing: [128 mm × 9.6 mm, 15 g](https://1101.com/store/techo/en/2023/pc/detail_toolstoys/s_jotterct) | Med |
| Ebonite fountain (Kanwrite-type) | 21 g | 14 cm | 14 mm | Forum weigh-in, Kanwrite Heritage capped [21 g, 140 mm](https://fountainpennetwork.com/forum/tags/indian) | Med |
| Heavy ebonite | 24 g | 14.5 cm | 15 mm | [Lotus Shikhar ebonite review: 24 g](https://www.sbrebrown.com/?p=6198) | Med |
| Whiteboard marker | 10 g | 13.5 cm | 16 mm | [Camlin 4-marker pack ≈ 40 g](https://www.desertcart.co.za/products/117757095-camlin-white-board-marker-ink-blue); length is my estimate | Low |
| Pencil stub | 2 g | 7.5 cm | 7 mm | Half of an HB pencil | Low |

## Friction
- **Plastic on wood (kinetic): 0.30.** Measured PVC-on-wood 0.296 dry ([arXiv 1902.03573](https://arxiv.org/pdf/1902.03573)), matching an independent 0.31 ± 0.03. This is used for every plastic barrel.
- **Painted pencil on wood: 0.35** (estimate). Bare wood on wood is higher ([Engineering Toolbox](https://www.engineeringtoolbox.com/friction-coefficients-d_778.html)), and lacquer makes it slipperier.
- **Rubber grip: 0.45, steel: 0.25** (estimates; no measured source found).
- **Rolling resistance of a round pen: 0.03** (estimate; no source found). This is the main thing to tune by feel.

## Still open
- A single-pen weight for the Reynolds 045 and the Linc Pentonic.
- Gama / Ratnam weights. Forum reviews only say they are "fairly light", about the same as a Ranga Model 3.
- Rolling resistance on a school desk.
