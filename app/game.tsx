import { useLocalSearchParams } from "expo-router";
import { Accelerometer } from "expo-sensors";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Text,
  TouchableOpacity,
  Vibration,
  View,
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
  const [loser, setLoser] = useState<{ name: string; score: number } | null>(
    null
  );
  const [mexicanCount, setMexicanCount] = useState(0);
  const [rolling, setRolling] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;

  const diceScale = useRef(new Animated.Value(1)).current;

  const diceShake = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;

  const animateShake = () => {
    const shakeSequence = Animated.sequence(
      Array.from({ length: 8 }).map(() =>
        Animated.timing(diceShake, {
          toValue: {
            x: (Math.random() - 0.5) * 10,
            y: (Math.random() - 0.5) * 10,
          },
          duration: 60,
          useNativeDriver: true,
        })
      )
    );
    Animated.loop(shakeSequence, { iterations: 1 }).start();
  };

  const resetShake = () => {
    Animated.timing(diceShake, {
      toValue: { x: 0, y: 0 },
      duration: 150,
      useNativeDriver: true,
    }).start();
  };


  const animateDiceBounce = () => {
    Animated.sequence([
      Animated.timing(diceScale, {
        toValue: 1.2,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(diceScale, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // 🌵 Animate MEXICAN!
  useEffect(() => {
    if (isMexican) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isMexican]);

  // 🎲 Shake to roll
  useEffect(() => {
    let lastShake = 0;
    const subscription = Accelerometer.addListener(({ x, y, z }) => {
      const magnitude = Math.sqrt(x * x + y * y + z * z);
      if (magnitude > 1.8) {
        const now = Date.now();
        if (now - lastShake > 1500 && !roundOver) {
          rollDice();
          lastShake = now;
        }
      }
    });
    Accelerometer.setUpdateInterval(200);
    return () => subscription.remove();
  }, [dice, locked, roundOver, rollCount, maxRolls]);

  const getScore = (a: number, b: number) => {
    const high = Math.max(a, b);
    const low = Math.min(a, b);
    return high * 10 + low;
  };

  const isNonCountingRoll = (a: number, b: number) => {
    const score = getScore(a, b);
    return a === b || score === 31 || score === 32;
  };

  const rollDice = async () => {
    if (roundOver || rollCount >= (maxRolls || 3) || rolling) return;
    setRolling(true);

    Vibration.vibrate(50);
    animateShake(); // 👈 start shaking motion

    const [lockedA, lockedB] = locked;
    let animDice: [number, number] = [...dice];

    // 🔁 Animate random dice flashes
    const rollAnim = setInterval(() => {
      animDice = [
        lockedA ? animDice[0] : Math.floor(Math.random() * 6) + 1,
        lockedB ? animDice[1] : Math.floor(Math.random() * 6) + 1,
      ];
      setDice([...animDice]);
    }, 80);

    // Wait 1 second to simulate rolling duration
    await new Promise((r) => setTimeout(r, 1000));
    clearInterval(rollAnim);
    resetShake();

    // 🎯 Final dice result
    const newDice: [number, number] = [
      lockedA ? animDice[0] : Math.floor(Math.random() * 6) + 1,
      lockedB ? animDice[1] : Math.floor(Math.random() * 6) + 1,
    ];

    setDice(newDice);
    animateDiceBounce(); // 👈 add bounce “thud”
    Vibration.vibrate(120);

    const score = getScore(newDice[0], newDice[1]);
    const nextPlayer = (currentPlayer + 1) % players.length;
    const prevPlayer = (currentPlayer - 1 + players.length) % players.length;

    // Handle special rolls
    if (newDice[0] === newDice[1]) {
      setMessage(`${players[currentPlayer].name} rolled doubles — Roll again 🎲`);
    } else if (score === 31) {
      setMessage(`🍺 Drink 1 ${players[nextPlayer].name} (31)`);
    } else if (score === 32) {
      setMessage(`🍺 Drink 1 ${players[prevPlayer].name} (32)`);
    } else {
      if (score === 21) {
        setIsMexican(true);
        setMexicanCount((prev) => prev + 1);
        setMessage(`${players[currentPlayer].name} 🌵 MEXICAN!`);
        setConfettiKey((k) => k + 1);
        Vibration.vibrate(300);
      } else {
        setMessage(`${players[currentPlayer].name} rolled ${score}`);
      }
      setRollCount((prev) => prev + 1);
    }

    setRolling(false);
  };

  const toggleLock = (index: number) => {
    if (dice[0] === 0 && dice[1] === 0) return;
    const newLocked: [boolean, boolean] = [...locked];
    newLocked[index] = !newLocked[index];
    setLocked(newLocked);
  };

  const handleStop = (force = false, forceScore?: number) => {
    const [a, b] = dice;
    const score = forceScore ?? getScore(a, b);

    if (!force && isNonCountingRoll(a, b)) {
      setMessage("❌ Can't stop on doubles, 31 or 32!");
      Vibration.vibrate(100);
      return;
    }

    const newScores = [...scores];
    newScores[currentPlayer] = score;
    setScores(newScores);

    if (highestScore === null || score > highestScore) setHighestScore(score);

    // Starter sets roll limit
    if (currentPlayer === roundStarter && maxRolls === null) {
      setMaxRolls(Math.min(rollCount, 3));
    }

    // Next player
    const nextPlayer = (currentPlayer + 1) % players.length;

    // If next is starter, round ends
    if (nextPlayer === roundStarter) {
      finishRound(newScores);
      return;
    }

    // Continue game
    setCurrentPlayer(nextPlayer);
    setDice([0, 0]);
    setLocked([false, false]);
    setRollCount(0);
    setIsMexican(false);
    setMessage("");
  };

  const finishRound = (scoresList: number[]) => {
    const validScores = scoresList.map((score, i) => ({
      name: players[i].name,
      score,
    }));

    // Highest score loses
    const losingPlayer = validScores.reduce((highest, p) => {
      if (!highest || p.score > highest.score) return p;
      return highest;
    }, null as { name: string; score: number } | null);

    setLoser(losingPlayer);
    setRoundOver(true);
    setMessage(
      `${losingPlayer?.name} lost this round with ${losingPlayer?.score}! 🍺`
    );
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

    if (loser) {
      const newStarter = players.findIndex((p) => p.name === loser.name);
      setCurrentPlayer(newStarter);
      setRoundStarter(newStarter);
    } else {
      setCurrentPlayer(0);
      setRoundStarter(0);
    }

    setScores(Array(players.length).fill(0));
    setMessage("");
  };

  const totalDrinks = 1 + mexicanCount;

  return (
    <View style={[styles.container, { justifyContent: "flex-start", paddingTop: 80 }]}>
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

      {/* Dice */}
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

      {/* Buttons */}
      {!roundOver ? (
        <>
          <TouchableOpacity
            onPress={rollDice}
            disabled={rollCount >= (maxRolls || 3)}
            style={[styles.addBtn, { opacity: rollCount >= (maxRolls || 3) ? 0.5 : 1 }]}
          >
            <Text style={styles.addText}>🎲 Roll</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleStop()}
            disabled={isNonCountingRoll(dice[0], dice[1]) || dice[0] === 0}
            style={[
              styles.continueBtn,
              { opacity: isNonCountingRoll(dice[0], dice[1]) || dice[0] === 0 ? 0.5 : 1 },
            ]}
          >
            <Text style={styles.continueText}>
              {isNonCountingRoll(dice[0], dice[1]) ? "🚫 Can't Stop" : "⏹ Stop"}
            </Text>
          </TouchableOpacity>
        </>
      ) : (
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

          {/* Scores */}
          {scores.map((s, i) => (
            <Text key={i} style={{ color: "#ccc", fontSize: 16, marginVertical: 2 }}>
              {players[i].name}: {s === 21 ? "🌵 MEXICAN" : s || "--"}
            </Text>
          ))}

          <Text style={{ color: "#ccc", fontSize: 18, textAlign: "center", marginTop: 20 }}>
            🍺 Have {totalDrinks} drink{totalDrinks === 1 ? "" : "s"} — your turn next!
          </Text>

          <TouchableOpacity
            onPress={restartGame}
            style={[styles.addBtn, { backgroundColor: "#FFD700", marginTop: 15 }]}
          >
            <Text style={[styles.addText, { color: "#222" }]}>🔄 Start Next Round</Text>
          </TouchableOpacity>
        </View>
      )}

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
    </View>
  );
}
