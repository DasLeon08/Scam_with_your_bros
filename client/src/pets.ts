/** The egg and what hatches from it. */
import { EGG, petKind, type PetId, type RoomState } from "@bros/shared";
import { L, uiLang } from "./i18n";
import { sfx } from "./sound";
import { S } from "./svg";

const INK = "#1b1530";
const eye = (x: number, y: number, r = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}" stroke="none"/><circle cx="${x + r / 3}" cy="${y - r / 3}" r="${r / 3}" fill="#fff" stroke="none"/>`;
const PET: Record<PetId, string> = {
  duck: `<path d="M18 66 Q14 48 30 52 L52 56 Q58 40 72 40 Q90 42 88 58 Q88 84 54 88 Q22 88 18 66Z" fill="#ffd54a"/><circle cx="66" cy="34" r="18" fill="#ffd54a"/><path d="M80 32 Q96 30 96 38 Q92 44 79 42Z" fill="#ff9f45"/><path d="M80 38 Q88 40 94 38" stroke-width="2" fill="none"/><path d="M62 28 q4 -4 8 0" fill="none"/><path d="M34 62 Q46 78 62 66" fill="none"/><path d="M58 18 q-2 -8 5 -9 M64 16 q2 -7 8 -5" fill="none" stroke-width="3"/><path d="M46 88 v7 h-7 M60 88 v7 h-7" fill="none" stroke="#ff9f45" stroke-width="4"/>`,
  owl: `<path d="M22 56 Q20 22 50 22 Q80 22 78 56 Q78 90 50 90 Q22 90 22 56Z" fill="#8a6bd1"/><path d="M24 34 L20 14 L38 24Z M76 34 L80 14 L62 24Z" fill="#8a6bd1"/><circle cx="37" cy="44" r="13" fill="#fff"/><circle cx="63" cy="44" r="13" fill="#fff"/>${eye(38, 45, 5)}${eye(62, 45, 5)}<path d="M50 44 H50" /><path d="M46 52 L54 52 L50 61Z" fill="#ffc63b"/><path d="M36 68 q5 6 9 0 q5 6 10 0 q5 6 9 0 M40 78 q5 5 10 0 q5 5 10 0" fill="none" stroke-width="2.5"/><path d="M24 44 Q30 28 50 30 Q70 28 76 44" fill="none" stroke-width="2.5"/>`,
  swan: `<path d="M16 70 Q20 54 44 58 Q64 60 72 70 Q86 66 90 56 Q94 84 62 88 Q18 92 16 70Z" fill="#fff"/><path d="M26 64 Q12 40 26 24 Q36 12 46 22" fill="none" stroke-width="15"/><path d="M26 64 Q12 40 26 24 Q36 12 46 22" fill="none" stroke="#fff" stroke-width="9"/><circle cx="46" cy="25" r="10" fill="#fff"/><path d="M54 24 L70 30 L53 33Z" fill="#ff9f45"/>${eye(48, 24, 2.6)}<path d="M38 14 L41 4 L46 10 L52 3 L53 15Z" fill="#ffc63b" stroke-width="2.5"/><path d="M44 72 Q58 80 72 72" fill="none" stroke-width="2.5"/>`,
  goose: `<path d="M20 70 Q22 50 48 56 Q66 60 82 52 Q92 76 66 88 Q24 94 20 70Z" fill="#d9dce6"/><path d="M34 62 Q30 40 40 24" fill="none" stroke-width="17"/><path d="M34 62 Q30 40 40 24" fill="none" stroke="#d9dce6" stroke-width="10.5"/><circle cx="44" cy="24" r="13" fill="#d9dce6"/><path d="M55 20 L78 16 L58 25Z M56 27 L76 34 L54 33Z" fill="#ff9f45"/>${eye(46, 24, 3)}<path d="M37 14 L51 20" stroke-width="4.5"/><path d="M50 88 v8 h-8 M64 87 v8 h-8" fill="none" stroke="#ff9f45" stroke-width="4"/><path d="M46 68 Q60 78 76 66" fill="none"/><path d="M84 14 l6 -4 M86 22 h8 M84 30 l6 4" stroke="#e5483b" stroke-width="3"/>`,
  parrot: `<path d="M34 40 Q34 14 56 14 Q78 16 76 44 Q76 76 54 82 L40 96 L36 78 Q32 62 34 40Z" fill="#ff5d5d"/><path d="M36 50 Q50 52 54 80 L40 96 L36 78Z" fill="#5cb8ff"/><path d="M60 18 Q80 18 78 38 Q76 48 66 44 Q70 34 58 32Z" fill="#ffc63b"/><circle cx="56" cy="30" r="8" fill="#fff"/>${eye(57, 30, 3)}<path d="M46 14 q-4 -10 4 -12 q2 6 6 11" fill="#ffc63b" stroke-width="2.5"/><path d="M56 82 v7 M64 78 v9" stroke="#ff9f45" stroke-width="4"/><path d="M30 91 H84" stroke="#a86b3c" stroke-width="6"/><path d="M84 28 q6 2 6 8 M88 20 q10 4 10 16" fill="none" stroke-width="2.5"/>`,
  dragon: `<path d="M20 74 Q18 52 42 50 Q70 48 78 66 Q84 84 60 88 Q24 92 20 74Z" fill="#5ce0b0"/><path d="M22 76 Q4 78 6 62 Q14 68 24 64" fill="#5ce0b0"/><path d="M40 52 Q28 30 46 34 Q52 38 54 50Z" fill="#ffc63b"/><circle cx="68" cy="42" r="19" fill="#5ce0b0"/><path d="M56 28 L54 14 L64 24Z M72 24 L78 11 L82 28Z" fill="#ffc63b" stroke-width="2.5"/><path d="M76 44 Q92 42 92 50 Q90 58 74 56" fill="#5ce0b0"/><circle cx="87" cy="47" r="1.6" fill="${INK}" stroke="none"/>${eye(68, 40, 3.4)}<path d="M34 78 Q48 86 62 78" fill="none" stroke="#d9f7e6" stroke-width="7"/><path d="M36 88 v6 M60 88 v6" stroke-width="5"/><ellipse cx="24" cy="93" rx="8" ry="3.5" fill="#ffc63b" stroke-width="2"/><ellipse cx="80" cy="93" rx="8" ry="3.5" fill="#ffc63b" stroke-width="2"/>`,
  dino: `<path d="M44 92 V72 Q28 78 14 90 Q14 64 40 54 Q42 44 42 30 Q42 12 62 12 L82 14 Q90 16 88 26 L86 32 H66 Q70 44 68 58 Q70 74 66 92 H56 V80 H54 V92Z" fill="#8ccf4a"/><path d="M66 32 H86 L84 38 H67Z" fill="#fff"/><path d="M70 32 l2 5 3 -5 3 5 3 -5" fill="#fff" stroke-width="2"/>${eye(62, 23, 3.2)}<path d="M67 48 q8 0 9 5 M66 54 q6 2 6 6" fill="none" stroke-width="4"/><path d="M42 24 l-7 3 7 5 -7 4 7 5 -8 4 6 5" fill="none" stroke-width="2.5"/>`,
};
export const petArt = (id: PetId, w = 60) => S(w, PET[id]);
/** cracks: 0 = whole, 1 = something is going on, 2 = any moment. */
export const eggArt = (cracks: number, w = 50) =>
  S(w, `<path d="M20 92 Q50 100 80 92" stroke="#c98a50" stroke-width="8" fill="none"/><path d="M50 14 Q78 20 78 62 Q78 90 50 90 Q22 90 22 62 Q22 20 50 14Z" fill="#fff6dd"/><circle cx="38" cy="44" r="6" fill="#ff9fbe" stroke="none"/><circle cx="62" cy="34" r="4.5" fill="#8fd9ff" stroke="none"/><circle cx="60" cy="64" r="7" fill="#b9e88a" stroke="none"/><circle cx="37" cy="70" r="4" fill="#ffd54a" stroke="none"/>${cracks ? `<path d="M50 14 l-5 10 8 6 -6 9" fill="none" stroke-width="3"/>` : ""}${cracks > 1 ? `<path d="M22 58 l9 5 6 -7 8 8 7 -7" fill="none" stroke-width="3"/>` : ""}`);

/** At the office: the egg with its warmth, or the animals. */
export function nest(s: RoomState): string {
  const { egg, pets } = s.nest;
  const warm = egg ? `<span class="egg-warm">${Array.from({ length: EGG.taps }, (_, i) => `<i class="${i < egg.taps ? "on" : ""}"></i>`).join("")}</span>` : "";
  const label = L("Das Ei: antippen und wärmen", "The egg: tap to keep it warm");
  return `${egg ? `<button class="thing t-egg ${egg.taps >= EGG.taps ? "cosy" : ""}" data-act="poke" data-v="egg" title="${label}" aria-label="${label}">${eggArt(egg.warm)}${warm}</button>` : ""}${pets.map((p, i) => `<button class="thing t-pet${i} pet" data-act="poke" data-v="pet${i}" title="${esc(p.name)}: ${petKind(p.id)!.perk[uiLang()]}" aria-label="${esc(p.name)}">${petArt(p.id, 56)}<span class="pet-name">${esc(p.name)}</span></button>`).join("")}`;
}
const esc = (x: string) => x.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** It hatches! Three taps on the shell (or a little patience), then the animal, why it is this one, and its name. */
export function showHatch(place: HTMLElement, s: RoomState, rename: (index: number, name: string) => void) {
  const fresh = s.nest.fresh;
  const pet = fresh && s.nest.pets[fresh.index];
  if (!pet) return;
  const kind = petKind(pet.id)!;
  const lang = uiLang();
  let cracks = 0;
  place.innerHTML = `<div class="overlay"><div class="dim"></div><div class="panel modal hatch" role="dialog" aria-label="${L("Das Ei schlüpft", "The egg is hatching")}"><h2>🥚 ${L("Es bewegt sich!", "It's moving!")}</h2><button type="button" class="hatch-egg" data-hatch="tap" aria-label="${L("Anklopfen", "Knock")}">${eggArt(2, 210)}</button><p>${L("Klopft an! Dreimal.", "Knock! Three times.")}</p></div></div>`;
  const box = place.querySelector<HTMLElement>(".hatch")!;
  const born = () => {
    if (!box.isConnected || box.classList.contains("born")) return;
    sfx.fireworks();
    box.classList.add("born");
    box.innerHTML = `<h2>${kind.emoji} ${L("Eine", "A")} ${kind.kind[lang]}!</h2><div class="hatch-pet">${petArt(pet.id, 220)}</div><p>${L("So ist es gekommen", "How it came about")}: ${kind.why[lang].replace("{n}", String(fresh.n))}.</p><p class="hatch-perk">⭐ ${kind.perk[lang]}</p>
      <form class="row" data-hatch="form"><label>${L("Name", "Name")} <input class="input" id="pet-name" maxlength="${EGG.nameLength}" value="${esc(pet.name)}" autocomplete="off"></label><button class="btn pink">${L("Willkommen!", "Welcome!")}</button></form>`;
    if (lang === "de") box.querySelector("h2")!.textContent = `${kind.emoji} ${["swan", "parrot", "dragon", "dino"].includes(pet.id) ? "Ein" : "Eine"} ${kind.kind.de}!`;
  };
  box.addEventListener("click", (e) => {
    if (!(e.target as HTMLElement).closest("[data-hatch=tap]")) return;
    sfx.poke();
    const egg = box.querySelector<HTMLElement>(".hatch-egg")!;
    egg.classList.remove("knock");
    void egg.offsetWidth;
    egg.classList.add("knock");
    if (++cracks >= 3) setTimeout(born, 260);
  });
  box.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = box.querySelector<HTMLInputElement>("#pet-name")!.value.trim();
    if (name && name !== pet.name) rename(fresh.index, name);
    place.innerHTML = "";
  });
  setTimeout(born, 9000);
}
