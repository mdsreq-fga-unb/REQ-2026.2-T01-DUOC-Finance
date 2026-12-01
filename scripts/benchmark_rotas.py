#!/usr/bin/env python3
"""Benchmark de latência das rotas críticas da API DUOC Finance (RNF01 / RNF05)."""

import json
import time
import urllib.error
import urllib.request

BASE = "http://localhost:3000"


def req(method: str, path: str, token: str | None = None) -> tuple[int, float]:
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    request = urllib.request.Request(BASE + path, headers=headers, method=method)
    t0 = time.perf_counter()
    try:
        with urllib.request.urlopen(request, timeout=10) as resp:
            resp.read()
            status = resp.status
    except urllib.error.HTTPError as exc:
        exc.read()
        status = exc.code
    return status, (time.perf_counter() - t0) * 1000.0


def login(email: str, senha: str) -> str:
    request = urllib.request.Request(
        BASE + "/api/auth/login",
        data=json.dumps({"email": email, "senha": senha}).encode(),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=10) as resp:
        return json.loads(resp.read().decode())["accessToken"]


def main() -> None:
    tok_admin = login("contateste01@duoc.com.br", "contateste27")
    tok_fin = login("financeiro.teste@duoc.com.br", "financeiro2027")

    rotas = [
        ("GET", "/api/health", None),
        ("GET", "/api/contratos", tok_admin),
        ("GET", "/api/contratos/indicadores", tok_fin),
        ("GET", "/api/reembolsos", tok_fin),
        ("GET", "/api/diarias/cargos", tok_fin),
        ("GET", "/api/auditoria", tok_admin),
        ("GET", "/api/fechamentos/quinzena?ano=2026&mes=11&quinzena=2", tok_fin),
    ]

    n = 20
    print(f"Benchmark de Latência DUOC Finance (n={n} requisições/rota | {BASE})")
    print("-" * 108)
    for method, path, tok in rotas:
        times: list[float] = []
        statuses: set[int] = set()
        for _ in range(n):
            st, ms = req(method, path, tok)
            statuses.add(st)
            times.append(ms)
        times.sort()
        p50 = times[int(0.50 * (n - 1))]
        p95 = times[int(0.95 * (n - 1))]
        print(
            f"{method} {path:<52} | HTTP {sorted(statuses)} | "
            f"min={times[0]:>5.1f}ms | p50={p50:>5.1f}ms | p95={p95:>5.1f}ms | max={times[-1]:>5.1f}ms"
        )


if __name__ == "__main__":
    main()
