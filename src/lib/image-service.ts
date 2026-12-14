// Service d'images du site : celui d'Astro (sharp), plus une option « smooth ».
// smooth: true lisse l'image avant de la réduire, en proportion de la réduction.
// Utile pour les textures fines (toile, trame d'impression) qui, réduites
// à petite taille dans le cadre, forment un quadrillage (moiré).
// L'image d'agrandissement, générée sans cette option, reste nette.
import sharp from 'sharp';
import sharpService from 'astro/assets/services/sharp';
import type { LocalImageService } from 'astro';

type Options = Parameters<LocalImageService['transform']>[1] & { smooth?: boolean };

const service: LocalImageService = {
  ...sharpService,
  // « smooth » compte dans le nom des fichiers générés : version lissée et
  // version nette d'une même image ne se mélangent pas.
  propertiesToHash: ['src', 'width', 'height', 'format', 'quality', 'fit', 'position', 'background', 'smooth'],
  getHTMLAttributes(options, imageConfig) {
    const { smooth: _smooth, ...rest } = options as Options;
    return sharpService.getHTMLAttributes!(rest, imageConfig);
  },
  async transform(inputBuffer, options, imageConfig) {
    const { smooth, ...rest } = options as Options;
    if (!smooth || !rest.width) return sharpService.transform(inputBuffer, rest, imageConfig);
    const { width = rest.width } = await sharp(inputBuffer).metadata();
    const scale = width / rest.width;
    if (scale <= 1.5) return sharpService.transform(inputBuffer, rest, imageConfig);
    const blurred = await sharp(inputBuffer).rotate().blur(Math.min(scale * 0.6, 100)).toBuffer();
    return sharpService.transform(blurred, rest, imageConfig);
  },
};

export default service;