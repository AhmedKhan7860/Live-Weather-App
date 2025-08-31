import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import WeatherFeature from "./Components/weatherLocation";
import { useDarkMode } from "./DarkModeContext";
import styles from "./Usman.module.css";

const UsmanMain = () => {
  const [coordinates, setCoordinates] = useState<{
    lat: number;
    lon: number;
  } | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const { isDarkMode } = useDarkMode();

  const mainClass = `${styles.usmanMainPage} ${
    isDarkMode ? styles.darkMode : ""
  }`;

  return (
    <div className={mainClass}>
      {/* Top-right container for both buttons */}
      <div className={styles.topRightButtons}>
        <button
          className={`${styles.backButton} ${
            isDarkMode ? styles.darkMode : ""
          }`}
          onClick={() => navigate("/")}
          aria-label="Back to Home"
        >
          &#8592; Back
        </button>

        <div className={styles.dropdownWrapper}>
          <button
            className={`${styles.dropdownToggle} ${
              isDarkMode ? styles.darkMode : ""
            }`}
            onClick={() => setDropdownOpen((prev) => !prev)}
          >
            Menu ▾
          </button>
          {dropdownOpen && (
            <div className={styles.dropdownMenu}>
              <button
                onClick={() => {
                  if (coordinates) {
                    navigate("/trails", { state: coordinates });
                  } else {
                    alert("Please select a location first.");
                  }
                }}
              >
                Trails
              </button>
            </div>
          )}
        </div>
      </div>

      <h1 className={`${styles.title} ${isDarkMode ? styles.darkMode : ""}`}>
        Check Weather by Location
      </h1>

      <WeatherFeature onLocationSet={setCoordinates} styles={styles} />
    </div>
  );
};

export default UsmanMain;
