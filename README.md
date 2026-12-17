# Fastest Bulk IBAN Checksum Validator in Node

![make.fun](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)
![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/saya62543-pixel/iban-validator-01/rank.svg)
![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/saya62543-pixel/iban-validator-01/reward.svg)

Entry for [Fastest Bulk IBAN Checksum Validator in Node](https://make.fun/c/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
on make.fun.

`main.ts` reads the one `/input/<id>.in` file and writes one
`<CC> VALID` / `<CC> INVALID` line per input line to
`/output/<id>.out`. It makes a single pass over the raw bytes with a
packed per-byte table (spaces skipped, lower case folded), accumulates
the IBAN body as a number reduced mod 97 only when it grows large, and
folds the moved head (country code + check digits) in at the end of
each line. No BigInt, no regular expressions, no per-line strings.
