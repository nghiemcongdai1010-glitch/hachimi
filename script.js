
// ==================== CODE GỐC CỦA BẠN – CHỈ SỬA 2 CHỖ NHỎ ====================

const canvas = document.getElementById('pinkboard');
const context = canvas.getContext('2d');

// Cài kích thước canvas
function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.onresize = resize;
resize();

// Settings gốc
const settings = {
    particles: {
        length: 500,
        duration: 2,
        velocity: 135,
        effect: -0.35,
        size: 14,
    },
};

// RequestAnimationFrame polyfill (giữ nguyên)
(function() {
    var b = 0;
    var c = ["ms", "moz", "webkit", "o"];
    for (var a = 0; a < c.length && !window.requestAnimationFrame; ++a) {
        window.requestAnimationFrame = window[c[a] + "RequestAnimationFrame"];
        window.cancelAnimationFrame = window[c[a] + "CancelAnimationFrame"] || window[c[a] + "CancelRequestAnimationFrame"];
    }
    if (!window.requestAnimationFrame) {
        window.requestAnimationFrame = function(h, e) {
            var d = new Date().getTime();
            var f = Math.max(0, 16 - (d - b));
            var g = window.setTimeout(function() { h(d + f) }, f);
            b = d + f;
            return g;
        }
    }
    if (!window.cancelAnimationFrame) window.cancelAnimationFrame = function(d) { clearTimeout(d) };
}());

// Point & Particle & ParticlePool – giữ nguyên 100%
class Point {
    constructor(x = 0, y = 0) { this.x = x; this.y = y; }
    clone() { return new Point(this.x, this.y); }
    length(length) {
        if (typeof length == 'undefined') return Math.sqrt(this.x * this.x + this.y * this.y);
        this.normalize();
        this.x *= length;
        this.y *= length;
        return this;
    }
    normalize() {
        var length = this.length();
        this.x /= length;
        this.y /= length;
        return this;
    }
}

class Particle {
    constructor() {
        this.position = new Point();
        this.velocity = new Point();
        this.acceleration = new Point();
        this.age = 0;
    }
    initialize(x, y, dx, dy) {
        this.position.x = x;
        this.position.y = y;
        this.velocity.x = dx;
        this.velocity.y = dy;
        this.acceleration.x = dx * settings.particles.effect;
        this.acceleration.y = dy * settings.particles.effect;
        this.age = 0;
    }
    update(deltaTime) {
        this.position.x += this.velocity.x * deltaTime;
        this.position.y += this.velocity.y * deltaTime;
        this.velocity.x += this.acceleration.x * deltaTime;
        this.velocity.y += this.acceleration.y * deltaTime;
        this.age += deltaTime;
    }
    draw(context, image) {
        function ease(t) { return (--t) * t * t + 1; }
        var size = image.width * ease(this.age / settings.particles.duration);
        context.globalAlpha = 1 - this.age / settings.particles.duration;
        context.drawImage(image, this.position.x - size / 2, this.position.y - size / 2, size, size);
    }
}

class ParticlePool {
    constructor(length) {
        this.particles = new Array(length);
        for (let i = 0; i < length; i++) this.particles[i] = new Particle();
        this.firstActive = 0;
        this.firstFree = 0;
        this.duration = settings.particles.duration;
    }
    add(x, y, dx, dy) {
        this.particles[this.firstFree].initialize(x, y, dx, dy);
        this.firstFree++;
        if (this.firstFree == this.particles.length) this.firstFree = 0;
        if (this.firstActive == this.firstFree) this.firstActive++;
        if (this.firstActive == this.particles.length) this.firstActive = 0;
    }
    update(deltaTime) {
        let i;
        if (this.firstActive < this.firstFree) {
            for (i = this.firstActive; i < this.firstFree; i++) this.particles[i].update(deltaTime);
        }
        if (this.firstFree < this.firstActive) {
            for (i = this.firstActive; i < this.particles.length; i++) this.particles[i].update(deltaTime);
            for (i = 0; i < this.firstFree; i++) this.particles[i].update(deltaTime);
        }
        while (this.particles[this.firstActive].age >= this.duration && this.firstActive != this.firstFree) {
            this.firstActive++;
            if (this.firstActive == this.particles.length) this.firstActive = 0;
        }
    }
    draw(context, image) {
        let i;
        if (this.firstActive < this.firstFree) {
            for (i = this.firstActive; i < this.firstFree; i++) this.particles[i].draw(context, image);
        }
        if (this.firstFree < this.firstActive) {
            for (i = this.firstActive; i < this.particles.length; i++) this.particles[i].draw(context, image);
            for (i = 0; i < this.firstFree; i++) this.particles[i].draw(context, image);
        }
    }
}

// Tạo hình trái tim particle (giữ nguyên)
const image = (function() {
    const tempCanvas = document.createElement('canvas');
    const ctx = tempCanvas.getContext('2d');
    tempCanvas.width = tempCanvas.height = settings.particles.size;

    function to(t) {
        const point = new Point(
            160 * Math.pow(Math.sin(t), 3),
            130 * Math.cos(t) - 50 * Math.cos(2*t) - 20 * Math.cos(3*t) - 10 * Math.cos(4*t) + 25
        );
        point.x = settings.particles.size / 3 + point.x * settings.particles.size / 550;
        point.y = settings.particles.size / 3 - point.y * settings.particles.size / 550;
        return point;
    }
    ctx.beginPath();
    let t = -Math.PI;
    let point = to(t);
    ctx.moveTo(point.x, point.y);
    while (t < Math.PI) {
        t += 0.01;
        point = to(t);
        ctx.lineTo(point.x, point.y);
    }
    ctx.closePath();
    ctx.fillStyle = '#ea80b0';
    ctx.fill();
    const img = new Image();
    img.src = tempCanvas.toDataURL();
    return img;
})();

const particles = new ParticlePool(settings.particles.length);
const particleRate = settings.particles.length / settings.particles.duration;
let time;

function pointOnHeart(t) {
    return new Point(
        160 * Math.pow(Math.sin(t), 3),
        130 * Math.cos(t) - 50 * Math.cos(2*t) - 20 * Math.cos(3*t) - 10 * Math.cos(4*t) + 25
    );
}

function render() {
    requestAnimationFrame(render);
    const newTime = new Date().getTime() / 1000;
    const deltaTime = newTime - (time || newTime);
    time = newTime;

    context.clearRect(0, 0, canvas.width, canvas.height);

    let amount = particleRate * deltaTime;
    for (let i = 0; i < amount; i++) {
        const pos = pointOnHeart(Math.PI - 2 * Math.PI * Math.random());
        const dir = pos.clone().length(settings.particles.velocity);
        particles.add(canvas.width / 2 + pos.x, canvas.height / 2 - pos.y, dir.x, -dir.y);
    }

    particles.update(deltaTime);
    particles.draw(context, image);
}
render();


// ==================== MƯA TRÁI TIM (giữ nguyên code bạn viết) ====================
const rainCanvas = document.getElementById('heartRain');
const rctx = rainCanvas.getContext('2d');
function resizeRainCanvas() {
    rainCanvas.width = window.innerWidth;
    rainCanvas.height = window.innerHeight;
}
resizeRainCanvas();
window.addEventListener('resize', resizeRainCanvas);
resizeRainCanvas();
window.addEventListener('resize', resizeRainCanvas);
rainCanvas.width = window.innerWidth;
rainCanvas.height = window.innerHeight;
const hearts = [];
const maxHearts = 80;
const spawnRate = 0.4;

function drawRainHeart(x, y, size, opacity = 1, rotate = 0) {
    rctx.save();
    rctx.globalAlpha = opacity;
    rctx.translate(x, y);
    rctx.rotate(rotate);
    rctx.scale(size / 28, size / 28);
    rctx.beginPath();
    rctx.moveTo(0, 10);
    rctx.bezierCurveTo(-15, -10, -25, 5, 0, 25);
    rctx.bezierCurveTo(25, 5, 15, -10, 0, 10);
    rctx.fillStyle = '#ff69b4';
    rctx.shadowBlur = 20;
    rctx.shadowColor = '#ff69b4';
    rctx.fill();
    rctx.restore();
}

function createHeart() {
    hearts.push({
        x: Math.random() * rainCanvas.width,
        y: -60,
        size: Math.random() * 18 + 12,
        speed: Math.random() * 4 + 3,
        opacity: Math.random() * 0.7 + 0.3,
        sway: Math.random() * 3 - 1.5,
        rotate: Math.random() * Math.PI * 2,
        rotateSpeed: (Math.random() - 0.5) * 0.1
    });
}

let timeRain = 0;
function animateRain() {
    rctx.clearRect(0, 0, rainCanvas.width, rainCanvas.height);
    timeRain += 0.02;

    for (let i = 0; i < spawnRate; i++) {
        if (hearts.length < maxHearts) createHeart();
    }

    for (let i = hearts.length - 1; i >= 0; i--) {
        const h = hearts[i];
        h.y += h.speed;
        h.x += Math.sin(timeRain + i) * h.sway * 0.5;
        h.rotate += h.rotateSpeed;
        drawRainHeart(h.x, h.y, h.size, h.opacity, h.rotate);
        if (h.y > rainCanvas.height + 50) hearts.splice(i, 1);
    }

    requestAnimationFrame(animateRain);
}

window.addEventListener('resize', () => {
    rainCanvas.width = window.innerWidth;
    rainCanvas.height = window.innerHeight;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// GỘP CHUNG 1 VÒNG LẶP DUY NHẤT
function animate() {
    // particle bắn tim
    const newTime = new Date().getTime() / 1000;
    const deltaTime = newTime - (time || newTime);
    time = newTime;

    context.clearRect(0, 0, canvas.width, canvas.height);

    let amount = particleRate * deltaTime;
    for (let i = 0; i < amount; i++) {
        const pos = pointOnHeart(Math.PI - 2 * Math.PI * Math.random());
        const dir = pos.clone().length(settings.particles.velocity);
        particles.add(canvas.width / 2 + pos.x, canvas.height / 2 - pos.y, dir.x, -dir.y);
    }
    particles.update(deltaTime);
    particles.draw(context, image);

    // mưa tim
    rctx.clearRect(0, 0, rainCanvas.width, rainCanvas.height);
    timeRain += 0.02;

    if (hearts.length < maxHearts) createHeart();

    for (let i = hearts.length - 1; i >= 0; i--) {
        const h = hearts[i];
        h.y += h.speed;
        h.x += Math.sin(timeRain + i) * h.sway * 0.5;
        h.rotate += h.rotateSpeed;
        drawRainHeart(h.x, h.y, h.size, h.opacity, h.rotate);
        if (h.y > rainCanvas.height + 50) hearts.splice(i, 1);
    }

    requestAnimationFrame(animate);
}
animate();   // khởi động
