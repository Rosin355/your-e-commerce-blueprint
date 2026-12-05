"""Misura testo JSON sintetico con il vocabolario Google locale. Nessuna richiesta di rete."""
from pathlib import Path
import hashlib
import json
import sys
import sentencepiece

model = Path(sys.argv[1])
assert hashlib.sha256(model.read_bytes()).hexdigest() == "1299c11d7cf632ef3b4e11937501358ada021bbdf7c47638d13c0ee982f2e79c"
tokenizer = sentencepiece.SentencePieceProcessor(model_file=str(model))
texts = json.loads(Path("scripts/tests/fixtures/marco-scheda-simulata.json").read_text())
# Dimensionamento, senza attribuire a una pianta reale i dati mancanti della prova UI.
example = "Nel fascicolo sintetico il vivaio descrive questo carattere con due osservazioni distinte. La prima riguarda il campione giovane, la seconda il suo sviluppo nelle condizioni annotate."
for section in texts:
    if not texts[section]:
        texts[section] = example
for multiplier in (1, 2, 3):
    payload = {"suggested_value": {s: {"text": " ".join([v] * multiplier), "atoms": [i]} for i,(s,v) in enumerate(texts.items())}}
    raw = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    print(json.dumps({"sezioni": len(texts), "parole": sum(len(v.split()) for v in texts.values()) * multiplier,
                      "token_json": len(tokenizer.encode(raw)), "margine_su_2000": 2000-len(tokenizer.encode(raw))}))
