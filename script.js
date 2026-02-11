// ===== PARTICLE SYSTEM =====
const initParticles = () => {
    const canvas = document.getElementById('heroParticles');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: -1000, y: -1000 };
    let animationId;

    const resize = () => {
        const hero = canvas.closest('.hero');
        canvas.width = hero.offsetWidth;
        canvas.height = hero.offsetHeight;
    };

    resize();
    window.addEventListener('resize', resize);

    class Particle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.opacity = Math.random() * 0.5 + 0.1;
            this.color = Math.random() > 0.7
                ? `rgba(255, 45, 45, ${this.opacity})`
                : `rgba(255, 255, 255, ${this.opacity * 0.4})`;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // Mouse repulsion
            const dx = this.x - mouse.x;
            const dy = this.y - mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 120) {
                const force = (120 - dist) / 120;
                this.x += (dx / dist) * force * 2;
                this.y += (dy / dist) * force * 2;
            }

            if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }

    // Create particles
    const count = Math.min(80, Math.floor((canvas.width * canvas.height) / 15000));
    for (let i = 0; i < count; i++) {
        particles.push(new Particle());
    }

    const drawConnections = () => {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 150) {
                    const opacity = (1 - dist / 150) * 0.15;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(255, 45, 45, ${opacity})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }
    };

    const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach(p => {
            p.update();
            p.draw();
        });

        drawConnections();
        animationId = requestAnimationFrame(animate);
    };

    // Track mouse within hero
    const hero = canvas.closest('.hero');
    hero.addEventListener('mousemove', (e) => {
        const rect = hero.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    hero.addEventListener('mouseleave', () => {
        mouse.x = -1000;
        mouse.y = -1000;
    });

    animate();
};

// ===== PRELOADER =====
window.addEventListener('load', () => {
    const preloader = document.querySelector('.preloader');

    if (!preloader) {
        initParticles();
        animateHeading();
        animateStages();
        revealHeroElements();
        init3DTilt();
        return;
    }

    setTimeout(() => {
        preloader.classList.add('fade-out');

        setTimeout(() => {
            preloader.remove();
            initParticles();
            animateHeading();
            revealHeroElements();
            animateStages();
            init3DTilt();
        }, 300);
    }, 700);
});

// ===== STAGGERED HERO ELEMENTS REVEAL =====
const revealHeroElements = () => {
    const elements = document.querySelectorAll('.hero-reveal');
    elements.forEach((el, i) => {
        setTimeout(() => {
            el.classList.add('revealed');
        }, 600 + i * 150);
    });
};

// ===== WORD-BY-WORD HEADING ANIMATION =====
const animateHeading = () => {
    const heading = document.querySelector('.hero-heading-animated');
    if (!heading) return;

    const text = heading.getAttribute('data-text');
    if (!text) return;

    const words = text.trim().split(' ').filter(w => w.length > 0);
    // Accent words for extra glow
    const accentWords = ['nettside', 'betaler'];

    heading.innerHTML = '';

    words.forEach((word, index) => {
        const span = document.createElement('span');
        span.className = 'word';
        if (accentWords.includes(word.toLowerCase())) {
            span.classList.add('word-accent');
        }
        span.textContent = word;
        span.style.animationDelay = `${index * 0.08}s`;
        heading.appendChild(span);
    });
};

// ===== 3D TILT EFFECT ON BROWSER MOCKUP =====
const init3DTilt = () => {
    const mockupArea = document.getElementById('heroMockupArea');
    const mockup = document.getElementById('browserMockup3D');
    if (!mockupArea || !mockup) return;

    // Only on desktop
    if (window.innerWidth < 768) return;

    let tiltX = 0, tiltY = 0;
    let targetX = 0, targetY = 0;
    let rafId;

    const updateTilt = () => {
        tiltX += (targetX - tiltX) * 0.08;
        tiltY += (targetY - tiltY) * 0.08;

        // Only apply extra tilt if mockup is visible (already animated in)
        if (mockup.classList.contains('visible')) {
            mockup.style.transform = `rotateY(${tiltX}deg) rotateX(${-tiltY}deg)`;
        }

        rafId = requestAnimationFrame(updateTilt);
    };

    mockupArea.addEventListener('mousemove', (e) => {
        const rect = mockupArea.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        targetX = x * 12;
        targetY = y * 8;
    });

    mockupArea.addEventListener('mouseleave', () => {
        targetX = 0;
        targetY = 0;
    });

    updateTilt();
};

// ===== LOGO MOUSE FOLLOW =====
const initLogoTilt = () => {
    const logo = document.querySelector('.navbar .logo');
    if (!logo || window.innerWidth < 768) return;

    let logoX = 0, logoY = 0;
    let targetLogoX = 0, targetLogoY = 0;
    let logoRaf;

    const updateLogo = () => {
        logoX += (targetLogoX - logoX) * 0.12;
        logoY += (targetLogoY - logoY) * 0.12;
        logo.style.transform = `translate(${logoX}px, ${logoY}px)`;
        logoRaf = requestAnimationFrame(updateLogo);
    };

    document.addEventListener('mousemove', (e) => {
        const rect = logo.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 200) {
            const strength = (200 - dist) / 200;
            targetLogoX = (dx / dist) * strength * 6;
            targetLogoY = (dy / dist) * strength * 4;
        } else {
            targetLogoX = 0;
            targetLogoY = 0;
        }
    });

    updateLogo();
};

initLogoTilt();

// ===== NAVIGATION ON SCROLL =====
const navbar = document.querySelector('.navbar');
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    if (currentScroll > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }

    lastScroll = currentScroll;
});

// ===== SMOOTH SCROLL WITH HIGHLIGHT =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.classList.add('section-highlight');

            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });

            setTimeout(() => {
                target.classList.remove('section-highlight');
            }, 2000);
        }
    });
});

// ===== HERO STAGES ANIMATION =====
const animateStages = () => {
    const stages = document.querySelectorAll('.stage-item-compact');
    const lines = document.querySelectorAll('.stage-line-progress-compact');
    const browserMockup = document.querySelector('.browser-mockup-compact');
    const mockupSections = document.querySelectorAll('.mockup-section');
    const progressBar = document.querySelector('.browser-loading-progress');

    if (stages.length === 0) return;

    const activateNextStage = (index) => {
        if (index >= stages.length) {
            setTimeout(() => {
                stages.forEach(stage => stage.classList.remove('active'));
                lines.forEach(line => line.style.width = '0%');
                mockupSections.forEach(section => section.classList.remove('visible'));
                setTimeout(() => activateNextStage(0), 500);
            }, 3500);
            return;
        }

        stages[index].classList.add('active');

        if (index === 0) {
            setTimeout(() => {
                progressBar?.classList.add('loading');
                setTimeout(() => progressBar?.classList.remove('loading'), 1200);
            }, 100);
            setTimeout(() => {
                mockupSections[0]?.classList.add('visible');
            }, 400);
        } else if (index === 1) {
            setTimeout(() => {
                mockupSections[1]?.classList.add('visible');
            }, 300);
        } else if (index === 2) {
            setTimeout(() => {
                mockupSections[2]?.classList.add('visible');
            }, 300);
        }

        if (index < stages.length - 1 && index < lines.length) {
            setTimeout(() => {
                lines[index].style.width = '100%';
                setTimeout(() => activateNextStage(index + 1), 1100);
            }, 600);
        } else {
            setTimeout(() => activateNextStage(index + 1), 1800);
        }
    };

    setTimeout(() => {
        browserMockup?.classList.add('visible');
        setTimeout(() => activateNextStage(0), 600);
    }, 400);
};

// ===== FORM HANDLING =====
const TELEGRAM_BOT_TOKEN = '8503793705:AAHeaYYeQNIYwvaqE88acpIG9vIFIs2lqds';
const TELEGRAM_CHAT_ID = '814056613';

const sendToTelegram = async (formData) => {
    const text = [
        '📩 Ny forespørsel fra nettsiden!',
        '',
        `👤 Navn: ${formData.name}`,
        `📧 E-post: ${formData.email}`,
        `📞 Telefon: ${formData.phone}`,
        formData.company ? `🏢 Bedrift: ${formData.company}` : '',
        '',
        `💬 Melding:`,
        formData.message
    ].filter(Boolean).join('\n');

    const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            chat_id: TELEGRAM_CHAT_ID,
            text: text,
            parse_mode: 'HTML'
        })
    });

    return response.ok;
};

const form = document.querySelector('.contact-form');
if (form) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const btn = form.querySelector('.btn-submit');
        const originalText = btn.textContent;
        btn.textContent = 'Sender...';
        btn.disabled = true;

        const formData = {
            name: form.querySelector('[name="name"]').value,
            email: form.querySelector('[name="email"]').value,
            phone: form.querySelector('[name="phone"]').value,
            company: form.querySelector('[name="company"]').value,
            message: form.querySelector('[name="message"]').value
        };

        try {
            const success = await sendToTelegram(formData);
            if (success) {
                form.innerHTML = `
                    <div class="form-success">
                        <div class="success-checkmark">
                            <div class="checkmark-circle"></div>
                            <div class="checkmark-icon">✓</div>
                        </div>
                        <h3 class="success-title">Takk for din melding!</h3>
                        <p class="success-text">Vi kontakter deg innen 2 timer.</p>
                    </div>
                `;
                return;
            } else {
                alert('Noe gikk galt. Prøv igjen eller kontakt oss direkte.');
            }
        } catch {
            alert('Noe gikk galt. Prøv igjen eller kontakt oss direkte.');
        }

        btn.textContent = originalText;
        btn.disabled = false;
    });
}

// ===== INTERACTIVE CARD HOVER (Magnetic Glow + Tilt) =====
const initCardHover = () => {
    if (window.innerWidth < 768) return;

    const cards = document.querySelectorAll('.problem-item, .process-step');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            // Tilt toward cursor
            const tiltX = ((x - centerX) / centerX) * 4;
            const tiltY = ((y - centerY) / centerY) * -4;
            card.style.transform = `perspective(800px) rotateY(${tiltX}deg) rotateX(${tiltY}deg) translateY(-4px)`;

            // Move glow pseudo-element to cursor position
            const glow = card.classList.contains('problem-item') ? 'before' : 'after';
            card.style.setProperty('--glow-x', `${x}px`);
            card.style.setProperty('--glow-y', `${y}px`);
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
};

initCardHover();

// ===== FAQ ACCORDION =====
const initFaqAccordion = () => {
    const items = document.querySelectorAll('.faq-item');
    if (items.length === 0) return;

    // Ensure all answers are collapsed on init
    items.forEach(item => {
        const answer = item.querySelector('.faq-answer');
        if (answer) {
            answer.style.maxHeight = '0';
            answer.style.overflow = 'hidden';
        }
        item.setAttribute('aria-expanded', 'false');
    });

    items.forEach(item => {
        const btn = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        if (!btn || !answer) return;

        btn.addEventListener('click', () => {
            const isOpen = item.getAttribute('aria-expanded') === 'true';

            // Close all items
            items.forEach(other => {
                other.setAttribute('aria-expanded', 'false');
                const otherAnswer = other.querySelector('.faq-answer');
                if (otherAnswer) otherAnswer.style.maxHeight = '0';
            });

            // Open clicked if it was closed
            if (!isOpen) {
                item.setAttribute('aria-expanded', 'true');
                answer.style.maxHeight = answer.scrollHeight + 'px';
            }
        });
    });
};

initFaqAccordion();

// ===== SCROLL ANIMATIONS =====
const observerOptions = {
    threshold: 0.15,
    rootMargin: '0px'
};

const animateOnScroll = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const items = entry.target.querySelectorAll('.animate-on-scroll');
            items.forEach((item, index) => {
                setTimeout(() => {
                    item.classList.add('animated-visible');
                }, index * 120);
            });
            animateOnScroll.unobserve(entry.target);
        }
    });
}, observerOptions);

const sectionsToAnimate = ['.guarantee-section', '.solution-section'];
sectionsToAnimate.forEach(selector => {
    const section = document.querySelector(selector);
    if (section) {
        animateOnScroll.observe(section);
    }
});
