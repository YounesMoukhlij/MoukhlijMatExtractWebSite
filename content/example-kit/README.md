# MoukhlijMatExtract — the worked example

Two open-access papers and the values MoukhlijMatExtract extracts from them. Run them through every part of
MME to check an installation, with no network and no papers of your own.

## Run it

Install MME (https://younesmoukhlij.github.io/MoukhlijMatExtractWebSite/en/get-started/ says how), unzip this folder,
and from inside it:

```bash
mme-local    extract -i "$PWD/papers" -o "$PWD/output/database" --offline
mme-rank     --source "$PWD/output/database" --out "$PWD/output/ranking" --all-values
mme-classify --source "$PWD/output/database" --out "$PWD/output/classes"
```

MME's commands work from `~/MoukhlijMatExtract`, so a relative path is read from there: `$PWD/` gives the full
path of this folder (in PowerShell too). It takes about a minute.

`--all-values` ranks every value in range. Without it the ranking is strict: it keeps only the materials with 3 values or
more from 2 papers or more, and two papers give none.

## What should come out

`expected_values.csv` lists the 11 activation energies and ionic conductivities MoukhlijMatExtract 1.0.0
extracts from the two papers (`output/database/activation_energy.csv` and `ionic_conductivity.csv`). The list is what the program
gives, not a corrected answer: two values are given to the wrong material, and the documentation says why.

## The papers

Both are published under the Creative Commons Attribution 4.0 license (https://creativecommons.org/licenses/by/4.0/)
and are included unchanged.

- A. Sakuda, A. Yamauchi, S. Yubuchi, N. Kitamura, Y. Idemoto, A. Hayashi, M. Tatsumisago, *Mechanochemically
  Prepared Li2S–P2S5–LiBH4 Solid Electrolytes with an Argyrodite Structure*, ACS Omega 3, 5453–5458 (2018).
  https://doi.org/10.1021/acsomega.8b00377
- R. Wagner, G. J. Redhammer, D. Rettenwander, G. Tippelt, A. Welzl, S. Taibl, J. Fleig, A. Franz,
  W. Lottermoser, G. Amthauer, *Fast Li-Ion-Conducting Garnet-Related Li7–3xFexLa3Zr2O12 with Uncommon I4̅3d
  Structure*, Chem. Mater. 28, 5943–5951 (2016). https://doi.org/10.1021/acs.chemmater.6b02516
