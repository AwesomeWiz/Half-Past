import { Photo } from "../components/Photo";
import { Directions, Socials, Telephone } from "../components/Layout";
import { site } from "../data/site";
import { LineMask } from "../components/LineMask";
export function FindUs() {
  return (
    <section className="find">
      <div className="find-intro">
        <p className="eyebrow entry">Find Us</p>
        <h1>
          <LineMask>It's about time</LineMask>{" "}
          <LineMask italic>we met.</LineMask>
        </h1>
        <p className="find-lede entry">Come by. Stay a little.</p>
      </div>
      <div className="find-photo entry-photo">
        <Photo
          name="exterior"
          alt="The HALF PAST. façade with three arched openings shaded by trees on Bastian Street"
          priority
          sizes="(max-width:760px) 96vw, (max-width:960px) and (orientation:portrait) 96vw, 53vw"
        />
      </div>
      <div className="find-details">
        <div className="entry">
          <h2>Location</h2>
          <address>
            HALF PAST.
            <br />
            {site.address.street},<br />
            {site.address.area}, {site.address.city},
            <br />
            {site.address.state} {site.address.postcode}.
          </address>
        </div>
        <div className="entry">
          <h2>Opening hours</h2>
          <p>
            {site.days}
            <br />
            {site.hours}
            <br />
            {site.closed}
          </p>
        </div>
        <div className="entry">
          <h2>
            Contact <small>· Demo</small>
          </h2>
          <Telephone />
        </div>
        <div className="find-actions entry">
          <Directions button />
          <Socials />
          <small>Social profiles are illustrative.</small>
        </div>
      </div>
    </section>
  );
}
