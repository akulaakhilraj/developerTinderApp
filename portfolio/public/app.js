(function() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');
  const menuToggle = document.getElementById('menuToggle');
  const yearEl = document.getElementById('year');

  function openSidebar() {
    sidebar.classList.add('open');
    overlay.classList.add('visible');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
  }

  function closeSidebar() {
    sidebar.classList.remove('open');
    overlay.classList.remove('visible');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
  }

  function toggleSidebar() {
    if (sidebar.classList.contains('open')) closeSidebar(); else openSidebar();
  }

  if (menuToggle) menuToggle.addEventListener('click', toggleSidebar);
  if (overlay) overlay.addEventListener('click', closeSidebar);

  // Close sidebar when clicking any nav link (use capture to catch early)
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (target && target.classList && target.classList.contains('nav__link')) {
      closeSidebar();
    }
  }, true);

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Experience rendering
  async function loadExperience() {
    try {
      const res = await fetch('/data/experience.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load experience');
      const items = await res.json();
      renderExperience(items);
    } catch (err) {
      console.error(err);
    }
  }

  function renderExperience(items) {
    const container = document.getElementById('experienceList');
    if (!container) return;
    if (!Array.isArray(items) || items.length === 0) {
      container.innerHTML = '<p class="muted">No experience added yet.</p>';
      return;
    }
    container.innerHTML = items.map((item) => {
      const tags = (item.technologies || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('');
      const bullets = (item.highlights || []).map((b) => `<li>${escapeHtml(b)}</li>`).join('');
      return `
        <article class="experience__item">
          <div class="experience__header">
            <div class="experience__role">${escapeHtml(item.role || '')}</div>
            <div class="experience__company">@ ${escapeHtml(item.company || '')}</div>
            <div class="experience__period">${escapeHtml(item.period || '')}</div>
          </div>
          ${item.description ? `<p class="experience__desc">${escapeHtml(item.description)}</p>` : ''}
          ${bullets ? `<ul>${bullets}</ul>` : ''}
          ${tags ? `<div class="experience__tags">${tags}</div>` : ''}
        </article>
      `;
    }).join('');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Forms
  function setupForms() {
    const signupForm = document.getElementById('signupForm');
    const signupStatus = document.getElementById('signupStatus');
    const signupSubmit = document.getElementById('signupSubmit');

    const contactForm = document.getElementById('contactForm');
    const contactStatus = document.getElementById('contactStatus');
    const contactSubmit = document.getElementById('contactSubmit');

    if (signupForm) {
      signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(signupForm);
        const body = { name: formData.get('name') || '', email: (formData.get('email') || '').toString().trim() };
        if (!body.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
          updateStatus(signupStatus, 'Please enter a valid email.', 'error');
          return;
        }
        setSubmitting(signupSubmit, true);
        updateStatus(signupStatus, 'Submitting…');
        try {
          const res = await fetch('/api/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          });
          const json = await res.json().catch(() => ({}));
          if (!res.ok || !json.ok) throw new Error(json.error || 'Failed to submit');
          updateStatus(signupStatus, 'Thanks for signing up!', 'success');
          signupForm.reset();
        } catch (err) {
          updateStatus(signupStatus, 'Something went wrong. Please try again.', 'error');
        } finally {
          setSubmitting(signupSubmit, false);
        }
      });
    }

    if (contactForm) {
      contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(contactForm);
        const body = {
          name: formData.get('name') || '',
          email: (formData.get('email') || '').toString().trim(),
          subject: formData.get('subject') || '',
          message: formData.get('message') || '',
        };
        if (!body.name || !body.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email) || !body.message) {
          updateStatus(contactStatus, 'Please fill in all required fields with valid information.', 'error');
          return;
        }
        setSubmitting(contactSubmit, true);
        updateStatus(contactStatus, 'Sending…');
        try {
          const res = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          });
          const json = await res.json().catch(() => ({}));
          if (!res.ok || !json.ok) throw new Error(json.error || 'Failed to send');
          updateStatus(contactStatus, 'Message sent! I will get back to you shortly.', 'success');
          contactForm.reset();
        } catch (err) {
          updateStatus(contactStatus, 'Something went wrong. Please try again.', 'error');
        } finally {
          setSubmitting(contactSubmit, false);
        }
      });
    }
  }

  function setSubmitting(buttonEl, isSubmitting) {
    if (!buttonEl) return;
    buttonEl.disabled = isSubmitting;
  }

  function updateStatus(el, text, kind) {
    if (!el) return;
    el.textContent = text || '';
    el.classList.remove('success', 'error');
    if (kind) el.classList.add(kind);
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadExperience();
    setupForms();
  });
})();