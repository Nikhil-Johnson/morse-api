const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

/* Morse Map */
const morseMap = {
  "A": ".-", "B": "-...", "C": "-.-.", "D": "-..", "E": ".", "F": "..-.",
  "G": "--.", "H": "....", "I": "..", "J": ".---", "K": "-.-", "L": ".-..",
  "M": "--", "N": "-.", "O": "---", "P": ".--.", "Q": "--.-", "R": ".-.",
  "S": "...", "T": "-", "U": "..-", "V": "...-", "W": ".--", "X": "-..-",
  "Y": "-.--", "Z": "--..",
  "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-",
  "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
  " ": "/"
};

const reverseMorseMap = {};
for (let key in morseMap) {
  reverseMorseMap[morseMap[key]] = key;
}

/* Utils */
function isMorse(input) {
  return /^[.\-\/\s]+$/.test(input);
}

/* Routes */
app.get("/", (req, res) => {
  res.json({ status: "Morse Code API running" });
});

/* Text → Morse */
app.post("/api/to-morse", (req, res) => {
  const { text } = req.body;

  if (!text) return res.status(400).json({ error: "Text is required" });

  let result = "";

  for (let ch of text.toUpperCase()) {
    if (!morseMap[ch]) {
      return res.status(400).json({ error: `Unsupported character: ${ch}` });
    }
    result += morseMap[ch] + " ";
  }

  res.json({
    input: text,
    output: result.trim()
  });
});

/* Morse → Text */
app.post("/api/to-text", (req, res) => {
  const { morse } = req.body;

  if (!morse) return res.status(400).json({ error: "Morse code is required" });

  const parts = morse.split(" ");
  let result = "";

  for (let code of parts) {
    if (!reverseMorseMap[code]) {
      return res.status(400).json({ error: `Invalid morse code: ${code}` });
    }
    result += reverseMorseMap[code];
  }

  res.json({
    input: morse,
    output: result
  });
});

/* Auto detect */
app.post("/api/auto", (req, res) => {
  const { input } = req.body;

  if (!input) return res.status(400).json({ error: "Input is required" });

  if (isMorse(input)) {
    // Morse → Text
    const parts = input.split(" ");
    let result = "";

    for (let code of parts) {
      if (!reverseMorseMap[code]) {
        return res.status(400).json({ error: `Invalid morse code: ${code}` });
      }
      result += reverseMorseMap[code];
    }

    return res.json({
      detected: "morse",
      output: result
    });
  } else {
    // Text → Morse
    let result = "";

    for (let ch of input.toUpperCase()) {
      if (!morseMap[ch]) {
        return res.status(400).json({ error: `Unsupported character: ${ch}` });
      }
      result += morseMap[ch] + " ";
    }

    return res.json({
      detected: "text",
      output: result.trim()
    });
  }
});

/* Start server */
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
