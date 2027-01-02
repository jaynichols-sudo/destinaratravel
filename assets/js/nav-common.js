/* Shared navigation menu behaviour for the main pages. Moved out of the inline <script> block so browsers can cache it. */
    document.querySelectorAll('.dropdown-toggle').forEach(toggle => {
          toggle.addEventListener('click', function(e) {
                  if (window.innerWidth <= 768) {
                            e.preventDefault();
                            const dropdown = this.parentElement;
                            dropdown.classList.toggle('active');
                            document.querySelectorAll('.dropdown').forEach(d => {
                                        if (d !== dropdown) d.classList.remove('active');
                                });
                  }
          });
    });
    
    const menuButton = document.querySelector('button[aria-label*="Menu"]');
    const navMenu = document.querySelector('nav ul.menu');
    
    if (menuButton && navMenu) {
          menuButton.addEventListener('click', function() {
                  navMenu.classList.toggle('mobile-open');
                  this.setAttribute('aria-expanded', this.getAttribute('aria-expanded') === 'false' ? 'true' : 'false');
              });
                navMenu.querySelectorAll('a').forEach(link => {
                          link.addEventListener('click', function() {
                                    navMenu.classList.remove('mobile-open');
                                    if (menuButton) menuButton.setAttribute('aria-expanded', 'false');
                              });
                  });
          }
        
        document.addEventListener('click', function(e) {
              if (!e.target.closest('nav')) {
                      document.querySelectorAll('.dropdown').forEach(d => {
                                d.classList.remove('active');
                          });
              }
        });
        
        
            
            document.querySelectorAll('[data-destination]').forEach(card => {
                  card.style.cursor = 'pointer';
                  card.addEventListener('click', function() {
                          const contact = document.querySelector('#contact');
                          if (contact) contact.scrollIntoView({ behavior: 'smooth' });
                  });
            });
            
            document.querySelectorAll('[data-deal-inquiry]').forEach(btn => {
                  btn.addEventListener('click', function(e) {
                          e.preventDefault();
                          const contact = document.querySelector('#contact');
                          if (contact) contact.scrollIntoView({ behavior: 'smooth' });
                  });
            });
            
            const contactForm = document.querySelector('[data-contact-form]');
            if (contactForm) {
                  const fields = {
                          email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                          phone: /^\d{10,}/
                  };
                  contactForm.querySelectorAll('input').forEach(input => {
                          input.addEventListener('blur', function() {
                                    const type = this.type === 'email' ? 'email' : this.type === 'tel' ? 'phone' : null;
                                    if (type && fields[type] && this.value) {
                                                const isValid = fields[type].test(this.value);
                                                this.style.borderColor = isValid ? '#4CAF50' : '#f44336';
                                                this.style.backgroundColor = isValid ? 'rgba(76,175,80,0.1)' : 'rgba(244,67,54,0.1)';
                                        }
                          });
                  });
        }
        
