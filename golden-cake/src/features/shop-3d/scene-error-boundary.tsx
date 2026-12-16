"use client";

import { Component, type ReactNode } from "react";

/** Si le rendu 3D plante (pilote graphique, mémoire…), on bascule vers la version 2D. */
export class SceneErrorBoundary extends Component<
  { children: ReactNode; onError: (message: string) => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("[Boutique 3D]", error);
    this.props.onError("La boutique 3D n'a pas pu s'afficher sur cet appareil.");
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
