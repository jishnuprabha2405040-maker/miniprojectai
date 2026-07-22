import json
import subprocess
import os
import sys

def check_extensions():
    # Load extensions from .vscode/extensions.json
    extensions_file = os.path.join(".vscode", "extensions.json")
    if not os.path.exists(extensions_file):
        print("Could not find .vscode/extensions.json")
        sys.exit(1)

    with open(extensions_file, "r") as f:
        data = json.load(f)
        recommended = data.get("recommendations", [])

    if not recommended:
        print("No recommended extensions found.")
        sys.exit(0)

    # Get list of installed extensions
    try:
        # Use shell=True for 'code' on Windows
        result = subprocess.run("code --list-extensions", shell=True, capture_output=True, text=True, check=True)
        installed_extensions = [ext.strip().lower() for ext in result.stdout.splitlines() if ext.strip()]
    except subprocess.CalledProcessError as e:
        print(f"Failed to run 'code --list-extensions': {e}")
        sys.exit(1)
    except FileNotFoundError:
        print("The 'code' CLI tool is not in PATH. Could not list extensions.")
        sys.exit(1)

    print("Checking installed VS Code extensions:")
    print("-" * 50)
    all_installed = True

    for ext in recommended:
        if ext.lower() in installed_extensions:
            print(f"[\u2714] {ext} - Installed")
        else:
            print(f"[ ] {ext} - NOT Installed")
            all_installed = False

    print("-" * 50)
    if all_installed:
        print("Summary: All recommended extensions are installed.")
    else:
        print("Summary: Some recommended extensions are missing.")

if __name__ == "__main__":
    check_extensions()
