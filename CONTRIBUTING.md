# Contributing to Accentio

Thanks for helping. Accentio is in its research phase. The most useful contributions right now are evidence, corrections, lived experience and product thinking.

## Ground rules

1. **Evidence over opinion.** Every claim about learning, speech or voice needs a citation (paper, DOI or official document). If there is no evidence, say so.
2. **Comprehensibility first.** We do not promise a native accent or "accent removal". We help people be understood and feel more confident.
3. **No medical claims.** Accentio is not a medical device. Never add text that diagnoses or treats a disorder.
4. **Respect for speakers.** Describe accents as differences, not faults.
5. **Privacy.** Do not post recordings of anyone, including yourself, in issues. This repository is public, and a voice can identify a person.
6. **No secrets or papers.** Do not commit API keys or copyrighted PDFs.

## How to help

- **Add a study.** Open an issue with the **Add a study** form, or edit the matching file in `docs/research/` and add the paper to `references.bib`.
- **Challenge or correct a claim.** Open an issue that quotes the sentence and links the source that contradicts it. Negative and null results are welcome.
- **Add a resource or a dead end.** See [docs/research/15-resources.md](docs/research/15-resources.md) and [docs/research/16-dead-ends-and-gaps.md](docs/research/16-dead-ends-and-gaps.md).
- **Write an accent profile.** Follow the structure of [the Telugu profile](docs/profiles/telugu-influenced-indian-english.md) or [the Spanish profile](docs/profiles/spanish-influenced-english.md).
- **Translate.** Plain-language translations of the README are welcome.
- **Code.** Code starts after the MVP scope in [ROADMAP.md](ROADMAP.md) is settled.

## What to include with a study

- the full citation with a DOI or link
- who took part and how many
- what was measured: intelligibility, comprehensibility, accentedness or something else
- the main result, with its size where reported
- the main limitation
- how much you read: full text, abstract, or record only

Grade it with the [evidence scale](docs/research/README.md#evidence-grades). Cite only what you have opened, and say if you read just the abstract.

## Format for research notes

- Cite with author, year, title, journal and DOI or URL.
- Give numbers (sample size, effect size, p value) when the paper reports them.
- Mark anything unverified as **Not verified**. Use `[abs]` for abstract only and `[2nd]` for secondary sources, as the research files do.
- Add one short "What this means for Accentio" section where it helps.
- Keep the labels. Do not upgrade a grade without new evidence.

## For AI-assisted contributions

Read [AGENTS.md](AGENTS.md) first. It lists the non-negotiables and the editing workflow.

## Commit style

Short imperative subject line, one topic per commit. Example: `Add voice pitch research notes`.
