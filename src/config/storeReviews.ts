// I valori iniziali sono quelli del mockup approvato. Aggiornare insieme voto e conteggio.
export interface ReviewSource {
  name: string;
  rating: number;
  count: number;
  sourceUrl: string;
  verifiedAt: string | null;
  evidence: "client-mockup" | "public-source";
}

export const reviewSources: ReviewSource[] = [
  { name: "Google", rating: 4.7, count: 12, verifiedAt: null, evidence: "client-mockup", sourceUrl: "https://www.google.com/search?q=online+garden&si=AE1YtOqiKPb2pdLXAi8quZ9vbH4aVq_aX8-3H9iFBLpRNK95c321fPx9LCYOYd-tFeB5Lu0mqidklE8AzkiNEvM6cHjhgyHw37Kc6p4BgbHaBLssrAC-vm8%3D" },
  { name: "Trustpilot", rating: 4.2, count: 490, verifiedAt: "2026-12-11", evidence: "public-source", sourceUrl: "https://it.trustpilot.com/review/onlinegarden.it" },
];

export const reviewLinks = {
  read: "https://it.trustpilot.com/review/onlinegarden.it",
  write: "https://it.trustpilot.com/evaluate/onlinegarden.it",
};

// Estratti del profilo negozio Trustpilot, confrontati con autore, stelle e permalink l’11 dicembre 2026.
export const featuredReviews = [
  { author: "Riccardo", rating: 5, text: "Piante fantastiche e ottimo servizio clienti,cura del trasporto piante arrivate perfette", url: "https://it.trustpilot.com/reviews/6ab2c5874b652ff52568a756" },
  { author: "Alessio", rating: 4, text: "ottimi prodotti , tempistiche di consegna migliorabili ma comunque ben fatto", url: "https://it.trustpilot.com/reviews/6aa952614c8827a04c2bea6e" },
  { author: "roberta", rating: 5, text: "Servizio eccellente!", url: "https://it.trustpilot.com/reviews/6ab536cb83994cc7cc0733ae" },
];

export const formatRating = (rating: number) => rating.toLocaleString("it-IT", { minimumFractionDigits: 1 });
