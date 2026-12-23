// Newsletter sign-up boxes: send the email address to MailerLite.
// Google's reCAPTCHA loads only after someone clicks Subscribe.
(function () {
  const ENDPOINT = 'https://assets.mailerlite.com/jsonp/2885224/forms/207689053638756017/subscribe';
  const SITE_KEY = '6Lf1KHQUAAAAAFNKEX1hdSWCS3mRMv4FlFaNslaD';
  const FAILED = "That didn't go through. Please try again in a minute.";

  let loading = null;

  function loadCaptcha() {
    loading = loading || new Promise((resolve, reject) => {
      window.newsletterCaptchaReady = resolve;
      const script = document.createElement('script');
      script.src = 'https://www.google.com/recaptcha/api.js?onload=newsletterCaptchaReady&render=explicit';
      script.onerror = () => {
        loading = null;
        script.remove();
        reject(new Error('reCAPTCHA did not load'));
      };
      document.head.append(script);
    });
    return loading;
  }

  function connect(form) {
    const input = form.querySelector('input[type="email"]');
    const button = form.querySelector('button');
    const status = document.createElement('p');
    status.className = 'newsletter-status';
    status.setAttribute('role', 'status');
    const captcha = document.createElement('div');
    captcha.className = 'newsletter-captcha';
    form.after(status, captcha);

    let widget = null;

    async function send(token) {
      const data = new FormData();
      data.append('fields[email]', input.value.trim());
      data.append('g-recaptcha-response', token);
      data.append('ml-submit', '1');
      data.append('anticsrf', 'true');
      button.disabled = true;
      status.textContent = 'Sending...';
      try {
        const response = await fetch(ENDPOINT, { method: 'POST', body: data });
        const result = await response.json();
        if (result.success) {
          form.hidden = true;
          captcha.hidden = true;
          status.textContent = 'Almost done. Check your inbox and click the link to confirm.';
          return;
        }
        const errors = (result.errors && result.errors.fields) || {};
        status.textContent = errors.email ? errors.email[0] : FAILED;
      } catch (error) {
        status.textContent = FAILED;
      }
      button.disabled = false;
      grecaptcha.reset(widget);
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      status.textContent = 'One moment...';
      try {
        await loadCaptcha();
      } catch (error) {
        status.textContent = FAILED;
        return;
      }
      if (widget === null) {
        widget = grecaptcha.render(captcha, {
          sitekey: SITE_KEY,
          theme: 'dark',
          size: form.offsetWidth < 304 ? 'compact' : 'normal',
          callback: send,
        });
      }
      const token = grecaptcha.getResponse(widget);
      if (token) send(token);
      else status.textContent = 'Tick the box below to finish.';
    });
  }

  document.querySelectorAll('[data-newsletter]').forEach(connect);
})();
