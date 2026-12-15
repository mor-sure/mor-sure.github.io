// Phrases qui ne doivent jamais être coupées en fin de ligne (vide pour l'instant).
const PROTECTED: string[] = [];

const SHORT_WORDS = /\b(a|an|the|of|in|on|to|at|by|or|as|is|if|and|for|but|nor|no|so|I)[ \u00a0]+/gi;

function glue(text: string): string {
  return text.replace(/ /g, '\u00a0');
}

export function noOrphans(html: string): string {
  let out = html;

  for (const phrase of PROTECTED) {
    out = out.split(phrase).join(glue(phrase));
  }

  return out
    .split(/(<[^>]+>)/)
    .map((part) =>
      part.startsWith('<')
        ? part
        : part
            .replace(SHORT_WORDS, '$1\u00a0')
            .replace(/(\w)'(\w)/g, '$1\u2019$2')
            // Plages de chiffres : demi-cadratin (2019-2021 → 2019–2021).
            .replace(/(\d)-(\d)/g, '$1\u2013$2')
            // Dimensions : signe × entre espaces insécables (210 x 297 → 210 × 297).
            .replace(/(\d) ?[x×] ?(\d)/g, '$1\u00a0\u00d7\u00a0$2')
            // Unités collées au nombre (297 mm).
            .replace(/(\d) (mm|cm|m|kg|g|px)\b/g, '$1\u00a0$2')
    )
    .join('');
}

/** Texte brut pour les attributs (alt, aria-label) : balises retirées, espaces nettoyés. */
export function plainText(html: string): string {
  return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}