// Social Battery: a game's health meter for how much socializing you have
// left. It drains to your level when it opens; the wheel sets the level, OK
// recharges it to full and Back leaves. At the last segment it blinks. The
// level is kept on the BUSY Bar between runs.

import manifest from "./appmeta/manifest.json";

const APP = manifest.id;
const API = "http://localhost/api/";
const FULL = 8; // segments; images/level1.png to images/level8.png
const SAVED = "/ext/data/level.json";
const STEP_MS = 150; // one segment of a drain or a recharge
const BLINK_MS = 500;
const REDRAW_MS = 5000; // draws again after another screen had the display

let level = FULL;
let shown = 0; // the level on screen while it moves
let run = 0; // bumped to stop a running drain or recharge
let blinkOn = true;
let stopped = false;
let saveTimer = null;

async function call(method, path, body) {
    const options = { method: method };
    if (body !== undefined) options.body = JSON.stringify(body);
    const r = await fetch(API + path, options);
    if (!r.ok) throw new Error(method + " " + path + ": " + r.status);
    return r;
}

function picture() {
    if (shown === 1 && !blinkOn) return "images/empty.png";
    return "images/level" + shown + ".png";
}

async function draw() {
    if (stopped) return;
    try {
        await call("POST", "display/draw", {
            application_name: APP,
            elements: [{ id: "meter", type: "image", x: 0, y: 0, path: picture() }]
        });
    } catch (e) {
        // Refused while something else has the screen; drawn again later.
        console.log(String(e));
    }
}

function sleep(ms) {
    return new Promise(function (done) {
        setTimeout(done, ms);
    });
}

// moveTo shows the meter moving a segment at a time from where it is to to.
async function moveTo(to) {
    const mine = ++run;
    while (shown !== to) {
        shown += shown < to ? 1 : -1;
        blinkOn = true;
        await draw();
        await sleep(STEP_MS);
        if (mine !== run) return;
    }
}

// setLevel shows level n at once and saves it a moment later.
function setLevel(n) {
    level = Math.min(Math.max(n, 1), FULL);
    run++;
    shown = level;
    blinkOn = true;
    draw();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 1000);
}

async function load() {
    try {
        const saved = await (await call("GET", "storage/read?path=" + SAVED)).json();
        if (saved.level >= 1 && saved.level <= FULL) level = saved.level;
    } catch (e) {
        // first run: full
    }
}

async function save() {
    try {
        await call("POST", "storage/write?path=" + SAVED, { level: level });
    } catch (e) {
        console.log(String(e));
    }
}

async function main() {
    await load();

    // One ticker for the blink and the redraw, scheduled with setTimeout
    // each time: the BUSY Bar's runtime does not run setInterval reliably.
    let ticker = null;
    let sinceRedraw = 0;
    function tick() {
        if (stopped) return;
        sinceRedraw += BLINK_MS;
        if (shown === 1 && level === 1) {
            blinkOn = !blinkOn;
            draw();
        } else if (sinceRedraw >= REDRAW_MS) {
            draw();
        }
        if (sinceRedraw >= REDRAW_MS) sinceRedraw = 0;
        ticker = setTimeout(tick, BLINK_MS);
    }
    ticker = setTimeout(tick, BLINK_MS);

    const unbind = listen("input", function (event) {
        if (stopped) return;
        if (event.key === "encoder") {
            setLevel(level + event.delta);
        } else if (event.key === "ok" && event.action === "short") {
            level = FULL;
            moveTo(FULL);
            clearTimeout(saveTimer);
            save();
        } else if (event.key === "back" && event.action === "short") {
            stopped = true;
            run++;
            clearTimeout(ticker);
            clearTimeout(saveTimer);
            save().then(function () {
                call("DELETE", "display/draw?application_name=" + APP).catch(function () {});
                // Not from inside the handler: with nothing left, the unbind
                // stops the app on the spot.
                setTimeout(unbind, 0);
            });
        }
    });

    // Opens full and drains to the level.
    shown = FULL;
    await draw();
    await sleep(STEP_MS);
    await moveTo(level);
}

main();
