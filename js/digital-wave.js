/* =========================================
   SJS PORTFOLIO
   DIGITAL WAVE + PARTICLES
========================================= */

document.documentElement.classList.add("wave-ready");

const sections = document.querySelectorAll(".wave-section");

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

const symbols = [
    "01",
    "10",
    "</>",
    "{}",
    "JS",
    "CSS",
    "HTML",
    "=>",
    "const",
    "&&",
    "function",
    "web"
];

sections.forEach((section) => {

    const canvas = document.createElement("canvas");

    canvas.className = "digital-wave-canvas";

    canvas.setAttribute("aria-hidden", "true");

    section.appendChild(canvas);

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    let width = 0;
    let height = 0;

    let time = 0;

    let animationId = null;

    let isVisible = false;

    const elements = [
        ...section.querySelectorAll(".wave-reveal")
    ];

    /* =====================================
       DIMENSIONAMENTO DO CANVAS
    ===================================== */

    function resizeCanvas() {

        const rect = section.getBoundingClientRect();

        width = rect.width;
        height = rect.height;

        const pixelRatio = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        canvas.width = Math.round(width * pixelRatio);

        canvas.height = Math.round(height * pixelRatio);

        ctx.setTransform(
            pixelRatio,
            0,
            0,
            pixelRatio,
            0,
            0
        );

    }


    /* =====================================
       POSIÇÃO DA ONDA
    ===================================== */

    function getWavePosition(x, layer) {

        const center = height * 0.58;

        const firstWave = Math.sin(
            x * 0.012 + time + layer
        ) * 32;

        const secondWave = Math.cos(
            x * 0.006 - time * 0.8
        ) * 20;

        const thirdWave = Math.sin(
            x * 0.003 + time * 0.5
        ) * 12;

        return center + firstWave + secondWave + thirdWave;

    }


    /* =====================================
       DESENHO DAS LINHAS DIGITAIS
    ===================================== */

    function drawLines() {

        for (let layer = 0; layer < 5; layer++) {

            ctx.beginPath();

            for (let x = 0; x <= width; x += 8) {

                const y =
                    getWavePosition(x, layer * 0.6)
                    + layer * 15;

                if (x === 0) {

                    ctx.moveTo(x, y);

                } else {

                    ctx.lineTo(x, y);

                }

            }

            ctx.strokeStyle =
                `rgba(56, 189, 248, ${0.12 + layer * 0.035})`;

            ctx.lineWidth = 1;

            ctx.stroke();

        }

    }


    /* =====================================
       PARTÍCULAS LUMINOSAS
    ===================================== */

    function drawParticles() {

        const particleCount = width < 600 ? 35 : 75;

        for (let i = 0; i < particleCount; i++) {

            const x = (
                i * 83 + time * 20
            ) % Math.max(width, 1);

            const y =
                getWavePosition(x, 0)
                + Math.sin(i * 1.8 + time * 2) * 35;

            const radius =
                1.2 + Math.sin(time + i) * 0.5;

            ctx.beginPath();

            ctx.arc(
                x,
                y,
                Math.max(radius, 0.5),
                0,
                Math.PI * 2
            );

            ctx.fillStyle = "rgba(56, 189, 248, 0.8)";

            ctx.shadowBlur = 10;

            ctx.shadowColor = "#0ea5e9";

            ctx.fill();

        }

        ctx.shadowBlur = 0;

    }


    /* =====================================
       CARACTERES DE PROGRAMAÇÃO
    ===================================== */

    function drawCode() {

        ctx.font = "12px monospace";

        for (let i = 0; i < 25; i++) {

            const x = (
                i * 113 + time * 18
            ) % Math.max(width, 1);

            const y =
                getWavePosition(x, 0)
                + Math.sin(i + time) * 45;

            ctx.fillStyle =
                "rgba(56, 189, 248, 0.55)";

            ctx.fillText(
                symbols[i % symbols.length],
                x,
                y
            );

        }

    }


    /* =====================================
       DESENHO GERAL
    ===================================== */

    function drawWave() {

        ctx.clearRect(0, 0, width, height);

        drawLines();

        drawParticles();

        drawCode();

    }


    /* =====================================
       ANIMAÇÃO
    ===================================== */

    function animate() {

        if (!isVisible || reducedMotion) return;

        time += 0.025;

        drawWave();

        animationId = requestAnimationFrame(animate);

    }


    /* =====================================
       REVELAÇÃO DOS ELEMENTOS
    ===================================== */

    function revealElements() {

        elements.forEach((element, index) => {

            element.style.setProperty(
                "--reveal-delay",
                `${index * 90}ms`
            );

            element.classList.add("wave-visible");

        });

    }


    /* =====================================
       RESET DA REVELAÇÃO
    ===================================== */

    function resetElements() {

        elements.forEach((element) => {

            element.classList.remove("wave-visible");

            element.style.removeProperty("--reveal-delay");

        });

    }


    /* =====================================
       OBSERVADOR DAS SEÇÕES
    ===================================== */

    const observer = new IntersectionObserver(

        (entries) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {

                    if (isVisible) return;

                    isVisible = true;

                    resizeCanvas();

                    resetElements();

                    if (reducedMotion) {

                        drawWave();

                        revealElements();

                    } else {

                        time = 0;

                        cancelAnimationFrame(animationId);

                        animate();

                        requestAnimationFrame(() => {

                            if (isVisible) {

                                revealElements();

                            }

                        });

                    }

                } else {

                    isVisible = false;

                    cancelAnimationFrame(animationId);

                    resetElements();

                    ctx.clearRect(
                        0,
                        0,
                        width,
                        height
                    );

                }

            });

        },

        {
            threshold: 0.05
        }

    );


    /* =====================================
       INICIAR OBSERVADOR
    ===================================== */

    observer.observe(section);


    /* =====================================
       REDIMENSIONAMENTO
    ===================================== */

    window.addEventListener("resize", () => {

        resizeCanvas();

        if (isVisible) {

            drawWave();

        }

    });

    resizeCanvas();

});