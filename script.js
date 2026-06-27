/* ==========================================================================
   AIMS Consultancy JavaScript - Interactivity & Booking Functionality
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* --------------------------------------------------------------------------
       1. Mobile Menu Toggle
       -------------------------------------------------------------------------- */
    const mobileToggle = document.getElementById('mobile-toggle-btn');
    const navMenu = document.getElementById('nav-menu');
    const menuIcon = mobileToggle.querySelector('.menu-icon');
    const closeIcon = mobileToggle.querySelector('.close-icon');

    mobileToggle.addEventListener('click', () => {
        navMenu.classList.toggle('open');
        menuIcon.classList.toggle('hidden');
        closeIcon.classList.toggle('hidden');
    });

    // Close mobile menu when clicking a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('open');
            menuIcon.classList.remove('hidden');
            closeIcon.classList.remove('hidden');
        });
    });


    /* --------------------------------------------------------------------------
       2. Scroll-Driven Active Nav States & Reveal Animations
       -------------------------------------------------------------------------- */
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    // Scroll active link styling
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= (sectionTop - 180)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });

    // Intersection Observer for slide-in/reveal animations
    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Trigger stats counter animation if it's visible
                if (entry.target.classList.contains('stats-grid')) {
                    startCounters();
                }
                observer.unobserve(entry.target);
            }
        });
    };

    const revealObserver = new IntersectionObserver(revealCallback, {
        root: null,
        threshold: 0.15
    });

    document.querySelectorAll('.reveal').forEach(el => {
        revealObserver.observe(el);
    });


    /* --------------------------------------------------------------------------
       3. Animated Numerical Counters
       -------------------------------------------------------------------------- */
    let countersStarted = false;

    function startCounters() {
        if (countersStarted) return;
        countersStarted = true;

        const counters = document.querySelectorAll('.stat-number');
        counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'), 10);
            const duration = 2000; // 2 seconds
            const stepTime = Math.max(Math.floor(duration / target), 15);
            let start = 0;

            const timer = setInterval(() => {
                start += Math.ceil(target / (duration / stepTime));
                if (start >= target) {
                    counter.innerText = target;
                    clearInterval(timer);
                } else {
                    counter.innerText = start;
                }
            }, stepTime);
        });
    }


    /* --------------------------------------------------------------------------
       4. Services Tabs Control
       -------------------------------------------------------------------------- */
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');

            // Deactivate current tabs
            tabBtns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            tabContents.forEach(c => c.classList.remove('active'));

            // Activate chosen tab
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');
            document.getElementById(targetTab).classList.add('active');
        });
    });

    // Booking visa pre-selector scroll handler
    document.querySelectorAll('.select-booking-service').forEach(btn => {
        btn.addEventListener('click', () => {
            // Already anchors to #booking, no logic needed for dropdown since service is implicit
        });
    });

    // Contact form pre-selector handler for non-visa services
    document.querySelectorAll('.select-contact-service').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const serviceName = btn.getAttribute('data-service');
            const messageEl = document.getElementById('contact-message');
            if (messageEl) {
                messageEl.value = `Hello AIMS Consultancy, I would like to enquire about your "${serviceName}". Please provide me details regarding the pricing, documentation required, and processing timeline.`;
            }
        });
    });


    /* --------------------------------------------------------------------------
       5. Appointment Booking System Flow & Calendar Restrictions
       -------------------------------------------------------------------------- */
    const appointmentForm = document.getElementById('appointment-form');
    const bookingDateInput = document.getElementById('booking-date');
    const paymentOverlay = document.getElementById('payment-overlay');
    const bookingFormBox = document.getElementById('booking-form-box');
    const successScreen = document.getElementById('booking-success');
    const paymentBackBtn = document.getElementById('payment-back-btn');
    const copyUpiBtn = document.getElementById('copy-upi-btn');
    const paymentVerifyBtn = document.getElementById('payment-verify-btn');
    const bookingResetBtn = document.getElementById('booking-reset-btn');
    const qrCodeTarget = document.getElementById('qr-code-target');
    const upiRefInput = document.getElementById('upi-txn-id');

    // Calendar Rules: Disable past dates & Sundays
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    bookingDateInput.min = `${yyyy}-${mm}-${dd}`;

    bookingDateInput.addEventListener('change', (e) => {
        const dateVal = new Date(e.target.value);
        const day = dateVal.getDay(); // 0 is Sunday
        if (day === 0) {
            alert('AIMS Consultancy is closed on Sundays. Please select a Monday to Saturday date slot.');
            e.target.value = '';
        }
    });

    // Temporary storage for booking data
    let currentBookingData = {};

    // Form Step 1 Submit -> Proceed to payment
    appointmentForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Capture data
        currentBookingData = {
            name: document.getElementById('booking-name').value.trim(),
            phone: document.getElementById('booking-phone').value.trim(),
            email: document.getElementById('booking-email').value.trim(),
            visaType: document.getElementById('booking-visa-type').value,
            country: document.getElementById('booking-country').value,
            education: document.getElementById('booking-education').value,
            score: document.getElementById('booking-score').value.trim(),
            date: bookingDateInput.value,
            time: document.getElementById('booking-time').value,
            notes: document.getElementById('booking-notes').value.trim()
        };

        // Render QR Code image dynamically using free public QR generator
        const upiPaymentUri = `upi://pay?pa=talwarvikasaxisbank@axl&pn=AIMS%20Consultancy&am=500&cu=INR&tn=Visa%20Consultation%20Fee%20for%20${encodeURIComponent(currentBookingData.name)}`;
        const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&color=0A192F&data=${encodeURIComponent(upiPaymentUri)}`;
        
        qrCodeTarget.innerHTML = `<img src="${qrCodeUrl}" alt="UPI payment QR Code" style="display:block; width:100%; height:100%; border:none;" />`;

        // Clear previous transaction inputs and display screen
        upiRefInput.value = '';
        paymentOverlay.classList.remove('hidden');
    });

    // Go back from payment screen to details edit
    paymentBackBtn.addEventListener('click', () => {
        paymentOverlay.classList.add('hidden');
    });

    // Copy UPI ID button click
    copyUpiBtn.addEventListener('click', () => {
        const upiVal = document.getElementById('upi-id-str').innerText;
        navigator.clipboard.writeText(upiVal).then(() => {
            const icon = copyUpiBtn.querySelector('.copy-icon');
            const txt = copyUpiBtn.querySelector('.copy-success-txt');
            
            icon.classList.add('hidden');
            txt.classList.remove('hidden');
            
            setTimeout(() => {
                icon.classList.remove('hidden');
                txt.classList.add('hidden');
            }, 2000);
        });
    });

    // Verify & Complete Booking Flow
    paymentVerifyBtn.addEventListener('click', () => {
        const refVal = upiRefInput.value.trim();
        // Regex check for 12-digit transaction ID
        const upiPattern = /^[0-9]{12}$/;
        
        if (!refVal) {
            alert('Please enter your 12-digit UPI transaction reference ID.');
            return;
        }

        if (!upiPattern.test(refVal)) {
            alert('Transaction ID must be a 12-digit number (e.g. 612456789012). Please review your transaction details.');
            return;
        }

        // Proceed to success: Generate random booking code
        const randomRef = `AIMS-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        
        // Format date string for summary
        const dateObj = new Date(currentBookingData.date);
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        const formattedDate = dateObj.toLocaleDateString('en-US', options);

        // Update Success details
        document.getElementById('success-ref-num').innerText = randomRef;
        document.getElementById('success-name').innerText = currentBookingData.name;
        document.getElementById('success-datetime').innerText = `${formattedDate} at ${currentBookingData.time}`;
        document.getElementById('success-service-name').innerText = `${currentBookingData.visaType} (${currentBookingData.country})`;

        // Display Success Screen
        appointmentForm.classList.add('hidden');
        paymentOverlay.classList.add('hidden');
        successScreen.classList.remove('hidden');
    });

    // Reset Form for another booking
    bookingResetBtn.addEventListener('click', () => {
        appointmentForm.reset();
        successScreen.classList.add('hidden');
        appointmentForm.classList.remove('hidden');
    });


    /* --------------------------------------------------------------------------
       6. Testimonial Slider Carousel
       -------------------------------------------------------------------------- */
    const testimonialTrack = document.getElementById('testimonial-track');
    const testimonials = document.querySelectorAll('.testimonial-card-item');
    const prevBtn = document.getElementById('slider-prev-btn');
    const nextBtn = document.getElementById('slider-next-btn');
    const dotsContainer = document.getElementById('slider-dots-container');
    
    let currentIndex = 0;
    const totalSlides = testimonials.length;
    let autoPlayTimer;

    // Build navigation indicator dots
    testimonials.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.classList.add('dot');
        dot.setAttribute('aria-label', `Go to testimonial slide ${index + 1}`);
        if (index === 0) dot.classList.add('active');
        dot.addEventListener('click', () => {
            goToSlide(index);
            resetAutoPlay();
        });
        dotsContainer.appendChild(dot);
    });

    const dots = document.querySelectorAll('.dot');

    function updateSliderState() {
        // Translate slide track
        testimonialTrack.style.transform = `translateX(-${currentIndex * 100}%)`;
        
        // Toggle opacity/active classes
        testimonials.forEach((card, index) => {
            if (index === currentIndex) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
        });

        // Update dots visual status
        dots.forEach((dot, index) => {
            if (index === currentIndex) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    function goToSlide(index) {
        currentIndex = (index + totalSlides) % totalSlides;
        updateSliderState();
    }

    // Arrow clicks
    prevBtn.addEventListener('click', () => {
        goToSlide(currentIndex - 1);
        resetAutoPlay();
    });

    nextBtn.addEventListener('click', () => {
        goToSlide(currentIndex + 1);
        resetAutoPlay();
    });

    // Autoplay Timer setup
    function startAutoPlay() {
        autoPlayTimer = setInterval(() => {
            goToSlide(currentIndex + 1);
        }, 5000); // Shift every 5s
    }

    function resetAutoPlay() {
        clearInterval(autoPlayTimer);
        startAutoPlay();
    }

    startAutoPlay();


    /* --------------------------------------------------------------------------
       7. Accordion FAQ Trigger System
       -------------------------------------------------------------------------- */
    const faqTriggers = document.querySelectorAll('.faq-trigger');

    faqTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const faqItem = trigger.parentElement;
            const faqPanel = trigger.nextElementSibling;
            const isActive = faqItem.classList.contains('active');

            // Close other active FAQ panels
            document.querySelectorAll('.faq-item').forEach(item => {
                if (item !== faqItem && item.classList.contains('active')) {
                    item.classList.remove('active');
                    item.querySelector('.faq-trigger').setAttribute('aria-expanded', 'false');
                    item.querySelector('.faq-panel').style.maxHeight = null;
                }
            });

            // Toggle selected panel
            if (isActive) {
                faqItem.classList.remove('active');
                trigger.setAttribute('aria-expanded', 'false');
                faqPanel.style.maxHeight = null;
            } else {
                faqItem.classList.add('active');
                trigger.setAttribute('aria-expanded', 'true');
                faqPanel.style.maxHeight = faqPanel.scrollHeight + 'px';
            }
        });
    });


    /* --------------------------------------------------------------------------
       8. General Contact Form Handling
       -------------------------------------------------------------------------- */
    const contactForm = document.getElementById('general-contact-form');
    const contactFeedback = document.getElementById('contact-feedback');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const nameVal = document.getElementById('contact-name').value.trim();
        const emailVal = document.getElementById('contact-email').value.trim();
        const phoneVal = document.getElementById('contact-phone').value.trim();
        const msgVal = document.getElementById('contact-message').value.trim();

        if (!nameVal || !emailVal || !phoneVal || !msgVal) {
            showFeedback('Please fill out all contact fields before submitting.', 'error');
            return;
        }

        // Mock submission success output
        showFeedback(`Thank you ${nameVal}! Your message has been received. Our team will contact you back in 24 hours.`, 'success');
        contactForm.reset();
    });

    function showFeedback(message, type) {
        contactFeedback.innerText = message;
        contactFeedback.className = `form-feedback-msg ${type}`;
        
        setTimeout(() => {
            contactFeedback.className = 'form-feedback-msg hidden';
        }, 5000);
    }
});
