document.addEventListener('DOMContentLoaded', () => {
    // 1. Language Switching Logic
    const langSwitchBtn = document.getElementById('lang-switch');
    const htmlTag = document.documentElement;
    let currentLang = 'ar'; // Defaulting to Arabic based on latest prompt context

    const elementsToTranslate = document.querySelectorAll('[data-i18n]');

    function updateLanguage(lang) {
        currentLang = lang;
        htmlTag.setAttribute('lang', lang);
        htmlTag.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
        langSwitchBtn.textContent = lang === 'en' ? 'AR' : 'EN';
        
        elementsToTranslate.forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (translations[lang][key]) {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    el.placeholder = translations[lang][key];
                } else {
                    el.innerHTML = translations[lang][key];
                }
            }
        });
        
        // Restart ScrollTrigger on lang switch because layout direction changes
        setTimeout(() => ScrollTrigger.refresh(), 200);
    }

    langSwitchBtn.addEventListener('click', () => {
        updateLanguage(currentLang === 'en' ? 'ar' : 'en');
    });

    updateLanguage('ar'); // Init with Arabic as requested for empire

    // 2. Mobile Menu Toggle
    const menuBtn = document.getElementById('menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    menuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('active');
        menuBtn.classList.toggle('open');
    });

    document.querySelectorAll('.mobile-link').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('active');
            menuBtn.classList.remove('open');
        });
    });

    // 3. Custom Cursor
    const cursor = document.querySelector('.custom-cursor');
    const cursorFollower = document.querySelector('.custom-cursor-follower');

    if (window.innerWidth > 768) {
        document.addEventListener('mousemove', (e) => {
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
            
            setTimeout(() => {
                cursorFollower.style.left = e.clientX + 'px';
                cursorFollower.style.top = e.clientY + 'px';
            }, 50);
        });

        document.querySelectorAll('a, button, input, textarea, .faq-question, .service-card').forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursor.classList.add('hover');
                cursorFollower.classList.add('hover');
            });
            el.addEventListener('mouseleave', () => {
                cursor.classList.remove('hover');
                cursorFollower.classList.remove('hover');
            });
        });
    }

    // 4. Sticky Header
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) header.classList.add('scrolled');
        else header.classList.remove('scrolled');
    });

    // 5. FAQ Accordion
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            faqItems.forEach(i => {
                i.classList.remove('active');
                i.querySelector('.faq-answer').style.maxHeight = null;
            });
            if (!isActive) {
                item.classList.add('active');
                const answer = item.querySelector('.faq-answer');
                answer.style.maxHeight = answer.scrollHeight + "px";
            }
        });
    });

    // 6. GSAP Animations & ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);

    // Hero Anim
    const heroTl = gsap.timeline();
    heroTl.fromTo('.gs-title', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out' })
          .fromTo('.gs-subtitle', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, '-=0.5')
          .fromTo('.gs-btns', { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.7)' }, '-=0.3');

    // Fade Up Elements
    gsap.utils.toArray('.gs-fade-up').forEach(elem => {
        gsap.fromTo(elem, { y: 60, opacity: 0 }, {
            y: 0, opacity: 1, duration: 1, ease: 'power3.out',
            scrollTrigger: { trigger: elem, start: 'top 85%' }
        });
    });

    // Stagger Elements
    const staggerContainers = ['.features-grid', '.services-grid', '.faq-container'];
    staggerContainers.forEach(container => {
        if(document.querySelector(container)) {
            gsap.fromTo(`${container} .gs-stagger`, { y: 50, opacity: 0 }, {
                y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: 'power2.out',
                scrollTrigger: { trigger: container, start: 'top 80%' }
            });
        }
    });

    // Scale Up Images
    gsap.utils.toArray('.gs-scale-up').forEach(elem => {
        gsap.fromTo(elem, { scale: 0.8, opacity: 0 }, {
            scale: 1, opacity: 1, duration: 1, ease: 'power3.out',
            scrollTrigger: { trigger: elem, start: 'top 85%' }
        });
    });

    // Vanilla Tilt
    if (typeof VanillaTilt !== 'undefined') {
        VanillaTilt.init(document.querySelectorAll(".tilt-card"), {
            max: 10,
            speed: 400,
            glare: true,
            "max-glare": 0.2
        });
    }

    // 7. Telegram Form Submission
    const contactForm = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');

    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        formStatus.textContent = currentLang === 'ar' ? 'جاري الإرسال...' : 'Sending...';
        formStatus.className = "form-status sending";

        const name = document.getElementById('name').value;
        const phone = document.getElementById('phone').value;
        const service = document.getElementById('service').value;
        const message = document.getElementById('message').value;

        const botToken = '8825034368:AAF9mdXXDRFHgDHUmt8gI7t2LE4MPVYVQFA';
        const chatId = '7245592822';
        const text = `
🌟 *New Lead from ZAEEM WEB (Empire)* 🌟

👤 *Name:* ${name}
📞 *Phone:* ${phone}
💼 *Service:* ${service}
📝 *Message:* ${message}
        `;

        try {
            const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chat_id: chatId, text: text, parse_mode: 'Markdown' })
            });

            if (response.ok) {
                formStatus.textContent = translations[currentLang].successMsg;
                formStatus.className = "form-status success";
                contactForm.reset();
            } else throw new Error('Failed to send');
        } catch (error) {
            formStatus.textContent = translations[currentLang].errorMsg;
            formStatus.className = "form-status error";
        } finally {
            submitBtn.disabled = false;
            setTimeout(() => { formStatus.textContent = ""; formStatus.className = "form-status"; }, 5000);
        }
    });

    // 8. AI Chatbot Logic
    const chatbotToggle = document.getElementById('chatbot-toggle');
    const chatbotContainer = document.getElementById('chatbot-container');
    const chatbotClose = document.getElementById('chatbot-close');
    const chatInput = document.getElementById('chatbot-input-field');
    const chatSend = document.getElementById('chatbot-send');
    const chatMessages = document.getElementById('chatbot-messages');

    chatbotToggle.addEventListener('click', () => chatbotContainer.classList.add('active'));
    chatbotClose.addEventListener('click', () => chatbotContainer.classList.remove('active'));

    const botKnowledge = [
        { keywords: ['كم', 'يستغرق', 'وقت', 'مده', 'مدة', 'time', 'long'], answerAr: translations['ar'].faq1A, answerEn: translations['en'].faq1A },
        { keywords: ['صيانة', 'صيانه', 'تحديث', 'دعم', 'maintenance', 'support'], answerAr: translations['ar'].faq2A, answerEn: translations['en'].faq2A },
        { keywords: ['سعر', 'اسعار', 'بكام', 'تكلفه', 'تكلفة', 'price', 'cost', 'pricing'], answerAr: translations['ar'].faq3A, answerEn: translations['en'].faq3A },
        { keywords: ['لغه', 'لغات', 'برمجه', 'تقنيه', 'تقنيات', 'js', 'vanilla', 'language', 'tech'], answerAr: 'نحن نستخدم أحدث التقنيات ونتخصص بشكل كبير في البرمجة النقية Vanilla JS، بدون استخدام ووردبريس أو أدوات بناء بطيئة، لضمان أعلى أداء.', answerEn: 'We use the latest technologies and specialize in pure Vanilla JS, strictly avoiding WordPress or slow page builders to guarantee maximum performance.' },
        { keywords: ['من', 'مؤسس', 'صاحب', 'انس', 'أنس', 'anas', 'founder', 'ceo'], answerAr: translations['ar'].founderStory, answerEn: translations['en'].founderStory },
        { keywords: ['خدمات', 'بتعملو', 'إيه', 'ايه', 'services', 'offer'], answerAr: 'نحن نقدم بناء المواقع المؤسسية، صفحات الهبوط، المتاجر الإلكترونية، أنظمة البايو لينك، وأنظمة الحجز المتطورة. يمكنك الاطلاع على قسم "خدماتنا" لمزيد من التفاصيل.', answerEn: 'We offer corporate website development, landing pages, e-commerce stores, bio-link systems, and advanced booking systems. Please check the "Services" section for details.' },
    ];

    function appendMessage(text, isUser) {
        const msgDiv = document.createElement('div');
        msgDiv.className = isUser ? 'user-msg' : 'bot-msg';
        msgDiv.textContent = text;
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function handleChat() {
        const userText = chatInput.value.trim();
        if(!userText) return;

        appendMessage(userText, true);
        chatInput.value = '';

        // Simulate typing delay
        setTimeout(() => {
            const lowerText = userText.toLowerCase();
            let foundAnswer = null;

            for (let item of botKnowledge) {
                if (item.keywords.some(kw => lowerText.includes(kw))) {
                    foundAnswer = currentLang === 'ar' ? item.answerAr : item.answerEn;
                    break;
                }
            }

            if(!foundAnswer) {
                foundAnswer = translations[currentLang].chatFallback;
            }

            appendMessage(foundAnswer, false);
        }, 600);
    }

    chatSend.addEventListener('click', handleChat);
    chatInput.addEventListener('keypress', (e) => { if(e.key === 'Enter') handleChat(); });
});
