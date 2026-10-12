import type { Lang } from "./config";

/**
 * Mandatory-message dictionaries for TenaExpress.
 *
 * Translation policy (per product requirement): ONLY mandatory messages are
 * localised into Amharic (am) — navigation, primary calls-to-action, the
 * healthcare-guidance section, dashboard status/notice messages and the
 * login/register essentials. All other copy (descriptive paragraphs, admin
 * tooling, etc.) intentionally stays in English.
 *
 * `en` is the source of truth for message keys. `am` may omit keys, in which
 * case `translate()` falls back to the English string automatically.
 */
export const en = {
  /* ---------- Shared navigation ---------- */
  "nav.technicians": "Technicians",
  "nav.login": "Log in",
  "nav.signup": "Sign up",
  "nav.dashboard": "My dashboard",
  "nav.pricing": "Pricing",
  "nav.logout": "Log out",
  "nav.loggingOut": "Logging out…",
  "nav.backHome": "← Back to home",

  /* ---------- Home / hero ---------- */
  "home.welcome": "Welcome to TenaExpress",
  "home.welcomeSub":
    "Connecting people who need care with trusted technicians. Choose an option below to get started.",
  "home.requestTitle": "Request for Care",
  "home.requestDesc":
    "Need a trusted technician at home? Submit a care request and we will match you.",
  "home.requestCta": "Request care →",
  "home.techTitle": "Register as Technician",
  "home.techDesc":
    "Join our network of professionals and start receiving care requests near you.",
  "home.techCta": "Register now →",
  "home.footer": "© {year} TenaExpress. All rights reserved.",

  /* ---------- Healthcare guidance section ---------- */
  "guide.eyebrow": "Nationwide support",
  "guide.title": "Healthcare Guidance and Patient Support Across Ethiopia",
  "guide.subtitle":
    "Get trusted healthcare support from trained health technicians who guide you from your home city to Addis Ababa hospitals and throughout your treatment journey.",
  "guide.step1Title": "Guidance from your home city",
  "guide.step1Desc":
    "Trained health technicians listen to your needs in your home city and plan the right care together with you.",
  "guide.step2Title": "Escorted to Addis Ababa hospitals",
  "guide.step2Desc":
    "We guide you step by step from your home city to the right hospital in Addis Ababa.",
  "guide.step3Title": "Support throughout your treatment",
  "guide.step3Desc":
    "Technicians stay by your side for appointments, follow-ups and recovery.",
  "guide.cta": "Request care now →",

  /* ---------- Pricing page ---------- */
  "pricing.title": "Support Plans & Pricing",
  "pricing.subtitle":
    "Choose the support package that fits your healthcare journey. Durations and prices are shown below.",
  "pricing.duration": "Duration",
  "pricing.features": "Features",
  "pricing.choosePlan": "Choose {name} →",

  /* ---------- User dashboard ---------- */
  "dash.welcome": "Welcome, {name} 👋",
  "dash.signedIn": "Signed in as {email}",
  "dash.role.client": "Client",
  "dash.role.technician": "Technician",
  "dash.role.admin": "Administrator",
  "dash.appTitle": "Your technician application",
  "dash.status.pending": "⏳ Pending review",
  "dash.status.approved": "✓ Approved",
  "dash.status.rejected": "✕ Not approved",
  "dash.skill": "Skill",
  "dash.pendingNote":
    "An administrator is reviewing your application. You'll appear in the public directory once approved.",
  "dash.viewListing": "View your public listing →",
  "dash.rejectedNote":
    "Your application was not approved. Please contact support if you believe this is an error.",
  "dash.requestTitle": "🏠 Request for Care",
  "dash.requestDesc": "Submit a new care request.",
  "dash.registerTech": "🔧 Register as Technician",
  "dash.updateTech": "🔧 Update Technician profile",
  "dash.techDesc": "Join our network of professionals.",
  "dash.techUpdateDesc": "Submit an updated profile for review.",

  /* ---------- Auth essentials (login / register) ---------- */
  "auth.login.title": "Sign in",
  "auth.login.subtitle": "Access your TenaExpress account.",
  "auth.login.failed": "Login failed.",
  "auth.register.title": "Create your account",
  "auth.register.subtitle":
    "Join TenaExpress to request care or manage your technician profile.",
  "auth.register.failed": "Registration failed.",
  "auth.fullName": "Full Name",
  "auth.email": "Email",
  "auth.phone": "Phone",
  "auth.password": "Password",
  "auth.confirmPassword": "Confirm Password",
  "auth.passwordHint": "At least 8 characters, with a letter and a number.",
  "auth.registerAs": "I am registering as",
  "auth.roleClient": "A client looking for care",
  "auth.roleTechnician": "A technician offering services",
  "auth.signIn": "Sign in",
  "auth.signingIn": "Signing in…",
  "auth.createAccount": "Create account",
  "auth.creatingAccount": "Creating account…",
  "auth.noAccount": "Don't have an account?",
  "auth.haveAccount": "Already have an account?",
  "auth.createOne": "Create one",
} as const;

export type MessageKey = keyof typeof en;
export type Dictionary = Record<MessageKey, string>;

/** Amharic translations — mandatory messages only. */
export const am: Partial<Dictionary> = {
  /* ---------- ዋናው መሪ (Navigation) ---------- */
  "nav.technicians": "ባለሙያዎች",
  "nav.login": "ይግቡ",
  "nav.signup": "ይመዝገቡ",
  "nav.dashboard": "የእኔ ዳሽቦርድ",
  "nav.pricing": "ዋጋ",
  "nav.logout": "ይወጣሉ",
  "nav.loggingOut": "በመውጣት ላይ…",
  "nav.backHome": "← ወደ መነሻ ተመለሱ",

  /* ---------- መነሻ ገጽ (Home / hero) ---------- */
  "home.welcome": "እንኳን ወደ ቲና ኤክስፕረስ በደህና መጡ",
  "home.welcomeSub":
    "ጤና እርዳታ የሚፈልጉ ሰዎችን ከታማኝ ባለሙያዎች ጋር እንገናኛለን። ለመጀመር ከታች አንድ አማራጭ ይምረጡ።",
  "home.requestTitle": "የጤና እርዳታ ጥያቄ",
  "home.requestDesc":
    "በቤትዎ ውስጥ ታማኝ ባለሙያ ያስፈልግዎታል? የጤና እርዳታ ጥያቄ ይላኩልን፤ እኛም እናገናኛለን።",
  "home.requestCta": "እርዳታ ይጠይቁ →",
  "home.techTitle": "በባለሙያ ላይ ይመዝገቡ",
  "home.techDesc":
    "ከባለሙያዎች አውታረ መረባችን ተቀላቀሉ፤ በአቅራቢያዎ የሚደረጉ የጤና እርዳታ ጥያቄዎችን መቀበል ይጀምራሉ።",
  "home.techCta": "አሁን ይመዝገቡ →",
  "home.footer": "© {year} ቲና ኤክስፕረስ። መብቱ የተጠበቀ ነው።",

  /* ---------- የጤና እርዳታ መመሪያ ክፍል (Guidance section) ---------- */
  "guide.eyebrow": "በመላው አገር ድጋፍ",
  "guide.title": "በኢትዮጵያ የጤና እርዳታ መመሪያና የታካሚ ድጋፍ",
  "guide.subtitle":
    "ከቤትዎ ከተማ እስከ አዲስ አበባ ሆስፒታሎች እንዲመሩት እና በሕክምናዎ ጉዞ ሁሉ ውስጥ እንዲያገዙት በሰው ሰራሽ የተመራቁ የጤና ባለሙያዎች በሚመሩት ታማና የሚሆን የሚያስደርስ የጤና እርዳታ ይውሰዱ።",
  "guide.step1Title": "ከቤትዎ ከተማ ጀምሮ የሚመሩት መንገድ",
  "guide.step1Desc":
    "የተመራቁ የጤና ባለሙያዎች በቤትዎ ከተማ ፍላጎትዎን በመስማት ከእርስዎ ጋር ትክክለኛውን እርዳታ ያዘጋጃሉ።",
  "guide.step2Title": "ወደ አዲስ አበባ ሆስፒታሎች መምራት",
  "guide.step2Desc":
    "ከቤትዎ ከተማ እስከ በአዲስ አበባ ያለው ትክክለኛው ሆስፒታል ድረስ በደረጃ ያስተናግዱሃለን።",
  "guide.step3Title": "በሕክምናዎ ሙሉ ዙሪያ ድጋፍ",
  "guide.step3Desc":
    "ባለሙያዎች ከቀጠሮዎች፣ ከክትትል እና ከማገገም ጋር አብረው ይቀመጣሉ።",
  "guide.cta": "እርዳታ አሁን ይጠይቁ →",

  /* ---------- ዋጋ ገጽ (Pricing page) ---------- */
  "pricing.title": "የድጋፍ ጥቅሎችና ዋጋ",
  "pricing.subtitle":
    "ከጤናዎ ጉዞ ጋር በማይጣጠን የሚሆን የድጋፍ ጥቅል ይምረጡ። ጊዜያዊትና ዋጋዎች ከታች ተደርገዋል።",
  "pricing.duration": "ጊዜ",
  "pricing.features": "የአገልግሎት ባህሪያት",
  "pricing.choosePlan": "ይህን መደብ ይምረጡ፡ {name} →",

  /* ---------- የተጠቃሚ ዳሽቦርድ (Dashboard) ---------- */
  "dash.welcome": "እንኳን ደርሰዋል፣ {name} 👋",
  "dash.signedIn": "የገቡበት መለያ፡ {email}",
  "dash.role.client": "ደንበኛ",
  "dash.role.technician": "ባለሙያ",
  "dash.role.admin": "አስተዳዳሪ",
  "dash.appTitle": "የባለሙያ ማመልከቻዎ",
  "dash.status.pending": "⏳ በግምገማ ላይ",
  "dash.status.approved": "✓ የተፈቀደ",
  "dash.status.rejected": "✕ አልተፈቀደም",
  "dash.skill": "ችሎታ",
  "dash.pendingNote":
    "አስተዳዳሪ ማመልከቻዎን በግምገማ ላይ ነው። ከተፈቀደ በኋላ በሕዝብ ዝርዝር ውስጥ ይታያሉ።",
  "dash.viewListing": "የሕዝብ ዝርዝርዎን ይመልከቱ →",
  "dash.rejectedNote":
    "ማመልከቻዎ አልተፈቀደም። ይህ ስህተት እንደሆነ ካመና ደግሞ እርዳታ ያማክሩ።",
  "dash.requestTitle": "🏠 የጤና እርዳታ ጥያቄ",
  "dash.requestDesc": "አዲስ የጤና እርዳታ ጥያቄ ያስገቡ።",
  "dash.registerTech": "🔧 በባለሙያ ላይ ይመዝገቡ",
  "dash.updateTech": "🔧 የባለሙያ መገለጫ ያዘመኑ",
  "dash.techDesc": "ከባለሙያዎች አውታረ መረባችን ይቀላቀሉ።",
  "dash.techUpdateDesc": "ለግምገማ የተዘመነ መገለጫ ያስገቡ።",

  /* ---------- የመግቢያ/ምዝገባ መረጃ (Auth essentials) ---------- */
  "auth.login.title": "ይግቡ",
  "auth.login.subtitle": "የቲና ኤክስፕረስ መለያዎን ይክፈቱ።",
  "auth.login.failed": "መግባት አልተሳካም።",
  "auth.register.title": "መለያዎን ይፍጠሩ",
  "auth.register.subtitle":
    "ጤና እርዳታ ለመጠየቅ ወይም የባለሙያ መገለጫዎን ለማስተዳደር ቲና ኤክስፕረስን ይቀላቀሉ።",
  "auth.register.failed": "ምዝገባ አልተሳካም።",
  "auth.fullName": "ሙሉ ስም",
  "auth.email": "ኢሜይል",
  "auth.phone": "ስልክ",
  "auth.password": "የይለፍ ቃል",
  "auth.confirmPassword": "የይለፍ ቃል ያረጋግጡ",
  "auth.passwordHint": "ከ8 ቁጥሮች በላይ፣ አንድ ፊልና አንድ ቁጥር መኖር አለበት።",
  "auth.registerAs": "እንደማን እየመዘገብነው",
  "auth.roleClient": "እርዳታ የሚፈልግ ደንበኛ",
  "auth.roleTechnician": "አገልግሎት የሚሰጥ ባለሙያ",
  "auth.signIn": "ይግቡ",
  "auth.signingIn": "በመግባት ላይ…",
  "auth.createAccount": "መለያ ይፍጠሩ",
  "auth.creatingAccount": "መለያ በመፍጠር ላይ…",
  "auth.noAccount": "መለያ የለዎትም?",
  "auth.haveAccount": "መለያ አለዎት?",
  "auth.createOne": "ይፍጠሩ",
};

export const dictionaries: Record<Lang, Partial<Dictionary>> = {
  en,
  am,
};

/**
 * Resolve a mandatory message for the given locale, falling back to English
 * for any key that has no translation. Supports `{var}` interpolation.
 */
export function translate(
  lang: Lang,
  key: MessageKey,
  vars?: Record<string, string | number>,
): string {
  const template: string =
    dictionaries[lang]?.[key] ?? dictionaries.en[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name) =>
    name in vars ? String(vars[name]) : match,
  );
}
