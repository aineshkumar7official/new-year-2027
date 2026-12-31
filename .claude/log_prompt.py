import datetime, json, os, sys

prompt = json.load(sys.stdin).get("prompt", "").strip()
root = os.environ.get("CLAUDE_PROJECT_DIR", ".")
if prompt:
    now = datetime.datetime.now()
    tag = f"(pending {now:%H:%M:%S})"
    with open(os.path.join(root, "PROMPTS.md"), "a", encoding="utf-8") as f:
        f.write(f"\n## {now:%m-%d %H:%M}\n\n~~~~text\n{prompt}\n~~~~\n\n"
                f"**What this does:** {tag}\n\n---\n")
    print(f"When you finish this task, replace '{tag}' in PROMPTS.md "
          "with one plain sentence saying what this prompt did.")
