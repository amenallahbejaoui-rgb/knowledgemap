import React from "react";
import ReactDOM from "react-dom/client";
import AOS from "aos";
import App from "./App";
import "aos/dist/aos.css";
import "./index.css";

AOS.init({
  duration: 650,
  easing: "ease-out-cubic",
  once: true,
  offset: 48,
});

ReactDOM.createRoot(
  document.getElementById("root")!
).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);