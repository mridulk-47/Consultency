/**
 * Enhanced navigation, animations, and form handling
 */
(function(){
  // UI Elements
  const navbar = document.querySelector('.navbar');
  const navLinks = document.getElementById('navLinks');
  const hamburgerBtn = document.getElementById('hamburger');
  const backToTopBtn = document.getElementById('backToTop');
  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const successOverlay = document.getElementById('successOverlay');
  const yearEl = document.getElementById('year');
  const faqItems = document.querySelectorAll('.faq-item');

  // Set current year in footer
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // --- Navigation --- //
  function handleScroll() {
    // Navbar style on scroll
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Back to top button visibility
    if (backToTopBtn) {
      if (window.scrollY > 300) {
        backToTopBtn.classList.add('show');
      } else {
        backToTopBtn.classList.remove('show');
      }
    }

    // Active nav link highlighting
    const sections = document.querySelectorAll('section[id]');
    let scrollY = window.pageYOffset;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 100;
      let sectionId = current.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        document.querySelector('.nav-links a[href*=' + sectionId + ']').classList.add('active');
      } else {
        document.querySelector('.nav-links a[href*=' + sectionId + ']').classList.remove('active');
      }
    });
  }

  // --- Mobile Menu --- //
  if (navLinks && hamburgerBtn) {
    hamburgerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      navLinks.classList.toggle('active');
      hamburgerBtn.classList.toggle('active');
      document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
    });

    // Close menu when a link is clicked
    navLinks.addEventListener('click', () => {
      if (navLinks.classList.contains('active')) {
        navLinks.classList.remove('active');
        hamburgerBtn.classList.remove('active');
        document.body.style.overflow = '';
      }
    });

    document.addEventListener('click', (e) => {
      if (navLinks.classList.contains('active') && !navLinks.contains(e.target) && !hamburgerBtn.contains(e.target)) {
        navLinks.classList.remove('active');
        hamburgerBtn.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  // --- Animations on Scroll --- //
  const revealElements = document.querySelectorAll('.feature-card, .service-card, .team-card, .about-content, .about-image-wrapper, .contact-card, .testimonial-item, .timeline-item, .faq-item');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px' }); // Trigger a bit before it's fully in view

    revealElements.forEach((el, index) => {
      // Stagger the animation delay
      el.style.transitionDelay = `${index * 100}ms`;
      observer.observe(el);
    });
  } else {
    // Fallback for older browsers
    revealElements.forEach(el => {
      el.classList.add('visible');
    });
  }

  // --- Testimonial Carousel --- //
  const slider = document.querySelector('.testimonial-slider');
  const prevBtn = document.querySelector('.prev-btn');
  const nextBtn = document.querySelector('.next-btn');
  let slideIndex = 0;

  function showSlides() {
    if (slider) {
      const slides = document.querySelectorAll('.testimonial-item');
      if (slideIndex >= slides.length) { slideIndex = 0; }
      if (slideIndex < 0) { slideIndex = slides.length - 1; }
      slider.style.transform = `translateX(${-slideIndex * 100}%)`;
    }
  }

  if (prevBtn && nextBtn) {
    prevBtn.addEventListener('click', () => {
      slideIndex--;
      showSlides();
    });

    nextBtn.addEventListener('click', () => {
      slideIndex++;
      showSlides();
    });
  }

  // --- FAQ Accordion --- //
  if (faqItems) {
    faqItems.forEach(item => {
      const question = item.querySelector('.faq-question');
      question.addEventListener('click', () => {
        const openItem = document.querySelector('.faq-item.active');
        if (openItem && openItem !== item) {
          openItem.classList.remove('active');
        }
        item.classList.toggle('active');
      });
    });
  }

  // --- Event Listeners --- //
  window.addEventListener('scroll', handleScroll);
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // --- Form Handling --- //
  // --- Form Handling --- //
  document.addEventListener('DOMContentLoaded', () => {
    if (form) {
      // Initialize EmailJS with your Public Key
      emailjs.init('WLxQvnr4wgPiIEkAo');

      function validateForm() {
        const fields = ['name', 'email', 'phone', 'subject', 'message'];
        let isValid = true;
        fields.forEach(id => {
          const field = form.querySelector(`#${id}`);
          if (!field || field.value.trim() === '') {
            isValid = false;
          }
        });
        return isValid;
      }

      // Keep Formspree autoresponder working by mirroring submitter email to _replyto
      const emailInput = form.querySelector('#email');
      const replytoInput = form.querySelector('input[name="_replyto"]');
      if (emailInput && replytoInput) {
        const syncReplyTo = () => { replytoInput.value = emailInput.value.trim(); };
        emailInput.addEventListener('input', syncReplyTo);
        // Initialize on load if prefilled by browser
        syncReplyTo();
      }

      function showSuccessModal() {
        if (!successOverlay) return;
        successOverlay.classList.add('show');
        successOverlay.style.display = 'flex';

        const okBtn = document.getElementById('successOk');
        okBtn?.focus();

        function close() {
          successOverlay.classList.remove('show');
          successOverlay.style.display = 'none';
          if (submitBtn) submitBtn.focus();
          document.removeEventListener('keydown', onKey);
          successOverlay.removeEventListener('click', onOutside);
        }

        function onKey(e) {
          if (e.key === 'Escape') close();
          if (e.key === 'Tab') {
            e.preventDefault();
            okBtn?.focus();
          }
        }
        function onOutside(e) {
          if (e.target === successOverlay) close();
        }

        okBtn?.addEventListener('click', close, { once: true });
        document.addEventListener('keydown', onKey);
        successOverlay.addEventListener('click', onOutside);
      }

      form.addEventListener('input', () => {
        const isValid = validateForm();
        if (submitBtn) {
          submitBtn.disabled = !isValid;
          if (isValid) {
            submitBtn.classList.add('glow');
          } else {
            submitBtn.classList.remove('glow');
          }
        }
      });

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        }

        try {
          // Ensure latest _replyto value is set before submit
          if (emailInput && replytoInput) {
            replytoInput.value = emailInput.value.trim();
          }

          // 1) Submit to Formspree (owner notification)
          const response = await fetch(form.action, {
            method: 'POST',
            body: new FormData(form),
            headers: { 'Accept': 'application/json' }
          });

          if (response.ok) {
            // Collect values for auto-reply
            const name = (form.querySelector('#name')?.value || '').trim();
            const email = (form.querySelector('#email')?.value || '').trim();
            const subject = (form.querySelector('#subject')?.value || '').trim();
            const message = (form.querySelector('#message')?.value || '').trim();
            const phone = (form.querySelector('#phone')?.value || '').trim();
            const submitted_at = new Date().toISOString();
            const page_url = window.location.href;

            // 2) Send confirmation email to user via EmailJS
          const emailjsParams = {
            user_name: name,
            user_email: email,
            to_email: email,
            reply_to: email,
            user_subject: subject,
            user_message: message,
            user_phone: phone,
          };

            // Fire-and-forget call to EmailJS - does not block UI
            emailjs.send('service_yk9crfn', 'template_wzuevus', emailjsParams)
              .then((response) => {
                console.log('Auto-reply SUCCESS!', response.status, response.text);
              }, (error) => {
                // Log detailed error
                console.error('Auto-reply FAILED...', error);
                alert('There was an error sending the confirmation email. Please check the console for details.');
              });

            form.reset();
            if (submitBtn) submitBtn.disabled = true;

            // Show success UI immediately
            showSuccessModal();
          } else {
            throw new Error('Form submission failed.');
          }
        } catch (error) {
          console.error('Submission Error:', error);
          alert('An error occurred. Please try again.');
        } finally {
          if (submitBtn) {
            submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
          }
        }
      });
    }
  });
})();
