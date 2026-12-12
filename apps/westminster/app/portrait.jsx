// Use the same identity in direct speech, answers and the shire register.
const women =
  /^(Agnes|Alice|Anne|Beatrice|Bridget|Cecily|Ellen|Emma|Gwenllian|Isabel|Jane|Joan|Katherine|Lucy|Margaret|Margery|Margot|Marion|Maud|Nell|Perrine)\b|\b(widow|wife|woman|women|sisters|daughters|abbess|seamstress|fishwives|midwife)\b/i;
const known = {
  "Alice Reed": 21,
  "Agnes Soper": 17,
  "Joan Packer": 16,
  "Yvon Le Roux": 3,
  "Jowan Pryn": 6,
  "Hamo Price": 5,
  "Robin Shaw": 8,
  "Stephen Morel": 2,
  "Maud Ferrers": 22,
  "Tom Lacy": 13,
};
export function portrait(name) {
  const key = (name || "").split(/ · |, /)[0];
  let hash = 5381;
  for (const ch of key) hash = (Math.imul(hash, 33) ^ ch.charCodeAt(0)) >>> 0;
  const index = !key
    ? 0
    : (known[key] ?? (women.test(key) ? 15 + (hash % 10) : 1 + (hash % 14)));
  return { index, flip: !!(hash & 128), tone: ((hash >> 8) % 17) - 8 };
}
const world =
  "edinburgh dublin bruges antwerp lyon cologne florence venice lisbon seville barcelona granada cairo timbuktu kilwa vijayanagara beijing kyoto malacca tenochtitlan cusco nan-madol budj-bim".split(
    " ",
  );
export function Portrait({ name, province }) {
  const foreign = world.indexOf(province);
  const face =
    foreign < 0 ? portrait(name) : { index: foreign, flip: false, tone: 0 };
  return (
    <span
      className="likeness town-face"
      aria-hidden="true"
      style={{
        backgroundImage:
          foreign >= 0 ? "url(/art/correspondents.webp)" : undefined,
        backgroundPosition:
          (face.index % 5) * 25 + "% " + Math.floor(face.index / 5) * 25 + "%",
        transform: face.flip ? "scaleX(-1)" : "none",
        filter: "hue-rotate(" + face.tone + "deg)",
      }}
    />
  );
}
