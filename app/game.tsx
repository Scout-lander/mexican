import { Audio } from "expo-av";
import { useLocalSearchParams } from "expo-router";
import { Accelerometer } from "expo-sensors";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Text,
  TouchableOpacity,
  Vibration,
  View
} from "react-native";
import ConfettiCannon from "react-native-confetti-cannon";
import { globalStyles as styles } from "../src/styles/globalStyles";

export default function GameScreen() {
  const { playersJSON } = useLocalSearchParams();
  const players = JSON.parse(playersJSON as string);

  const [dice, setDice] = useState<[number, number]>([0, 0]);
  const [locked, setLocked] = useState<[boolean, boolean]>([false, false]);
  const [rollCount, setRollCount] = useState(0);
  const [maxRolls, setMaxRolls] = useState<number | null>(null);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [roundStarter, setRoundStarter] = useState(0);
  const [message, setMessage] = useState("");
  const [highestScore, setHighestScore] = useState<number | null>(null);
  const [scores, setScores] = useState<number[]>(Array(players.length).fill(0));
  const [roundOver, setRoundOver] = useState(false);
  const [isMexican, setIsMexican] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const [loser, setLoser] = useState<{ name: string; score: number } | null>(null);
  const [mexicanCount, setMexicanCount] = useState(0);
  const [rolling, setRolling] = useState(false);
  const [rollDisabled, setRollDisabled] = useState(false);
  const [showPassScreen, setShowPassScreen] = useState(false);
  const [nextPlayerName, setNextPlayerName] = useState("");

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const hudOpacity = useRef(new Animated.Value(1)).current;
  const diceScale = useRef(new Animated.Value(1)).current;
  const diceShake = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const [shakeHintVisible, setShakeHintVisible] = useState(false);
  const shakeHintOpacity = useRef(new Animated.Value(0)).current;
  const [rollHistory, setRollHistory] = useState<{ value: string }[]>([]);

  // 🎵 Dice roll sound
  const diceSound = useRef<Audio.Sound | null>(null);
  useEffect(() => {
    const loadSound = async () => {
      const { sound } = await Audio.Sound.createAsync(
        require("../assets/sounds/dice-roll.wav")
      );
      diceSound.current = sound;
    };
    loadSound();
    return () => {
      if (diceSound.current) diceSound.current.unloadAsync();
    };
  }, []);

  const playDiceSound = async () => {
    try {
      if (diceSound.current) await diceSound.current.replayAsync();
    } catch (e) {
      console.warn("Error playing dice sound:", e);
    }
  };

  const animateShake = () => {
    const seq = Animated.sequence(
      Array.from({ length: 8 }).map(() =>
        Animated.timing(diceShake, {
          toValue: { x: (Math.random() - 0.5) * 10, y: (Math.random() - 0.5) * 10 },
          duration: 60,
          useNativeDriver: true,
        })
      )
    );
    Animated.loop(seq, { iterations: 1 }).start();
  };

  const resetShake = () =>
    Animated.timing(diceShake, {
      toValue: { x: 0, y: 0 },
      duration: 150,
      useNativeDriver: true,
    }).start();

  const animateDiceBounce = () =>
    Animated.sequence([
      Animated.timing(diceScale, { toValue: 1.2, duration: 120, useNativeDriver: true }),
      Animated.timing(diceScale, { toValue: 1, duration: 150, useNativeDriver: true }),
    ]).start();

  // 🌵 Animate MEXICAN pulse
  useEffect(() => {
    if (isMexican) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.2, duration: 400, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isMexican]);

  // 🎲 Shake to roll (with feedback)
  useEffect(() => {
    if (Platform.OS === "web") return; // skip on web

    let lastShake = 0;
    let sustainedShakeTime = 0;
    const threshold = 2.2; // must exceed this g-force
    const nearThreshold = 1.7; // "almost there" range
    const requiredDuration = 700; // ms of sustained shaking

    const showHint = () => {
      if (!shakeHintVisible) {
        setShakeHintVisible(true);
        Animated.timing(shakeHintOpacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }).start();
      }
    };

    const hideHint = () => {
      if (shakeHintVisible) {
        Animated.timing(shakeHintOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => setShakeHintVisible(false));
      }
    };

    const sub = Accelerometer.addListener(({ x, y, z }) => {
      const magnitude = Math.sqrt(x * x + y * y + z * z);
      const now = Date.now();
      const bothLocked = locked[0] && locked[1];

      // near-threshold feedback
      if (magnitude > nearThreshold && magnitude < threshold) showHint();
      else hideHint();

      // full shake detection
      if (magnitude > threshold) {
        sustainedShakeTime += 100;
        if (
          sustainedShakeTime >= requiredDuration &&
          now - lastShake > 2500 &&
          !roundOver &&
          !rollDisabled &&
          !showPassScreen &&
          !rolling &&
          !bothLocked // ✅ prevents rolling when both dice are locked
        ) {
          Vibration.vibrate(80);
          rollDice();
          lastShake = now;
          sustainedShakeTime = 0;
          hideHint();
        }
      } else {
        sustainedShakeTime = Math.max(0, sustainedShakeTime - 100);
      }
    });

    Accelerometer.setUpdateInterval(100);
    return () => sub.remove();
  }, [
    roundOver,
    rollDisabled,
    showPassScreen,
    rolling,
    locked,
    shakeHintVisible,
    shakeHintOpacity,
  ]);

  const getScore = (a: number, b: number) => {
    const high = Math.max(a, b);
    const low = Math.min(a, b);
    return high * 10 + low;
  };
  const isNonCountingRoll = (a: number, b: number) =>
    a === b || [31, 32].includes(getScore(a, b));

  const rollDice = async () => {
  const bothLocked = locked[0] && locked[1];
  if (
    roundOver ||
    rollCount >= (maxRolls || 3) ||
    rolling ||
    rollDisabled ||
    bothLocked
  )
    return;

    setRolling(true);
    Vibration.vibrate(50);
    playDiceSound();
    animateShake();

    const [lockedA, lockedB] = locked;
    let animDice: [number, number] = [...dice];
    const rollAnim = setInterval(() => {
      animDice = [
        lockedA ? animDice[0] : Math.floor(Math.random() * 6) + 1,
        lockedB ? animDice[1] : Math.floor(Math.random() * 6) + 1,
      ];
      setDice([...animDice]);
    }, 80);

    await new Promise((r) => setTimeout(r, 1000));
    clearInterval(rollAnim);
    resetShake();

    const newDice: [number, number] = [
      lockedA ? animDice[0] : Math.floor(Math.random() * 6) + 1,
      lockedB ? animDice[1] : Math.floor(Math.random() * 6) + 1,
    ];
    setDice(newDice);
    animateDiceBounce();
    Vibration.vibrate(120);

    const score = getScore(newDice[0], newDice[1]);
    const next = (currentPlayer + 1) % players.length;
    const prev = (currentPlayer - 1 + players.length) % players.length;

    // === Handle result types and log everything ===
    let entry = "";
    let countsAsRoll = true; // 👈 Default true, only skip for doubles / 31 / 32

    if (newDice[0] === newDice[1]) {
      // Doubles
      entry = `${players[currentPlayer].name} rolled doubles — Roll again 🎲`;
      countsAsRoll = false;
    } else if (score === 31) {
      // Drink to next player
      entry = `🍺 Drink 1 ${players[next].name} (31) — Roll again 🎲`;
      countsAsRoll = false;
    } else if (score === 32) {
      // Drink to previous player
      entry = `🍺 Drink 1 ${players[prev].name} (32) — Roll again 🎲`;
      countsAsRoll = false;
    } else if (score === 21) {
      // Mexican
      entry = `${players[currentPlayer].name} Rolled 🌵 MEXICAN!`;
      setIsMexican(true);
      setMexicanCount((c) => c + 1);
      setConfettiKey((k) => k + 1);
      setRollDisabled(true);
      Vibration.vibrate(300);
    } else {
      // Normal roll
      entry = `${players[currentPlayer].name} rolled ${score}`;
    }

    // 📜 Add entry to history and trim to 10
    setRollHistory((prev) => {
      const updated = [...prev, { value: entry }];
      const limited = updated.length > 10 ? updated.slice(updated.length - 10) : updated;
      const historyText = limited.map((r) => r.value).join("\n");
      setMessage(historyText);
      return limited;
    });

    // ✅ Only count non-special rolls (including Mexican)
    let newRollCount = rollCount;
    if (countsAsRoll) {
      newRollCount = rollCount + 1;
      setRollCount(newRollCount);
    }
    setRolling(false);
    setTimeout(() => setRolling(false), 200); // tiny delay for smoother UX
    // 🎯 If the current player is the starter, record their max rolls immediately
    if (currentPlayer === roundStarter && maxRolls === null) {
      // Clamp between 1 and 3 (for sanity)
      const finalRolls = Math.min(newRollCount || 1, 3);
    }
};


  const toggleLock = (i: number) => {
    if (dice[0] === 0 && dice[1] === 0) return;
    const newLocked: [boolean, boolean] = [...locked];
    newLocked[i] = !newLocked[i];
    setLocked(newLocked);
  };

  const handleStop = (force = false, forcedScore?: number) => {
    const [a, b] = dice;
    const score = forcedScore ?? getScore(a, b);
    if (!force && isNonCountingRoll(a, b)) {
      setMessage("❌ Can't stop on doubles, 31 or 32!");
      Vibration.vibrate(100);
      return;
    }

    const newScores = [...scores];
    newScores[currentPlayer] = score;
    setScores(newScores);
    if (highestScore === null || score > highestScore) setHighestScore(score);
    if (currentPlayer === roundStarter && maxRolls === null)
      setMaxRolls(Math.min(rollCount + 1, 3));



    const next = (currentPlayer + 1) % players.length;
    if (next === roundStarter) {
      finishRound(newScores);
      return;
    }

    // 🎬 Instead of switching immediately, show “pass phone” screen
    setNextPlayerName(players[next].name);
    setShowPassScreen(true);
  };

  const continueToNextPlayer = () => {
    setShowPassScreen(false);
    const next = (currentPlayer + 1) % players.length;
    setCurrentPlayer(next);
    setDice([0, 0]);
    setLocked([false, false]);
    setRollHistory([]);
    setRollCount(0);
    setIsMexican(false);
    setRollDisabled(false);
    setMessage("");
  };

  const finishRound = (scoresList: number[]) => {
    const results = scoresList.map((s, i) => ({ name: players[i].name, score: s }));
    const losing = results.reduce(
      (h, p) => (!h || p.score > h.score ? p : h),
      null as { name: string; score: number } | null
    );
    setLoser(losing);
    setRoundOver(true);
    setMessage(`${losing?.name} lost this round with ${losing?.score}! 🍺`);
  };

  const restartGame = () => {
  setDice([0, 0]);
  setLocked([false, false]);
  setRollCount(0);
  setHighestScore(null);
  setRoundOver(false);
  setIsMexican(false);
  setMexicanCount(0);
  setLoser(null);
  setMaxRolls(null);
  setRollDisabled(false);
  setShowPassScreen(false);

  // 🧹 Clear roll history & messages for the new round
  setRollHistory([]);
  setMessage("");

  if (loser) {
    const starter = players.findIndex((p) => p.name === loser.name);
    setCurrentPlayer(starter);
    setRoundStarter(starter);
  } else {
    setCurrentPlayer(0);
    setRoundStarter(0);
  }

  setScores(Array(players.length).fill(0));
  
};


  const totalDrinks = 1 + mexicanCount;

  return (
    <View style={[styles.container, { justifyContent: "flex-start", paddingTop: 80 }]}>

      {/* 🧭 Game HUD — hidden when results showing */}
      {!roundOver && (
        <>
          <Text style={{ fontSize: 28, color: "#4CAF50", fontWeight: "bold", marginBottom: 10 }}>
            🎲 {players[currentPlayer].name}'s Turn
          </Text>

          <Text style={{ color: "#ccc", marginBottom: 6 }}>
            Roll: {rollCount}/{maxRolls || 3}
          </Text>
          <Text style={{ color: "#999", marginBottom: 20 }}>
            {highestScore ? `Highest to beat: ${highestScore}` : ""}
          </Text>

          {isMexican && (
            <>
              <Animated.View
                style={{
                  position: "absolute",
                  top: 170,
                  left: 0,
                  right: 0,
                  alignItems: "center",
                  transform: [{ scale: pulseAnim }],
                }}
              >
                <Text
                  style={{
                    fontSize: 56,
                    color: "#FFD700",
                    fontWeight: "900",
                    textShadowColor: "rgba(0,0,0,0.6)",
                    textShadowOffset: { width: 2, height: 3 },
                    textShadowRadius: 4,
                  }}
                >
                  🌵 MEXICAN!
                </Text>

                
              </Animated.View>
              <ConfettiCannon key={confettiKey} count={80} origin={{ x: 200, y: 0 }} fadeOut />
            </>
          )}

          {/* 🎲 Dice UI */}
          {!isMexican && (
            <Animated.View
              style={{
                flexDirection: "row",
                gap: 20,
                marginBottom: 20,
                transform: [
                  { scale: diceScale },
                  { translateX: diceShake.x },
                  { translateY: diceShake.y },
                ],
              }}
            >
              {dice.map((d, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => toggleLock(i)}
                  style={{
                    width: 70,
                    height: 70,
                    borderRadius: 10,
                    backgroundColor: locked[i] ? "#555" : "#2c2c2c",
                    justifyContent: "center",
                    alignItems: "center",
                    borderWidth: 2,
                    borderColor: locked[i] ? "#FFD700" : "#4CAF50",
                  }}
                >
                  <Text style={{ color: "#fff", fontSize: 28, fontWeight: "bold" }}>{d}</Text>
                </TouchableOpacity>
              ))}
            </Animated.View>
          )}
        </>
      )}

      {/* 🎯 Results Screen */}
      {roundOver ? (
        <View style={{ alignItems: "center", marginTop: 30 }}>
          <Text
            style={{
              color: "#FFD700",
              fontSize: 24,
              textAlign: "center",
              fontWeight: "bold",
              marginBottom: 10,
            }}
            
          >
            🎯 {loser?.name} lost this round with {loser?.score}!
          </Text>
          <Text
            style={{
              color: "#FFD700",
              fontSize: 18,
              textAlign: "center",
              fontWeight: "600",
              marginBottom: 8,
            }}
          >
            🌵 {mexicanCount} MEXICAN{mexicanCount === 1 ? "" : "s"} rolled!
          </Text>

          {scores.map((s, i) => (
            <Text key={i} style={{ color: "#ccc", fontSize: 16, marginVertical: 2 }}>
              {players[i].name}: {s === 21 ? "Rolled 🌵 MEXICAN" : s || "--"}
            </Text>
          ))}

          <Text style={{ color: "#ccc", fontSize: 18, textAlign: "center", marginTop: 20 }}>
            🍺 Have {totalDrinks} drink{totalDrinks === 1 ? "" : "s"} {loser?.name} — your turn next!
          </Text>

          <TouchableOpacity
            onPress={restartGame}
            style={[styles.addBtn, { backgroundColor: "#FFD700", marginTop: 15 }]}
          >
            <Text style={[styles.addText, { color: "#222" }]}>🔄 Start Next Round</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* 🎲 Roll / Stop Buttons stacked at bottom */}
{!roundOver && !showPassScreen && (
  <View
    style={{
      position: "absolute",
      bottom: 40,
      left: 0,
      right: 0,
      flexDirection: "column", // 👈 stack vertically
      justifyContent: "center",
      alignItems: "center",
      gap: 12, // space between buttons
      paddingHorizontal: 20,
    }}
  >
    {/* 🎲 Roll Button */}
    <TouchableOpacity
      onPress={rollDice}
      disabled={
        rolling ||
        rollDisabled ||
        rollCount >= (maxRolls || 3) ||
        (locked[0] && locked[1])
      }
      style={[
        styles.addBtn,
        {
          width: "100%",
          opacity:
            rolling ||
            rollDisabled ||
            rollCount >= (maxRolls || 3) ||
            (locked[0] && locked[1])
              ? 0.5
              : 1,
          backgroundColor: rollDisabled ? "#555" : styles.addBtn.backgroundColor,
        },
      ]}
    >
      <Text style={styles.addText}>
        {locked[0] && locked[1]
          ? "🔒 Both Locked"
          : rolling
          ? "🎲 Rolling..."
          : rollDisabled
          ? "🌵 Mexican Rolled"
          : "🎲 Roll"}
      </Text>
    </TouchableOpacity>

    {/* ⏹ Stop Button */}
    <TouchableOpacity
      onPress={() => handleStop()}
      disabled={rolling || isNonCountingRoll(dice[0], dice[1]) || dice[0] === 0}
      style={[
        styles.continueBtn,
        {
          width: "100%",
          opacity:
            rolling ||
            isNonCountingRoll(dice[0], dice[1]) ||
            dice[0] === 0
              ? 0.5
              : 1,
        },
      ]}
    >
      <Text style={styles.continueText}>
        {rolling
          ? "⏳ Wait..."
          : isNonCountingRoll(dice[0], dice[1])
          ? "🚫 Can't Stop"
          : "⏹ Stop"}
      </Text>
    </TouchableOpacity>
  </View>
)}

        </>
      )}

      {/* 💬 Message (only during active play) */}
      {!roundOver && (
        <View style={{ marginTop: 30, alignItems: "center" }}>
          <Text
            style={{
              color: isMexican ? "#FFD700" : "#4CAF50",
              fontSize: isMexican ? 26 : 18,
              textAlign: "center",
              fontWeight: "bold",
              paddingHorizontal: 20,
              textShadowColor: "rgba(0,0,0,0.4)",
              textShadowOffset: { width: 2, height: 2 },
              textShadowRadius: 3,
            }}
          >
            {message}
          </Text>
        </View>
      )}

      {/* 🖐️ Pass-the-phone overlay */}
      {showPassScreen && (
        <TouchableOpacity
          activeOpacity={1}
          onPress={continueToNextPlayer}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.9)",
            justifyContent: "center",
            alignItems: "center",
            padding: 30,
          }}
        >
          <Text style={{ fontSize: 28, color: "#FFD700", fontWeight: "bold", textAlign: "center" }}>
            📱 Pass the phone to {nextPlayerName}
          </Text>
          <Text style={{ fontSize: 18, color: "#ccc", marginTop: 15 }}>Tap to continue...</Text>
        </TouchableOpacity>
      )}

      {/* 🔔 Shake feedback */}
      {shakeHintVisible && (
        <Animated.View
          style={{
            position: "absolute",
            bottom: 120,
            left: 0,
            right: 0,
            alignItems: "center",
            opacity: shakeHintOpacity,
            transform: [
              {
                scale: shakeHintOpacity.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.9, 1],
                }),
              },
            ],
          }}
        >
          <Text
            style={{
              fontSize: 22,
              color: "#FFD700",
              fontWeight: "bold",
              textShadowColor: "rgba(0,0,0,0.6)",
              textShadowOffset: { width: 1, height: 2 },
              textShadowRadius: 3,
            }}
          >
            💪 Shake harder to roll!
          </Text>
        </Animated.View>
      )}
    </View>
  );
}