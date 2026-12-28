#!/usr/bin/env python3
"""Mescla um retrato novo dos vídeos (JSON) em data/social-stats.json.

Regras:
- Valor novo (não nulo) substitui o antigo.
- Valor ausente ou nulo NUNCA apaga o antigo.
- Vídeo que sumiu do retrato (excluído) fica no arquivo com "ativo": false e o último dado conhecido.
- Vídeo novo é acrescentado.

Uso: python3 scripts/atualizar_stats.py retrato.json
O retrato é uma lista: [{"id":"DVripG-EfSi","nome":"...","views":1,"curtidas":2,"comentarios":3,"compartilhamentos":4,"salvamentos":5}, ...]
"""
import json, sys, datetime, pathlib

CAMPOS = ["views", "curtidas", "comentarios", "compartilhamentos", "salvamentos"]
arq = pathlib.Path(__file__).resolve().parent.parent / "data" / "social-stats.json"
dados = json.loads(arq.read_text(encoding="utf-8"))
retrato = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
por_id = {v["id"]: v for v in dados["videos"]}
vistos = set()
for novo in retrato:
    vistos.add(novo["id"])
    v = por_id.get(novo["id"])
    if v is None:
        v = {"id": novo["id"], "nome": novo.get("nome", ""), **{c: None for c in CAMPOS}}
        dados["videos"].append(v)
        por_id[v["id"]] = v
    v["ativo"] = True
    if novo.get("nome"):
        v["nome"] = novo["nome"]
    for c in CAMPOS:
        if novo.get(c) is not None:
            v[c] = novo[c]
for v in dados["videos"]:
    if v["id"] not in vistos:
        v["ativo"] = False          # excluído: guarda o último dado
dados["atualizado_em"] = datetime.date.today().isoformat()
arq.write_text(json.dumps(dados, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("ok:", len(dados["videos"]), "vídeos,", sum(1 for v in dados["videos"] if not v["ativo"]), "excluídos guardados")
