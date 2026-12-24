import { Play, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { buttonClass, panelClass, secondaryButtonClass } from "#/components/ui";

const assets = import.meta.glob<string>("./audio/*.mp3", {
  eager: true,
  query: "?url",
  import: "default",
});

const sounds = [
  { id: "white", label: "White noise" },
  { id: "pink", label: "Pink noise" },
  { id: "brown", label: "Brown noise" },
  { id: "fan", label: "Fan" },
  { id: "rain", label: "Rain" },
].flatMap((sound) => {
  const url = assets[`./audio/${sound.id}.mp3`];
  return url ? [{ ...sound, url }] : [];
});

export function SoundMachine(): React.JSX.Element {
  const audioRef = useRef<HTMLAudioElement>(null);
  const downloadedSounds = useRef(new Map<string, string>());
  const request = useRef(0);
  const [soundId, setSoundId] = useState(sounds[0]?.id ?? "");
  const [status, setStatus] = useState<"idle" | "loading" | "playing">("idle");
  const [error, setError] = useState("");
  const [downloadStatus, setDownloadStatus] = useState<
    "downloading" | "ready" | "incomplete"
  >("downloading");
  const sound = sounds.find(({ id }) => id === soundId);

  function reset(): void {
    request.current += 1;
    setStatus("idle");
  }

  function stop(): void {
    audioRef.current?.pause();
    reset();
  }

  useEffect(() => {
    const audio = audioRef.current;
    const controller = new AbortController();
    const downloads = downloadedSounds.current;

    void Promise.allSettled(
      sounds.map(async ({ url }) => {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Could not download sound (${response.status})`);
        }

        const blob = await response.blob();
        if (!controller.signal.aborted) {
          downloads.set(url, URL.createObjectURL(blob));
        }
      }),
    ).then(() => {
      if (!controller.signal.aborted) {
        setDownloadStatus(
          downloads.size === sounds.length ? "ready" : "incomplete",
        );
      }
    });

    return () => {
      request.current += 1;
      audio?.pause();
      controller.abort();
      for (const url of downloads.values()) {
        URL.revokeObjectURL(url);
      }
      downloads.clear();
    };
  }, []);

  async function play(url: string): Promise<void> {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    const currentRequest = ++request.current;
    const source = downloadedSounds.current.get(url) ?? url;
    setError("");
    setStatus("loading");
    if (audio.getAttribute("src") !== source) {
      audio.src = source;
    } else if (audio.error) {
      audio.load();
    }
    audio.currentTime = 0;

    try {
      await audio.play();
      if (request.current !== currentRequest) {
        return;
      }
      setStatus("playing");
    } catch {
      if (request.current !== currentRequest) {
        return;
      }
      stop();
      setError("Couldn’t play this sound. Tap Play to try again.");
    }
  }

  if (!sound) {
    return (
      <p className="mt-4 text-muted">Sleep sounds are currently unavailable.</p>
    );
  }

  return (
    <div className={`mt-4 grid gap-4 ${panelClass}`}>
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption -- The selected sound is labeled and contains only continuous ambience. */}
      <audio
        ref={audioRef}
        loop
        preload="none"
        onPause={(event) => {
          if (event.currentTarget.paused && status === "playing") {
            reset();
          }
        }}
        onError={(event) => {
          if (event.currentTarget.error) {
            stop();
            setError("Couldn’t load this sound. Tap Play to try again.");
          }
        }}
      />
      <button
        className={`${buttonClass} w-22 justify-self-start gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-link`}
        type="button"
        onClick={() => {
          if (status === "idle") {
            void play(sound.url);
          } else {
            stop();
          }
        }}
      >
        {status === "idle" ? (
          <Play className="shrink-0" size={16} aria-hidden />
        ) : (
          <Square className="shrink-0" size={16} aria-hidden />
        )}
        {status === "idle" ? "Play" : "Stop"}
      </button>

      <fieldset className="min-w-0">
        <legend className="mb-2 font-semibold">Sound</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {sounds.map(({ id, label, url }) => (
            <label
              key={id}
              className={`${secondaryButtonClass} min-h-11 justify-start gap-2 has-checked:border-link has-checked:bg-link/10 has-checked:font-semibold`}
            >
              <input
                className="form-radio shrink-0 text-link focus:ring-link focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-link"
                type="radio"
                name="sleep-sound"
                value={id}
                checked={soundId === id}
                onChange={() => {
                  setSoundId(id);
                  setError("");
                  if (status !== "idle") {
                    void play(url);
                  }
                }}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <p role="status" className="text-sm text-muted">
        {downloadStatus === "downloading" &&
          "Downloading sounds for offline playback…"}
        {downloadStatus === "ready" &&
          "Sounds ready offline. Keep this tab open."}
        {downloadStatus === "incomplete" &&
          "Some sounds couldn’t be downloaded for offline playback."}
      </p>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
