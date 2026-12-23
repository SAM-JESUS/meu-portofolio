
/* ==========================================
   SJS - SMOOTH TRIANGULAR ASSEMBLY
   Canvas + RequestAnimationFrame
========================================== */

(() => {

    const logo = document.querySelector("#sjs-logo");

    if (!logo) return;

    const imagem = logo.querySelector(".logo-full");

    if (!imagem) return;

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let animating = false;

    // CONFIGURAÇÕES
    const CONFIG = {
        cols: 12,
        rows: 4,
        duration: 950,
        stagger: 200
    };

    // ALEATORIEDADE
    function random(min, max) {
        return Math.random() * (max - min) + min;
    }

    // EFEITO DE SUAVIZAÇÃO
    function easeOut(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    // MONTAR LOGO
    function animateLogo() {

        if (animating || prefersReducedMotion.matches) return;

        const rect = logo.getBoundingClientRect();

        const W = rect.width;
        const H = rect.height;

        if (!W || !H) return;

        animating = true;

        // CRIAR UM ÚNICO CANVAS
        const canvas = document.createElement("canvas");

        canvas.className = "logo-canvas";
        canvas.setAttribute("aria-hidden", "true");

        const ctx = canvas.getContext("2d", {
            alpha: true
        });

        if (!ctx) {
            animating = false;
            return;
        }

        const dpr = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        logo.appendChild(canvas);
        logo.classList.add("is-animating");

        // CRIAR MALHA
        const points = [];

        for (let j = 0; j <= CONFIG.rows; j++) {

            points[j] = [];

            for (let i = 0; i <= CONFIG.cols; i++) {

                let x = i / CONFIG.cols * W;
                let y = j / CONFIG.rows * H;

                if (i > 0 && i < CONFIG.cols) {
                    x += random(-1, 1);
                }

                if (j > 0 && j < CONFIG.rows) {
                    y += random(-1.5, 1.5);
                }

                points[j][i] = { x, y };
            }
        }

        // CRIAR FRAGMENTOS NA MEMÓRIA
        const fragments = [];

        for (let j = 0; j < CONFIG.rows; j++) {

            for (let i = 0; i < CONFIG.cols; i++) {

                const a = points[j][i];
                const b = points[j][i + 1];
                const c = points[j + 1][i + 1];
                const d = points[j + 1][i];

                const triangles = random(0, 1) > 0.5
                    ? [[a, b, c], [a, c, d]]
                    : [[a, b, d], [b, c, d]];

                triangles.forEach(triangle => {

                    const cx = (
                        triangle[0].x +
                        triangle[1].x +
                        triangle[2].x
                    ) / 3;

                    const cy = (
                        triangle[0].y +
                        triangle[1].y +
                        triangle[2].y
                    ) / 3;

                    fragments.push({

                        points: triangle,

                        cx,
                        cy,

                        // POSIÇÃO INICIAL
                        dx: random(-W * 0.65, W * 0.65),
                        dy: random(-H * 1.5, H * 1.5),

                        // ROTAÇÃO
                        rotation: random(-1.5, 1.5),

                        // ESCALA
                        scale: random(0.7, 1.2),

                        // ATRASO INDIVIDUAL
                        delay: random(0, CONFIG.stagger)

                    });

                });

            }

        }

        const startTime = performance.now();

        // DESENHAR CADA FRAGMENTO
        function drawFragment(fragment, progress) {

            const localProgress = Math.max(
                0,
                Math.min(
                    1,
                    (progress - fragment.delay) / CONFIG.duration
                )
            );

            const eased = easeOut(localProgress);

            const remaining = 1 - eased;

            ctx.save();

            // MOVIMENTAÇÃO
            ctx.translate(
                fragment.cx + fragment.dx * remaining,
                fragment.cy + fragment.dy * remaining
            );

            ctx.rotate(fragment.rotation * remaining);

            const scale =
                fragment.scale +
                (1 - fragment.scale) * eased;

            ctx.scale(scale, scale);

            const [a, b, c] = fragment.points;

            // RECORTAR O TRIÂNGULO
            ctx.beginPath();

            ctx.moveTo(a.x - fragment.cx, a.y - fragment.cy);
            ctx.lineTo(b.x - fragment.cx, b.y - fragment.cy);
            ctx.lineTo(c.x - fragment.cx, c.y - fragment.cy);

            ctx.closePath();
            ctx.clip();

            // DESENHAR A IMAGEM ORIGINAL
            ctx.drawImage(
                imagem,
                -fragment.cx,
                -fragment.cy,
                W,
                H
            );

            ctx.restore();

            // CONTORNO NEON DOS FRAGMENTOS
            ctx.save();

            ctx.translate(
                fragment.cx + fragment.dx * remaining,
                fragment.cy + fragment.dy * remaining
            );

            ctx.rotate(fragment.rotation * remaining);
            ctx.scale(scale, scale);

            ctx.beginPath();

            ctx.moveTo(a.x - fragment.cx, a.y - fragment.cy);
            ctx.lineTo(b.x - fragment.cx, b.y - fragment.cy);
            ctx.lineTo(c.x - fragment.cx, c.y - fragment.cy);
            ctx.closePath();

            ctx.strokeStyle = `rgba(40, 130, 255, ${remaining * .45})`;
            ctx.lineWidth = 0.6;

            ctx.shadowColor = "#168bff";
            ctx.shadowBlur = remaining * 5;

            ctx.stroke();

            ctx.restore();

        }

        // ANIMAÇÃO PRINCIPAL
        function render(now) {

            const elapsed = now - startTime;

            const totalDuration =
                CONFIG.duration + CONFIG.stagger;

            const progress = Math.min(
                elapsed,
                totalDuration
            );

            ctx.clearRect(0, 0, W, H);

            fragments.forEach(fragment => {
                drawFragment(fragment, progress);
            });

            // CONTINUAR ANIMANDO
            if (elapsed < totalDuration) {

                requestAnimationFrame(render);

            } else {

                // REVELAR LOGO COMPLETO
                canvas.style.opacity = "0";

                logo.classList.remove("is-animating");

                setTimeout(() => {

                    canvas.remove();
                    animating = false;

                }, 220);

            }

        }

        requestAnimationFrame(render);

    }

    // ANIMAÇÃO AO CARREGAR
    function start() {

        animateLogo();

    }

    // ESPERAR A IMAGEM CARREGAR
    if (imagem.complete && imagem.naturalWidth > 0) {

        start();

    } else {

        imagem.addEventListener("load", start, {
            once: true
        });

    }

    // REPETIR QUANDO O MOUSE ENTRAR
    logo.addEventListener("pointerenter", () => {

        animateLogo();

    });

    // REPETIR COM NAVEGAÇÃO POR TECLADO
    logo.addEventListener("focus", () => {

        animateLogo();

    });

})();
