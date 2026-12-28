# Where the data comes from

| Data | Path | Source | Licence |
|---|---|---|---|
| Word pairs, phrases, sentences, prompts | `packages/content/data` | Written for Accentio | MIT, like the code. A separate content licence is still open (D16 in [decisions](docs/decisions.md)) |
| Listening clips | `packages/content/clips` | Made with [Kokoro-82M v1.0](https://huggingface.co/hexgrad/Kokoro-82M) through [kokoro-js](https://www.npmjs.com/package/kokoro-js) | The model is Apache-2.0. Its voices are synthetic. The clips are shared under the same terms as the content above |

`kokoro-js` uses espeak-ng (GPL) to turn text into sounds when a maintainer makes clips. No espeak-ng code is in the app or in this repository.
