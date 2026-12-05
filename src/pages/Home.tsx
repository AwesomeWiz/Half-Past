import { Link } from "react-router-dom";
import { Menu } from "../components/Menu";
import { Photo } from "../components/Photo";
const reviews = [
  [
    "Ananya M",
    4,
    "Came in for a quick coffee. Somehow stayed for two hours. Not complaining.",
  ],
  [
    "Rahul J",
    5,
    "The kind of place that makes you forget you have somewhere else to be. The flat white is a bonus.",
  ],
  [
    "Meera S",
    5,
    "Found this little gem wandering through Fort Kochi. Now it's part of every visit.",
  ],
] as const;
export function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>
            <span className="entry">Good things take time</span>
            <em className="entry">Great coffee takes a moment</em>
          </h1>
          <p className="entry">A little less rush, a little more roast.</p>
          <Link to="/#menu" className="button entry">
            See Menu
          </Link>
        </div>
        <div className="hero-photo entry-photo">
          <Photo
            name="hero"
            alt="Sunlight on the timber coffee counter beneath the HALF PAST. wordmark"
            sizes="(max-width:760px) 100vw, 83vw"
            priority
          />
        </div>
      </section>
      <section
        className="story"
        id="story"
        aria-label="Our Story"
        tabIndex={-1}
      >
        <div className="story-copy">
          <p className="reveal">
            Born in the little lanes of Fort Kochi, HALF PAST. takes its cue
            from a neighbourhood that moves to its own rhythm. Where mornings
            unfold slowly and conversations rarely end with the last sip.
          </p>
          <p className="reveal">
            We wanted to create a place that feels just like that. Somewhere
            between the first coffee and the last crumb, where time is yours to
            spend, not chase.
          </p>
        </div>
        <img
          className="nets reveal"
          alt=""
          width="960"
          height="720"
          src="/art/nets.webp"
          loading="lazy"
        />
      </section>
      <Menu />
      <section
        className="space"
        id="space"
        tabIndex={-1}
        aria-labelledby="space-heading"
      >
        <h2 id="space-heading" className="reveal">
          Our Space
        </h2>
        <figure className="space-one photo-reveal">
          <Photo
            name="space-1"
            alt="Warm arched windows beside the café counter"
            sizes="(max-width:760px) 80vw, 36vw"
          />
        </figure>
        <p className="space-intro reveal">
          A sunny corner, a familiar seat, a conversation without a clock.
          Whether you're here for five minutes or an entire afternoon, there's
          always room for you.
        </p>
        <figure className="space-two photo-reveal">
          <Photo
            name="space-2"
            alt="A quiet table for two by the window"
            sizes="(max-width:760px) 74vw, 38vw"
          />
        </figure>
        <figure className="space-three photo-reveal">
          <Photo
            name="space-3"
            alt="A green coffee cup and small flowers on a sunlit wooden table"
            sizes="(max-width:760px) 84vw, 45vw"
          />
        </figure>
        <p className="space-close reveal">
          A good place to lose track of time, one sip at a time.
        </p>
      </section>
      <section className="guests" aria-labelledby="guests-heading">
        <div className="guest-head">
          <h2 id="guests-heading" className="reveal">
            What Our Guests Say
          </h2>
          <p className="reveal">
            A few kind words from the other side of the counter.
          </p>
        </div>
        <div className="reviews">
          {reviews.map(([name, rating, quote]) => (
            <figure className="review reveal" key={name}>
              <span
                className="stars"
                role="img"
                aria-label={rating + " out of 5 stars"}
              >
                {"★".repeat(rating)}
              </span>
              <blockquote>“{quote}”</blockquote>
              <figcaption>{name}</figcaption>
            </figure>
          ))}
        </div>
        <img
          className="seal"
          src="/art/seal.webp"
          alt=""
          loading="lazy"
          width="720"
          height="720"
        />
      </section>
    </>
  );
}
