# Testing and safety checklist

## Static checks

- [ ] No API key, token, private host, or learner transcript is committed.
- [ ] Every tool has `additionalProperties: false` and required fields.
- [ ] Destinations are enums or validated against a local registry.
- [ ] Every mutating action requires an explicit confirmation value.
- [ ] Page context is length-limited and excludes private workbook fields.

## Mocked browser tests

- [ ] The voice widget loads exactly once.
- [ ] It does not request microphone access before a user gesture.
- [ ] Context contains the current lesson, not navigation/sidebar boilerplate.
- [ ] Context refreshes after instant navigation.
- [ ] A rejected call does not change the route.
- [ ] An unknown action, chapter, section, or URL is rejected.
- [ ] Permitted chapter navigation keeps the same document/session alive.
- [ ] Pause, microphone mute, and speaker mute are independent and visible.
- [ ] Transcript and status changes are keyboard and screen-reader accessible.
- [ ] End closes the connection and stops every media track.

## Real-session tests

Test Chrome, Safari, Firefox, and mobile browsers where supported, including:

- first-time permission, denied permission, and revoked permission;
- silence, background noise, clipped speech, accents, and long pauses;
- barge-in while the tutor is speaking;
- network loss, reconnect, rate limit, and expired session credentials;
- headphones, speaker echo, device switching, and Bluetooth delay;
- `server_vad` versus `semantic_vad` with real learners;
- time to first audio, turn latency, and transcript delay;
- cancellation and cleanup after route changes and tab closure.

## Educational evaluation

A working microphone is not evidence that the tutor helps learners. Evaluate:

- whether the tutor asks for meaningful attempts;
- whether feedback identifies the learner's actual error;
- whether spoken turns are short enough to follow;
- whether the tutor preserves caveats and source boundaries;
- whether learners can recover through text when speech fails;
- whether tool suggestions support the task instead of hijacking it.

## Privacy questions to answer before launch

1. What audio, transcripts, identifiers, and tool events are retained?
2. For how long, in what region, and by which providers?
3. Can the learner delete retained data?
4. Is microphone state continuously visible?
5. Are minors or sensitive educational records in scope?
6. Does the page context contain user-entered workbook content?
7. Are rate limits and abuse controls enforced on the trusted server?
