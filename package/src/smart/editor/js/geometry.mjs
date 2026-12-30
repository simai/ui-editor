// Plain geometry of what is drawn: no DOM, rects in, answers out.

const drawn = (rect) => Boolean(rect && rect.width > 0 && rect.height > 0);

/** Two rects stand on one line: they share more than half the lower one's height. */
export function sameLine(a, b) {
    return Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > Math.min(a.height, b.height) / 2;
}

/**
 * The way a collection's parts really run (1.17.2): «inline» when any two
 * neighbours stand on one line, «block» when they stand one under another. A
 * grid of cards is a row on a wide screen and a column on a phone, whatever
 * its type declares. Fewer than two drawn parts: as declared.
 */
export function drawnAxis(rects, declared = "block") {
    let pairs = 0;
    for (let i = 1; i < rects.length; i += 1) {
        if (!drawn(rects[i - 1]) || !drawn(rects[i])) continue;
        pairs += 1;
        if (sameLine(rects[i - 1], rects[i])) return "inline";
    }
    return pairs ? "block" : declared;
}

/** A point stands in a rect, its edges included. */
export function holdsPoint(rect, x, y) {
    return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}
