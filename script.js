document.addEventListener('DOMContentLoaded', () => {

    // =========================================
    // 1. Navbar & Scroll Logic
    // =========================================
    const nav = document.querySelector('.glass-nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.style.background = 'rgba(5, 5, 16, 0.8)';
            nav.style.padding = '0.8rem 2rem';
        } else {
            nav.style.background = 'var(--glass-bg)';
            nav.style.padding = '1rem 2rem';
        }
    });

    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        const bars = document.querySelectorAll('.bar');
        if (navLinks.classList.contains('active')) {
            bars[0].style.transform = 'rotate(-45deg) translate(-5px, 6px)';
            bars[1].style.opacity = '0';
            bars[2].style.transform = 'rotate(45deg) translate(-5px, -6px)';
        } else {
            bars[0].style.transform = 'none';
            bars[1].style.opacity = '1';
            bars[2].style.transform = 'none';
        }
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            const bars = document.querySelectorAll('.bar');
            bars[0].style.transform = 'none';
            bars[1].style.opacity = '1';
            bars[2].style.transform = 'none';
        });
    });

    // =========================================
    // 2. Intersection Observer (Animations)
    // =========================================
    const observerOptions = { threshold: 0.1, rootMargin: "0px" };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        section.classList.add('fade-in-section');
        observer.observe(section);
    });

    // Smooth Scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 100,
                    behavior: 'smooth'
                });
            }
        });
    });

    // =========================================
    // 3. Premium Interactive Effects
    // =========================================

    // Cursor Spotlight
    const gridOverlay = document.querySelector('.grid-overlay');
    document.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth) * 100;
        const y = (e.clientY / window.innerHeight) * 100;
        if (gridOverlay) {
            gridOverlay.style.setProperty('--cursor-x', `${x}%`);
            gridOverlay.style.setProperty('--cursor-y', `${y}%`);
        }
    });

    // 3D Tilt
    const tiltCards = document.querySelectorAll('.glass-card');
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = (x - rect.width / 2) / (rect.width / 2);
            const centerY = (y - rect.height / 2) / (rect.height / 2);
            const maxTilt = 5; // Reduced tilt for stability with videos
            const rotateX = centerY * -maxTilt;
            const rotateY = centerX * maxTilt;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg)`;
        });
    });

    // Magnetic Buttons
    const magnets = document.querySelectorAll('.magnet-btn');
    magnets.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            btn.style.transform = `translate(${x * 0.5}px, ${y * 0.5}px)`;
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'translate(0, 0)';
        });
    });

    // =========================================
    // 4. Video Image Sequence Player
    // =========================================

    class ImageSequencePlayer {
        constructor(canvas, folderPath, frameCount, startFrame = 0, fps = 24) {
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d', { alpha: false });
            this.folderPath = folderPath;
            this.frameCount = frameCount;
            this.startFrame = startFrame;
            this.fps = fps;

            this.images = [];
            this.currentFrame = 0;
            this.isPlaying = false;
            this.animationId = null;
            this.lastDrawTime = 0;
            this.frameInterval = 1000 / fps;

            console.log(`Initialized Player for ${folderPath} with ${frameCount} frames.`);
            this.init();
        }

        init() {
            this.resize();
            // Debounced resize
            let timeout;
            window.addEventListener('resize', () => {
                clearTimeout(timeout);
                timeout = setTimeout(() => this.resize(), 200);
            });
        }

        resize() {
            if (!this.canvas.parentElement) return;
            const rect = this.canvas.parentElement.getBoundingClientRect();
            if (this.canvas.width !== rect.width || this.canvas.height !== rect.height) {
                this.canvas.width = rect.width;
                this.canvas.height = rect.height;
                // Redraw last frame if paused
                if (!this.isPlaying && this.images[this.currentFrame]?.complete) {
                    this.drawFrame(this.currentFrame);
                }
            }
        }

        pad(num, size) {
            num = num.toString();
            while (num.length < size) num = "0" + num;
            return num;
        }

        generatePath(i) {
            // Hero Specific Logic (Loop 1 and 2)
            if (this.folderPath.includes('Hero')) {
                // Total frames passed should be 160 (0 to 159)
                // 0-79: 1_xxx
                // 80-159: 2_xxx

                if (i < 80) {
                    return `Video/Hero/1_${this.pad(i, 3)}.jpg`;
                } else {
                    // i is 80+, so i-80 is 0+
                    return `Video/Hero/2_${this.pad(i - 80, 3)}.jpg`;
                }
            }
            // Standard Service Logic
            return `${this.folderPath}_${this.pad(i, 3)}.jpg`;
        }

        loadImages() {
            console.log(`Loading images for ${this.folderPath}...`);
            for (let i = 0; i <= this.frameCount; i++) {
                const img = new Image();
                img.src = this.generatePath(i + this.startFrame);
                this.images[i] = img;
                if (i === 0) {
                    img.onload = () => {
                        this.drawFrame(0);
                    };
                }
            }
        }

        drawFrame(index) {
            // Safety check
            if (!this.images[index] || !this.images[index].complete || this.images[index].naturalWidth === 0) return;

            const img = this.images[index];
            const canvas = this.canvas;
            const ctx = this.ctx;

            // Cover logic
            const imgRatio = img.width / img.height;
            const canvasRatio = canvas.width / canvas.height;

            let drawWidth, drawHeight, offsetX, offsetY;

            if (imgRatio > canvasRatio) {
                drawHeight = canvas.height;
                drawWidth = canvas.height * imgRatio;
                offsetX = (canvas.width - drawWidth) / 2;
                offsetY = 0;
            } else {
                drawWidth = canvas.width;
                drawHeight = canvas.width / imgRatio;
                offsetX = 0;
                offsetY = (canvas.height - drawHeight) / 2;
            }

            ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear before draw
            ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
        }

        play() {
            if (this.isPlaying) return;
            this.isPlaying = true;
            this.loop();
        }

        pause() {
            this.isPlaying = false;
            cancelAnimationFrame(this.animationId);
        }

        loop(timestamp) {
            if (!this.isPlaying) return;
            if (!this.lastDrawTime) this.lastDrawTime = timestamp;

            const elapsed = timestamp - this.lastDrawTime;

            if (elapsed > this.frameInterval) {
                this.drawFrame(this.currentFrame);
                this.currentFrame++;
                if (this.currentFrame >= this.frameCount) {
                    this.currentFrame = 0;
                }
                this.lastDrawTime = timestamp - (elapsed % this.frameInterval);
            }

            this.animationId = requestAnimationFrame(this.loop.bind(this));
        }
    }

    // Initialize Main Hero Player
    const heroCanvas = document.getElementById('hero-canvas');
    if (heroCanvas) {
        // Hero: 1_000-079 [80] + 2_000-079 [80] = 160 frames total.
        const heroPlayer = new ImageSequencePlayer(heroCanvas, 'Video/Hero', 160, 0, 30); // Bumped to 30fps
        heroPlayer.loadImages();

        const heroObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) heroPlayer.play();
                else heroPlayer.pause();
            });
        });
        heroObserver.observe(heroCanvas);
    }

    // Initialize Service Card Players
    const serviceCanvases = document.querySelectorAll('.service-canvas');
    const servicePlayers = [];

    serviceCanvases.forEach(canvas => {
        const folder = canvas.getAttribute('data-folder');
        const frames = parseInt(canvas.getAttribute('data-frames'));

        if (folder && !isNaN(frames)) {
            // Optimized: Reduced to 30fps for mobile performance (was 45)
            const player = new ImageSequencePlayer(canvas, folder, frames, 0, 30);
            // Do NOT loadImages() immediately. Wait for intersection.
            servicePlayers.push(player);

            const card = canvas.closest('.service-card');

            card.addEventListener('mouseenter', () => {
                // If loaded, play. If not, it will just try to play empty frames (harmless) until loaded.
                player.play();
            });

            card.addEventListener('mouseleave', () => {
                player.pause();
                // Optional: Reset to frame 0 for consistent "start" feel?
                // player.currentFrame = 0; 
                // player.drawFrame(0);
            });

            // Mobile Interaction: Tap to play/pause logic could be added here if needed, 
            // but the hover effects cover most modern mobile 'long press' or 'tap' behaviors.
        }
    });

    // Lazy Load Observer
    // Triggers when the Services section is 200px away from viewport
    const lazyLoadObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                console.log('Services close to viewport: Starting Lazy Load of assets...');
                servicePlayers.forEach(player => player.loadImages());
                lazyLoadObserver.disconnect(); // Only need to trigger once
            }
        });
    }, { rootMargin: "200px" });

    const servicesSection = document.querySelector('.services-grid');
    if (servicesSection) {
        lazyLoadObserver.observe(servicesSection);
    }

    // =========================================
    // 5. Touch-Friendly Auto-Activation
    // =========================================

    // Detect if device is touch-only (no hover capability)
    const isTouchDevice = window.matchMedia('(hover: none)').matches;

    if (isTouchDevice) {
        console.log('Touch device detected - enabling auto-activation for centered elements');

        // Configuration: Activate when element is in center 60% of viewport
        const autoActivateOptions = {
            threshold: [0.3, 0.5, 0.7],
            rootMargin: '-20% 0px -20% 0px' // Top/bottom margins to define "center zone"
        };

        // Observer for Service Cards
        const serviceCardObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const card = entry.target;

                if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
                    // Card is centered - activate animations
                    card.classList.add('is-active');

                    // Also play the video if it exists
                    const canvas = card.querySelector('.service-canvas');
                    if (canvas) {
                        const player = servicePlayers.find(p => p.canvas === canvas);
                        if (player) {
                            player.play();
                        }
                    }
                } else {
                    // Card left center zone - deactivate
                    card.classList.remove('is-active');

                    // Pause the video
                    const canvas = card.querySelector('.service-canvas');
                    if (canvas) {
                        const player = servicePlayers.find(p => p.canvas === canvas);
                        if (player) {
                            player.pause();
                        }
                    }
                }
            });
        }, autoActivateOptions);

        // Observe all service cards
        document.querySelectorAll('.service-card').forEach(card => {
            serviceCardObserver.observe(card);
        });

        // Observer for Pain Cards
        const painCardObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
                    entry.target.classList.add('is-active');
                } else {
                    entry.target.classList.remove('is-active');
                }
            });
        }, autoActivateOptions);

        // Observe all pain cards
        document.querySelectorAll('.pain-card').forEach(card => {
            painCardObserver.observe(card);
        });

        console.log('Auto-activation observers initialized for touch device');
    }
});

// Animation Style Injection
const style = document.createElement('style');
style.innerHTML = `
    .fade-in-section { opacity: 0; transform: translateY(30px); transition: opacity 0.8s ease-out, transform 0.8s ease-out; }
    .fade-in-section.visible { opacity: 1; transform: translateY(0); }
`;
document.head.appendChild(style);
