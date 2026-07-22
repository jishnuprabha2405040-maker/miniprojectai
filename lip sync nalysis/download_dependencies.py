import os
import subprocess
import sys
import shutil

def run_command(command, cwd=None):
    print(f"Running: {command}")
    try:
        subprocess.run(command, cwd=cwd, shell=True, check=True)
    except subprocess.CalledProcessError as e:
        print(f"Error running command: {command}")
        print(e)
        sys.exit(1)

def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    
    # 1. Setup Backend (Virtual Env & Dependencies)
    print("\n--- Setting up Backend ---")
    venv_dir = os.path.join(base_dir, "venv")
    
    # Start fresh with the venv to avoid launcher errors
    if os.path.exists(venv_dir):
        print("Removing old virtual environment to prevent launcher errors...")
        shutil.rmtree(venv_dir)
        
    print("Creating virtual environment...")
    run_command(f'"{sys.executable}" -m venv venv', cwd=base_dir)
    
    # Path to python inside venv
    if os.name == 'nt':
        python_path = os.path.join(venv_dir, "Scripts", "python")
    else:
        python_path = os.path.join(venv_dir, "bin", "python")
        
    backend_reqs = os.path.join(base_dir, "backend", "requirements.txt")
    if os.path.exists(backend_reqs):
        print("Installing backend dependencies...")
        # Avoid pip wrapper script which causes 'Fatal error in launcher', use python -m pip
        run_command(f'"{python_path}" -m pip install -r "{backend_reqs}"', cwd=base_dir)
    else:
        print(f"Requirements file not found at {backend_reqs}")

    # 2. Setup Frontend (npm dependencies)
    print("\n--- Setting up Frontend ---")
    frontend_dir = os.path.join(base_dir, "frontend")
    if os.path.exists(frontend_dir):
        print("Installing frontend dependencies (npm)...")
        run_command("npm install", cwd=frontend_dir)
    else:
        print(f"Frontend directory not found at {frontend_dir}")
        
    print("\n--- All dependencies downloaded and installed successfully! ---")

if __name__ == "__main__":
    main()
