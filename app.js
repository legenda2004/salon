/* ==========================================================================
   AURELIA — Interactive 3D, Slow Smooth Scroll (Lenis) & GSAP Motion
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Slow Smooth Scroll (Lenis) + GSAP ScrollTrigger sync
  let lenis = null;
  if (typeof Lenis !== 'undefined' && !prefersReducedMotion) {
    lenis = new Lenis({
      lerp: 0.055,
      smoothWheel: true,
      wheelMultiplier: 0.75,
    });

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  // Smooth anchor links via Lenis
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId && targetId.length > 1) {
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          if (lenis) {
            lenis.scrollTo(targetEl, { duration: 1.6 });
          } else {
            targetEl.scrollIntoView({ behavior: 'smooth' });
          }
          // Close mobile drawer if open
          document.getElementById('mobile-drawer')?.classList.remove('open');
        }
      }
    });
  });

  // 2. Sticky Header on Scroll
  const header = document.getElementById('site-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header?.classList.add('scrolled');
    } else {
      header?.classList.remove('scrolled');
    }
  }, { passive: true });

  // 3. Mobile Menu Drawer
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
      mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    });
  }

  // 4. GSAP Hero Entrance & Scroll Reveals
  if (typeof gsap !== 'undefined' && !prefersReducedMotion) {
    gsap.from('[data-enter]', {
      opacity: 0,
      y: 22,
      duration: 0.9,
      stagger: 0.12,
      ease: 'power3.out',
      clearProps: 'transform',
    });

    if (typeof ScrollTrigger !== 'undefined') {
      gsap.utils.toArray('.reveal-up').forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 24,
          duration: 0.75,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 96%',
            once: true,
          },
        });
      });
    }
  }

  // 5. Three.js 3D Sculptural Hero Background
  const canvas = document.getElementById('hero-3d-canvas');
  if (canvas && typeof THREE !== 'undefined' && !prefersReducedMotion) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 6;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Sculptural Icosahedron + Gold Wireframe
    const geometry = new THREE.IcosahedronGeometry(1.75, 2);
    const material = new THREE.MeshStandardMaterial({
      color: 0xf2ede6,
      roughness: 0.25,
      metalness: 0.15,
      transparent: true,
      opacity: 0.85,
    });
    const sphere = new THREE.Mesh(geometry, material);
    sphere.position.set(2.1, 0.1, 0);
    scene.add(sphere);

    const wireGeo = new THREE.IcosahedronGeometry(1.82, 2);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xc5a059,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const wireSphere = new THREE.Mesh(wireGeo, wireMat);
    wireSphere.position.copy(sphere.position);
    scene.add(wireSphere);

    // Floating Golden Particles
    const particlesCount = 90;
    const posArray = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount * 3; i++) {
      posArray[i] = (Math.random() - 0.5) * 10;
    }
    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMat = new THREE.PointsMaterial({
      size: 0.035,
      color: 0xc5a059,
      transparent: true,
      opacity: 0.55,
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffe8c2, 1.2);
    dirLight.position.set(4, 5, 4);
    scene.add(dirLight);

    let mouseX = 0;
    let mouseY = 0;
    window.addEventListener('pointermove', (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.6;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.6;
    }, { passive: true });

    const animate3D = () => {
      requestAnimationFrame(animate3D);
      sphere.rotation.y += 0.0022;
      sphere.rotation.x += 0.001;
      wireSphere.rotation.y -= 0.0018;
      wireSphere.rotation.x += 0.0012;

      sphere.position.x += (2.1 + mouseX - sphere.position.x) * 0.04;
      sphere.position.y += (0.1 - mouseY - sphere.position.y) * 0.04;
      wireSphere.position.copy(sphere.position);

      particles.rotation.y += 0.0006;
      renderer.render(scene, camera);
    };
    animate3D();

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  // 6. 3D Tilt Cards
  if (!prefersReducedMotion) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(1000px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
      });
    });
  }

  // 7. Service Filter Pills
  const filterPills = document.querySelectorAll('.filter-pill');
  const serviceCards = document.querySelectorAll('.service-card');
  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      filterPills.forEach((p) => {
        p.classList.remove('active');
        p.setAttribute('aria-selected', 'false');
      });
      pill.classList.add('active');
      pill.setAttribute('aria-selected', 'true');

      const filter = pill.dataset.filter;
      serviceCards.forEach((card) => {
        if (filter === 'all' || card.dataset.category === filter) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // 8. Interactive 3D Ritual Configurator
  const programs = {
    face: {
      1: { title: 'Деликатное увлажнение Hydra Silk', desc: 'Мягкое ферментативное обновление и насыщение гиалуроновой кислотой.', duration: '60 мин', price: '12 500 ₽' },
      2: { title: 'Клеточное сияние Cellular Glow', desc: 'Оптимальный баланс деликатного обновления и глубокого увлажнения для сияния кожи.', duration: '90 мин', price: '18 500 ₽' },
      3: { title: 'Интенсивный лифтинг Royal Lift', desc: 'Буккальная скульптура, микротоки и пептидная крио-терапия.', duration: '120 мин', price: '24 000 ₽' },
    },
    hair: {
      1: { title: 'Арома-спа для кожи головы', desc: 'Детокс-пилинг, расслабляющий массаж и питательная эссенция.', duration: '60 мин', price: '9 800 ₽' },
      2: { title: 'Шёлковая реконструкция Tokio', desc: 'Глубокое восстановление кортекса волоса фуллеренами и кератином.', duration: '120 мин', price: '14 000 ₽' },
      3: { title: 'Абсолютное преображение AirSilk', desc: 'Комплексное восстановление, молекулярный уход и авторская укладка.', duration: '150 мин', price: '21 500 ₽' },
    },
    body: {
      1: { title: 'Релакс-ритуал Warm Neroli', desc: 'Мягкий масляный массаж с тёплыми камнями для снятия напряжения.', duration: '75 мин', price: '11 900 ₽' },
      2: { title: 'Скульптурирующий ритуал Silhouette', desc: 'Лимфодренажная техника и обёртывание с морскими минералами.', duration: '105 мин', price: '16 200 ₽' },
      3: { title: 'Тотальный детокс Grand Spa', desc: 'Скрабирование, термо-обёртывание и глубокий моделирующий массаж.', duration: '135 мин', price: '22 800 ₽' },
    },
  };

  let currentZone = 'face';
  let currentIntensity = '2';
  const intensityNames = { '1': 'Деликатная', '2': 'Сбалансированная', '3': 'Интенсивная' };

  const updateConfigurator = () => {
    const data = programs[currentZone][currentIntensity];
    document.getElementById('rec-title').textContent = data.title;
    document.getElementById('rec-desc').textContent = data.desc;
    document.getElementById('rec-duration').textContent = data.duration;
    document.getElementById('rec-price').textContent = data.price;
    document.getElementById('rec-book-btn').dataset.service = data.title;
    document.getElementById('intensity-label').textContent = intensityNames[currentIntensity];
  };

  document.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentZone = btn.dataset.zone;
      updateConfigurator();
    });
  });

  const intensityRange = document.getElementById('intensity-range');
  if (intensityRange) {
    intensityRange.addEventListener('input', (e) => {
      currentIntensity = e.target.value;
      updateConfigurator();
    });
  }

  // 9. Booking Modal
  const modal = document.getElementById('booking-modal');
  const modalClose = document.getElementById('modal-close');
  const bookingForm = document.getElementById('booking-form');
  const bookingSuccess = document.getElementById('booking-success');
  const serviceInput = document.getElementById('booking-service');

  document.querySelectorAll('.open-booking-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (serviceInput) serviceInput.value = btn.dataset.service || 'Консультация';
      if (bookingForm) bookingForm.hidden = false;
      if (bookingSuccess) bookingSuccess.hidden = true;
      modal?.classList.add('open');
      modal?.setAttribute('aria-hidden', 'false');
    });
  });

  const closeModal = () => {
    modal?.classList.remove('open');
    modal?.setAttribute('aria-hidden', 'true');
  };

  modalClose?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  bookingForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    bookingForm.hidden = true;
    if (bookingSuccess) bookingSuccess.hidden = false;
  });

  // 10. Custom Cursor
  const cursorDot = document.querySelector('.cursor-dot');
  const cursorRing = document.querySelector('.cursor-ring');
  if (cursorDot && cursorRing && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', (e) => {
      cursorDot.style.left = `${e.clientX}px`;
      cursorDot.style.top = `${e.clientY}px`;
      cursorRing.style.left = `${e.clientX}px`;
      cursorRing.style.top = `${e.clientY}px`;
    }, { passive: true });
  }
});
