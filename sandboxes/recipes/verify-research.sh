#!/usr/bin/env bash
# Bounded, benign smoke checks for the research layer; no vulnerability queries.
set -Eeuo pipefail
[[ $(id -u) == 1000 && $(uname -sm) == "Linux aarch64" ]]
export HOME=~agent
bash /opt/image-recipes/verify-dev.sh
export PATH="/opt/tools/bin:/opt/node/bin:/opt/go/bin:/opt/cargo/bin:/opt/bun/bin:$PATH"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
for tool in zword zword-mcp rizin r2 gdb lldb strace ltrace patchelf checksec \
  afl-fuzz afl-clang-fast honggfuzz hfuzz-clang cargo-fuzz llvm-cov llvm-profdata \
  nmap dig ip tcpdump tshark mitmproxy socat nc openssl \
  semgrep clang-tidy cppcheck qemu-x86_64 codeql trailmark dot; do
  command -v "$tool" >/dev/null || { echo "Missing research tool: $tool"; exit 1; }
done

cat >"$work/hello.c" <<'EOF'
#include <stdio.h>
int main(void) { puts("research-smoke-ok"); return 0; }
EOF
gcc -O0 -g "$work/hello.c" -o "$work/hello"
"$work/hello" | grep -Fx research-smoke-ok
zword inspect "$work/hello" >/dev/null
rizin -q -c 'aaa; afl; q' "$work/hello" >/dev/null
gdb -q -batch -ex 'help context' >"$work/gdb.log" 2>&1 || { cat "$work/gdb.log"; exit 1; }
dot -V >/dev/null 2>&1
r2 -q -c 'aaa; afl; q' "$work/hello" >/dev/null
mkdir -p "$work/ghidra-project"
cat >"$work/VerifyDecompiler.java" <<'JAVA'
import ghidra.app.script.GhidraScript;
import ghidra.app.decompiler.DecompInterface;
import ghidra.program.model.listing.Function;
public class VerifyDecompiler extends GhidraScript {
    public void run() throws Exception {
        DecompInterface decompiler = new DecompInterface();
        try {
            if (!decompiler.openProgram(currentProgram)) throw new IllegalStateException("openProgram failed");
            for (Function function : currentProgram.getFunctionManager().getFunctions(true)) {
                if (!function.getName().equals("main")) continue;
                var result = decompiler.decompileFunction(function, 5, monitor);
                if (!result.decompileCompleted()) throw new IllegalStateException(result.getErrorMessage());
                if (!result.getDecompiledFunction().getC().contains("main")) throw new IllegalStateException("missing C output");
                println("GHIDRA_ARM64_DECOMPILER_OK");
                return;
            }
            throw new IllegalStateException("main not found");
        } finally { decompiler.dispose(); }
    }
}
JAVA
ghidra-analyzeHeadless "$work/ghidra-project" Smoke -import "$work/hello" \
  -scriptPath "$work" -postScript VerifyDecompiler.java -deleteProject >"$work/ghidra.log" 2>&1 || { cat "$work/ghidra.log"; exit 1; }
grep -F GHIDRA_ARM64_DECOMPILER_OK "$work/ghidra.log"

/opt/tools/bin/python - "$work/hello" <<'PY'
import json
import subprocess
import sys
import atheris, boofuzz, hypothesis, networkx, scapy, unicorn, elftools
import lief
from importlib.metadata import version
expected = {
    "capstone": "5.0.6", "keystone-engine": "0.9.2", "unicorn": "2.1.3",
    "lief": "0.16.6", "pyelftools": "0.32", "hypothesis": "6.151.9",
    "boofuzz": "0.4.2", "scapy": "2.6.1", "mitmproxy": "12.1.2",
    "atheris": "3.0.0", "semgrep": "1.144.0", "networkx": "3.6.1",
    "tree-sitter": "0.25.2", "tree-sitter-language-pack": "1.10.9", "trailmark": "0.5.0",
}
for package, pinned in expected.items():
    assert version(package) == pinned, (package, version(package), pinned)
print("RESEARCH_PACKAGE_VERSIONS_OK")
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_LITTLE_ENDIAN
from keystone import Ks, KS_ARCH_ARM64, KS_MODE_LITTLE_ENDIAN
encoded, count = Ks(KS_ARCH_ARM64, KS_MODE_LITTLE_ENDIAN).asm("nop")
assert count == 1
assert next(Cs(CS_ARCH_ARM64, CS_MODE_LITTLE_ENDIAN).disasm(bytes(encoded), 0)).mnemonic == "nop"
assert lief.parse(sys.argv[1]).header.machine_type == lief.ELF.ARCH.AARCH64
print("RESEARCH_PYTHON_NATIVE_OK")
messages = [
    {"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {
        "protocolVersion": "2024-11-05", "capabilities": {},
        "clientInfo": {"name": "image-smoke", "version": "1"}}},
    {"jsonrpc": "2.0", "method": "notifications/initialized"},
    {"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}},
]
from pathlib import Path
home = Path.home()
config = json.loads((home / ".omp/agent/mcp.json").read_text())
assert config["mcpServers"]["zword"] == {
    "command": "/usr/local/bin/zword-mcp",
    "args": ["--store", str(home / "zword/store"), "--import-root", "/workspace", "--tools", "compact"],
}
for language, pinned in {"cpp": "1.10.2", "csharp": "1.11.2", "go": "1.6.16", "java": "1.12.2",
                        "javascript": "2.5.2", "python": "1.9.2", "ruby": "1.7.2", "rust": "0.1.48"}.items():
    assert (home / ".codeql/packages/codeql" / f"{language}-queries" / pinned / "qlpack.yml").is_file()
print("RESEARCH_CODEQL_PACKS_OK")
import tree_sitter_language_pack as pack
for language in json.loads(Path("/opt/image-manifests/graph-parsers.json").read_text()):
    pack.get_language(language)
print("OFFLINE_GRAPH_PARSERS_OK")
temporary = Path(sys.argv[1]).parent
process = subprocess.run(
    ["zword-mcp", "--store", str(temporary / "zword-store"),
     "--import-root", str(temporary), "--tools", "compact"],
    input="".join(json.dumps(message) + "\n" for message in messages),
    text=True, capture_output=True, timeout=10, check=True,
)
replies = [json.loads(line) for line in process.stdout.splitlines() if line.startswith("{")]
catalog = next(reply["result"]["tools"] for reply in replies if reply.get("id") == 2)
assert any("decompile" in tool["name"] for tool in catalog)
print("ZWORD_MCP_HANDSHAKE_OK")
PY
# Parse a tiny local source tree (not a security analysis).
mkdir -p "$work/src"
cp "$work/hello.c" "$work/src/main.c"
trailmark analyze --language c --summary "$work/src" >/dev/null

# CodeQL database extraction and a bounded query compile/run if supported by
# the bundled pack. This query only selects a constant and has no security logic.
codeql --version >/dev/null
codeql resolve packs | grep -F 'codeql/cpp-queries'
codeql database create "$work/db" --language=cpp --source-root="$work/src" --command="clang -c $work/src/main.c -o $work/main.o" >/dev/null
cat >"$work/smoke.ql" <<'EOF'
select "codeql-smoke-ok"
EOF
codeql query run "$work/smoke.ql" --database="$work/db" --output="$work/results.bqrs" >/dev/null
codeql bqrs decode --format=csv "$work/results.bqrs" | grep -F codeql-smoke-ok

# A short non-crashing AFL++ run against an instrumented benign fixture.
mkdir -p "$work/in" "$work/out"
printf x >"$work/in/seed"
cat >"$work/fuzz.c" <<'EOF'
#include <stdio.h>
int main(void) { int c; while ((c = getchar()) != EOF) (void)c; return 0; }
EOF
AFL_USE_ASAN=1 afl-clang-fast "$work/fuzz.c" -o "$work/afl-hello"
AFL_NO_UI=1 AFL_NO_AFFINITY=1 afl-fuzz -V 2 -m none -i "$work/in" -o "$work/out" -- "$work/afl-hello" >"$work/afl.log" 2>&1 || { cat "$work/afl.log"; exit 1; }

hfuzz-clang "$work/hello.c" -o "$work/honggfuzz-hello"
"$work/honggfuzz-hello" | grep -Fx research-smoke-ok
# Cross-compile for x86_64 and run with QEMU user-mode on the ARM64 guest.
x86_64-linux-gnu-gcc -static "$work/hello.c" -o "$work/hello-x86_64"
qemu-x86_64 "$work/hello-x86_64" | grep -Fx research-smoke-ok
printf 'research verification passed\n'
