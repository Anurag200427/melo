import React, { useState, useEffect, useCallback, useRef } from "react";
import * as Tone from "tone";
import "./index.css"; // make sure this line exists

// --- Image Paths ---
const GUY_IMAGE = "/src/a1.png";
const GIRL_IMAGE = "/src/i1.png";

// --- Sound Manager Component ---
const SoundManager = React.memo(({ slapCount, gameState }) => {
  const slapSynth = useRef(null);
  const forgiveSynth = useRef(null);

  useEffect(() => {
    slapSynth.current = new Tone.NoiseSynth({
      noise: { type: "white" },
      envelope: {
        attack: 0.001,
        decay: 0.1,
        sustain: 0,
        release: 0.1,
      },
    }).toDestination();
    slapSynth.current.volume.value = -5;

    forgiveSynth.current = new Tone.Synth().toDestination();
    forgiveSynth.current.volume.value = -10;

    return () => {
      if (slapSynth.current) slapSynth.current.dispose();
      if (forgiveSynth.current) forgiveSynth.current.dispose();
    };
  }, []);

  const playSlapSound = useCallback(async () => {
    if (!slapSynth.current) return;
    try {
      await Tone.start();
      await Tone.loaded();
      slapSynth.current.triggerAttackRelease("8n", Tone.now());
    } catch (err) {
      console.error(err);
    }
  }, []);

  const playForgiveSound = useCallback(async () => {
    if (!forgiveSynth.current) return;
    try {
      await Tone.start();
      await Tone.loaded();
      const now = Tone.now();
      forgiveSynth.current.triggerAttackRelease("C4", "8n", now);
      forgiveSynth.current.triggerAttackRelease("E4", "8n", now + 0.15);
      forgiveSynth.current.triggerAttackRelease("G4", "8n", now + 0.3);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    if (slapCount > 0 && gameState !== "forgiven") {
      playSlapSound();
    }
  }, [slapCount, gameState, playSlapSound]);

  useEffect(() => {
    if (gameState === "forgiven") {
      playForgiveSound();
    }
  }, [gameState, playForgiveSound]);

  return null;
});

const App = () => {
  const [slapCount, setSlapCount] = useState(0);
  const [gameState, setGameState] = useState("initial");
  const [message, setMessage] = useState("I never should have said that...");
  const [isSlapping, setIsSlapping] = useState(false);
  const [isSceneReady, setIsSceneReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSceneReady(true), 50);
    return () => clearTimeout(timer);
  }, []);

  const handleSlap = () => {
    if (gameState === "forgiven") return;

    setGameState((prev) => (prev === "initial" ? "slapping" : prev));
    setIsSlapping(true);
    setTimeout(() => setIsSlapping(false), 300);

    setSlapCount((prev) => prev + 1);
    setMessage("TAKE THAT! 💥");
  };

  const handleForgive = () => {
    if (slapCount > 0) {
      setGameState("forgiven");
      setMessage("I am SO incredibly sorry, my love! Forgive me. 🤕");
    }
  };

  const handleReset = () => {
    setSlapCount(0);
    setGameState("initial");
    setMessage("I never should have said that...");
  };

  const isHurt = gameState === "forgiven";
  const showForgiveButton = slapCount > 0 && gameState !== "forgiven";
  const showResetButton = gameState === "forgiven";

  const moodText =
    gameState === "forgiven"
      ? "Peace has been restored (for now...)"
      : slapCount === 0
      ? "Hit POWER SLAP to start the drama!"
      : slapCount < 5
      ? "Light argument… still kinda cute 😅"
      : "Okay this is a full-on soap opera now 💀";

  return (
    <div className="app-root">
      <SoundManager slapCount={slapCount} gameState={gameState} />

      <div className="background">
        <div className="sky" />
        <div className="sun" />
        <div className="ground">
          <div className="path" />
        </div>
      </div>

      <main className="game-wrapper">
        {/* TITLE */}
        <header className="title-card">
          <h1 className="title-text">💥 MELODRAMA SLAP 💥</h1>
          <p className="subtitle-text">{moodText}</p>
        </header>

        {/* COUNTER */}
        <section className="counter-card">
          <span className="counter-label">Slap Meter</span>
          <div className="counter-main">
            <span className="counter-emoji">👋</span>
            <span className="counter-value">{slapCount}</span>
          </div>
          <div className="counter-bar">
            <div
              className="counter-bar-fill"
              style={{ width: `${Math.min(slapCount * 12, 100)}%` }}
            />
          </div>
        </section>

        {/* ARENA */}
        <section className="arena">
          <div className="stage" />

          <div className="characters-row">
            {/* GIRL */}
            <div
              className={[
                "character",
                "character-girl",
                isSceneReady ? "enter-left" : "off-left",
              ].join(" ")}
            >
              <div
                className={
                  "character-image-wrapper " +
                  (isSlapping ? "slap-effect" : "")
                }
              >
                <img
                  src={GIRL_IMAGE}
                  alt="Slap Queen"
                  className="character-image"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src =
                      "https://placehold.co/160x208/ffc0cb/000000?text=Girl";
                  }}
                />
                <div className="badge badge-top-right badge-yellow">
                  VENGEANCE x{slapCount}
                </div>
              </div>
              <div className="name-tag name-tag-pink">👑 SLAP QUEEN</div>
            </div>

            {/* GUY */}
            <div
              className={[
                "character",
                "character-guy",
                isSceneReady ? "enter-right" : "off-right",
                isSlapping ? "slap-shake" : "",
              ].join(" ")}
            >
              <div
                className={
                  "character-image-wrapper " + (isHurt ? "character-hurt" : "")
                }
              >
                <img
                  src={GUY_IMAGE}
                  alt="Slap Target"
                  className={
                    "character-image " + (isHurt ? "character-image-hurt" : "")
                  }
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src =
                      "https://placehold.co/160x208/4a86e8/ffffff?text=Guy";
                  }}
                />
                <div className="badge badge-top-left badge-yellow">
                  {isHurt ? "OUCH!" : "HIT ME!"}
                </div>
              </div>
              <div
                className={
                  "name-tag " +
                  (isHurt ? "name-tag-red" : "name-tag-blue")
                }
              >
                {isHurt ? "😭 OW! OW! OW!" : "🤕 TROUBLEMAKER"}
              </div>
            </div>
          </div>

          {/* MESSAGE BUBBLE */}
          <div
            className={
              "message-bubble " + (isHurt ? "message-bubble-hurt" : "")
            }
          >
            <span>{message}</span>
            {isHurt && (
              <span className="message-bubble-icon">
                <span className="spinning-flower">💐</span>
              </span>
            )}
          </div>
        </section>

        {/* BUTTONS */}
        <section className="controls-card">
          <p className="controls-hint">Choose your next move wisely 👀</p>

          <button
            onClick={handleSlap}
            disabled={gameState === "forgiven"}
            className={
              "primary-btn slap-btn " +
              (gameState === "forgiven" ? "btn-disabled" : "")
            }
          >
            <span>👋</span>
            <span>POWER SLAP</span>
            <span>💥</span>
          </button>
          <p className="controls-note">
            {gameState === "forgiven"
              ? "You already forgave him. No more slaps now."
              : slapCount === 0
              ? "First slap sets the mood…"
              : "Every slap adds more drama!"}
          </p>

          {showForgiveButton && (
            <>
              <button onClick={handleForgive} className="secondary-btn forgive-btn">
                <span>😇</span>
                <span>FORGIVE HIM</span>
                <span>✨</span>
              </button>
              <p className="controls-note">
                End the battle and switch to apology mode.
              </p>
            </>
          )}

          {showResetButton && (
            <>
              <button onClick={handleReset} className="secondary-btn reset-btn">
                <span>🔄</span>
                <span>START NEW ARGUMENT</span>
              </button>
              <p className="controls-note">
                Resets everything so you can start a fresh episode.
              </p>
            </>
          )}
        </section>
      </main>
    </div>
  );
};

export default App;
