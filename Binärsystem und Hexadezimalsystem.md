# Binärsystem und Hexadezimalsystem

## Binärzahl in Dezimalzahl umrechnen

Im Binärsystem (Basis 2) stehen nur die Ziffern 0 und 1 zur Verfügung. Von rechts nach links haben die Stellen die Werte 2⁰, 2¹, 2² usw. Eine 1 bedeutet, dass der jeweilige Stellenwert mitgezählt wird; bei einer 0 wird er ausgelassen.

Beispiel: 10110001₂

| Stelle | 2⁷ | 2⁶ | 2⁵ | 2⁴ | 2³ | 2² | 2¹ | 2⁰ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Wert | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
| Bit | 1 | 0 | 1 | 1 | 0 | 0 | 0 | 1 |

Rechnung: 128 + 32 + 16 + 1 = 177₁₀.

## Hexadezimalsystem (Basis 16)

Das Hexadezimalsystem verwendet 16 Ziffern. Nach 9 folgen A bis F:

| Hex | Dezimalwert |
|:---:|---:|
| 0–9 | 0–9 |
| A | 10 |
| B | 11 |
| C | 12 |
| D | 13 |
| E | 14 |
| F | 15 |

Hexzahlen werden oft mit `0x` markiert, zum Beispiel `0x2F`. Die Stellenwerte sind von rechts nach links 16⁰, 16¹, 16² usw.

### Hexadezimal zu Dezimal

Multipliziere jede Ziffer mit ihrem Stellenwert und addiere die Ergebnisse.

Beispiel: 2F₁₆ = 2 × 16¹ + 15 × 16⁰ = 32 + 15 = 47₁₀.

Beispiel: 3A7₁₆ = 3 × 16² + 10 × 16¹ + 7 × 16⁰ = 768 + 160 + 7 = 935₁₀.

### Dezimal zu Hexadezimal

Teile die Dezimalzahl wiederholt durch 16. Notiere die Reste und lies sie von unten nach oben. Reste von 10 bis 15 werden als A bis F geschrieben.

Beispiel: 254₁₀

| Rechnung | Quotient | Rest |
|---|---:|---:|
| 254 ÷ 16 | 15 | 14 = E |
| 15 ÷ 16 | 0 | 15 = F |

Von unten nach oben gelesen: 254₁₀ = FE₁₆.

### Binär zu Hexadezimal

Eine Hexziffer entspricht genau 4 Bits. Teile die Binärzahl von rechts in Vierergruppen. Fehlen links Bits, ergänze dort Nullen.

| Binär | Hex |
|:---:|:---:|
| 0000 | 0 |
| 0001 | 1 |
| 0010 | 2 |
| 0011 | 3 |
| 0100 | 4 |
| 0101 | 5 |
| 0110 | 6 |
| 0111 | 7 |
| 1000 | 8 |
| 1001 | 9 |
| 1010 | A |
| 1011 | B |
| 1100 | C |
| 1101 | D |
| 1110 | E |
| 1111 | F |

Beispiel: 10110001₂ → 1011 0001 → B1₁₆.

Kontrolle: B1₁₆ = 11 × 16 + 1 = 177₁₀, wie oben berechnet.
