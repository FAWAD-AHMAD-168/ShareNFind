"use client";

import { useEffect, type ReactNode } from "react";
import { Provider } from "react-redux";

import store, { getPersistor } from "./store";

export default function ReduxProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    getPersistor();
  }, []);

  return <Provider store={store}>{children}</Provider>;
}