#!/bin/sh
# PreToolUse:Bash guard for git push/commit rules (POSIX sh, macOS BSD grep/sed compatible).
set -eu

INPUT=$(cat)

CMD=""
if command -v node >/dev/null 2>&1; then
  CMD=$(printf '%s' "$INPUT" | node -e '
    let d = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (c) => (d += c));
    process.stdin.on("end", () => {
      try {
        const j = JSON.parse(d);
        const cmd = j && j.tool_input && j.tool_input.command;
        if (typeof cmd === "string") process.stdout.write(cmd);
      } catch (_) {
        process.stdout.write(d);
      }
    });
  ')
elif command -v python3 >/dev/null 2>&1; then
  CMD=$(printf '%s' "$INPUT" | python3 -c '
import json, sys
raw = sys.stdin.read()
try:
    j = json.loads(raw)
    cmd = (j.get("tool_input") or {}).get("command") or ""
    if isinstance(cmd, str):
        sys.stdout.write(cmd)
except Exception:
    sys.stdout.write(raw)
')
else
  CMD="$INPUT"
fi

if [ -z "$CMD" ]; then
  exit 0
fi

# Split command chains into segments for git push checks (BSD sed compatible).
SEGMENTS=$(printf '%s\n' "$CMD" | tr '\n' ' ' | sed -E 's/&&|\|\||;|\|/\
/g')

while IFS= read -r seg; do
  if printf '%s\n' "$seg" | grep -Eq '(^|[[:space:]])git([[:space:]]+-C[[:space:]]+[^[:space:]]+)?[[:space:]]+push([[:space:]]|$)'; then
    # 1) Block force push (--force, -f, --force-with-lease, combined short flags like -uf)
    if printf '%s\n' "$seg" | grep -Eq '[[:space:]](--force|--force-with-lease(=[^[:space:]]+)?|-[a-zA-Z]*f[a-zA-Z]*)([[:space:]]|$)'; then
      printf '%s\n' "已拦截：禁止强制推送（git push --force / -f / --force-with-lease）。" >&2
      exit 2
    fi
    # 2) Block direct push to main (main, refs/heads/main, <src>:main, <src>:refs/heads/main)
    if printf '%s\n' "$seg" | grep -Eq '[[:space:]]([^[:space:]]+:)?(refs/heads/)?main([[:space:]]|$)'; then
      printf '%s\n' "已拦截：禁止直接 git push 到 main 分支，请切短分支推送。" >&2
      exit 2
    fi
  fi
done <<EOF
$SEGMENTS
EOF

# 3) Block Closes/Fixes/Resolves #n in git commit messages (case-insensitive)
if printf '%s\n' "$CMD" | grep -Eq '(^|[;&|[:space:]])git([[:space:]]+-C[[:space:]]+[^[:space:]]+)?[[:space:]]+commit([[:space:]]|$)'; then
  if printf '%s\n' "$CMD" | grep -Eiq '(^|[^a-zA-Z0-9_])(closes|fixes|resolves)[[:space:]]+#[0-9]+'; then
    printf '%s\n' "已拦截：过程提交禁止包含 Closes/Fixes/Resolves #n，请改用 Refs #n。" >&2
    exit 2
  fi
fi

exit 0
