# sf-editor 1.16.3: an unavailable storage does not keep the person in a part

Desk remark on 1.16.0 round 2: when the storage of a part edited at its level
is unavailable there was no «Сохранить ещё раз», and the part could not be
left until a save went through, so a host asking to retry after two minutes
kept the person there that long.

Fix: the line offers «Сохранить ещё раз» while unavailable, as after a
refusal; leaving asks the storage once more at once (`DocumentSession.flush`)
instead of waiting out `retry_after`. Still unavailable, the part stays open
with the edit, and the host's scheduled retry stays.

## Red and green

`../round-1.16/levels-save.mjs`, now nine cases x three engines; the two new
ones answer `unavailable` with `retry_after: 120` once:
`long-leave` (leave without waiting) and `long-button` (the line's button).

| build | result |
| --- | --- |
| 1.16.2 b1162 (`levels-save-1.16.2-red.jsonl`) | long-leave and long-button red 6/6 (no button; the part cannot be left); the seven earlier cases green 21/21 |
| 1.16.3 b1163 of ad4e14a (`levels-save.jsonl`) | all 27 behave as asked; 26/27 green, the one red is WebKit's console `ResizeObserver loop completed` from sf-drawer's edge observer (round-1.16.2: fixed in sf-drawer 1.22.7, next pair) |

Also on b1163 with GB35: units 237/0 (new: flush and retry ask an
unavailable storage now), first paint check and gate 0/0, probes 5/5, shell
e2e 34/34 in Chrome, Firefox and WebKit, one-editor (Chrome) 125 steps.
