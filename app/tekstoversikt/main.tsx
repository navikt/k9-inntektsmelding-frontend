import "./index.css";
import "core-js/actual/array/to-sorted";

import React from "react";
import { createRoot } from "react-dom/client";

import { Tekstoversikt } from "~/features/tekstoversikt/Tekstoversikt";

const rotelement = document.querySelector("#root");
if (!rotelement) {
  throw new Error("Fant ikke rotelementet for tekstoversikten");
}

createRoot(rotelement).render(
  <React.StrictMode>
    <Tekstoversikt />
  </React.StrictMode>,
);
