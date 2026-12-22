
const copy = {
  en: {
    title: "Create your account",
    subtitle: "Enter your name and phone number to continue.",
    name: "Full name",
    phone: "Phone number",
    submit: "Create account & continue",
    error: "Enter a valid name and 10-digit phone number."
  },
  te: {
    title: "మీ ఖాతాను సృష్టించండి",
    subtitle: "కొనసాగించడానికి మీ పేరు, ఫోన్ నంబర్ నమోదు చేయండి.",
    name: "పూర్తి పేరు",
    phone: "ఫోన్ నంబర్",
    submit: "ఖాతా సృష్టించి కొనసాగించండి",
    error: "సరైన పేరు, 10 అంకెల ఫోన్ నంబర్ నమోదు చేయండి."
  },
  hi: {
    title: "अपना खाता बनाएँ",
    subtitle: "आगे बढ़ने के लिए नाम और फोन नंबर दर्ज करें।",
    name: "पूरा नाम",
    phone: "फोन नंबर",
    submit: "खाता बनाएँ और आगे बढ़ें",
    error: "सही नाम और 10 अंकों का फोन नंबर दर्ज करें।"
  },
  ta: {
    title: "உங்கள் கணக்கை உருவாக்கவும்",
    subtitle: "தொடர உங்கள் பெயர் மற்றும் தொலைபேசி எண்ணை உள்ளிடவும்.",
    name: "முழுப் பெயர்",
    phone: "தொலைபேசி எண்",
    submit: "கணக்கை உருவாக்கித் தொடரவும்",
    error: "சரியான பெயர் மற்றும் 10 இலக்க எண்ணை உள்ளிடவும்."
  },
  kn: {
    title: "ನಿಮ್ಮ ಖಾತೆಯನ್ನು ರಚಿಸಿ",
    subtitle: "ಮುಂದುವರಿಯಲು ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.",
    name: "ಪೂರ್ಣ ಹೆಸರು",
    phone: "ಫೋನ್ ಸಂಖ್ಯೆ",
    submit: "ಖಾತೆ ರಚಿಸಿ ಮತ್ತು ಮುಂದುವರಿಯಿರಿ",
    error: "ಸರಿಯಾದ ಹೆಸರು ಮತ್ತು 10 ಅಂಕಿಯ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ."
  }
};

document.addEventListener("DOMContentLoaded", () => {
  const $ = id => document.getElementById(id);

  const languageStep = $("novaLanguageStep");
  const accountStep = $("novaAccountStep");
  const form = $("novaAccountForm");
  const back = $("novaBack");

  if (!languageStep || !accountStep || !form || !back) {
    console.error("Nova onboarding HTML elements missing.");
    return;
  }

  let selectedLanguage = "";

  function applyLanguage(lang) {
    selectedLanguage = lang;
    localStorage.setItem("nova_language", lang);

    const t = copy[lang] || copy.en;

    $("novaTitle").textContent = t.title;
    $("novaSubtitle").textContent = t.subtitle;
    $("novaNameLabel").textContent = t.name;
    $("novaPhoneLabel").textContent = t.phone;
    $("novaContinue").textContent = t.submit;

    languageStep.classList.add("nova-hidden");
    accountStep.classList.remove("nova-hidden");
  }

  document.querySelectorAll("[data-nova-lang]").forEach(button => {
    button.addEventListener("click", () => {
      applyLanguage(button.getAttribute("data-nova-lang"));
    });
  });

  back.addEventListener("click", () => {
    accountStep.classList.add("nova-hidden");
    languageStep.classList.remove("nova-hidden");
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const name = $("novaName").value.trim();
    const phone = $("novaPhone").value.trim();
    const error = $("novaError");
    const button = $("novaContinue");

    error.textContent = "";

    if (name.length < 2 || name.length > 80 || !/^\d{10}$/.test(phone)) {
      error.textContent = (copy[selectedLanguage] || copy.en).error;
      return;
    }

    button.disabled = true;

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          language: selectedLanguage || "en"
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Account creation failed.");
      }

      localStorage.setItem("nova_profile", JSON.stringify(data.user));

      document.body.classList.add("nova-authenticated");
      $("novaOnboarding").classList.add("nova-hidden");

    } catch (err) {
      console.error("ACCOUNT ERROR:", err);
      error.textContent = err.message;

    } finally {
      button.disabled = false;
    }
  });

  const savedLanguage = localStorage.getItem("nova_language");

  if (savedLanguage && copy[savedLanguage]) {
    applyLanguage(savedLanguage);
  }
});
