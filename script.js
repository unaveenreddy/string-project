const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let points = [];
let constraints = [];
const segmentSpacing = 50;
const lineSpacing = 40;
const iterations = 80;
const damping = 0.6;
const gravity = 0.1;
const grabRadius = 20;
const substeps = 2;

let draggedPoint = null;
let mouseX = 0;
let mouseY = 0;
let isDragging = false;
let dragStartX = 0;
let dragStartY = 0;

// --- Audio: Karplus-Strong Plucked String Synth ---

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

// Free play: C major pentatonic, sounds good no matter which strings you pluck
const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];

// Song mode: the strings are retuned to the notes the chosen song uses, lowest note on string A.
let tuning = null;

// Each string line gets a frequency
let stringFrequencies = [];

function getStringFrequency(lineIndex, totalLines) {
    if (tuning) {
        // Strings past the song's notes repeat them an octave higher, so every string stays in key
        return tuning[lineIndex % tuning.length] * Math.pow(2, Math.floor(lineIndex / tuning.length));
    }
    // Map line position to a musical frequency, lowest string at the top
    const noteIndex = lineIndex % scale.length;
    const octave = Math.floor(lineIndex / scale.length);
    return scale[noteIndex] * Math.pow(2, octave) * 0.5;
}

// Karplus-Strong: generate a plucked string sample
function createPluckBuffer(frequency, sampleRate) {
    const duration = 2.5; // seconds
    const bufferSize = Math.floor(sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    // Delay line length based on frequency
    const N = Math.round(sampleRate / frequency);

    // Fill delay line with noise (the "pluck")
    for (let i = 0; i < N; i++) {
        data[i] = Math.random() * 2 - 1;
    }

    // Karplus-Strong: each sample is average of two previous samples, damped
    const dampingFactor = 0.996; // Controls how long the string rings
    for (let i = N; i < bufferSize; i++) {
        data[i] = dampingFactor * 0.5 * (data[i - N] + data[i - N + 1]);
    }

    return buffer;
}

// Pre-generate buffers for each string line (lazy — create on first use)
let pluckBuffers = {};

function getPluckBuffer(lineIndex, totalLines) {
    const key = lineIndex;
    if (!pluckBuffers[key]) {
        const freq = getStringFrequency(lineIndex, totalLines);
        pluckBuffers[key] = createPluckBuffer(freq, audioCtx.sampleRate);
    }
    return pluckBuffers[key];
}

function playPluck(lineIndex, totalLines, intensity, panX) {
    // Resume audio context if suspended (browser autoplay policy)
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    const buffer = getPluckBuffer(lineIndex, totalLines);
    const source = audioCtx.createBufferSource();
    source.buffer = buffer;

    // Volume based on pull intensity (0 to 1)
    const volume = Math.min(1.0, intensity * 2) * 0.6;

    // Panning — map x position across the screen to stereo field
    const panner = audioCtx.createStereoPanner();
    panner.pan.value = (panX / canvas.width) * 2 - 1; // -1 (left) to 1 (right)

    // Low-pass filter to soften the attack slightly
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 3000 + intensity * 5000;
    filter.Q.value = 0.5;

    source.connect(filter);
    filter.connect(panner);
    panner.connect(audioCtx.destination);
    source.start();
}

// --- Point & Constraint Classes ---

class Point {
    constructor(x, y, pinned = false, stringIndex = 0) {
        this.x = x;
        this.y = y;
        this.restX = x;      // Original rest position
        this.restY = y;
        this.oldX = x;
        this.oldY = y;
        this.pinned = pinned;
        this.stringIndex = stringIndex;
    }
}

class Constraint {
    constructor(p1, p2) {
        this.p1 = p1;
        this.p2 = p2;
        this.length = segmentSpacing;
    }

    update() {
        const dx = this.p2.x - this.p1.x;
        const dy = this.p2.y - this.p1.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist === 0) return;
        const diff = (this.length - dist) / dist;
        const offsetX = dx * diff;
        const offsetY = dy * diff;

        if (!this.p1.pinned) {
            this.p1.x -= offsetX;
            this.p1.y -= offsetY;
        }
        if (!this.p2.pinned) {
            this.p2.x += offsetX;
            this.p2.y += offsetY;
        }
    }
}

let stringConstraints = [];

// --- Keyboard Labels ---
// Each string gets a letter. A-Z then repeats with numbers if more lines.
const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function getStringLabel(index) {
    if (index < letters.length) return letters[index];
    return letters[index % letters.length] + (Math.floor(index / letters.length));
}

function createHorizontalString(y, stringIndex) {
    let prev = null;
    const labelOffset = 30; // Leave room for labels on the left
    const numSegments = Math.floor((canvas.width - labelOffset) / segmentSpacing);

    for (let i = 0; i <= numSegments; i++) {
        const x = labelOffset + i * segmentSpacing;
        const isPinned = (i === 0 || i === numSegments);
        const p = new Point(x, y, isPinned, stringIndex);
        points.push(p);
        if (prev) {
            constraints.push(new Constraint(prev, p));
        }
        prev = p;
    }
}

function init() {
    points = [];
    constraints = [];
    stringConstraints = [];
    stringFrequencies = [];

    let lineIndex = 0;
    for (let y = lineSpacing; y < canvas.height; y += lineSpacing) {
        const startIdx = constraints.length;
        createHorizontalString(y, lineIndex);
        const endIdx = constraints.length;
        stringConstraints.push(constraints.slice(startIdx, endIdx));
        stringFrequencies.push(getStringFrequency(lineIndex, Math.floor(canvas.height / lineSpacing)));
        lineIndex++;
    }

    // Pre-generate all pluck buffers
    const totalLines = lineIndex;
    for (let i = 0; i < totalLines; i++) {
        getPluckBuffer(i, totalLines);
    }
}

init();

// --- Mouse / Touch Interaction ---

function getPointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
        x: clientX - rect.left,
        y: clientY - rect.top
    };
}

function findNearestPoint(x, y) {
    let nearest = null;
    let minDist = grabRadius;
    for (const p of points) {
        if (p.pinned) continue;
        const dx = p.x - x;
        const dy = p.y - y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < minDist) {
            minDist = dist;
            nearest = p;
        }
    }
    return nearest;
}

function onPointerDown(e) {
    const pos = getPointerPos(e);
    mouseX = pos.x;
    mouseY = pos.y;
    dragStartX = pos.x;
    dragStartY = pos.y;
    draggedPoint = findNearestPoint(pos.x, pos.y);
    if (draggedPoint) {
        isDragging = true;
    }
}

function onPointerMove(e) {
    const pos = getPointerPos(e);
    mouseX = pos.x;
    mouseY = pos.y;
}

function onPointerUp() {
    if (isDragging && draggedPoint) {
        // Calculate pull intensity based on distance from rest position
        const dx = draggedPoint.x - draggedPoint.restX;
        const dy = draggedPoint.y - draggedPoint.restY;
        const pullDist = Math.sqrt(dx * dx + dy * dy);
        const intensity = Math.min(1.0, pullDist / 150); // Normalize: 150px = max intensity

        // Only play if pulled far enough (like a real guitar — need to pluck it)
        if (intensity > 0.05) {
            const totalLines = Math.floor(canvas.height / lineSpacing);
            playPluck(draggedPoint.stringIndex, totalLines, intensity, draggedPoint.x);
            onStringPlayed(draggedPoint.stringIndex);
        }
    }
    isDragging = false;
    draggedPoint = null;
}

canvas.addEventListener('mousedown', onPointerDown);
canvas.addEventListener('mousemove', onPointerMove);
canvas.addEventListener('mouseup', onPointerUp);

canvas.addEventListener('touchstart', (e) => { e.preventDefault(); onPointerDown(e); }, { passive: false });
canvas.addEventListener('touchmove', (e) => { e.preventDefault(); onPointerMove(e); }, { passive: false });
canvas.addEventListener('touchend', onPointerUp);

// --- Keyboard Interaction ---

function pluckString(stringIndex) {
    const strPoints = points.filter(p => p.stringIndex === stringIndex);
    if (strPoints.length === 0) return;

    // Find middle points and displace them downward (like a real pluck)
    const midIdx = Math.floor(strPoints.length / 2);
    const pluckDepth = 80; // How far to pull down

    for (let i = midIdx - 3; i <= midIdx + 3; i++) {
        if (i >= 0 && i < strPoints.length && !strPoints[i].pinned) {
            // Give the point a downward velocity by offsetting its old position
            const falloff = 1 - Math.abs(i - midIdx) / 4;
            strPoints[i].oldY = strPoints[i].y - pluckDepth * falloff;
        }
    }

    // Play the sound
    const totalLines = Math.floor(canvas.height / lineSpacing);
    const midPoint = strPoints[midIdx];
    playPluck(stringIndex, totalLines, 0.8, midPoint ? midPoint.x : canvas.width / 2);
}

document.addEventListener('keydown', (e) => {
    if (e.repeat) return; // Ignore key held down
    if (e.ctrlKey || e.metaKey || e.altKey) return; // Leave browser shortcuts alone

    const key = e.key.toUpperCase();
    const totalLines = Math.floor(canvas.height / lineSpacing);

    for (let i = 0; i < totalLines; i++) {
        if (getStringLabel(i) === key) {
            pluckString(i);
            onStringPlayed(i);
            break;
        }
    }
});

// --- Physics ---

function physicsStep() {
    if (isDragging && draggedPoint) {
        draggedPoint.x = mouseX;
        draggedPoint.y = mouseY;
        draggedPoint.oldX = mouseX;
        draggedPoint.oldY = mouseY;
    }

    for (const p of points) {
        if (p.pinned) continue;
        if (isDragging && p === draggedPoint) continue;

        const vx = (p.x - p.oldX) * damping;
        const vy = (p.y - p.oldY) * damping;
        p.oldX = p.x;
        p.oldY = p.y;
        p.x += vx;
        p.y += vy + gravity;
    }

    for (let i = 0; i < iterations; i++) {
        const forward = (i % 2 === 0);
        for (const strCon of stringConstraints) {
            if (forward) {
                for (let j = 0; j < strCon.length; j++) {
                    strCon[j].update();
                }
            } else {
                for (let j = strCon.length - 1; j >= 0; j--) {
                    strCon[j].update();
                }
            }
        }
    }

    if (isDragging && draggedPoint) {
        draggedPoint.x = mouseX;
        draggedPoint.y = mouseY;
    }
}

function update() {
    for (let s = 0; s < substeps; s++) {
        physicsStep();
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#999';
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';

    ctx.beginPath();
    for (const c of constraints) {
        ctx.moveTo(c.p1.x, c.p1.y);
        ctx.lineTo(c.p2.x, c.p2.y);
    }
    ctx.stroke();

    // Song mode: the string to play next is drawn in the accent colour
    const next = nextString();
    if (next !== null && stringConstraints[next]) {
        ctx.strokeStyle = ACCENT;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (const c of stringConstraints[next]) {
            ctx.moveTo(c.p1.x, c.p1.y);
            ctx.lineTo(c.p2.x, c.p2.y);
        }
        ctx.stroke();
    }

    // Draw string labels; in song mode the song's own keys are dark and the next one is highlighted
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const totalLines = Math.floor(canvas.height / lineSpacing);
    for (let i = 0; i < totalLines; i++) {
        const y = (i + 1) * lineSpacing;
        ctx.fillStyle = i === next ? ACCENT : (song && i < tuning.length) ? '#3b3226' : song ? '#c9bfae' : '#888';
        ctx.fillText(getStringLabel(i), 5, y);
    }

    if (isDragging && draggedPoint) {
        ctx.beginPath();
        ctx.arc(draggedPoint.x, draggedPoint.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#e74c3c';
        ctx.fill();
    }

    requestAnimationFrame(() => {
        update();
        draw();
    });
}

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    init();
    renderSongUI();
});

// --- Song mode ---

const ACCENT = '#c0392b';
const NOTE_STEPS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function noteToFreq(name) {
    const m = name.match(/^([A-G])([#b]?)(-?\d)$/);
    const step = NOTE_STEPS[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    const midi = (Number(m[3]) + 1) * 12 + step;
    return 440 * Math.pow(2, (midi - 69) / 12);
}

let song = null;        // the chosen song, or null for free play
let songStrings = [];   // the string index for each note of the song
let songPos = 0;        // which note the player is on
let listenTimers = [];  // pending notes while "Listen" plays the song
let finished = false;

const ui = {
    select: document.getElementById('song'),
    listen: document.getElementById('listen'),
    track: document.getElementById('track'),
    status: document.getElementById('status')
};

function nextString() {
    if (!song || finished) return null;
    return songStrings[songPos];
}

function retune() {
    pluckBuffers = {};
    const totalLines = Math.floor(canvas.height / lineSpacing);
    stringFrequencies = [];
    for (let i = 0; i < totalLines; i++) {
        stringFrequencies.push(getStringFrequency(i, totalLines));
        getPluckBuffer(i, totalLines);
    }
}

function stopListening() {
    listenTimers.forEach(clearTimeout);
    listenTimers = [];
    ui.listen.textContent = 'Listen';
    ui.listen.setAttribute('aria-pressed', 'false');
}

function selectSong(id) {
    stopListening();
    song = SONGS.find(s => s.id === id) || null;
    songPos = 0;
    finished = false;
    if (song) {
        // One string per distinct pitch, sorted low to high
        const pitches = [...new Set(song.notes.map(n => n[0]))].sort((a, b) => noteToFreq(a) - noteToFreq(b));
        tuning = pitches.map(noteToFreq);
        songStrings = song.notes.map(n => pitches.indexOf(n[0]));
    } else {
        tuning = null;
        songStrings = [];
    }
    retune();
    renderSongUI();
}

function onStringPlayed(i) {
    if (!song || listenTimers.length || finished) return;
    if (i !== songStrings[songPos]) {
        ui.status.textContent = `That was ${getStringLabel(i)}. Press ${getStringLabel(songStrings[songPos])} next.`;
        return;
    }
    songPos++;
    if (songPos >= songStrings.length) {
        finished = true;
        renderSongUI();
        ui.status.textContent = `Well played. That was ${song.title}. Press any song key to go again.`;
        setTimeout(() => { if (finished) { finished = false; songPos = 0; renderSongUI(); } }, 2500);
        return;
    }
    renderSongUI();
}

function listen() {
    if (!song) return;
    if (listenTimers.length) { stopListening(); songPos = 0; renderSongUI(); return; }
    finished = false;
    ui.listen.textContent = 'Stop';
    ui.listen.setAttribute('aria-pressed', 'true');
    const beatMs = 60000 / song.bpm;
    let t = 300;
    song.notes.forEach((note, k) => {
        listenTimers.push(setTimeout(() => {
            songPos = k;
            pluckString(songStrings[k]);
            renderSongUI();
        }, t));
        t += note[1] * beatMs;
    });
    listenTimers.push(setTimeout(() => { stopListening(); songPos = 0; renderSongUI(); }, t + 400));
}

function renderSongUI() {
    if (!song) {
        ui.track.innerHTML = '';
        ui.listen.hidden = true;
        ui.status.textContent = 'Free play: pluck any string, or press its letter.';
        return;
    }
    ui.listen.hidden = false;
    // Show the keys from the current note onwards, with a couple already played for context
    const from = Math.max(0, songPos - 2);
    const keys = songStrings.slice(from, from + 11).map((s, k) => {
        const idx = from + k;
        const cls = finished || idx < songPos ? 'done' : idx === songPos ? 'now' : '';
        return `<span class="${cls}">${getStringLabel(s)}</span>`;
    });
    ui.track.innerHTML = keys.join('');
    const total = songStrings.length;
    if (!finished) {
        ui.status.textContent = listenTimers.length
            ? `Listening: ${song.title}`
            : `${song.credit}. Note ${songPos + 1} of ${total}.`;
    }
}

// One heading per group, in the order the groups first appear in songs.js
const groups = {};
SONGS.forEach(s => {
    if (!groups[s.group]) {
        groups[s.group] = document.createElement('optgroup');
        groups[s.group].label = s.group;
        ui.select.appendChild(groups[s.group]);
    }
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.title;
    groups[s.group].appendChild(opt);
});
ui.select.addEventListener('change', () => {
    selectSong(ui.select.value);
    ui.select.blur(); // so letter keys pluck strings instead of jumping through the list
});
ui.listen.addEventListener('click', () => { listen(); ui.listen.blur(); });

// After the song finishes, any of its keys starts it again from the top
document.addEventListener('keydown', () => { if (finished) { finished = false; songPos = 0; renderSongUI(); } }, true);

selectSong('');

// Start drawing once the song state above exists
draw();
