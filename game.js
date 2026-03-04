// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// ==========================
// Clase Ball
// ==========================
class Ball {
    constructor(x, y, radius, speedX, speedY, color) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.speedX = speedX;
        this.speedY = speedY;
        this.color = color;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.closePath();
    }

    move() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Rebote arriba y abajo
        if (this.y - this.radius <= 0 || this.y + this.radius >= canvas.height) {
            this.speedY *= -1;
        }
    }

    reset() {
        this.x = canvas.width / 2;
        this.y = canvas.height / 2;

        this.speedX = (Math.random() > 0.5 ? 1 : -1) * Math.abs(this.speedX);
        this.speedY = (Math.random() > 0.5 ? 1 : -1) * Math.abs(this.speedY);
    }
}

// ==========================
// Clase Paddle
// ==========================
class Paddle {
    constructor(x, y, width, height, color, isPlayer = false) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.speed = 6;
        this.isPlayer = isPlayer;
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }

    move(direction) {
        if (direction === "up" && this.y > 0) {
            this.y -= this.speed;
        } else if (direction === "down" && this.y + this.height < canvas.height) {
            this.y += this.speed;
        }
    }

    autoMove(ball) {
        if (ball.y < this.y + this.height / 2 && this.y > 0) {
            this.y -= this.speed;
        } else if (ball.y > this.y + this.height / 2 && this.y + this.height < canvas.height) {
            this.y += this.speed;
        }
    }
}

// ==========================
// Clase Game
// ==========================
class Game {
    constructor() {

        // 🔥 5 pelotas diferentes
        this.balls = [
            new Ball(canvas.width/2, canvas.height/2, 8, 3, 3, "red"),
            new Ball(canvas.width/2, canvas.height/2, 12, -4, 3, "blue"),
            new Ball(canvas.width/2, canvas.height/2, 6, 5, -2, "yellow"),
            new Ball(canvas.width/2, canvas.height/2, 15, -2, 4, "green"),
            new Ball(canvas.width/2, canvas.height/2, 10, 4, -4, "purple")
        ];

        // 🔥 Jugador (DOBLE ALTURA)
        this.player = new Paddle(
            10,
            canvas.height / 2 - 100,
            15,
            200, // doble tamaño
            "cyan",
            true
        );

        // 🔥 CPU
        this.cpu = new Paddle(
            canvas.width - 25,
            canvas.height / 2 - 50,
            15,
            100,
            "orange"
        );

        this.keys = {};
    }

    draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Línea central
        ctx.setLineDash([10, 10]);
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, 0);
        ctx.lineTo(canvas.width / 2, canvas.height);
        ctx.strokeStyle = "white";
        ctx.stroke();
        ctx.setLineDash([]);

        this.balls.forEach(ball => ball.draw());
        this.player.draw();
        this.cpu.draw();
    }

    update() {

        // Movimiento jugador
        if (this.keys["ArrowUp"]) {
            this.player.move("up");
        }
        if (this.keys["ArrowDown"]) {
            this.player.move("down");
        }

        // IA sigue la primera pelota
        this.cpu.autoMove(this.balls[0]);

        this.balls.forEach(ball => {

            ball.move();

            // Colisión jugador
            if (
                ball.x - ball.radius <= this.player.x + this.player.width &&
                ball.y >= this.player.y &&
                ball.y <= this.player.y + this.player.height
            ) {
                ball.speedX *= -1;
            }

            // Colisión CPU
            if (
                ball.x + ball.radius >= this.cpu.x &&
                ball.y >= this.cpu.y &&
                ball.y <= this.cpu.y + this.cpu.height
            ) {
                ball.speedX *= -1;
            }

            // Reset si sale
            if (
                ball.x - ball.radius <= 0 ||
                ball.x + ball.radius >= canvas.width
            ) {
                ball.reset();
            }
        });
    }

    handleInput() {
        window.addEventListener("keydown", (e) => {
            this.keys[e.key] = true;
        });

        window.addEventListener("keyup", (e) => {
            this.keys[e.key] = false;
        });
    }

    run() {
        this.handleInput();

        const loop = () => {
            this.update();
            this.draw();
            requestAnimationFrame(loop);
        };

        loop();
    }
}

// Iniciar juego
const game = new Game();
game.run();