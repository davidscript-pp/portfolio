(() => {
    const canvas = document.getElementById('toolsGlobeCanvas');
    const pillsWrap = document.getElementById('toolsPills');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const TOOLS = [
        { label: 'KOTLIN', short: 'KT', bg: '#7F52FF', fg: '#FFFFFF', ring: '#A8F524' },
        { label: 'SUPABASE', short: 'SB', bg: '#3ECF8E', fg: '#050806', ring: '#A8F524' },
        { label: 'FLUTTER', short: 'FL', bg: '#54C5F8', fg: '#050806', ring: '#EAEFE9' },
        { label: 'ESP32', short: 'IoT', bg: '#161C18', fg: '#A8F524', ring: '#A8F524' },
        { label: 'OPENCV', short: 'CV', bg: '#5C3EE8', fg: '#FFFFFF', ring: '#EAEFE9' },
        { label: 'PYTHON', short: 'PY', bg: '#FFD43B', fg: '#050806', ring: '#EAEFE9' },
        { label: 'GIT', short: 'GIT', bg: '#F05032', fg: '#FFFFFF', ring: '#EAEFE9' },
        { label: 'LINUX', short: 'VM', bg: '#EAEFE9', fg: '#050806', ring: '#A8F524' },
        { label: 'POSTMAN', short: 'API', bg: '#FF6C37', fg: '#FFFFFF', ring: '#EAEFE9' },
        { label: 'SQLITE', short: 'DB', bg: '#0B110D', fg: '#A8F524', ring: '#A8F524' },
        { label: 'FIGMA', short: 'UI', bg: '#A259FF', fg: '#FFFFFF', ring: '#EAEFE9' },
        { label: 'STUDIO', short: 'AS', bg: '#3DDC84', fg: '#050806', ring: '#EAEFE9' }
    ];

    const nodes = TOOLS.map((tool, i) => {
        const y = 1 - (i / (TOOLS.length - 1)) * 2;
        const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = i * 2.399963229728653;
        return {
            ...tool,
            x: Math.cos(theta) * radiusAtY,
            y,
            z: Math.sin(theta) * radiusAtY
        };
    });

    let activeIndex = 0;
    let rotX = 0.22;
    let rotY = 0;
    let velX = 0;
    let velY = 0.0032;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let pointerPos = { x: -999, y: -999 };

    function renderPills() {
        if (!pillsWrap) return;
        pillsWrap.innerHTML = '';
        TOOLS.forEach((tool, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'tool-pill' + (idx === activeIndex ? ' is-active' : '');
            btn.textContent = tool.label;
            btn.addEventListener('click', () => {
                activeIndex = idx;
                syncPills();
                const target = nodes[idx];
                rotY = -Math.atan2(target.x, target.z);
                rotX = Math.asin(Math.max(-0.7, Math.min(0.7, target.y))) * 0.45;
            });
            pillsWrap.appendChild(btn);
        });
    }

    function syncPills() {
        if (!pillsWrap) return;
        [...pillsWrap.children].forEach((el, idx) => {
            el.classList.toggle('is-active', idx === activeIndex);
        });
    }

    function rotatePoint(p, ax, ay) {
        const cy = Math.cos(ay), sy = Math.sin(ay);
        const x1 = p.x * cy + p.z * sy;
        const z1 = -p.x * sy + p.z * cy;

        const cx = Math.cos(ax), sx = Math.sin(ax);
        const y2 = p.y * cx - z1 * sx;
        const z2 = p.y * sx + z1 * cx;
        return { x: x1, y: y2, z: z2 };
    }

    function draw() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const size = 640;
        if (canvas.width !== size * dpr) {
            canvas.width = size * dpr;
            canvas.height = size * dpr;
        }
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, size, size);

        const cx = size / 2;
        const cy = size / 2;
        const r = 228;

        ctx.strokeStyle = 'rgba(168, 245, 36, 0.16)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.beginPath();
        ctx.ellipse(cx, cy, r, r * 0.34, -0.35, 0, Math.PI * 2);
        ctx.stroke();

        const projected = nodes.map((n, idx) => {
            const p = rotatePoint(n, rotX, rotY);
            const scale = (p.z + 2.2) / 3.2;
            return {
                idx,
                ...n,
                px: cx + p.x * r * (0.72 + scale * 0.28),
                py: cy + p.y * r * (0.72 + scale * 0.28),
                pz: p.z,
                scale
            };
        });

        ctx.strokeStyle = 'rgba(168, 245, 36, 0.11)';
        ctx.lineWidth = 1;
        for (let i = 0; i < projected.length; i++) {
            for (let j = i + 1; j < projected.length; j++) {
                const a = projected[i];
                const b = projected[j];
                const dist = Math.hypot(a.px - b.px, a.py - b.py);
                if (dist < 175 && a.pz > -0.45 && b.pz > -0.45) {
                    ctx.beginPath();
                    ctx.moveTo(a.px, a.py);
                    ctx.lineTo(b.px, b.py);
                    ctx.stroke();
                }
            }
        }

        projected.sort((a, b) => a.pz - b.pz);

        let hoveredIdx = -1;
        for (const item of projected) {
            const radius = 19 + item.scale * 16;
            const alpha = Math.max(0.28, Math.min(1, (item.pz + 1.25) / 2.1));
            const isHover = Math.hypot(pointerPos.x - item.px, pointerPos.y - item.py) <= radius + 6;
            if (isHover) hoveredIdx = item.idx;

            ctx.save();
            ctx.globalAlpha = alpha;

            if (item.idx === activeIndex || isHover) {
                ctx.beginPath();
                ctx.arc(item.px, item.py, radius + 7, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(168, 245, 36, 0.7)';
                ctx.lineWidth = 2;
                ctx.stroke();
            }

            ctx.beginPath();
            ctx.arc(item.px, item.py, radius, 0, Math.PI * 2);
            ctx.fillStyle = item.bg;
            ctx.fill();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = item.ring;
            ctx.stroke();

            ctx.fillStyle = item.fg;
            ctx.font = `700 ${Math.round(radius * 0.44)}px "Space Mono", monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(item.short, item.px, item.py + 1);

            ctx.globalAlpha = Math.max(0.45, alpha);
            ctx.fillStyle = item.idx === activeIndex || isHover ? '#A8F524' : '#EAEFE9';
            ctx.font = '600 11px "Space Mono", monospace';
            ctx.fillText(item.label, item.px, item.py + radius + 14);
            ctx.restore();
        }

        if (hoveredIdx !== -1 && hoveredIdx !== activeIndex) {
            activeIndex = hoveredIdx;
            syncPills();
        }

        if (!dragging) {
            rotY += velY;
            rotX += velX;
            velX *= 0.94;
            velY = velY * 0.985 + 0.0028 * 0.015;
            rotX = Math.max(-0.65, Math.min(0.65, rotX));
        }

        ctx.restore();
        requestAnimationFrame(draw);
    }

    function toCanvasCoords(e) {
        const rect = canvas.getBoundingClientRect();
        return {
            x: ((e.clientX - rect.left) / rect.width) * 640,
            y: ((e.clientY - rect.top) / rect.height) * 640
        };
    }

    canvas.addEventListener('pointerdown', (e) => {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener('pointermove', (e) => {
        pointerPos = toCanvasCoords(e);
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        velY = dx * 0.008;
        velX = dy * 0.008;
        rotY += velY;
        rotX = Math.max(-0.65, Math.min(0.65, rotX + velX));
    });

    const stopDrag = () => { dragging = false; };
    canvas.addEventListener('pointerup', stopDrag);
    canvas.addEventListener('pointercancel', stopDrag);
    canvas.addEventListener('pointerleave', () => {
        dragging = false;
        pointerPos = { x: -999, y: -999 };
    });

    renderPills();
    draw();
})();