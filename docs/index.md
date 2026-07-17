---
title: Adding Voice to Your Textbook
description: A practical pattern for adding a page-aware Realtime voice tutor to an interactive textbook.
---

# Adding Voice to Your Textbook

This guide explains how to add a low-latency, page-aware voice tutor to an
interactive textbook. The pattern combines Realtime audio, bounded lesson
context, intentional teaching behavior, and permissioned browser tools.

## Start here

- Read the [complete implementation guide](https://github.com/dmccreary/adding-voice-to-your-textbook#readme).
- Define the tutor's educational behavior with the [Tutor Contract](tutor-contract.md).
- Review the [Testing and Safety Checklist](testing-and-safety.md).
- Adapt the [browser bridge and tool-schema examples](https://github.com/dmccreary/adding-voice-to-your-textbook/tree/main/examples).

## Core architecture

```mermaid
flowchart LR
    L[Learner] -->|microphone| B[Textbook browser]
    B <-->|WebRTC audio and events| R[Realtime voice service]
    B -->|session request| S[Trusted session server]
    S -->|server API key| R
    P[Current lesson] -->|bounded context| B
    R -->|validated tool call| G[Book action bridge]
    G -->|allowlisted navigation| P
```

The browser owns microphone and speaker controls, displays the transcript,
and exposes only declared textbook actions. The trusted server protects API
credentials and session policy. The tutor receives a deliberately limited
view of the lesson rather than unrestricted access to the page or learner data.
