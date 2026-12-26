import { PHOTOS } from "@/lib/photos";

// The photo behind the sign-in card, matched to the kind of customer.
// Wide screens: the photo sits on the right so the person stays visible beside the card, and fades into navy.
// Phones: it fills the screen and shows above the card.
export const SCENE_PHOTO = { reader: "join", author: "author", print: "services", login: "aboutRound" };
// Which part of each photo to keep, and how much of a wide screen it takes.
const POS = { join: "0% 25%", author: "15% 85%", services: "82% 40%", aboutRound: "50% 40%" };
const WIDTH = { join: "lg:w-[46%]", author: "lg:w-[40%]", services: "lg:w-[58%]", aboutRound: "lg:w-[56%]" };

export default function AuthBackdrop({ scene = "login" }) {
  const name = SCENE_PHOTO[scene] || SCENE_PHOTO.login;
  const src = `/photos/${PHOTOS[name].file}`;
  return (
    <div aria-hidden="true" className="fixed inset-0 overflow-hidden bg-[#001f3f]">
      <img key={`b-${name}`} src={`${src}-800.webp`} alt="" className="absolute inset-0 hidden lg:block w-full h-full object-cover scale-110 blur-2xl opacity-35" />
      <img key={name} src={`${src}.webp`} alt="" style={{ objectPosition: POS[name] }}
        className={`absolute right-0 top-0 h-[62%] lg:h-full w-full ${WIDTH[name]} object-cover animate-in fade-in duration-500 [mask-image:linear-gradient(180deg,#000_62%,transparent)] lg:[mask-image:linear-gradient(90deg,transparent,#000_34%)]`} />
      <div className="absolute inset-0 bg-[#001f3f]/20 lg:bg-[#001f3f]/25" />
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#001326]/75 to-transparent" />
    </div>
  );
}
