/**
 * Configuración de la página de Homenaje
 */

// Configuración de audio
const audioFile = 'audio/musica.mp3';
const audio = new Audio(audioFile);
audio.loop = true;

// Lista estática de Imágenes (28 fotos encontradas)
const imageFolder = 'images/';
const images = [
    'Kendry (1).webp', 'Kendry (2).webp', 'Kendry (3).webp', 'Kendry (4).webp',
    'Kendry (5).webp', 'Kendry (6).webp', 'Kendry (7).webp', 'Kendry (8).webp',
    'Kendry (9).webp', 'Kendry (10).webp', 'Kendry (11).webp', 'Kendry (12).webp',
    'Kendry (13).webp', 'Kendry (14).webp', 'Kendry (15).webp', 'Kendry (16).webp',
    'Kendry (17).webp', 'Kendry (18).webp', 'Kendry (19).webp', 'Kendry (20).webp',
    'Kendry (21).webp', 'Kendry (22).webp', 'Kendry (23).webp', 'Kendry (24).webp',
    'Kendry (25).webp', 'Kendry (26).webp', 'Kendry (27).webp', 'Kendry (28).webp',
    'Kendry (29).webp', 'Kendry (30).webp'
];

// Referencias al DOM
const heartsContainer = document.getElementById('hearts-container');
const audioBtn = document.getElementById('audio-toggle');
const body = document.body;

let isPlaying = false;

/**
 * Función para barajar un array (Fisher-Yates)
 */
function shuffle(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}

/**
 * Inicializa una galería individual de forma perezosa (Lazy Loading)
 */
function initGallery(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Barajar TODAS las imágenes para esta galería, pero no cargarlas aún
    const shuffledImages = shuffle(images);
    let currentIndex = 0;

    container.innerHTML = '';

    // Crear solo la PRIMERA imagen inmediatamente
    function createGalleryItem(index) {
        const item = document.createElement('div');
        item.classList.add('gallery-item');
        if (index === 0) item.classList.add('active');

        const img = document.createElement('img');
        img.src = imageFolder + shuffledImages[index];
        img.alt = `Momento ${index + 1}`;
        // Lazy loading nativo para las que no son la primera
        if (index > 0) img.loading = "lazy";

        // Detectar si la imagen no es 9:16 para aplicar fondo semitrasparente
        img.onload = () => {
            const ratio = img.naturalWidth / img.naturalHeight;
            const targetRatio = 9 / 16;
            // Si la diferencia es mayor a un margen de tolerancia (ej: 0.05), marcamos el contenedor
            if (Math.abs(ratio - targetRatio) > 0.05) {
                item.classList.add('ratio-mismatch');
            }
        };

        img.onerror = () => {
            img.src = `https://picsum.photos/seed/${index + (containerId === 'gallery-1' ? 42 : 100)}/800/1400`;
        };

        item.appendChild(img);
        container.appendChild(item);
        return item;
    }

    // Inicializar con la primera imagen
    const firstItem = createGalleryItem(0);
    // Ya está 'active' por la lógica de createGalleryItem, pero asegurémonos
    firstItem.classList.add('active');

    // Pre-cargar la SEGUNDA imagen inmediatamente
    if (shuffledImages.length > 1) {
        createGalleryItem(1);
    }

    // Función interna para cambiar imagen en este contenedor
    function nextImage() {
        const items = container.querySelectorAll('.gallery-item');
        if (shuffledImages.length === 0) return;

        const currentActive = container.querySelector('.gallery-item.active');
        const nextIndex = (currentIndex + 1) % shuffledImages.length;
        let nextItem = items[nextIndex];

        // Si por alguna razón no existe el siguiente (no debería pasar por el preload), lo creamos
        if (!nextItem) {
            nextItem = createGalleryItem(nextIndex);
        }

        // Antes de activar la siguiente, nos aseguramos que la actual se marque como 'previous'
        // Esto la mantiene debajo con opacidad 1 mientras la nueva hace su fade-in arriba.
        if (currentActive) {
            // Limpiar clases 'previous' anteriores (si quedara alguna)
            container.querySelectorAll('.gallery-item.previous').forEach(el => el.classList.remove('previous'));

            // Marcar actual como previous
            currentActive.classList.remove('active');
            currentActive.classList.add('previous');
        }

        // Activar la nueva imagen (comienza su fade-in arriba gracias al z-index en CSS)
        nextItem.classList.add('active');
        currentIndex = nextIndex;

        // Limpiar el estado 'previous' después de que la transición haya terminado
        // El CSS tiene 2s, usamos un pequeño margen extra
        setTimeout(() => {
            if (currentActive) {
                currentActive.classList.remove('previous');
            }
        }, 2100);

        // Pre-cargar la SIGUIENTE (la que vendrá después de esta que acabamos de mostrar)
        const preloadIndex = (currentIndex + 1) % shuffledImages.length;
        if (!container.querySelectorAll('.gallery-item')[preloadIndex]) {
            createGalleryItem(preloadIndex);
        }

        // Solo lanzamos confeti desde la galería principal para no saturar
        if (containerId === 'gallery-1') {
            launchConfetti();
        }
    }

    // Intervalos ligeramente diferentes para que no cambien al mismo tiempo
    const delay = containerId === 'gallery-1' ? 8000 : (containerId === 'gallery-2' ? 8500 : 9000);
    setInterval(nextImage, delay);
}

/**
 * Lanza una explosión de confeti (detrás de la tarjeta)
 */
function launchConfetti() {
    const duration = 1.5 * 1000;
    const end = Date.now() + duration;

    const bgCanvas = document.getElementById('bg-confetti-canvas');
    if (!bgCanvas) return;

    const myConfetti = confetti.create(bgCanvas, {
        resize: true,
        useWorker: true
    });

    (function frame() {
        if (Math.random() > 0.7) {
            myConfetti({
                particleCount: 1,
                angle: 60,
                spread: 55,
                origin: { x: 0, y: 0.5 },
                colors: ['#f09dec', '#97fca4', '#65cdfd', '#ecf87f']
            });
            myConfetti({
                particleCount: 1,
                angle: 120,
                spread: 55,
                origin: { x: 1, y: 0.5 },
                colors: ['#a68cec', '#6bfc7f', '#505bee', '#e6e223']
            });
        }

        if (Math.random() > 0.95) {
            confetti({
                particleCount: 1,
                angle: 90,
                spread: 100,
                origin: { x: 0.5, y: 1.1 },
                colors: ['#9aff81', '#f06fda'],
                scalar: 0.7
            });
        }

        if (Date.now() < end) {
            requestAnimationFrame(frame);
        }
    }());
}

/**
 * Genera corazones flotantes aleatorios
 */
function createHearts() {
    const heartColors = ['#ffb6c1', '#ff69b4', '#ff1493', '#f5f3a5', '#aee8f7', '#4dcef5', '#ffa07a', '#ffc0cb'];

    setInterval(() => {
        const heart = document.createElement('div');
        heart.classList.add('heart');

        const randomColor = heartColors[Math.floor(Math.random() * heartColors.length)];

        // Usamos SVG con el color inyectado directamente en el string para máxima compatibilidad
        heart.innerHTML = `
            <svg viewBox="0 0 100 100" width="100%" height="100%">
                <path fill="${randomColor}" d="M50 85C30 70 10 55 10 40 10 30 18 22 28 22 36 22 43 27 50 34 57 27 64 22 72 22 82 22 90 30 90 40 90 55 70 70 50 85Z" />
            </svg>
        `;

        const randomLeft = Math.random() * 100;
        const randomSize = Math.random() * (30 - 15) + 15;
        const randomDuration = Math.random() * (12 - 6) + 6;

        heart.style.left = `${randomLeft}vw`;
        heart.style.width = `${randomSize}px`;
        heart.style.height = `${randomSize}px`;
        heart.style.animationDuration = `${randomDuration}s`;

        heartsContainer.appendChild(heart);

        setTimeout(() => {
            heart.remove();
        }, randomDuration * 1000);
    }, 600);
}

/**
 * Manejo del Audio
 */
audioBtn.addEventListener('click', () => {
    if (isPlaying) {
        audio.pause();
        audioBtn.classList.remove('playing');
        audioBtn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
            </svg>
        `;
    } else {
        audio.play().catch(e => console.log("Audio play blocked"));
        audioBtn.classList.add('playing');
        audioBtn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
            </svg>
        `;
    }
    isPlaying = !isPlaying;
});

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    // Inicializar la galería principal siempre
    initGallery('gallery-1');

    // Función para verificar e inicializar galerías laterales si es necesario
    const checkLateralGalleries = () => {
        if (window.innerWidth > 768) {
            const g2 = document.getElementById('gallery-2');
            const g3 = document.getElementById('gallery-3');

            // Solo inicializamos si están vacíos para evitar duplicados
            if (g2 && g2.children.length === 0) {
                initGallery('gallery-2');
            }
            if (g3 && g3.children.length === 0) {
                initGallery('gallery-3');
            }
        }
    };

    // Ejecutar al cargar
    checkLateralGalleries();

    // Y ejecutar al redimensionar la ventana (para casos de DevTools)
    window.addEventListener('resize', checkLateralGalleries);

    createHearts();
    body.classList.add('animate-bg');
    setTimeout(launchConfetti, 1000);
});