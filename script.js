/**
 * The Canopy - Main Script
 */

document.addEventListener('DOMContentLoaded', () => {
    init360Tour();
    initLocationMap();
});

/**
 * Simulates a 360 Degree Virtual Tour using HTML Canvas
 */
function init360Tour() {
    const canvas = document.getElementById('tourCanvas');
    const ctx = canvas.getContext('2d');

    // State
    let isDragging = false;
    let startX = 0;
    let offset = 0;

    // Draw initial scene
    drawScene(ctx, offset);

    // Event Listeners
    canvas.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.offsetX;
        canvas.style.cursor = 'grabbing';
    });

    window.addEventListener('mouseup', () => {
        isDragging = false;
        canvas.style.cursor = 'grab';
    });

    canvas.addEventListener('mousemove', (e) => {
        if (!isDragging) return;

        const dx = e.offsetX - startX;
        offset += dx;
        startX = e.offsetX;

        drawScene(ctx, offset);
    });
}

function drawScene(ctx, offset) {
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;

    // Clear
    ctx.clearRect(0, 0, width, height);

    // Sky
    ctx.fillStyle = '#81D4FA';
    ctx.fillRect(0, 0, width, height);

    // Draw "Room" walls (simulated by vertical strips that move)
    const wallWidth = 200;
    const numWalls = 10;
    const colors = ['#6D4C41', '#5D4037', '#4E342E', '#795548', '#8D6E63'];

    ctx.save();

    // Background trees (Parallax slow)
    for (let i = 0; i < 20; i++) {
        let x = ((i * 100 + offset * 0.2) % (width + 100)) - 100;
        if (x < -100) x += (width + 200); // wrap around

        ctx.fillStyle = '#1B5E20';
        ctx.beginPath();
        ctx.moveTo(x, height);
        ctx.lineTo(x + 30, height - 150 - (i % 5) * 20);
        ctx.lineTo(x + 60, height);
        ctx.fill();
    }

    // Foreground "walls" of the treehouse
    for (let i = 0; i < numWalls; i++) {
        // Simple distinct features for walls
        // We simulate a 360 loop by using modulo on the offset position relative to wall index

        // Calculate position based on offset
        // Total "world" width = wallWidth * numWalls
        const totalWorldWidth = wallWidth * numWalls;
        let x = (i * wallWidth + offset) % totalWorldWidth;

        // Wrap logic for infinite scroll effect
        if (x < -wallWidth) {
            x += totalWorldWidth;
        } else if (x > width) {
            x -= totalWorldWidth;
        }

        // Draw Wall
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(x, 0, wallWidth, height);

        // Draw Window
        if (i % 2 === 0) {
            ctx.fillStyle = '#Cceeff'; // Window glass
            ctx.fillRect(x + 50, 100, 100, 150);

            // Window frame
            ctx.strokeStyle = '#3E2723';
            ctx.lineWidth = 5;
            ctx.strokeRect(x + 50, 100, 100, 150);

            // View through window (simple circle sun/moon)
            ctx.fillStyle = '#FFF9C4';
            ctx.beginPath();
            ctx.arc(x + 100, 150, 20, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Decor on wall
            ctx.fillStyle = '#FFF9C4';
            ctx.font = '20px Montserrat';
            ctx.fillText('Workspace ' + (i + 1), x + 50, 200);
        }
    }

    ctx.restore();

    // Compass / HUD
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(10, height - 40, 150, 30);
    ctx.fillStyle = 'white';
    ctx.font = '14px sans-serif';
    ctx.fillText('Drag to Look Around', 20, height - 20);
}

/**
 * Simulates Location Finder Map
 */
function initLocationMap() {
    const locations = [
        { id: 1, name: 'Redwood Sanctuary', coords: { x: 20, y: 30 }, desc: 'Deep in the ancient forests.' },
        { id: 2, name: 'Alpine Perch', coords: { x: 60, y: 20 }, desc: 'High altitude focus.' },
        { id: 3, name: 'Coastal Canopy', coords: { x: 40, y: 70 }, desc: 'Ocean breezes and pine.' },
        { id: 4, name: 'Jungle Hub', coords: { x: 80, y: 60 }, desc: 'Vibrant creativity.' },
    ];

    const listContainer = document.getElementById('locationList');
    const mapContainer = document.getElementById('mapContainer');

    // Create Map Canvas/Div
    mapContainer.innerHTML = ''; // Clear placeholder
    mapContainer.style.position = 'relative';

    // Render "Map" (Background Image approximation)
    const mapBg = document.createElement('div');
    mapBg.style.width = '100%';
    mapBg.style.height = '100%';
    mapBg.style.background = 'linear-gradient(to bottom, #A5D6A7, #81C784)'; // Simple land map color
    mapBg.style.position = 'absolute';
    mapContainer.appendChild(mapBg);

    // Render Pins
    locations.forEach(loc => {
        // List Item
        const item = document.createElement('a');
        item.className = 'list-group-item list-group-item-action';
        item.innerHTML = `<div class="d-flex w-100 justify-content-between"><h5 class="mb-1">${loc.name}</h5></div><small>${loc.desc}</small>`;
        item.onclick = () => activateLocation(loc.id);
        listContainer.appendChild(item);

        // Map Pin
        const pin = document.createElement('div');
        pin.className = 'map-pin';
        pin.id = `pin-${loc.id}`;
        pin.style.left = loc.coords.x + '%';
        pin.style.top = loc.coords.y + '%';
        pin.style.position = 'absolute';
        pin.style.width = '20px';
        pin.style.height = '20px';
        pin.style.backgroundColor = '#6D4C41';
        pin.style.borderRadius = '50%';
        pin.style.border = '2px solid #FFF9C4';
        pin.style.cursor = 'pointer';
        pin.style.transform = 'translate(-50%, -50%)';
        pin.title = loc.name;

        pin.onclick = () => activateLocation(loc.id);

        mapBg.appendChild(pin);
    });

    function activateLocation(id) {
        // Update List
        Array.from(listContainer.children).forEach(child => child.classList.remove('active'));
        // Find index (simple approximation as we built them in order)
        const index = locations.findIndex(l => l.id === id);
        if (listContainer.children[index]) listContainer.children[index].classList.add('active');

        // Update Pins
        document.querySelectorAll('.map-pin').forEach(p => {
            p.style.backgroundColor = '#6D4C41';
            p.style.zIndex = '1';
            p.style.transform = 'translate(-50%, -50%) scale(1)';
        });
        const activePin = document.getElementById(`pin-${id}`);
        if (activePin) {
            activePin.style.backgroundColor = '#FFD700'; // Highlight
            activePin.style.zIndex = '10';
            activePin.style.transform = 'translate(-50%, -50%) scale(1.5)';
        }
    }
}
