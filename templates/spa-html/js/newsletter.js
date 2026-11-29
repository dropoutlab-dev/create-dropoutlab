/* Newsletter form: inline validation. Demo mode until a real action/username is set in config.js. */
export function initNewsletter({ signal }) {
  const form = document.getElementById('nlForm');
  if (!form) return;
  const email = document.getElementById('nlEmail');
  const status = document.getElementById('nlStatus');
  const submit = document.getElementById('nlSubmit');
  const live = !form.getAttribute('action').includes('BUTTONDOWN_USERNAME');

  form.addEventListener('submit', (ev) => {
    if (!email.value.trim() || !email.checkValidity()) {
      ev.preventDefault();
      status.dataset.state = 'err'; status.textContent = 'Enter a valid email address.'; email.focus();
      return;
    }
    if (!live) {
      ev.preventDefault();
      form.dataset.state = 'done'; status.dataset.state = 'ok';
      status.textContent = form.dataset.demo || 'Demo only — set newsletter.buttondownUsername in config.js to go live.';
      submit.disabled = true;
      return;
    }
    status.dataset.state = 'pending'; status.textContent = form.dataset.ok;
  }, { signal });
}
