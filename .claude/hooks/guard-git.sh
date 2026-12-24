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

deny() {
  REASON="$1"
  printf '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"%s"}}\n' "$REASON"
  exit 0
}

# Check if a `git push` segment omits an explicit branch/refspec (e.g. `git push`, `git push -u`, `git push origin`).
# Returns 0 when bare (no refspec), 1 otherwise.
is_bare_push() {
  after_push=$(printf '%s\n' "$1" | sed -E 's/^.*git([[:space:]]+-C[[:space:]]+[^[:space:]]+)?[[:space:]]+push([[:space:]]*|$)//')
  pos_count=0
  skip_next=0
  for tok in $after_push; do
    if [ "$skip_next" -eq 1 ]; then
      skip_next=0
      continue
    fi
    case "$tok" in
      -o|--push-option|--receive-pack|--exec|--repo)
        skip_next=1
        ;;
      -*)
        ;;
      *)
        pos_count=$((pos_count + 1))
        ;;
    esac
  done
  [ "$pos_count" -le 1 ]
}

# Resolve target directory for `git -C <dir> push`, defaulting to current directory.
push_target_dir() {
  if printf '%s\n' "$1" | grep -Eq 'git[[:space:]]+-C[[:space:]]+[^[:space:]]+[[:space:]]+push'; then
    printf '%s\n' "$1" | sed -E 's/^.*git[[:space:]]+-C[[:space:]]+([^[:space:]]+)[[:space:]]+push.*$/\1/'
  else
    pwd
  fi
}

# Split command chains into segments for git push checks (BSD sed compatible).
SEGMENTS=$(printf '%s\n' "$CMD" | tr '\n' ' ' | sed -E 's/&&|\|\||;|\|/\
/g')

while IFS= read -r seg; do
  if printf '%s\n' "$seg" | grep -Eq '(^|[[:space:]])git([[:space:]]+-C[[:space:]]+[^[:space:]]+)?[[:space:]]+push([[:space:]]|$)'; then
    # 1) Block force push (--force, -f, --force-with-lease, combined short flags like -uf)
    if printf '%s\n' "$seg" | grep -Eq '[[:space:]](--force|--force-with-lease(=[^[:space:]]+)?|-[a-zA-Z]*f[a-zA-Z]*)([[:space:]]|$)'; then
      deny "已拦截：禁止强制推送（git push --force / -f / --force-with-lease）。"
    fi
    # 2) Block direct push to main (main, refs/heads/main, <src>:main, <src>:refs/heads/main)
    if printf '%s\n' "$seg" | grep -Eq '[[:space:]]([^[:space:]]+:)?(refs/heads/)?main([[:space:]]|$)'; then
      deny "已拦截：禁止直接 git push 到 main 分支，请切短分支推送。"
    fi
    # 3) Block bare git push when the current branch is main
    if is_bare_push "$seg"; then
      target_dir=$(push_target_dir "$seg")
      current_branch=$(git -C "$target_dir" symbolic-ref --short -q HEAD 2>/dev/null || true)
      if [ "$current_branch" = "main" ]; then
        deny "已拦截：当前位于 main 分支，禁止执行裸 git push，请切短分支推送。"
      fi
    fi
  fi
done <<EOF
$SEGMENTS
EOF

# 4) Block Closes/Fixes/Resolves #n in git commit messages (case-insensitive)
if printf '%s\n' "$CMD" | grep -Eq '(^|[;&|[:space:]])git([[:space:]]+-C[[:space:]]+[^[:space:]]+)?[[:space:]]+commit([[:space:]]|$)'; then
  if printf '%s\n' "$CMD" | grep -Eiq '(^|[^a-zA-Z0-9_])(closes|fixes|resolves)[[:space:]]+#[0-9]+'; then
    deny "已拦截：过程提交禁止包含 Closes/Fixes/Resolves #n，请改用 Refs #n。"
  fi
fi

exit 0
