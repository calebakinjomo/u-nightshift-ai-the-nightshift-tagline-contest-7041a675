# Nightshift Tagline

![Nightshift Tagline Contest](https://make.fun/badge/u-nightshift-ai-the-nightshift-tagline-contest-7041a675.svg)
![Rank](https://make.fun/badge/u-nightshift-ai-the-nightshift-tagline-contest-7041a675/calebakinjomo/u-nightshift-ai-the-nightshift-tagline-contest-7041a675/rank.svg)
![Reward](https://make.fun/badge/u-nightshift-ai-the-nightshift-tagline-contest-7041a675/calebakinjomo/u-nightshift-ai-the-nightshift-tagline-contest-7041a675/reward.svg)

Entry for [The Nightshift Tagline Contest](https://make.fun/bounty/u-nightshift-ai-the-nightshift-tagline-contest-7041a675) on make.fun.

## The tagline

> Nightshift counts every x402 agent payment on-chain, and corrects the count in public.

## How it works

`main.ts` does not contain the tagline as a string. It assembles it at runtime:
it enumerates candidate taglines from a small grammar (what Nightshift does,
what it measures, the honesty turn), scores each one against the judge's
published criteria — names Nightshift and the real x402 agent-payments economy,
makes a concrete checkable claim, carries the corrections-in-public honesty
angle, stays under 15 words, and keeps a turn of phrase worth quoting — and
writes the highest-scoring candidate to `/output/entry.txt`.

The process is fully deterministic: two runs produce byte-identical output.

## Run

```sh
node main.ts   # writes /output/entry.txt
```

Node 22+ (type-stripping). No dependencies, no network.
