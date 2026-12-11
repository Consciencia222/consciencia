// Per-page title and description. Keep in sync with PAGE_META in
// netlify/edge-functions/page-meta.ts, which sets the same tags on the
// server so search engines and link previews see them on first load.
var SITE_URL = 'https://mojomundi.com';
var PAGE_META = {
    home: {
        title: 'MOJO MUNDI | Kundalini Yoga & Leadership Coaching, Brussels',
        description: 'The Elemental Reset and The Life Leadership Reset with Joanna Sullivan. Brussels and Online.',
        ogTitle: 'MOJO MUNDI | Joanna Sullivan',
        ogDescription: 'I bridge the world of sustainability with the wisdom of the soul. Inner peace for world peace.'
    },
    journey: {
        title: 'My Journey | Joanna Sullivan, MOJO MUNDI',
        description: "From founding Brussels' first sustainability agency to shamanic kundalini yoga and life leadership coaching: the story behind MOJO MUNDI."
    },
    offerings: {
        title: 'Offerings: The Elemental Reset and The Life Leadership Reset | MOJO MUNDI',
        description: 'Shamanic kundalini yoga, breathwork and life path coaching with Joanna Sullivan. Private 1:1 or small group, online or in person in Brussels.'
    },
    retreats: {
        title: 'Restorative Retreats in Ibiza | MOJO MUNDI',
        description: 'Deep rest in sacred spaces. A five-day Divine Feminine retreat in Ibiza with shamanic kundalini yoga, breathwork, moon ceremony and sound healing.'
    },
    book: {
        title: 'Women Leading Sustainability: The Feminine Shift | Joanna Sullivan',
        description: "Joanna Sullivan's book on the feminine method of leadership: systems thinking, connectedness and empathy, endorsed by sustainability leaders across policy and business."
    },
    contact: {
        title: 'Contact and Book a Call | MOJO MUNDI',
        description: 'Book a call or send an enquiry about The Elemental Reset, The Life Leadership Reset, retreats or speaking with Joanna Sullivan.'
    }
};

function setHeadTag(selector, attr, value) {
    var el = document.querySelector(selector);
    if (el) el.setAttribute(attr, value);
}

function updatePageMeta(pageId) {
    var meta = PAGE_META[pageId] || PAGE_META.home;
    var url = SITE_URL + (pageId === 'home' ? '/' : '/' + pageId);
    var ogTitle = meta.ogTitle || meta.title;
    var ogDescription = meta.ogDescription || meta.description;
    document.title = meta.title;
    setHeadTag('meta[name="description"]', 'content', meta.description);
    setHeadTag('link[rel="canonical"]', 'href', url);
    setHeadTag('meta[property="og:url"]', 'content', url);
    setHeadTag('meta[property="og:title"]', 'content', ogTitle);
    setHeadTag('meta[property="og:description"]', 'content', ogDescription);
    setHeadTag('meta[name="twitter:title"]', 'content', ogTitle);
    setHeadTag('meta[name="twitter:description"]', 'content', ogDescription);
}

// Page Navigation — internal (DOM only, no URL change)
function showPageInternal(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');
    window.scrollTo(0, 0);

    // Update active nav indicator
    document.querySelectorAll('nav ul a').forEach(function(a) {
        a.classList.remove('nav-active');
    });
    document.querySelectorAll('nav ul a[data-page="' + pageId + '"]').forEach(function(a) {
        a.classList.add('nav-active');
    });

    // Re-init scroll reveals for the newly visible page
    setTimeout(initRevealObserver, 60);

    // Close mobile menu if open
    const menu = document.getElementById('nav-menu');
    const hamburger = document.querySelector('.hamburger');
    if (menu.classList.contains('active')) {
        menu.classList.remove('active');
        hamburger.classList.remove('active');
    }

    updatePageMeta(pageId);
}

// Page Navigation — public (updates URL + DOM)
function showPage(pageId) {
    const path = pageId === 'home' ? '/' : '/' + pageId;
    history.pushState({ page: pageId }, '', path);
    showPageInternal(pageId);
}

// Internal links (<a href="/offerings" data-page="offerings">) are real links,
// so they work for search engines, keyboards and "open in new tab". A normal
// click switches page in place without a reload.
document.addEventListener('click', function(e) {
    var link = e.target.closest('a[data-page]');
    if (!link || e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    showPage(link.getAttribute('data-page'));
});

// Handle browser back / forward
window.addEventListener('popstate', function(e) {
    const pageId = (e.state && e.state.page) ? e.state.page : 'home';
    showPageInternal(pageId);
});

// Boot: read URL path and show the correct page on first load
document.addEventListener('DOMContentLoaded', function() {
    const validPages = ['home', 'journey', 'offerings', 'retreats', 'book', 'contact'];
    const raw = window.location.pathname.replace(/^\//, '').replace(/\/$/, '');
    const pageId = validPages.includes(raw) ? raw : 'home';
    // Replace the initial history entry so back/forward works correctly
    history.replaceState({ page: pageId }, '', window.location.pathname);
    showPageInternal(pageId);
    // Deep links such as /offerings#life-leadership-reset
    if (window.location.hash) {
        setTimeout(function() { smoothScroll(window.location.hash.slice(1)); }, 120);
    }
});

// Mobile Menu Toggle
function toggleMenu() {
    const menu = document.getElementById('nav-menu');
    const hamburger = document.querySelector('.hamburger');
    menu.classList.toggle('active');
    hamburger.classList.toggle('active');
}

// Smooth Scroll
function smoothScroll(targetId) {
    const element = document.getElementById(targetId);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Email Validation
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Submit form to Netlify via fetch (keeps user on the SPA)
function submitToNetlify(form, successId, errorId) {
    fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString()
    })
    .then(function(response) {
        if (!response.ok) throw new Error('Submission failed');
        document.getElementById(successId).style.display = 'block';
        form.reset();
    })
    .catch(function() {
        document.getElementById(errorId).style.display = 'block';
    });
}

// Newsletter Form Handler
function handleNewsletterSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const name = document.getElementById('newsletter-name');
    const email = document.getElementById('newsletter-email');
    let isValid = true;

    // Reset errors scoped to this form
    form.querySelectorAll('.error-message').forEach(function(el) { el.style.display = 'none'; });
    form.querySelectorAll('input').forEach(function(el) { el.classList.remove('error'); });

    if (!name.value.trim()) {
        document.getElementById('newsletter-name-error').style.display = 'block';
        name.classList.add('error');
        isValid = false;
    }
    if (!validateEmail(email.value)) {
        document.getElementById('newsletter-email-error').style.display = 'block';
        email.classList.add('error');
        isValid = false;
    }

    if (isValid) {
        submitToNetlify(form, 'newsletter-success', 'newsletter-network-error');
    }
}

// Book Waitlist Form Handler
function handleBookWaitlistSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const name = document.getElementById('book-name');
    const email = document.getElementById('book-email');
    let isValid = true;

    // Reset errors scoped to this form
    form.querySelectorAll('.error-message').forEach(function(el) { el.style.display = 'none'; });
    form.querySelectorAll('input').forEach(function(el) { el.classList.remove('error'); });

    if (!name.value.trim()) {
        document.getElementById('book-name-error').style.display = 'block';
        name.classList.add('error');
        isValid = false;
    }
    if (!validateEmail(email.value)) {
        document.getElementById('book-email-error').style.display = 'block';
        email.classList.add('error');
        isValid = false;
    }

    if (isValid) {
        submitToNetlify(form, 'book-success', 'book-network-error');
    }
}

// Contact Form Handler
function handleContactSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const firstName = document.getElementById('contact-firstname');
    const surname = document.getElementById('contact-surname');
    const email = document.getElementById('contact-email');
    const interest = document.getElementById('contact-interest');
    let isValid = true;

    // Reset errors scoped to this form
    form.querySelectorAll('.error-message').forEach(function(el) { el.style.display = 'none'; });
    form.querySelectorAll('input, select').forEach(function(el) { el.classList.remove('error'); });

    if (!firstName.value.trim()) {
        document.getElementById('contact-firstname-error').style.display = 'block';
        firstName.classList.add('error');
        isValid = false;
    }
    if (!surname.value.trim()) {
        document.getElementById('contact-surname-error').style.display = 'block';
        surname.classList.add('error');
        isValid = false;
    }
    if (!validateEmail(email.value)) {
        document.getElementById('contact-email-error').style.display = 'block';
        email.classList.add('error');
        isValid = false;
    }
    if (!interest.value) {
        document.getElementById('contact-interest-error').style.display = 'block';
        interest.classList.add('error');
        isValid = false;
    }

    if (isValid) {
        submitToNetlify(form, 'contact-success', 'contact-network-error');
    }
}

// Ibiza gallery lightbox / slideshow
var lightboxImages = [];
var lightboxIndex = 0;

function openLightbox(el) {
    // Only cycle through the photos in the gallery that was clicked
    var gallery = el.closest('[data-gallery]') || el.closest('.ibiza-gallery');
    // Every photo in the group: visible images plus any "view all" extras
    var imgs = Array.from(gallery.querySelectorAll('[data-full], img'));
    imgs = imgs.filter(function(item, i) { return imgs.indexOf(item) === i; });
    lightboxImages = imgs.map(function(img) {
        return {
            src: img.getAttribute('data-full') || img.currentSrc || img.src,
            alt: img.getAttribute('alt') || img.getAttribute('data-alt') || ''
        };
    });
    lightboxIndex = imgs.indexOf(el);
    if (lightboxIndex === -1) lightboxIndex = 0;
    showLightboxImage();
    document.getElementById('lightbox').style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function showLightboxImage() {
    var lightboxImg = document.getElementById('lightbox-img');
    lightboxImg.src = lightboxImages[lightboxIndex].src;
    lightboxImg.alt = lightboxImages[lightboxIndex].alt;
    document.getElementById('lightbox-counter').textContent = (lightboxIndex + 1) + ' / ' + lightboxImages.length;
}

function lightboxPrev(e) {
    e.stopPropagation();
    lightboxIndex = (lightboxIndex - 1 + lightboxImages.length) % lightboxImages.length;
    showLightboxImage();
}

function lightboxNext(e) {
    e.stopPropagation();
    lightboxIndex = (lightboxIndex + 1) % lightboxImages.length;
    showLightboxImage();
}

function closeLightbox() {
    document.getElementById('lightbox').style.display = 'none';
    document.body.style.overflow = '';
}

document.addEventListener('keydown', function(e) {
    if (document.getElementById('lightbox').style.display === 'flex') {
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') { lightboxIndex = (lightboxIndex - 1 + lightboxImages.length) % lightboxImages.length; showLightboxImage(); }
        if (e.key === 'ArrowRight') { lightboxIndex = (lightboxIndex + 1) % lightboxImages.length; showLightboxImage(); }
    }
});

// Scroll Reveal
var revealObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
        if (entry.isIntersecting) {
            var el = entry.target;
            if (el.classList.contains('manifesto-lines')) {
                el.querySelectorAll('.manifesto-line').forEach(function(line) {
                    line.classList.add('visible');
                });
            } else {
                el.classList.add('visible');
            }
            revealObserver.unobserve(el);
        }
    });
}, { threshold: 0.12 });

function initRevealObserver() {
    document.querySelectorAll('.reveal:not(.visible)').forEach(function(el) {
        revealObserver.observe(el);
    });
    document.querySelectorAll('.manifesto-lines:not([data-observed])').forEach(function(el) {
        el.setAttribute('data-observed', '1');
        revealObserver.observe(el);
    });
}

document.addEventListener('DOMContentLoaded', function() {
    initRevealObserver();
    // Nav active state is handled by the boot handler above (showPageInternal)
});

// FAQ Accordion
function toggleFaq(btn) {
    var item = btn.closest('.faq-item');
    var answer = item.querySelector('.faq-answer');
    var isOpen = item.classList.contains('open');

    // Close all open items
    document.querySelectorAll('.faq-item.open').forEach(function(openItem) {
        openItem.classList.remove('open');
        openItem.querySelector('.faq-answer').style.maxHeight = '0';
    });

    // Open the clicked item if it was closed
    if (!isOpen) {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
    }
}

// Jump to an offer card on the Offerings page
function goToOffer(id) {
    showPage('offerings');
    setTimeout(function() {
        var el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
}

// What's on: the next events from Bookwhen, as cards on the home page.
// The list comes from /api/whats-on (netlify/functions/whats-on.mjs). If it
// can't be loaded, the "See upcoming classes" link in the HTML stays in place.
function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function(c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
}

function eventDateParts(isoDate) {
    var d = new Date(isoDate + 'T12:00:00Z');
    if (isNaN(d)) return { day: '', label: '' };
    var opts = { timeZone: 'UTC' };
    return {
        day: d.toLocaleDateString('en-GB', Object.assign({ day: 'numeric' }, opts)),
        label: d.toLocaleDateString('en-GB', Object.assign({ weekday: 'short' }, opts)) + ' · ' +
               d.toLocaleDateString('en-GB', Object.assign({ month: 'short' }, opts))
    };
}

function renderWhatsOn(events) {
    var box = document.getElementById('whats-on-cards');
    if (!box || !events || !events.length) return;
    box.innerHTML = events.map(function(ev) {
        var date = eventDateParts(ev.date);
        var facts = [ev.time, ev.location].filter(Boolean).map(escapeHtml).join(' · ');
        return '<a class="event-card" href="' + escapeHtml(ev.url) + '" target="_blank" rel="noopener">' +
            '<span class="event-card-body">' +
                '<span class="event-card-date"><span class="event-card-day">' + escapeHtml(date.day) + '</span>' +
                    '<span class="event-card-month">' + escapeHtml(date.label) + '</span></span>' +
                '<span class="event-card-title">' + escapeHtml(ev.title) + '</span>' +
                (facts ? '<span class="event-card-facts">' + facts + '</span>' : '') +
                (ev.summary ? '<span class="event-card-summary">' + escapeHtml(ev.summary) + '</span>' : '') +
                '<span class="event-card-link">Book now</span>' +
            '</span></a>';
    }).join('');
}

document.addEventListener('DOMContentLoaded', function() {
    if (!document.getElementById('whats-on-cards')) return;
    fetch('/api/whats-on')
        .then(function(r) { return r.ok ? r.json() : { events: [] }; })
        .then(function(data) { renderWhatsOn(data.events); })
        .catch(function() { /* keep the fallback link */ });
});

// MOJO MUNDI Method graphic (Offerings page): hovering, tapping or focusing a
// step on the spiral or in the list makes it the active step, shown in
// spark orange on both.
function setMethodStep(step) {
    document.querySelectorAll('.method-ring, .method-step').forEach(function(el) {
        el.classList.toggle('is-active', el.getAttribute('data-step') === String(step));
    });
}

document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.method-ring, .method-step').forEach(function(el) {
        var activate = function() { setMethodStep(el.getAttribute('data-step')); };
        el.addEventListener('mouseenter', activate);
        el.addEventListener('click', activate);
        el.addEventListener('focus', activate);
    });
});

// Spark highlights: draw the orange underline in as each key word comes into view
(function() {
    if (!('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('js-spark');
    var sparkObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-lit');
                sparkObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.6 });
    document.addEventListener('DOMContentLoaded', function() {
        document.querySelectorAll('.spark-word').forEach(function(el) { sparkObserver.observe(el); });
    });
})();
