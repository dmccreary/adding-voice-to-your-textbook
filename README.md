# Adding Voice to Your Textbook

A practical pattern for adding a low-latency, page-aware voice tutor to an
interactive textbook.

This guide distills the architecture first used in
[X.com Marketing with actions.json](https://actionsjson.com/book/), which its
creators believe is the first interactive intelligent textbook with an embedded
Realtime voice tutor:
a learner can speak naturally, hear a spoken response, see a transcript, and
ask the tutor to move through the book without giving the model unrestricted
control of the browser.

The important idea is not merely speech-to-text. A useful textbook voice tutor
combines four systems:

1. **Realtime audio** — microphone input, voice activity detection, interruption,
   and spoken output over a persistent session.
2. **Bounded lesson context** — the current title, headings, path, and a limited
   excerpt, refreshed as the learner moves through the book.
3. **Teaching behavior** — attempt-first tutoring, short spoken turns, diagnosis,
   and evidence-aware answers.
4. **Permissioned tools** — a small allowlist of book actions, validated again in
   browser code before anything changes.

## Architecture

```mermaid
flowchart LR
    L[Learner] -->|microphone| B[Textbook browser]
    B <-->|WebRTC audio + events| R[Realtime voice service]
    B -->|SDP/session request| S[Trusted session server]
    S -->|server API key| R
    P[Current lesson DOM] -->|bounded page context| B
    R -->|validated tool call| G[Book action bridge]
    G -->|allowlisted navigation| P
    R -->|remote audio + transcript| B
```

For browser voice apps, OpenAI recommends WebRTC rather than WebSockets. The
browser sends microphone audio and receives model audio through a peer
connection; a data channel carries session events and tool calls. Your standard
API key stays on a trusted server. See OpenAI's current
[WebRTC guide](https://developers.openai.com/api/docs/guides/realtime-webrtc)
and [Realtime model catalog](https://developers.openai.com/api/docs/models).

## The implementation recipe

### 1. Define the teaching contract

Write the tutor's educational behavior before building the microphone UI.
For this project, the contract is:

- ask what the learner wants to accomplish and what they have tried;
- request an attempt before revealing a model answer;
- diagnose the attempt and adapt the next explanation;
- keep responses concise enough for speech;
- preserve uncertainty and evidence boundaries from the lesson;
- explain proposed navigation and wait for explicit permission.

The sample contract is in [docs/tutor-contract.md](docs/tutor-contract.md).

### 2. Expose bounded page context

On every page change, extract only what the tutor needs: title, URL path,
headings, and a length-limited lesson excerpt. Do not silently send the whole
site, learner workbook, or unrelated browser state.

The framework-neutral pattern is shown in
[examples/book-tutor.js](examples/book-tutor.js). Material for MkDocs sites
should subscribe to `window.document$` so the tutor survives instant navigation
and receives fresh context after each route change.

### 3. Add a narrow action bridge

Let the model request semantic actions such as `book.chapter.open`; do not give
it arbitrary URL navigation. Enforce the boundary twice:

- the tool schema restricts values to declared destinations;
- the browser bridge validates the action, arguments, and `confirmed` flag.

The browser must remain authoritative even if a prompt or model output is wrong.
See [examples/tutor.actions.json](examples/tutor.actions.json).

### 4. Connect realtime audio

Use a user gesture to request microphone access, create a WebRTC peer
connection, attach the microphone track, play the remote audio track, and open
a data channel for events. Initialize the session through your server so the
standard API key never reaches the browser.

OpenAI supports a unified `/v1/realtime/calls` flow and an ephemeral client
secret flow. Follow the current official guide rather than copying an old model
name or request schema into production.

Voice activity detection (VAD) can automatically detect speech start and stop.
`server_vad` uses silence; `semantic_vad` waits based on whether the learner
appears to have finished the thought. The latter can feel more natural for
hesitant or reflective answers. See the official
[VAD guide](https://developers.openai.com/api/docs/guides/realtime-vad).

### 5. Build honest controls

At minimum, provide:

- **Start** — creates the session and only then requests microphone access;
- **Pause/resume** — preserves the session while silencing input and output;
- **Microphone mute** and **speaker mute** — independent controls;
- **Transcript** — visible on request and keyboard accessible;
- **End** — closes the peer connection and stops every local/remote media track.

The UI must always show when the microphone is live. Do not begin capture on
page load.

### 6. Test the lifecycle, not just the button

Mock the remote voice service in browser tests and verify:

- the widget loads once;
- context matches the current lesson and refreshes after navigation;
- denied tool calls do not navigate;
- unknown chapters, malformed anchors, and arbitrary URLs are rejected;
- a permitted navigation keeps the active voice session alive;
- pause, mute, transcript, error recovery, and end states are observable;
- ending the session stops tracks and removes hidden audio capture.

Use real-session tests separately for interruption, noise, latency, microphone
permissions, billing limits, and device/browser differences. The full checklist
is in [docs/testing-and-safety.md](docs/testing-and-safety.md).

## MkDocs Material integration

Add the loader after your normal JavaScript:

```yaml
theme:
  features:
    - navigation.instant

extra_javascript:
  - javascripts/book-tutor.js
```

Instant navigation matters: replacing the entire document can destroy the
voice widget and its peer connection between chapters. Subscribe to Material's
document observable and route through its instant-navigation mechanism when
available.

## What belongs where

| Layer | Owns | Must not own |
| --- | --- | --- |
| Textbook | page context, stable destination IDs, action bridge | API keys |
| Voice widget | controls, WebRTC lifecycle, transcript, tool dispatch | arbitrary browser authority |
| Session server | authentication, session policy, rate limits | textbook content extraction |
| Tutor map | teaching instructions and JSON Schemas | secret configuration |

## Privacy and accessibility defaults

- Ask before enabling the microphone and display the live state continuously.
- Keep API keys and privileged session configuration server-side.
- Do not retain audio or transcripts by default; document any retention clearly.
- Minimize page context and exclude personal workbook data unless the learner
  explicitly chooses to share it.
- Provide a complete text path: typed input, transcript, captions/status, and
  keyboard-operable controls.
- Respect reduced motion and make every state understandable without color or
  sound alone.

## Project-specific note

The original textbook uses a shared `actionsjson.com` embed to own the
authenticated Realtime session, microphone/speaker controls, transcript, and
connection cleanup. The textbook repository owns the other side of the
boundary: bounded page context, the tutoring/action map, stable navigation
identities, and defensive browser validation. This repository documents that
separation so it can be reproduced with the same host or another Realtime
session service.

## Attribution

This guide was derived from the Realtime tutor work in *X.com Marketing with
actions.json*, created by Yaniv Ben-Ami and Dan McCreary. The source textbook is
licensed under CC BY-NC-SA 4.0; this guide uses the same license.

## License

[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International](LICENSE)
