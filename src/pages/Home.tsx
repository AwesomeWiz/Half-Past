import { Link } from "react-router-dom";
import { Fragment } from "react";
import { LineMask } from "../components/LineMask";
import { story } from "../data/story";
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
            <LineMask>Good things take time</LineMask>{" "}
            <LineMask italic>Great coffee takes a moment</LineMask>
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
            sizes="(max-width:760px) 100vw, (max-width:960px) and (orientation:portrait) 100vw, 78vw"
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
        <div className="story-inner">
          <div className="story-copy">
            {story.map((text) => (
              <p key={text}>
                {text.split(" ").map((word, i) => (
                  <Fragment key={i}>
                    {i > 0 ? " " : ""}
                    <span className="story-word">{word}</span>
                  </Fragment>
                ))}
              </p>
            ))}
          </div>
          <img
            className="nets"
            alt=""
            width="960"
            height="720"
            src="/art/nets.webp"
            loading="lazy"
          />
        </div>
      </section>
      <Menu />
      <section
        className="space"
        id="space"
        tabIndex={-1}
        aria-labelledby="space-heading"
      >
        <h2 id="space-heading">
          <LineMask>Our Space</LineMask>
        </h2>
        <div className="space-spread">
          <div className="space-column">
            <figure className="space-one photo-reveal">
              <Photo
                name="space-1"
                alt="Warm arched windows beside the café counter"
                sizes="(max-width:760px) 77vw, 34vw"
              />
            </figure>
            <figure className="space-three photo-reveal">
              <Photo
                name="space-3"
                alt="A green coffee cup and small flowers on a sunlit wooden table"
                sizes="(max-width:760px) 78vw, 39vw"
              />
            </figure>
          </div>
          <div className="space-column">
            <p className="space-intro reveal">
              A sunny corner, a familiar seat, a conversation without a clock.
              Whether you're here for five minutes or an entire afternoon,
              there's always room for you.
            </p>
            <figure className="space-two photo-reveal">
              <Photo
                name="space-2"
                alt="A quiet table for two by the window"
                sizes="(max-width:760px) 70vw, 35vw"
              />
            </figure>
            <p className="space-close">
              <LineMask>A good place to lose track of time,</LineMask>{" "}
              <LineMask>one sip at a time.</LineMask>
            </p>
          </div>
        </div>
      </section>
      <section className="guests" aria-labelledby="guests-heading">
        <div className="guest-head">
          <h2 id="guests-heading">
            <LineMask>What Our Guests Say</LineMask>
          </h2>
          <p className="reveal">
            A few kind words from the other side of the counter.
          </p>
        </div>
        <div className="reviews">
          {reviews.map(([name, rating, quote]) => (
            <figure className="review" key={name}>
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
