// KB TEAM Service - JavaScript

document.addEventListener('DOMContentLoaded', function() {
    
    // Navigation smooth scroll
    const navLinks = document.querySelectorAll('a[href^="#"]');
    navLinks.forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const href = this.getAttribute('href');
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                // Marquer actif immédiatement après le clic
                if (typeof setActiveLink === 'function') {
                    setActiveLink(href);
                }
            }
        });
    });

    // Scrollspy: style actif pour l'onglet courant (desktop et mobile)
    const sectionIds = ['#formations', '#apropos', '#contact'];
    const headerNavLinks = Array.from(document.querySelectorAll('#mobile-compact-nav a[href^="#"]'))
        .filter(a => sectionIds.includes(a.getAttribute('href')));

    const activeClasses = ['bg-emerald-100', 'border-emerald-300', 'text-emerald-900'];
    const inactiveClasses = ['text-emerald-800', 'border-emerald-200'];

    function setActiveLink(currentId) {
        headerNavLinks.forEach(a => {
            const isActive = a.getAttribute('href') === currentId;
            a.classList.remove(...activeClasses);
            if (isActive) {
                a.classList.add(...activeClasses);
                a.setAttribute('aria-current', 'true');
            } else {
                // S'assurer des classes de base (certaines variantes mobile/desktop diffèrent mais conservent ces teintes)
                inactiveClasses.forEach(c => { if (!a.classList.contains(c)) a.classList.add(c); });
                a.removeAttribute('aria-current');
            }
        });
    }

    const sections = sectionIds
        .map(id => document.querySelector(id))
        .filter(Boolean);

    const updateActiveFromScroll = Utils.debounce(() => {
        let current = null;
        const offset = 140; // marge pour le header
        sections.forEach(sec => {
            const top = sec.getBoundingClientRect().top;
            if (top - offset <= 0) current = '#' + sec.id;
        });
        if (!current && sections.length) current = '#' + sections[0].id;
        if (current) setActiveLink(current);
    }, 50);

    window.addEventListener('scroll', updateActiveFromScroll);
    updateActiveFromScroll();

    // (Supprimé) Ancien menu hamburger mobile remplacé par le bouton de navigation rapide

    // (Supprimé) Toggle du bouton/navigation rapide mobile — remplacé par des liens mobiles visibles

    // Form submission
    const contactForm = document.querySelector('#contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Validation simple
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const phone = document.getElementById('phone').value.trim();
            
            if (!name || !email || !phone) {
                alert('Veuillez remplir tous les champs obligatoires.');
                return;
            }
            
            // Validation email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                alert('Veuillez entrer une adresse email valide.');
                return;
            }
            
            // Simulation d'envoi
            const submitButton = contactForm.querySelector('.form-button');
            const originalText = submitButton.innerHTML;
            
            submitButton.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Envoi en cours...';
            submitButton.disabled = true;
            
            setTimeout(() => {
                alert('Merci pour votre demande! Nous vous contacterons sous 48h.');
                contactForm.reset();
                submitButton.innerHTML = originalText;
                submitButton.disabled = false;
            }, 2000);
        });
    }

    // Animation des cartes de formation au scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observer les cartes de formation
    const formationCards = document.querySelectorAll('.formation-card');
    formationCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });

    // Effet parallax léger pour le hero
    const hero = document.querySelector('.hero');
    if (hero) {
        window.addEventListener('scroll', function() {
            const scrolled = window.pageYOffset;
            const rate = scrolled * -0.5;
            hero.style.transform = `translateY(${rate}px)`;
        });
    }

    // Gestion des badges de formation
    const badges = document.querySelectorAll('.formation-badge');
    badges.forEach(badge => {
        if (badge.textContent.trim() === '') {
            badge.style.display = 'none';
        }
    });

    // Compteur animé pour les statistiques (si on en ajoute plus tard)
    function animateCounter(element, target) {
        let current = 0;
        const increment = target / 100;
        const timer = setInterval(() => {
            current += increment;
            element.textContent = Math.floor(current);
            if (current >= target) {
                element.textContent = target;
                clearInterval(timer);
            }
        }, 20);
    }

    // Gestion des tooltips (si nécessaire)
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    tooltipElements.forEach(element => {
        element.addEventListener('mouseenter', function() {
            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            tooltip.textContent = this.getAttribute('data-tooltip');
            document.body.appendChild(tooltip);
            
            const rect = this.getBoundingClientRect();
            tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
            tooltip.style.top = rect.top - tooltip.offsetHeight - 10 + 'px';
        });
        
        element.addEventListener('mouseleave', function() {
            const tooltip = document.querySelector('.tooltip');
            if (tooltip) {
                tooltip.remove();
            }
        });
    });

    // Lazy loading pour les images
    const images = document.querySelectorAll('img[loading="lazy"]');
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });

        images.forEach(img => imageObserver.observe(img));
    }

    // Gestion du scroll pour le header (sécurisée)
    let lastScrollTop = 0;
    const header = document.querySelector('.header');
    if (header) {
        window.addEventListener('scroll', function() {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

            if (scrollTop > lastScrollTop && scrollTop > 100) {
                // Scroll vers le bas
                header.style.transform = 'translateY(-100%)';
            } else {
                // Scroll vers le haut
                header.style.transform = 'translateY(0)';
            }

            lastScrollTop = scrollTop;
        });

        // Ajout de la classe de transition au header
        header.style.transition = 'transform 0.3s ease-in-out';
    }

    // Gestion des liens externes
    const externalLinks = document.querySelectorAll('a[href^="http"]');
    externalLinks.forEach(link => {
        if (!link.getAttribute('target')) {
            link.setAttribute('target', '_blank');
            link.setAttribute('rel', 'noopener noreferrer');
        }
    });

    // Console log pour debug
    console.log('KB TEAM Service - Site initialisé avec succès!');
    console.log('Nombre de formations détectées:', formationCards.length);
    console.log('Nombre de liens de navigation:', navLinks.length);
});

// Fonctions utilitaires
const Utils = {
    // Debounce function pour optimiser les performances
    debounce: function(func, wait, immediate) {
        let timeout;
        return function executedFunction() {
            const context = this;
            const args = arguments;
            const later = function() {
                timeout = null;
                if (!immediate) func.apply(context, args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func.apply(context, args);
        };
    },

    // Fonction pour formater les numéros de téléphone
    formatPhone: function(phone) {
        return phone.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5');
    },

    // Fonction pour valider les emails
    validateEmail: function(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
};

// Export pour utilisation dans d'autres scripts si nécessaire
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Utils;
}

// Raccourcis clavier additionnels (flèches, Home/End, Alt+F)
// Isolé pour éviter les conflits avec le script inline existant.
(function setupAdditionalKeyboardShortcuts() {
    const isTyping = (el) => {
        const tag = (el && el.tagName) ? el.tagName.toLowerCase() : '';
        return tag === 'input' || tag === 'textarea' || tag === 'select' || (el && el.isContentEditable);
    };

    const go = (id) => {
        const target = document.querySelector(id);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    document.addEventListener('keydown', (e) => {
        if (isTyping(e.target)) return;

        // Flèches haut/bas vers sections courantes
        if (e.key === 'ArrowDown') { e.preventDefault(); go('#formations'); }
        if (e.key === 'ArrowUp')   { e.preventDefault(); go('#top'); }

        // Home/End vers début/fin
        if (e.key === 'Home') { e.preventDefault(); go('#top'); }
        if (e.key === 'End')  { e.preventDefault(); go('#contact'); }

        // Raccourci Alt+F vers Formations
        if (e.altKey && (e.key.toLowerCase() === 'f')) { e.preventDefault(); go('#formations'); }
    });
})();
