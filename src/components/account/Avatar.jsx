// A person's profile picture, or the first letter of their name when they have none.
export default function Avatar({ user, className = "w-9 h-9 text-base" }) {
  const name = (user?.full_name || user?.email || "B").trim();
  return user?.avatar_url
    ? <img src={user.avatar_url} alt="" className={`rounded-full object-cover bg-accent ${className}`} />
    : <span className={`rounded-full bg-accent text-primary grid place-items-center font-heading ${className}`}>{name.charAt(0).toUpperCase()}</span>;
}
