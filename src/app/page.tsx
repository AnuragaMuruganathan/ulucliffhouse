import Image from "next/image";
import Day from "@/components/Day";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Motion from "@/components/Motion";
import Pic from "@/components/Pic";
import PoolClub from "@/components/PoolClub";
import SmoothScroll from "@/components/SmoothScroll";
import Stays from "@/components/Stays";
import { EVENTS, LINKS } from "@/lib";

const ext = { target: "_blank", rel: "noreferrer" };

export default function Page() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Day />
        <PoolClub />

        <section className="dining panel" id="dining" tabIndex={-1} data-snap aria-labelledby="dining-h">
          <h2 id="dining-h" className="sr">Dining</h2>
          <article className="table-day">
            <div className="table-pics" data-drift>
              <div><Pic name="cliffhouse" w={1200} h={1800} alt="Table set above turquoise water under a yellow parasol" sizes="(max-width: 860px) 60vw, 32vw" /></div>
              <div><Pic name="lunch" w={1000} h={1251} alt="Pasta and a spritz on a sunlit table" solo /></div>
            </div>
            <div className="table-copy">
              <h3>Cliffhouse Restaurant</h3>
              <p className="hours">Daily, 8am to 10pm</p>
              <a className="btn btn-navy" href={LINKS.table} {...ext}>Reserve<span className="sr"> at Cliffhouse Restaurant</span></a>
            </div>
          </article>
          <article className="table-night">
            <div className="table-pics" data-drift>
              <div><Pic name="steak" w={1000} h={1500} alt="Sliced flame-grilled steak with charred garnish" solo /></div>
              <div><Pic name="fire" w={1500} h={1120} alt="A chef working over open flames in the burnt kitchen" sizes="(max-width: 860px) 60vw, 40vw" /></div>
            </div>
            <div className="table-copy">
              <h3><Image src="/img/logo-burnt.webp" width={662} height={455} alt="burnt, coastal fire dining" /></h3>
              <p className="hours">Daily, 4pm to 11pm</p>
              <a className="btn btn-cream" href={LINKS.table} {...ext}>Reserve<span className="sr"> at burnt</span></a>
            </div>
          </article>
        </section>

        <Stays />

        <section className="well panel" id="wellness" tabIndex={-1} data-snap aria-labelledby="well-h">
          <div className="well-pics">
            <div data-oval><Pic name="pilates" w={1100} h={1439} alt="Mat Pilates on the Ocean Deck with the headland behind" sizes="(max-width: 860px) 33vw, 28vw" /></div>
            <div data-oval><Pic name="yoga" w={1440} h={1028} alt="A yoga class stretching in the shade above the breaking waves" sizes="(max-width: 860px) 50vw, 46vw" /></div>
            <div data-oval><Pic name="stretch" w={1100} h={1467} alt="A woman stretching overhead on the deck above the ocean" sizes="(max-width: 860px) 33vw, 28vw" /></div>
          </div>
          <div className="well-copy">
            <h2 id="well-h">Wellness above the ocean</h2>
            <article>
              <h3>Sunrise Yoga</h3>
              <p className="hours">Daily, 7:30am</p>
            </article>
            <article>
              <h3>Mat Pilates</h3>
              <p className="hours">Daily, 9:00am</p>
            </article>
            <a className="btn btn-navy" href={LINKS.classes} {...ext}>Book a Class</a>
          </div>
        </section>

        <section className="on panel" id="whats-on" tabIndex={-1} data-snap aria-labelledby="on-h">
          <div className="on-head">
            <h2 id="on-h">Moments worth gathering for</h2>
          </div>
          <div className="events">
            {EVENTS.map((e) => (
              <article key={e.name}>
                <div className="event-pic" data-unroll>
                  <Pic name={e.img} w={e.w} h={e.h} alt={e.alt} solo={e.solo} sizes="(max-width: 860px) 40vw, 38vw" />
                </div>
                <div className="event-copy">
                  <h3>{e.name}</h3>
                  <p className="hours">{e.when}, {e.where}</p>
                  <a className="link" href={e.href} {...ext}>{e.cta}<span className="sr"> for {e.name}</span></a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="party panel" id="private-events" tabIndex={-1} data-snap aria-labelledby="party-h">
          <div className="party-a" data-drift>
            <Pic name="events" w={1980} h={1080} alt="Long timber tables dressed for a wedding under hanging flowers, facing the ocean" sizes="(max-width: 860px) 160vw, 84vw" />
          </div>
          <div className="party-b" data-drift>
            <Pic name="cove" w={1100} h={733} alt="" sizes="(max-width: 860px) 60vw, 38vw" />
          </div>
          <div className="party-copy">
            <h2 id="party-h">Celebrate with us</h2>
            <div className="row">
              <a className="btn btn-navy" href="mailto:events@ulucliffhouse.com">Enquire</a>
              <a className="link" href={LINKS.tour} {...ext}>Virtual Tour</a>
            </div>
          </div>
        </section>

        <section className="visit panel" id="contact" tabIndex={-1} data-snap aria-labelledby="visit-h">
          <div className="visit-main">
            <div className="visit-pic">
              <Pic name="aerial" w={1500} h={992} alt="Palms and rows of yellow parasols at the cliff’s edge" sizes="max(100vw, 130vh)" />
            </div>
            <div className="visit-copy">
              <h2 id="visit-h">Meet us at the edge of the cliff</h2>
              <div className="row">
                <a className="btn btn-sun" href={LINKS.table} {...ext}>Reserve a Table</a>
                <a className="btn btn-navy" href={LINKS.stay} {...ext}>Book a Suite</a>
              </div>
              <address>
                <a className="link" href={LINKS.map} {...ext}>Jl. Labuansait No.315, Pecatu, Bali</a>
                <span>Daily, 8am to 10pm</span>
              </address>
            </div>
          </div>
          <footer>
            <Image src="/img/logo-cream.webp" width={480} height={361} alt="Ulu Cliffhouse" />
            <nav aria-label="Social">
              <a href="https://www.instagram.com/ulucliffhouse/" {...ext}>Instagram</a>
              <a href="https://www.facebook.com/ulucliffhouse" {...ext}>Facebook</a>
              <a href="https://www.tiktok.com/@ulu.cliffhouse" {...ext}>TikTok</a>
            </nav>
            <nav aria-label="Company">
              <a href="mailto:reservations@ulucliffhouse.com">Email</a>
              <a href="https://www.ulucliffhouse.com/careers" {...ext}>Careers</a>
              <a href="https://www.ulucliffhouse.com/privacy-policy" {...ext}>Privacy Policy</a>
            </nav>
            <p>© 2026 Ulu Cliffhouse</p>
          </footer>
        </section>
      </main>
      <SmoothScroll />
      <Motion />
    </>
  );
}
