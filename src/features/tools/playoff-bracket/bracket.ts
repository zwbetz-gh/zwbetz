type Slot = { seed: number; bye?: boolean } | { game: number };

type Match = {
  number: number;
  slots: [Slot, Slot];
};

export function makeBracket(teamCount: number): {
  rounds: Match[][];
  byes: number;
} {
  let seedOrder = [1];

  while (seedOrder.length < teamCount) {
    const nextSize = seedOrder.length * 2;
    seedOrder = seedOrder.flatMap((seed) => [seed, nextSize + 1 - seed]);
  }

  const byes = seedOrder.length - teamCount;
  let slots: Slot[] = seedOrder.map((seed) => ({ seed }));
  const rounds: Match[][] = [];
  let game = 0;

  while (slots.length > 1) {
    const matches: Match[] = [];
    const advancing: Slot[] = [];

    for (let index = 0; index < slots.length; index += 2) {
      const first = slots[index];
      const second = slots[index + 1];

      if ("seed" in second && second.seed > teamCount && "seed" in first) {
        advancing.push({ seed: first.seed, bye: true });
      } else {
        game += 1;
        matches.push({ number: game, slots: [first, second] });
        advancing.push({ game });
      }
    }

    rounds.push(matches);
    slots = advancing;
  }

  return { rounds, byes };
}

export function roundTitle({
  index,
  total,
}: {
  index: number;
  total: number;
}): string {
  const remaining = total - index;

  if (remaining === 1) {
    return "Final";
  }
  if (remaining === 2) {
    return "Semifinals";
  }
  if (remaining === 3) {
    return "Quarterfinals";
  }
  return `Round ${index + 1}`;
}
