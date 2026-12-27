"""Local fixes for bugs in the pinned openhands-ai / openhands-sdk releases.

Two independent patches, both idempotent so this can run on every start:

1. ProcessSandboxService reports a sandbox as RUNNING only when psutil says
   STATUS_RUNNING. An idle agent server is 'sleeping' on Linux, so a healthy
   sandbox stays in STARTING forever and conversations hang in
   WAITING_FOR_SANDBOX.

2. sdk/utils/cipher.py derives the Fernet key with standard base64. cryptography
   >= 46 rejects keys outside the url-safe alphabet, so any SHA-256 digest that
   encodes with '+' or '/' raises "Fernet key must be 32 url-safe base64-encoded
   bytes" and every conversation dies while serialising its initial state.

3. The app server always loads the public skill catalogue into the sandbox; the
   77 skills alone push the system prompt past the LLM proxy's instruction
   budget, so conversations fail with "System instructions are too long".

4. The model is served as a plain completion endpoint, so it sometimes writes
   the tool call in its own markup ("<|DSML|`=terminal>...") instead of in
   tool_calls. The agent then sees an ordinary assistant message and the run
   stops as "finished" with the call rendered as text. rescue_text_tool_calls
   turns those blocks back into tool calls before the agent reads the response.

5. The conversation URL handed to the browser keeps the sandbox's loopback port,
   which no client outside this container can reach. When OH_AGENT_PUBLIC_URL is
   set, the port is replaced by the public proxy's so proxy.py can forward the
   agent-server calls and the event socket.
"""

import os
import sys
from pathlib import Path

PACKAGES = Path('lib/python3.12/site-packages')

HERE = Path(__file__).resolve().parent

# files copied verbatim into the venv (idempotent: only written when they differ)
COPIES = [
    (
        HERE / 'vendor_patch' / 'text_tool_calls.py',
        PACKAGES / 'openhands' / 'sdk' / 'llm' / 'utils' / 'text_tool_calls.py',
        'rescue text-encoded tool calls',
    ),
    (
        HERE / 'vendor_patch' / 'sandbox_keep.py',
        PACKAGES / 'openhands' / 'app_server' / 'sandbox' / 'sandbox_keep.py',
        'sandbox table survives an app-server restart',
    ),
]

PATCHES = [
    (
        PACKAGES / 'openhands/app_server/sandbox/process_sandbox_service.py',
        'from openhands.app_server.utils.docker_utils import (',
        'from openhands.app_server.sandbox import sandbox_keep\n'
        'from openhands.app_server.utils.docker_utils import (',
        'sandbox service imports sandbox_keep',
    ),
    (
        PACKAGES / 'openhands/app_server/sandbox/process_sandbox_service.py',
        """        # Ensure base working directory exists
        os.makedirs(self.base_working_dir, exist_ok=True)""",
        """        # Ensure base working directory exists
        os.makedirs(self.base_working_dir, exist_ok=True)
        # processes recorded by an earlier app server, still alive, are ours
        sandbox_keep.load(self.base_working_dir, _processes, ProcessInfo)""",
        'process sandbox rehydrates its table',
    ),
    (
        PACKAGES / 'openhands/app_server/sandbox/process_sandbox_service.py',
        """                process = subprocess.Popen(
                    cmd, env=env, cwd=working_dir, stdout=log_handle, stderr=log_handle
                )""",
        """                process = subprocess.Popen(
                    cmd,
                    env=env,
                    cwd=working_dir,
                    stdout=log_handle,
                    stderr=log_handle,
                    # own session: the agent server outlives the app server that
                    # spawned it, so a restart does not take live runs with it
                    start_new_session=True,
                )""",
        'agent servers start in their own session',
    ),
    (
        PACKAGES / 'openhands/app_server/sandbox/process_sandbox_service.py',
        """        _processes[sandbox_id] = process_info""",
        """        _processes[sandbox_id] = process_info
        sandbox_keep.save(sandbox_id, process_info)""",
        'process sandbox records its table on disk',
    ),
    (
        PACKAGES / 'openhands/app_server/sandbox/process_sandbox_service.py',
        """            # Remove from our tracking
            del _processes[sandbox_id]""",
        """            # Remove from our tracking
            del _processes[sandbox_id]
            sandbox_keep.forget(process_info)""",
        'process sandbox forgets a deleted sandbox',
    ),
    (
        PACKAGES / 'openhands/app_server/sandbox/process_sandbox_service.py',
        """                if status == psutil.STATUS_RUNNING:
                    return SandboxStatus.RUNNING""",
        """                # An idle server is 'sleeping' on Linux, which is still healthy
                if status in (psutil.STATUS_RUNNING, psutil.STATUS_SLEEPING):
                    return SandboxStatus.RUNNING""",
        'process sandbox accepts sleeping servers',
    ),
    (
        PACKAGES / 'openhands/sdk/utils/cipher.py',
        'from base64 import b64encode\n',
        'from base64 import urlsafe_b64encode as b64encode\n',
        'fernet key uses the url-safe alphabet',
    ),
    (
        PACKAGES / 'openhands/app_server/app_conversation/app_conversation_service_base.py',
        """                sandbox_config=sandbox_config,
                load_public=True,""",
        """                sandbox_config=sandbox_config,
                # The public skill catalog (77 skills) alone adds ~20k chars to
                # the system prompt, which exceeds the LLM proxy's instruction
                # budget; a deployment can opt back in when the model allows it.
                load_public=False,""",
        'public skill catalog stays off by default',
    ),
    (
        PACKAGES / 'openhands/app_server/app_conversation/live_status_app_conversation_service.py',
        'import logging\n',
        'import logging\nimport os\n',
        'agent proxy patch: os import',
    ),
    (
        PACKAGES / 'openhands/app_server/app_conversation/live_status_app_conversation_service.py',
        """            if conversation_url:
                conversation_url += f'/api/conversations/{app_conversation_info.id.hex}'""",
        """            if conversation_url:
                public_url = os.getenv('OH_AGENT_PUBLIC_URL')
                if public_url:
                    # The browser can only reach the published port; proxy.py
                    # forwards this back to the sandbox's loopback port.
                    conversation_url = public_url.rstrip('/')
                conversation_url += f'/api/conversations/{app_conversation_info.id.hex}'""",
        'conversation URL points at the published agent proxy',
    ),
    (
        PACKAGES / 'openhands/sdk/llm/llm.py',
        'from openhands.sdk.llm.utils.model_info import get_litellm_model_info\n',
        'from openhands.sdk.llm.utils.model_info import get_litellm_model_info\n'
        'from openhands.sdk.llm.utils.text_tool_calls import rescue_text_tool_calls\n',
        'llm.py imports the tool-call rescue',
    ),
    (
        PACKAGES / 'openhands/sdk/llm/llm.py',
        """        raw_resp: ModelResponse | None = None
        if use_mock_tools:""",
        """        raw_resp: ModelResponse | None = None
        # a completion-only endpoint can answer with the tool call in its own
        # markup; recover it so the turn does not end as a plain message
        resp = rescue_text_tool_calls(resp, cc_tools)
        if use_mock_tools:""",
        'every chat response is scanned for text tool calls',
    ),
]


def main() -> int:
    root = Path(sys.prefix)
    status = 0
    for source_path, target, label in COPIES:
        target = root / target
        wanted = source_path.read_text()
        if target.exists() and target.read_text() == wanted:
            print(f'ok: {label}')
            continue
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(wanted)
        print(f'copied: {label}')
    for relative, before, after, label in PATCHES:
        path = root / relative
        source = path.read_text()
        if after in source:
            print(f'ok: {label}')
            continue
        if before not in source:
            print(f'miss: {label} ({path})', file=sys.stderr)
            status = 1
            continue
        path.write_text(source.replace(before, after, 1))
        print(f'applied: {label}')
    return status


if __name__ == '__main__':
    raise SystemExit(main())
