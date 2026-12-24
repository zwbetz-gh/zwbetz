import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import Page from "#/components/Page";
import { buttonClass, fieldClass, panelClass } from "#/components/ui";
import { tools } from "#/features/tools/catalog";
import {
  makeBracket,
  roundTitle,
} from "#/features/tools/playoff-bracket/bracket";
import { pageHead } from "#/site/page-metadata";

const tool = tools["playoff-bracket"];
const { title, description } = tool;
const maxTeams = 1024;

export const Route = createFileRoute("/tools/playoff-bracket")({
  staticData: { tool },
  head: () => pageHead({ title, description }),
  component: PlayoffBracket,
});

function PlayoffBracket(): React.JSX.Element {
  const [input, setInput] = useState("8");
  const teamCount = Number(input);
  const bracket =
    Number.isInteger(teamCount) && teamCount >= 1 && teamCount <= maxTeams
      ? makeBracket(teamCount)
      : null;

  return (
    <Page>
      <h1 data-print-bracket>{title}</h1>
      <p className="print:hidden">{description}</p>

      <div className="mt-4 space-y-1 print:hidden">
        <label htmlFor="team-count" className="block text-sm font-semibold">
          Number of teams
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <input
            id="team-count"
            className={`${fieldClass} max-w-36`}
            type="number"
            min={1}
            max={maxTeams}
            step={1}
            value={input}
            aria-invalid={!bracket}
            aria-describedby={bracket ? undefined : "bracket-error"}
            onChange={(event) => setInput(event.target.value)}
          />

          <button
            className={`${buttonClass} focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-link`}
            type="button"
            disabled={!bracket}
            onClick={() => window.print()}
          >
            Print / Save PDF
          </button>
        </div>
      </div>

      {bracket ? (
        <div
          className={`${panelClass} mt-4 space-y-3 print:rounded-none print:border-0 print:bg-transparent print:p-0`}
        >
          <p className="text-sm text-muted print:text-black">
            {teamCount} {teamCount === 1 ? "team" : "teams"} · {teamCount - 1}{" "}
            {teamCount === 2 ? "game" : "games"}
            {bracket.byes > 0 &&
              ` · ${bracket.byes} first-round ${bracket.byes === 1 ? "bye" : "byes"}`}
          </p>

          <div className="flex divide-x divide-dashed divide-line overflow-x-auto pb-3 *:px-4 *:first:pl-0 *:last:pr-0 print:block print:divide-x-0 print:overflow-visible print:*:px-0">
            {bracket.rounds.map((round, index) => (
              <section
                key={index}
                className="flex min-w-56 flex-1 flex-col gap-2 print:mb-4 print:block"
              >
                <h2 className="text-lg print:break-after-avoid print:text-base">
                  {roundTitle({ index, total: bracket.rounds.length })}
                </h2>

                <div className="flex flex-1 flex-col justify-around gap-3 print:block">
                  {round.map((match) => (
                    <div
                      key={match.number}
                      className={`${panelClass} space-y-2 !p-3 not-print:bg-background print:mr-2 print:mb-2 print:inline-block print:w-[47%] print:break-inside-avoid print:border-black print:bg-transparent print:align-top`}
                    >
                      <div className="flex justify-between text-xs font-semibold">
                        <span>Game {match.number}</span>
                        <span>Score</span>
                      </div>

                      {match.slots.map((slot, slotIndex) => (
                        <div
                          key={slotIndex}
                          className="flex items-end gap-2 text-xs"
                        >
                          <span>
                            {"seed" in slot
                              ? `Seed ${slot.seed}${slot.bye ? " (bye)" : ""}`
                              : `Winner of Game ${slot.game}`}
                          </span>
                          <span className="min-h-6 min-w-7 flex-1 border-b border-line print:border-black" />
                          <span className="min-h-6 w-7 border-b border-line print:border-black" />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </section>
            ))}

            <section className="flex w-56 shrink-0 flex-col gap-2 print:mt-4 print:block print:break-inside-avoid">
              <h2 className="text-lg print:text-base">Champion</h2>
              <div className="flex flex-1 items-center print:block">
                <div
                  className={`${panelClass} w-full print:border-black print:bg-transparent`}
                >
                  <div className="flex items-end gap-2 text-xs">
                    <span>
                      {teamCount === 1 ? "Seed 1" : "Winner of Final"}
                    </span>
                    <span className="min-h-6 flex-1 border-b border-line print:border-black" />
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      ) : (
        <p
          id="bracket-error"
          role="alert"
          className="mt-3 text-sm text-danger print:hidden"
        >
          Enter a whole number from 1 to {maxTeams.toLocaleString("en-US")}.
        </p>
      )}
    </Page>
  );
}
