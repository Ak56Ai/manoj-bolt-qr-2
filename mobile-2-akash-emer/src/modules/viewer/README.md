Fetches biodata through get_shared_profile / get_public_profile and renders it natively
(no WebView, so it never depends on the website's /s/ or /p/ routes being reachable).
profileData.visibleForLevel filters fields by share level:
- contact: name, photo, phone, social links
- short_bio: contact + city/country + about
- full_resume: everything

Fixed bottom bar: Save Contact (expo-contacts), Share PDF (expo-print + expo-sharing,
built from pdfHtml.ts), Scan another. Level badge and remaining validity above the page.
