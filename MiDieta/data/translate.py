"""Generate new glossary strings only. Model converted with ct2-transformers-converter."""

import json
import sys
from pathlib import Path

import ctranslate2
import sentencepiece

p = Path(sys.argv[1])
sp = sentencepiece.SentencePieceProcessor(model_file=str(p / "opus/source.spm"))
dst = sentencepiece.SentencePieceProcessor(model_file=str(p / "opus/target.spm"))
t = ctranslate2.Translator(str(p / "ct"), compute_type="int8", intra_threads=2)
out = Path("data/es.json")
es = json.loads(out.read_text()) if out.exists() else {}
items = sorted(set(json.load(open(sys.argv[2]))) - es.keys(), key=lambda x: (len(x), x))
for i in range(0, len(items), 64):
    batch = items[i : i + 64]
    results = t.translate_batch(
        [sp.encode(n.capitalize(), out_type=str) + ["</s>"] for n in batch],
        beam_size=2,
        max_decoding_length=64,
        repetition_penalty=1.1,
    )
    for k, r in zip(batch, results):
        es[k] = dst.decode(r.hypotheses[0])
    out.write_text(json.dumps(es, ensure_ascii=False, indent=1, sort_keys=True))
    if not i % 512:
        print(i, len(items), flush=True)
