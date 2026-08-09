// ----- Menu Data (all .webp) -----
const menuItems = [
  { id: 1, name: 'Doro Wat', amharic: 'ዶሮ ወጥ', category: 'traditional', desc: 'Spicy chicken stew with boiled egg, served with injera.', price: 320, img: '/images/menu/doro-wat.webp' },
  { id: 2, name: 'Kitfo', amharic: 'ክትፎ', category: 'traditional', desc: 'Minced raw beef marinated in spices, served with cottage cheese.', price: 280, img: '/images/menu/kitfo.webp' },
  { id: 3, name: 'Tibs', amharic: 'ጥብስ', category: 'traditional', desc: 'Sautéed beef or lamb with onions, peppers, and rosemary.', price: 290, img: '/images/menu/tibs.webp' },
  { id: 4, name: 'Shiro Wat', amharic: 'ሽሮ ወጥ', category: 'traditional', desc: 'Chickpea stew with spices, a vegan favourite.', price: 220, img: '/images/menu/shiro-wat.webp' },
  { id: 5, name: 'Ful Medames', amharic: 'ፉል መዳምስ', category: 'breakfast', desc: 'Fava beans cooked with olive oil, garlic, and lemon.', price: 180, img: '/images/menu/ful-medames.webp' },
  { id: 6, name: 'Chechebsa', amharic: 'ቸቸብሳ', category: 'breakfast', desc: 'Shredded flatbread with spices and clarified butter.', price: 150, img: '/images/menu/chechebsa.webp' },
  { id: 7, name: 'Egg & Avocado Toast', amharic: 'እንቁላልና አቮካዶ', category: 'breakfast', desc: 'Sourdough toast with poached egg, smashed avocado, and za\'atar.', price: 190, img: '/images/menu/avocado-toast.webp' },
  { id: 8, name: 'Ethiopian Coffee', amharic: 'ቡና', category: 'drinks', desc: 'Freshly roasted, single‑origin coffee served in a jebena.', price: 120, img: '/images/menu/ethiopian-coffee.webp' },
  { id: 9, name: 'Spiced Tea (Shai)', amharic: 'ሻይ', category: 'drinks', desc: 'Black tea with cinnamon, cardamom, and cloves.', price: 90, img: '/images/menu/spiced-tea.webp' },
  { id: 10, name: 'Fresh Juice', amharic: 'ጭማቂ', category: 'drinks', desc: 'Seasonal fruit blend – mango, papaya, or avocado.', price: 140, img: '/images/menu/fresh-juice.webp' },
  { id: 11, name: 'Sambusa', amharic: 'ሳምቡሳ', category: 'pastries', desc: 'Crispy pastry filled with spiced lentils or beef.', price: 160, img: '/images/menu/sambusa.webp' },
  { id: 12, name: 'Honey Cake', amharic: 'ማር ኬክ', category: 'pastries', desc: 'Moist cake made with local honey and spices.', price: 200, img: '/images/menu/honey-cake.webp' }
];
window.menuItems = menuItems; // exposed for cart.js

// ----- Render Menu -----
const grid = document.getElementById('menuGrid');
const tabs = document.querySelectorAll('.menu-tabs button');

function renderMenu(category = 'all') {
  const filtered = category === 'all' ? menuItems : menuItems.filter(item => item.category === category);
  grid.innerHTML = filtered.map(item => `
    <div class="menu-item">
      <img src="${item.img}" alt="${item.name}" loading="lazy" decoding="async" onerror="this.src='https://images.unsplash.com/photo-1604329133524-2f8e5ce8a3a6?w=400&h=250&fit=crop&crop=center'">
      <div class="info">
        <h3>${item.name}</h3>
        <div class="amharic-name">${item.amharic}</div>
        <p class="desc">${item.desc}</p>
        <div class="price">ETB ${item.price.toLocaleString()}</div>
      </div>
    </div>
  `).join('');
}

tabs.forEach(btn => {
  btn.addEventListener('click', () => {
    tabs.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderMenu(btn.dataset.category);
  });
});
renderMenu('all');

// ----- Theme Toggle -----
const toggle = document.getElementById('themeToggle');
const icon = toggle.querySelector('i');
toggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  icon.classList.toggle('fa-moon');
  icon.classList.toggle('fa-sun');
});

// ----- Scroll to Top -----
const scrollBtn = document.getElementById('scrollTop');
window.addEventListener('scroll', () => {
  if (window.scrollY > 300) scrollBtn.classList.add('show');
  else scrollBtn.classList.remove('show');
});
scrollBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ----- Reservation Form -----
const form = document.getElementById('reservationForm');
const feedback = document.getElementById('form-feedback');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const data = {
    name: document.getElementById('name').value.trim(),
    email: document.getElementById('email').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    date: document.getElementById('date').value,
    time: document.getElementById('time').value,
    guests: document.getElementById('guests').value,
    message: document.getElementById('message').value.trim()
  };

  if (!data.name || !data.email || !data.date || !data.time || !data.guests) {
    feedback.innerHTML = '<span style="color:var(--primary);">Please fill in all required fields.</span>';
    return;
  }

  feedback.innerHTML = '⏳ Sending reservation...';

  try {
    const response = await fetch('/api/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await response.json();

    if (response.ok) {
      feedback.innerHTML = `✅ Thank you, ${data.name}! Reservation (ref: ${result.reference}) confirmed. Check your email.`;
      form.reset();
    } else {
      feedback.innerHTML = `❌ ${result.error || 'Something went wrong. Please try again.'}`;
    }
  } catch (err) {
    feedback.innerHTML = '❌ Network error. Please check your connection.';
    console.error(err);
  }
});

// ----- Smooth nav links -----
document.querySelectorAll('nav a, .btn[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const href = link.getAttribute('href');
    if (href && href.startsWith('#')) {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// ============================================================
// 🎯 SCROLL REVEAL ANIMATIONS
// ============================================================
(function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });
  revealElements.forEach(el => observer.observe(el));
})();

// ============================================================
// 📊 SCROLL PROGRESS BAR
// ============================================================
(function initProgressBar() {
  const bar = document.createElement('div');
  bar.className = 'progress-bar';
  document.body.prepend(bar);
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (scrollTop / docHeight) * 100;
    bar.style.width = progress + '%';
  });
})();

// ============================================================
// 🖱️ MOUSE TRAIL
// ============================================================
(function initMouseTrail() {
  let trail = document.querySelector('.mouse-trail');
  if (!trail) {
    trail = document.createElement('div');
    trail.className = 'mouse-trail';
    document.body.appendChild(trail);
  }
  let timeout;
  window.addEventListener('mousemove', (e) => {
    trail.style.left = e.clientX + 'px';
    trail.style.top = e.clientY + 'px';
    trail.classList.remove('hidden');
    clearTimeout(timeout);
    timeout = setTimeout(() => trail.classList.add('hidden'), 1500);
  });
})();

// ============================================================
// 💨 FLOATING PARTICLES (styled by particles.js)
// ============================================================
// Particles are now handled by particles.js

// ============================================================
// 🔢 COUNTER ANIMATION
// ============================================================
(function initCounters() {
  const counters = document.querySelectorAll('.counter-number');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseFloat(el.dataset.target);
        const duration = 2000;
        const startTime = performance.now();
        function updateCounter(currentTime) {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = eased * target;
          el.textContent = current % 1 === 0 ? Math.floor(current).toLocaleString() : current.toFixed(1);
          if (progress < 1) requestAnimationFrame(updateCounter);
        }
        requestAnimationFrame(updateCounter);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(el => observer.observe(el));
})();

// ============================================================
// ⌨️ TYPING EFFECT
// ============================================================
(function initTyping() {
  const elements = document.querySelectorAll('.typing-text');
  if (!elements.length) return;
  elements.forEach(el => {
    const text = el.dataset.text || el.textContent;
    el.textContent = '';
    let index = 0;
    function type() {
      if (index < text.length) {
        el.textContent += text.charAt(index);
        index++;
        setTimeout(type, 50 + Math.random() * 30);
      }
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        type();
        observer.unobserve(el);
      }
    }, { threshold: 0.5 });
    observer.observe(el);
  });
})();

// ============================================================
// 🎯 NAVIGATION HIGHLIGHT
// ============================================================
(function initNavHighlight() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('nav a');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });
  });
})();

console.log('✨ Habesha Buna – Premium Ethiopian Restaurant loaded!');