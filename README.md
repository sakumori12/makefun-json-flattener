# makefun-json-flattener

Fastest Nested JSON Flattener to Dotted CSV: pure Node main.mjs, reads /input/<id>.in writes /output/<id>.out (or stdin to stdout). Nested objects flatten with dotted keys, arrays stay compact JSON, null/missing empty, columns sorted, RFC4180 quoting, LF.

## Run it

```sh
node main.mjs < sample.txt
```
