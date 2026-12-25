# Sourced by start.sh and boot.sh; not meant to be run directly.
#
# The venv's packages live on the persistent /workspace volume but the uv-managed
# interpreter they were built against does not survive a container restart, so
# the interpreter is now kept at .python/ and this repairs the venv when needed.

ensure_venv() {
  local root="$1" python_glob="$1/.python/cpython-3.12*/bin/python3.12" py

  if "$root/.venv/bin/python" -c 'import openhands.app_server' >/dev/null 2>&1; then
    return 0
  fi

  echo "venv interpreter is missing or broken; repairing" >&2
  py=$(ls -1 $python_glob 2>/dev/null | head -1)
  if [ -z "$py" ]; then
    UV_PYTHON_INSTALL_DIR="$root/.python" uv python install 3.12 >&2 || return 1
    py=$(ls -1 $python_glob 2>/dev/null | head -1)
  fi
  [ -n "$py" ] || { echo "no python 3.12 available" >&2; return 1; }

  if [ -d "$root/.venv/lib" ]; then
    # Packages are intact, only the interpreter went away: relink it.
    sed -i "s|^home = .*|home = $(dirname "$py")|" "$root/.venv/pyvenv.cfg"
    ln -sf "$py" "$root/.venv/bin/python"
    ln -sf "$py" "$root/.venv/bin/python3"
    ln -sf "$py" "$root/.venv/bin/python3.12"
  else
    rm -rf "$root/.venv"
    uv venv --python "$py" "$root/.venv" >&2 || return 1
    uv pip install --python "$root/.venv/bin/python" -r "$root/requirements.lock" >&2 || return 1
  fi

  "$root/.venv/bin/python" -c 'import openhands.app_server' >/dev/null 2>&1
}
