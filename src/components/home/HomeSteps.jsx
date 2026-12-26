const STEPS = [
  ["01", "Create your account", "Free, with your email or Google."],
  ["02", "Pick your path", "Reader, author or print client."],
  ["03", "Everything in one place", "Books, manuscripts, print jobs and orders."],
  ["04", "Pay with M-Pesa or card", "Secure checkout, and we tell you when it's ready."],
];

export default function HomeSteps() {
  return (
    <section className="bg-primary text-white">
      <div className="mx-auto max-w-[1200px] px-5 lg:px-10 py-20 lg:py-24 grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <h2 className="font-heading text-4xl lg:text-5xl font-semibold leading-tight">Simple from the first click.</h2>
        <div className="grid gap-8 sm:grid-cols-2">
          {STEPS.map(([n, t, d]) => (
            <div key={n}>
              <div className="w-10 h-10 bg-accent text-primary grid place-items-center font-medium">{n}</div>
              <h3 className="mt-4 text-xl font-medium">{t}</h3>
              <p className="mt-1 text-white/70">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
