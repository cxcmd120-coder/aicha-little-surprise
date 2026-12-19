(() => {
  const body = document.body;
  const intro = document.getElementById("intro");
  const openButton = document.getElementById("open-surprise");
  const letterTarget = document.getElementById("typed-letter");
  const caret = document.getElementById("typing-caret");
  const readButton = document.getElementById("read-letter");
  const player = document.querySelector(".player");
  const playButton = document.getElementById("play-track");
  const audio = document.getElementById("track-audio");
  const progress = document.getElementById("track-progress");
  const currentTime = document.getElementById("current-time");
  const playerStatus = document.getElementById("player-status");
  const letter = `Hey Aicha,

I don't really know how to say this, so I'll just keep it simple.

I genuinely enjoy talking to you, and somewhere along the way, I started seeing you as more than just a friend.

I don't want this to make things awkward between us, and I don't expect you to feel the same.

I just wanted to be honest with you.

Whatever your answer is, I respect it.

I'm glad we became friends.

— Waleed ♡`;
  const previewEndpoint = "https://api.deezer.com/track/2358595515";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let typingTimer;
  let typingStarted = false;
  let sourcePromise;

  function finishTyping() {
    window.clearInterval(typingTimer);
    letterTarget.textContent = letter;
    caret.classList.add("is-hidden");
    readButton.hidden = true;
  }

  function startTyping() {
    if (typingStarted) return;
    typingStarted = true;
    if (reducedMotion) {
      finishTyping();
      return;
    }

    let position = 0;
    typingTimer = window.setInterval(() => {
      letterTarget.textContent = letter.slice(0, position + 1);
      position += 1;
      if (position >= letter.length) finishTyping();
    }, 24);
  }

  function formatTime(seconds) {
    const safeSeconds = Number.isFinite(seconds) ? Math.floor(seconds) : 0;
    return `${Math.floor(safeSeconds / 60)}:${String(safeSeconds % 60).padStart(2, "0")}`;
  }

  async function getPreview() {
    if (!sourcePromise) {
      sourcePromise = fetch(previewEndpoint)
        .then((response) => {
          if (!response.ok) throw new Error(`Deezer returned ${response.status}`);
          return response.json();
        })
        .then((track) => {
          if (!track.preview || track.id !== 2358595515) {
            throw new Error("The Deezer preview is not available.");
          }
          return track.preview;
        })
        .catch((error) => {
          sourcePromise = undefined;
          throw error;
        });
    }
    return sourcePromise;
  }

  function setPlaying(isPlaying) {
    player.classList.toggle("is-playing", isPlaying);
    playButton.setAttribute("aria-pressed", String(isPlaying));
    playButton.setAttribute("aria-label", isPlaying ? "Pause song" : "Play song");
  }

  openButton.addEventListener("click", () => {
    body.classList.add("is-open");
    body.classList.remove("is-intro-open");
    intro.classList.add("is-closing");
    window.setTimeout(() => {
      intro.hidden = true;
      document.getElementById("home").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    }, reducedMotion ? 0 : 850);
  });

  readButton.addEventListener("click", finishTyping);

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

    const letterObserver = new IntersectionObserver((entries, observer) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        startTyping();
        observer.disconnect();
      }
    }, { threshold: 0.25 });
    letterObserver.observe(document.getElementById("letter"));
  } else {
    document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
    startTyping();
  }

  playButton.addEventListener("click", async () => {
    if (!audio.paused) {
      audio.pause();
      return;
    }

    if (!audio.src) {
      playButton.disabled = true;
      playerStatus.textContent = "Connecting to Deezer…";
      try {
        audio.src = await getPreview();
        audio.load();
      } catch (error) {
        playerStatus.textContent = "Preview unavailable — listen on Deezer instead.";
        console.error("Could not load the Deezer preview.", error);
        playButton.disabled = false;
        return;
      }
      playButton.disabled = false;
    }

    try {
      await audio.play();
      playerStatus.textContent = "Playing a 30-second preview";
    } catch (error) {
      playerStatus.textContent = "Playback couldn't start — try Deezer instead.";
      console.error("Could not play the Deezer preview.", error);
    }
  });

  audio.addEventListener("play", () => setPlaying(true));
  audio.addEventListener("pause", () => setPlaying(false));
  audio.addEventListener("ended", () => {
    setPlaying(false);
    playerStatus.textContent = "Preview finished — listen on Deezer for more.";
  });
  audio.addEventListener("error", () => {
    if (audio.src) {
      setPlaying(false);
      playerStatus.textContent = "Preview unavailable — listen on Deezer instead.";
    }
  });
  audio.addEventListener("timeupdate", () => {
    const seconds = audio.currentTime || 0;
    progress.value = String(Math.min(seconds, 30));
    progress.style.background = `linear-gradient(to right, #d95170 0%, #d95170 ${(seconds / 30) * 100}%, #50303a ${(seconds / 30) * 100}%, #50303a 100%)`;
    currentTime.textContent = formatTime(seconds);
  });
  progress.addEventListener("input", () => {
    if (audio.duration) audio.currentTime = (Number(progress.value) / 30) * audio.duration;
  });

  const petalField = document.getElementById("petal-field");
  if (!reducedMotion && window.innerWidth > 420) {
    const count = window.innerWidth < 760 ? 8 : 15;
    for (let index = 0; index < count; index += 1) {
      const petal = document.createElement("span");
      petal.className = "petal";
      petal.setAttribute("aria-hidden", "true");
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.setProperty("--drift", `${Math.round(Math.random() * 140 - 70)}px`);
      petal.style.animationDuration = `${14 + Math.random() * 17}s`;
      petal.style.animationDelay = `${Math.random() * -28}s`;
      petal.style.opacity = String(0.18 + Math.random() * 0.3);
      petal.style.transform = `scale(${0.55 + Math.random() * 0.7})`;
      petalField.append(petal);
    }
  }

  body.classList.add("is-intro-open");
})();
