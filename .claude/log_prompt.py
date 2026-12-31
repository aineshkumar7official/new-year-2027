import datetime, json, os, sys

prompt = json.load(sys.stdin).get("prompt", "").strip()
root = os.environ.get("CLAUDE_PROJECT_DIR", ".")
text = prompt.replace("&", "&amp;").replace("<", "&lt;").replace("|", "\\|")
text = "<br>".join(text.splitlines())
if text:
    with open(os.path.join(root, "PROMPTS.md"), "a", encoding="utf-8") as f:
        f.write(f"| {datetime.datetime.now():%m-%d %H:%M} | {text} |  |  |\n")
