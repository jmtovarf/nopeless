#!/bin/sh
# Prints the next version tag: package.json's version if it is new, otherwise the latest tag plus one patch.
want="v$(sed -n 's/.*"version": "\([0-9.]*\)".*/\1/p' package.json | head -1)"
latest=$(git tag --list 'v[0-9]*' --sort=-v:refname | head -1)
newest=$(printf '%s\n%s\n' "$want" "$latest" | sort -V | tail -1)
if [ "$newest" = "$want" ] && [ "$want" != "$latest" ]; then echo "$want"; else echo "${latest%.*}.$(( ${latest##*.} + 1 ))"; fi
