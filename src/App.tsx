import { Navigate, Routes, Route } from "react-router";
import Home from "./routes/Home";
import UsageInfo from "./routes/UsageInfo";
import { PrototypePage } from "./routes/PrototypePage";
import { prototypes } from "./routes/prototypes";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/usage-info" element={<UsageInfo />} />
      {prototypes.map((prototype) => (
        <Route
          key={prototype.slug}
          path={`/prototypes/${prototype.slug}`}
          element={<PrototypePage prototype={prototype} />}
        />
      ))}
      {/* Catches unmatched paths (e.g. bare /prototypes, typos) — without
          this, React Router renders nothing instead of the home page. */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
