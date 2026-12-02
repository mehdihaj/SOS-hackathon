-- Shared counter for the collective progress gauge (demo).
-- Only the confirmed donation amount is stored, in millimes (1 DT = 1000).
-- No personal data, no receipt image, no receipt details, no timestamp.
CREATE TABLE IF NOT EXISTS confirmed_amounts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  amount_millimes INTEGER NOT NULL CHECK (amount_millimes > 0 AND amount_millimes <= 200000)
);
