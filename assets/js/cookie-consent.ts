// The consent choices when the Zaraz Consent API became ready or when the
// visitor last changed them.
let consentChoices: Record<string, boolean> = {};

// The consent modal and the site search widget both need Zaraz. Content
// blockers can stop Zaraz from loading, so their buttons stay hidden until
// the Zaraz Consent API is ready.
document.addEventListener('zarazConsentAPIReady', onConsentAPIReady);

// Zaraz loads newly allowed tools after the visitor confirms the consent
// modal only if the page loaded without a consent cookie. This loads them in
// the other case too, for example site search for a visitor who declined it
// on an earlier visit.
document.addEventListener('zarazConsentChoicesUpdated', loadNewlyAllowedTools);

window.addEventListener('DOMContentLoaded', () => {
  if (typeof zaraz !== 'undefined' && zaraz.consent?.APIReady) {
    onConsentAPIReady();
  }

  // Reopens the Zaraz consent modal so visitors can change their cookie
  // choices.
  document
    .querySelector('.js-cookie-consent')
    ?.addEventListener('click', showConsentModal);

  // Zaraz adds the Google site search widget only after the visitor allows
  // the "Site search (Google)" purpose. Until then, the search button opens
  // the consent modal instead of doing nothing.
  document
    .querySelector('#searchWidgetTrigger')
    ?.addEventListener('click', () => {
      if (!document.querySelector('gen-search-widget')) {
        showConsentModal();
      }
    });
});

function onConsentAPIReady() {
  showZarazButtons();

  const consent = getConsent();
  if (consent) {
    consentChoices = consent.getAll();
  }
}

function showZarazButtons() {
  document
    .querySelectorAll<HTMLElement>('.js-requires-zaraz-consent')
    .forEach(($button) => {
      $button.hidden = false;
    });
}

function loadNewlyAllowedTools() {
  const consent = getConsent();
  if (!consent) {
    return;
  }

  const choices = consent.getAll();
  const hasNewlyAllowed = Object.keys(choices).some(
    (purposeId) => choices[purposeId] && !consentChoices[purposeId]
  );
  consentChoices = choices;

  if (hasNewlyAllowed) {
    consent.sendQueuedEvents();
  }
}

function showConsentModal() {
  if (typeof zaraz === 'undefined' || !zaraz.showConsentModal) {
    console.error('Zaraz consent is not available; cannot open consent modal');
    return;
  }

  zaraz.showConsentModal();
}

function getConsent() {
  if (typeof zaraz === 'undefined' || !zaraz.consent) {
    console.error('Zaraz consent is not available; cannot read choices');
    return undefined;
  }

  return zaraz.consent;
}
