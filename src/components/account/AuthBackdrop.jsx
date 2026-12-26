import { PHOTOS } from "@/lib/photos";

// The photo behind the sign-in card, matched to the kind of customer: one continuous picture across the
// whole screen. On wide screens the card sits on the left, so the person stays in view; on phones the
// photo shows above the card.
export const SCENE_PHOTO = { reader: "join", author: "citizen", print: "services", login: "aboutRound" };
const POS = { join: "38% 30%", citizen: "8% 0%", services: "82% 40%", aboutRound: "50% 40%" };
// Tall photos have a wide cut for desktop, with the scene carried on to the left behind the card.
const WIDE = { join: "wide-reader", citizen: "wide-author", aboutRound: "wide-login", services: "services" };

export default function AuthBackdrop({ scene = "login" }) {
  const name = SCENE_PHOTO[scene] || SCENE_PHOTO.login;
  return (
    <div aria-hidden="true" className="fixed inset-0 overflow-hidden bg-[#001f3f]">
      <picture key={name} className="animate-in fade-in duration-500 block absolute inset-0">
        <source media="(min-width: 1024px)" srcSet={`/photos/${WIDE[name]}.webp`} />
        <img src={`/photos/${PHOTOS[name].file}.webp`} alt="" style={{ "--p": POS[name], "--t": name === "citizen" ? "-34%" : "0%", "--h": name === "citizen" ? "95%" : "62%" }}
          className="absolute inset-x-0 top-[var(--t)] lg:top-0 h-[var(--h)] lg:h-full w-full object-cover [object-position:var(--p)] lg:[object-position:100%_40%] [mask-image:linear-gradient(180deg,#000_72%,transparent)] lg:[mask-image:none]" />
      </picture>
      <div className="absolute inset-0 bg-[#001f3f]/15" />
      <div className="absolute inset-0 hidden lg:block bg-gradient-to-r from-[#001f3f]/40 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#001326]/75 to-transparent" />
    </div>
  );
}
