const file = document.getElementById("file");
const audio = document.getElementById("audio");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const particles = []

let audioCtx;
let analyzer;
let data;

file.onchange = () => {
    if (!file.files.length) return;

    audio.src = URL.createObjectURL(file.files[0]);
};

audio.onplay =() => {
    if (!audioCtx) {
        audioCtx = new AudioContext();

        const source = audioCtx.createMediaElementSource(audio);
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer);
        analyzer.connect(audioCtx.destination);

        analyzer.fftSize = 256;
        analyzer.smoothingTimeConstant = 0.5;

        data = new Uint8Array(analyzer.frequencyBinCount);

        draw();
    }
    audioCtx.resume();
};

for (let i = 0; i < 100; i++){
    particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: Math.random() * 2 - 1,
        vy: Math.random() * 2 - 1
    });
}

function draw() {
    analyzer.getByteFrequencyData(data);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let total = 0;
    for (let i = 0; i < 8; i++) {
        total += data[i];
    }
    const bass = total / 8 /255;

    ctx.fillStyle = "white";
    
    for (const p of particles) {
        p.x += p.vx * (1 + bass * bass * 8);
        p.y += p.vy * (1 + bass * bass * 8);

        p.x = (p.x + canvas.width) % canvas.width;
        p.y = (p.y + canvas.height) % canvas.height;

        ctx.beginPath();
        ctx.arc(p.x, p.y, 1 + bass * 3, 0, Math.PI * 2);
        ctx.fill();
    }
    
    const barWidth = canvas.width / data.length;

    for (let i = 0; i < data.length; i++) {
        const bassBoost = 1 - (i / data.length) * 0.5;
        const height = (data[i] / 255) * canvas.height * bassBoost;

        ctx.fillStyle = `hsl(${i / data.length * 360 + 5}, 80%, 60%)`;
        ctx.fillRect(
            i * barWidth,
            canvas.height - height,
            barWidth - 1,
            height
        );
    }
    requestAnimationFrame(draw);

}