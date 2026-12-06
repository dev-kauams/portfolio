// Imagem opcional do mascote: se src/assets/mudkip.(png|webp|jpg|jpeg) não existir,
// a interface usa o desenho ASCII de fallback (MUDKIP_FALLBACK_MATRIX).
const mudkipAssets = import.meta.glob<string>('../assets/mudkip.{png,webp,jpg,jpeg}', {
  eager: true,
  import: 'default',
});

export const MUDKIP_IMAGE_SRC: string | undefined = Object.values(mudkipAssets)[0];
