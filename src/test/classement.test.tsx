import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ClassementView } from "@/components/ClassementView";
import { PLAYERS, isPlacement } from "@/data/players";

function cardOf(name: string): HTMLElement {
  const heading = screen.getByRole("heading", { name });
  return heading.closest("article") as HTMLElement;
}

describe("Onglet Classement", () => {
  it("affiche les 8 joueurs québécois avec rang, numéro, ville et cote MMR", () => {
    render(<ClassementView />);

    expect(screen.getAllByRole("listitem")).toHaveLength(8);

    const card = cardOf("Yanick Tremblay");
    expect(within(card).getByText("#1")).toBeInTheDocument();
    expect(within(card).getByText("#1001")).toBeInTheDocument();
    expect(within(card).getByText("Sherbrooke")).toBeInTheDocument();
    expect(within(card).getByText("1487")).toBeInTheDocument();
    expect(within(card).getByText("MMR")).toBeInTheDocument();
    expect(within(card).getByText("Pro")).toBeInTheDocument();
  });

  it("mentionne (Placement) seulement pour les joueurs sous 300 parties jouées", () => {
    render(<ClassementView />);

    const reference = PLAYERS.find((player) => player.id === "p1001");
    if (!reference) throw new Error("Joueur de référence #1001 introuvable");
    expect(isPlacement({ ...reference, gamesPlayed: 299 })).toBe(true);
    expect(isPlacement({ ...reference, gamesPlayed: 300 })).toBe(false);

    // #1003 (276 parties) et #1005 (298 parties) sont en placement,
    // #1004 (341 parties) ne l'est pas.
    expect(within(cardOf("Alexandre Bouchard")).getByText("(Placement)")).toBeInTheDocument();
    expect(within(cardOf("David Côté")).getByText("(Placement)")).toBeInTheDocument();
    expect(within(cardOf("Kevin Lavallée")).queryByText("(Placement)")).not.toBeInTheDocument();
    expect(within(cardOf("Yanick Tremblay")).queryByText("(Placement)")).not.toBeInTheDocument();
    expect(screen.getAllByText("(Placement)")).toHaveLength(4);
  });

  it("filtre la liste par grade depuis les boutons horizontaux", () => {
    render(<ClassementView />);

    fireEvent.click(screen.getByRole("button", { name: "S" }));

    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(1);
    expect(within(items[0] as HTMLElement).getByText("David Côté")).toBeInTheDocument();
    expect(screen.queryByText("Yanick Tremblay")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tous" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(8);
  });

  it("groupe les deux grades les plus forts dans leurs filtres dédiés", () => {
    render(<ClassementView />);

    fireEvent.click(screen.getByRole("button", { name: "Semi-Pro" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Mathieu Gagnon")).toBeInTheDocument();
    expect(screen.getByText("Alexandre Bouchard")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Pro" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("Yanick Tremblay")).toBeInTheDocument();
  });
});
