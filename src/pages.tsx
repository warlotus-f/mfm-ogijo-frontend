import { useEffect, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { useApi, type ChurchEvent, type Info, type Ministry, type Weekly } from "./api";

type Service = { id: number; date: string; theme: string; preacher: string; photos: string[]; audio_url: string };

const day = (d: string) => new Date(d + "T00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
const clock = (t: string | null) => (t ? new Date(`2000-01-01T${t}`).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "");
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
const Note = ({ status, empty }: { status: string; empty: string }) => <p>{status === "loading" ? "Loading…" : status === "error" ? "Could not load. Check that Django is running." : empty}</p>;

const Wrap = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="wrap"><h2 className="mb-8 text-5xl text-royal md:text-6xl">{title}</h2>{children}</section>
);

const Head = ({ label, title, to, link }: { label: string; title: string; to?: string; link?: string }) => (
  <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
    <div><p className="label mb-2">{label}</p><h2 className="text-5xl text-royal md:text-6xl">{title}</h2></div>
    {to && <Link to={to} className="more">{link}</Link>}
  </div>
);

const Album_ = ({ s, big }: { s: Service; big?: boolean }) => (
  <Link to={`/gallery/${s.date}`} className={`group block ${big ? "md:col-span-2 md:row-span-2" : ""}`}>
    <div className={`overflow-hidden rounded-sm bg-royal ${big ? "aspect-[4/3] md:h-[calc(100%-5rem)] md:w-full" : "aspect-[4/3]"}`}>
      {s.photos[0] && <img src={s.photos[0]} alt={s.theme} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />}
    </div>
    <h3 className={`mt-3 text-royal ${big ? "text-4xl" : "text-2xl"}`}>{s.theme}</h3>
    <p className="text-base">{day(s.date)}</p>
  </Link>
);

function Events() {
  const { data, status } = useApi<ChurchEvent[]>("events", []);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const main = data.find((x) => x.show_countdown && x.start_time) ?? data[0];

  if (!main) return <div className="wrap"><Head label="Coming up" title="Upcoming programmes" /><Note status={status} empty="New programmes will be announced here." /></div>;

  const left = main.start_time ? Math.max(0, Math.floor((new Date(`${main.date}T${main.start_time}+01:00`).getTime() - now) / 1000)) : 0;

  return (
    <div className="bg-royal text-white">
      <div className={`wrap grid items-center gap-12 ${main.flyer ? "md:grid-cols-[2fr_3fr]" : ""}`}>
        {main.flyer && <img src={main.flyer} alt={`Flyer for ${main.title}`} className="mx-auto w-full max-w-sm rounded-sm" />}
        <div>
          <p className="label !text-gold">Coming up</p>
          <h2 className="mt-3 text-6xl md:text-7xl">{main.title}</h2>
          <p className="mt-3 text-xl">{day(main.date)} · {clock(main.start_time)}</p>
          <p className="mt-3 line-clamp-3 max-w-xl">{main.description}</p>

          {left > 0 && (
            <div className="my-8 flex divide-x divide-white/25">
              {[["Days", Math.floor(left / 86400)], ["Hours", Math.floor(left / 3600) % 24], ["Minutes", Math.floor(left / 60) % 60], ["Seconds", left % 60]].map(([l, n]) => (
                <div key={l} className="px-4 first:pl-0 sm:px-7">
                  <b className="block font-serif text-4xl tabular-nums text-gold sm:text-6xl">{n}</b>
                  <span className="text-sm">{l}</span>
                </div>
              ))}
            </div>
          )}

          <Link to={`/events/${main.id}`} className="btn mt-4">Programme details</Link>
          {data.filter((e) => e !== main).map((e) => <Link key={e.id} to={`/events/${e.id}`} className="mt-4 block border-t border-white/20 pt-4">{e.title} · {day(e.date)}</Link>)}
        </div>
      </div>
    </div>
  );
}

export function Home() {
  const info = useApi<Info>("info", {}).data;
  const { data: services, status } = useApi<Service[]>("services", []);
  const { data: weekly } = useApi<Weekly[]>("weekly", []);
  const { data: groups } = useApi<Ministry[]>("ministries", []);

  const past = services.filter((s) => s.date <= today());
  const photo = past.find((s) => s.photos.length)?.photos.slice(-1)[0];
  const sermon = past.find((s) => s.audio_url);

  return (
    <>
      {/* Homepage hero */}
      <div
        className="flex min-h-[85vh] items-end bg-royal bg-cover bg-center text-white"
        style={{
          backgroundImage: "linear-gradient(0deg,#202033f2,#35106b66 55%,#123d8333),url(/hero.jpg)",
        }}
      >
        <div className="w-full px-5 pb-20 pt-32 sm:px-10 md:px-14 lg:px-20 xl:px-24">
          <p className="mb-6 text-2xl font-black uppercase leading-tight tracking-[0.08em] text-gold sm:text-4xl md:text-5xl lg:text-6xl">
            Mountain of Fire and Miracles Ministries
          </p>

          <h1 className="my-5 max-w-5xl text-6xl md:text-8xl lg:text-9xl">
            A house of prayer in the heart of Ogijo
          </h1>

          <p className="mb-8 max-w-xl text-xl">
            Come and worship with us, hear the Word of God and find a church family.
          </p>

          <div className="flex flex-wrap items-center gap-6">
            <a href="#visit" className="btn">Join Us This Sunday</a>
            <Link to="/about" className="border-b-2 border-gold pb-1 font-semibold">
              Explore Our Church
            </Link>
          </div>
        </div>
      </div>

      {info.announcement && <p className="bg-gold px-5 py-4 text-center font-semibold">{info.announcement}</p>}

      <section className={`wrap grid items-center gap-12 ${photo ? "md:grid-cols-2" : ""}`}>
        <div>
          <p className="label mb-3">Welcome</p>
          <h2 className="mb-5 text-5xl text-royal md:text-6xl">There is a place for you here</h2>
          <p className="mb-8 max-w-xl whitespace-pre-line">{info.about || "MFM Regional Headquarters, Ogijo is a place of prayer, worship and fellowship."}</p>
          <Link to="/about" className="more">About our church</Link>
        </div>
        {photo && <img src={photo} alt="A moment from one of our services" loading="lazy" className="aspect-[4/5] w-full rounded-sm object-cover" />}
      </section>

      <Events />

      <section className="bg-cream">
        <div className="wrap grid gap-10 md:grid-cols-[1fr_2fr]">
          <div>
            <p className="label mb-2">Every week</p>
            <h2 className="text-5xl text-royal md:text-6xl">Weekly programmes</h2>
          </div>
          <div className="border-t border-royal/30">
            {!weekly.length && <p className="py-5">Our weekly schedule will be shared soon.</p>}
            {weekly.map((p) => (
              <div key={p.id} className="grid gap-1 border-b border-royal/30 py-5 sm:grid-cols-[8rem_1fr_auto]">
                <span className="label pt-1">{p.day_name}</span>
                <div>
                  <h3 className="text-3xl">{p.name}</h3>
                  <p className="text-base">{p.description}</p>
                  <p className="text-base opacity-70">{p.venue}</p>
                </div>
                <span className="font-semibold text-royal">{clock(p.start_time)}{p.end_time && ` – ${clock(p.end_time)}`}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap">
        <Head label="Our church" title="One family, every age" />
        <div className="grid gap-4 md:grid-cols-3">
          {groups.filter((m) => m.kind === "section").map((m) => (
            <div key={m.id} className="relative flex aspect-[3/4] items-end overflow-hidden rounded-sm bg-royal">
              {m.photo && <img src={m.photo} alt={m.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
              <h3 className="relative w-full bg-gradient-to-t from-ink/90 to-transparent p-6 pt-20 text-4xl text-white">{m.name}</h3>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-mist">
        <div className="wrap">
          <Head label="Gallery" title="Moments from our services" to="/gallery" link="View the full gallery" />
          {past.length ? <div className="grid gap-6 md:grid-cols-3">{past.slice(0, 5).map((s, i) => <Album_ key={s.id} s={s} big={i === 0 && past.length > 2} />)}</div> : <Note status={status} empty="Photos will appear here." />}
          {sermon && (
            <div className="mt-10 border-t border-royal/30 pt-6">
              <p className="label">Latest sermon</p>
              <h3 className="my-2 text-3xl text-royal">{sermon.theme}</h3>
              <audio controls preload="none" src={sermon.audio_url} className="w-full" />
            </div>
          )}
        </div>
      </section>

      <section className="wrap">
        <Head label="Serve with us" title="Departments" to="/departments" link="All departments" />
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
          {groups.filter((m) => m.kind === "department").map((m) => (
            <Link key={m.id} to={`/departments/${m.slug}`} className="group">
              <div className="aspect-[4/3] overflow-hidden rounded-sm bg-royal">
                {m.photo && <img src={m.photo} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />}
              </div>
              <h3 className="mt-3 text-2xl text-royal">{m.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      {info.verse && (
        <blockquote className="bg-deep px-5 py-24 text-center text-white">
          <p className="mx-auto max-w-4xl font-serif text-4xl italic md:text-5xl">{info.verse}</p>
          <p className="label mt-6 !text-gold">{info.verse_reference}</p>
        </blockquote>
      )}

      <section id="visit" className="bg-cream">
        <div className="wrap grid gap-10 md:grid-cols-2">
          <div>
            <p className="label mb-2">Plan your visit</p>
            <h2 className="mb-5 text-5xl text-royal md:text-6xl">We would love to welcome you</h2>
            <p className="whitespace-pre-line">{info.first_timers}</p>
          </div>
          <dl className="border-t border-royal/30">
            {[["Address", info.address], ["Sunday service", info.service_time], ["Contact", info.phone]].map(([t, v]) => (
              <div key={t} className="border-b border-royal/30 py-5">
                <dt className="label">{t}</dt>
                <dd className="mt-1 whitespace-pre-line">{v || "Coming soon"}</dd>
              </div>
            ))}
            {info.phone && <a href={`tel:${info.phone}`} className="btn mt-6">Call the church</a>}
          </dl>
        </div>
      </section>
    </>
  );
}

export function About() {
  const { data } = useApi<Info>("info", {});
  return (
    <Wrap title="About us">
      <p className="max-w-3xl whitespace-pre-line text-2xl">{data.about || "MFM Regional Headquarters, Ogijo is a place of prayer, worship and fellowship."}</p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {[["Our vision", data.vision], ["Our mission", data.mission], [data.pastor_name, data.pastor_message]].map(([t, v]) => v && <div key={t} className="tile"><p className="label">{t}</p><p className="mt-3 whitespace-pre-line">{v}</p></div>)}
        {data.pastor_photo && <img src={data.pastor_photo} alt={data.pastor_name} className="w-full rounded-sm" />}
      </div>
    </Wrap>
  );
}

export function Gallery() {
  const { data, status } = useApi<Service[]>("services", []);
  return (
    <Wrap title="Our moments">
      {!data.length && <Note status={status} empty="Photos will appear here." />}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">{data.map((s) => <Album_ key={s.id} s={s} />)}</div>
    </Wrap>
  );
}

export function Album() {
  const { date } = useParams();
  const { data, status } = useApi<Service[]>("services", []);
  const s = data.find((x) => x.date === date);

  if (!s) return <Wrap title="Album"><Note status={status} empty="Album not found." /></Wrap>;

  return (
    <Wrap title={s.theme}>
      <p className="mb-4">{day(s.date)} {s.preacher && `· ${s.preacher}`}</p>
      {s.audio_url && <audio controls preload="none" src={s.audio_url} className="mb-6 w-full" />}
      {!s.photos.length && <p>Photos coming soon.</p>}
      <div className="columns-2 gap-3 md:columns-3">
        {s.photos.map((p) => <a key={p} href={p}><img src={p} alt={s.theme} loading="lazy" className="mb-3 w-full rounded-sm" /></a>)}
      </div>
    </Wrap>
  );
}

export function Departments() {
  const { data, status } = useApi<Ministry[]>("ministries", []);
  return (
    <Wrap title="Departments">
      {!data.length && <Note status={status} empty="Nothing added yet." />}
      <div className="grid gap-4 md:grid-cols-3">
        {data.filter((m) => m.kind === "department").map((m) => (
          <Link key={m.id} to={`/departments/${m.slug}`} className="tile">
            <h3 className="text-4xl text-royal">{m.name}</h3>
            <p className="text-deep">View details</p>
          </Link>
        ))}
      </div>
    </Wrap>
  );
}

export function MinistryPage() {
  const { slug } = useParams();
  const { data, status } = useApi<Ministry[]>("ministries", []);
  const m = data.find((x) => x.slug === slug);

  if (!m) return <Wrap title="Details"><Note status={status} empty="Not found." /></Wrap>;

  return (
    <Wrap title={m.name}>
      {m.photo && <img src={m.photo} alt={m.name} className="mb-5 w-full rounded-sm" />}
      <p className="whitespace-pre-line text-2xl">{m.about || "Details coming soon."}</p>
      {m.meeting_time && <p className="mt-4">Meets: {m.meeting_time}</p>}
      {m.how_to_join && <p className="mt-4">How to join: {m.how_to_join}</p>}
    </Wrap>
  );
}

export function EventPage() {
  const { id } = useParams();
  const { data, status } = useApi<ChurchEvent[]>("events", []);
  const e = data.find((x) => String(x.id) === id);

  if (!e) return <Wrap title="Programme"><Note status={status} empty="Programme not found." /></Wrap>;

  return (
    <Wrap title={e.title}>
      <p className="label mb-4">{day(e.date)} · {clock(e.start_time)}</p>
      <p className="mb-6 whitespace-pre-line">{e.description}</p>
      {e.flyer && <img src={e.flyer} alt={`Flyer for ${e.title}`} className="max-w-full rounded-sm" />}
    </Wrap>
  );
}

export const NotFound = () => <Wrap title="Page not found"><Link to="/">Go home</Link></Wrap>;