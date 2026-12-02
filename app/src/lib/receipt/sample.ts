// DEMO MODE ONLY. This is a typed transcript of an organiser-supplied sample
// receipt, with the store name, address, cashier and ticket number removed.
// It keeps the OCR noise seen on the real photo ("VOLONTAT", "1.(00") so the
// demo exercises the same parser. When demo mode is used, the UI says plainly
// that no image was read.
//
// Expected result: three donation lines of 1.000 DT = 3.000 DT.
// The purchase total (26.830) must NOT be taken as the donation.

export const SAMPLE_RECEIPT_TEXT = `1 SAC DE CAISS 0.250 0.250
1 BOUTEILL JUS 5.300 5.300
1 BOUTEILL JUS 5.300 5.300
1 BOUTEILL JUS 5.300 5.300
1 CHIPS P/T PA 2.790 2.790
1 CHIPS SMOKE/ 4.790 4.790
1 TIMBRE 100 M 0.100 0.100
1 DON VOLONTAT 1.00 1.000
1 DON VOLONTAL ~ 1.(00 1.000
1 DON VOLONTAI ~ 1.(00 1.000
=TOTAL( 10) 26.830
ESPECES 26.830`;
