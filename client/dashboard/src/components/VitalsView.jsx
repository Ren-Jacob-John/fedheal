import UploadPanel from "./UploadPanel.jsx";
import FlaggedReview from "./FlaggedReview.jsx";

export default function VitalsView({ token, me, onChanged }) {
  return (
    <section className="cases" aria-label="Vitals">
      <div className="cases__panel glass">
        <h2>Upload vitals</h2>
        <UploadPanel token={token} onUploaded={onChanged} />
      </div>
      {me.role === "hospital_admin" && (
        <div className="cases__panel glass">
          <h2>Flagged records awaiting review</h2>
          <FlaggedReview token={token} onReviewed={onChanged} />
        </div>
      )}
    </section>
  );
}
