// Only a public newsletter username belongs here. API keys stay in Actions secrets.
(() => {
  "use strict";
  const form = document.getElementById("reminder-form");
  if (!form) return;
  if (window.READING_CLUB?.status?.paused === true) {
    form.hidden = true;
    document.getElementById("reminder-fields").disabled = true;
    document.getElementById("reminder-badge").textContent = "Paused";
    document.getElementById("reminder-status").textContent = "No new invitations will be sent until sessions resume.";
    form.addEventListener("submit", event => event.preventDefault());
    return;
  }
  const settings = window.READING_CLUB?.reminders;
  const ready = settings?.enabled === true && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$/.test(settings.buttondownUsername || "");
  if (!ready) {
    // Do not accept or store addresses before the email account is connected.
    form.addEventListener("submit", event => event.preventDefault());
    return;
  }
  form.action = `https://buttondown.com/api/emails/embed-subscribe/${encodeURIComponent(settings.buttondownUsername)}`;
  document.getElementById("reminder-fields").disabled = false;
  document.getElementById("reminder-badge").hidden = true;
  document.getElementById("reminder-status").textContent = "After subscribing, check your inbox and confirm your email. Invitations are scheduled one week before each session at 15:00 Copenhagen time, with links to add the event to your calendar. Subscribing after that deadline starts with a future session.";
  // A native POST lets Buttondown handle confirmation, validation and CAPTCHA.
  // Never report success here: only Buttondown can confirm a subscription.
})();
