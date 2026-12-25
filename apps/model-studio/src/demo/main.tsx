import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import DemoStore from "./DemoStore";
import "./demo.css";

createRoot(document.getElementById("demo-root")!).render(
  <StrictMode>
    <DemoStore />
  </StrictMode>
);
