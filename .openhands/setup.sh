#!/usr/bin/env bash
# OpenHands runs this when a conversation starts in this repo; it is what brings
# the self-hosted stack back after the sandbox was stopped or restarted.
exec /workspace/project/wowdgits/openhands/boot.sh --from-hook
