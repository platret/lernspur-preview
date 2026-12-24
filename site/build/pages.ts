export const origin = 'https://lernspur.alexplatret.com';

export interface Page {
  /** The final address, without .html: both hosts answer it without a redirect. Empty for the home page. */
  slug: string;
  title: string;
  description: string;
}

/** One entry per HTML file in site/. The head, the menu mark and the sitemap are made from it. */
export const pages: Record<string, Page> = {
  'index.html': {
    slug: '',
    title: 'Lernspur — Lernen passiert. Überall.',
    description: 'Lernspur ist dein lokales Lernjournal fürs iPhone. Halte Aha-Momente fest, setze Wochenziele und schreibe Lernberichte aus deinem echten Alltag.',
  },
  'walkthrough.html': {
    slug: 'walkthrough',
    title: 'Interaktive Basis-Demo · Lernspur',
    description: 'Probiere die Grundfunktionen von Lernspur im Browser aus: einen Moment festhalten, im Journal wiederfinden und einen Lernbericht nach IPERKA schreiben.',
  },
  'native.html': {
    slug: 'native',
    title: 'App-Einblicke · Lernspur',
    description: 'So sieht Lernspur auf dem iPhone aus: echte Aufnahmen aus der App mit Beispielinhalten, vom ersten Gedanken bis zum Lernbericht nach IPERKA.',
  },
  'release.html': {
    slug: 'release',
    title: 'Version 1.0 · Vorschau · Lernspur',
    description: 'So wird Lernspur 1.0 im App Store vorgestellt, mit allen Bildern und der Beschreibung. Die Veröffentlichung wird vorbereitet.',
  },
  'privacy.html': {
    slug: 'privacy',
    title: 'Datenschutz · Lernspur',
    description: 'Datenschutzerklärung der iPhone-App Lernspur: was auf deinem Gerät bleibt, was Apple verarbeitet und wie du deine Inhalte sicherst oder löschst.',
  },
  'support.html': {
    slug: 'support',
    title: 'Hilfe & Kontakt · Lernspur',
    description: 'Antworten zu Einstieg, Modulen, Backup, Plus und Apple-Anmeldung in Lernspur. Und wo du Fragen, Fehler und Wünsche meldest.',
  },
  '404.html': {
    slug: '404',
    title: 'Seite nicht gefunden · Lernspur',
    description: 'Diese Adresse gibt es bei Lernspur nicht.',
  },
};

export const shareImage = {
  url: `${origin}/share.jpg`,
  width: 1200,
  height: 630,
  alt: 'Lernen passiert. Überall. Daneben ein iPhone mit der Lernspur-App, bereit für die nächste Notiz.',
};
