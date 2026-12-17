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

## Round 2 (desk return msg-55c356d0, B1): two quick leaves while a save is on its way

The desk found that with the storage unavailable and its answer still on its
way, two presses on another part sent four requests in a row and the line
said «Сохраняем…» for about 4 s. Cause: `flush()` decided by the shared state
after the request it waited on, saw its neighbour's `saving`, and asked
again. Now a flush that finds a request on its way waits for it and is
decided by that request's answer: unavailable stops there.

`../round-1.16/levels-save.mjs` gains `double-leave` (`CASES=double-leave` runs
it alone): every save answers unavailable after one second; with a save on
its way, two leaves 0.6 s apart. The first waits for that request and stops;
by the second press the answer has come, so it asks once - one request per
press, never a chain.

| build | extra requests | leaves took |
| --- | --- | --- |
| 1.16.3 round 1 (b1163, `double-leave-1.16.3-r1-red.jsonl`) | 4, 4, 4 | 3.7 s |
| round 2 (b1163r2 of 28e1343, `double-leave.jsonl`) | 1, 1, 1 | 1.0 s |

Unit: two `flush()` calls during one unavailable request send nothing more
and both answer unsaved; red on round 1 (a request of its own after the
answer).

On b1163r2 with GB35: units 238/0; first paint check and gate 0/0; probes
5/5; `levels-save.mjs` all 30 behave (`levels-save-r2.jsonl`: 24/30 green
before the double-leave condition allowed the one request per press; the
three other reds are WebKit's console ResizeObserver line from sf-drawer,
fixed in sf-drawer 1.22.7); `round-1.16.1/table-keys.mjs` 6/6; shell e2e
34/34 in Chrome, Firefox and WebKit (WebKit once timed out loading the first
page, 34/34 when run again); one-editor (Chrome) 125 steps; check-hygiene ok.
