import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import App from "./App";
import SearchFeature from "./searchFeature";
import Trails from "./Components/Trails";
import WeatherRecommendation from "./Components/weatherRecommendation"; // ✅ Import the new component
import { DarkModeProvider } from "./DarkModeContext";

const root = ReactDOM.createRoot(document.getElementById("root")!);

root.render(
  <React.StrictMode>
    <Router basename="/WeatherApp">
      <DarkModeProvider>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/searchFeature" element={<SearchFeature />} />
          <Route path="/trails" element={<Trails />} />
          <Route
            path="/weatherRecommendation"
            element={<WeatherRecommendation />}
          />{" "}
          {/* ✅ Added route */}
        </Routes>
      </DarkModeProvider>
    </Router>
  </React.StrictMode>
);
