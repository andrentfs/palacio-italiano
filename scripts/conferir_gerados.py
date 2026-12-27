"""Reconstrói os dados e o índice em uma cópia temporária sem alterar a árvore de trabalho."""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

RAIZ = Path(__file__).resolve().parents[1]


def produtos(raiz):
    return {p.relative_to(raiz) for p in (raiz / "data").rglob("*.json")} | {
        Path("index.html"), Path("assets/core/duracoes.js"), Path("conteudo/ids-questoes.tsv")
    }


def conferir():
    with tempfile.TemporaryDirectory() as pasta:
        copia = Path(pasta)
        for nome in ("assets", "scripts", "conteudo", "legendas", "planilha"):
            shutil.copytree(RAIZ / nome, copia / nome, ignore=shutil.ignore_patterns("__pycache__"))
        shutil.copyfile(RAIZ / "index.html", copia / "index.html")
        (copia / "data").mkdir()
        for comando in (
            [sys.executable, "scripts/build_curso.py", "planilha/plano_estudos_italiano_144_aulas.csv"],
            [sys.executable, "scripts/build_simbolos.py"],
            [sys.executable, "scripts/build_dicionario.py"],
            ["node", "scripts/build_fala.js"],
            [sys.executable, "scripts/build_ditados.py"],
            ["node", "scripts/versionar.js"],
        ):
            subprocess.run(comando, cwd=copia, check=True)
        diferentes = [str(p) for p in sorted(produtos(RAIZ) | produtos(copia))
                      if not (copia / p).exists() or not (RAIZ / p).exists()
                      or (copia / p).read_bytes() != (RAIZ / p).read_bytes()]
        if diferentes:
            raise SystemExit("Regenere os arquivos conforme o README\n" + "\n".join(diferentes))


if __name__ == "__main__":
    conferir()
