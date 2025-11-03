# 🎲 Mexican Dice Game

A fun mobile party game built with **Expo + React Native**, featuring dice rolls, shake-to-roll mechanics, and multiplayer turns.  
Made with ❤️ by **ChonkyVibes**.

---

## 🧩 Features

- 🎲 Realistic dice animation and sound  
- 📱 Shake your device to roll  
- 🌵 “Mexican” special roll with confetti animation  
- 👥 Multiplayer turn tracking and pass-the-phone system  
- 💬 Dynamic history log of recent rolls  
- 🔒 Dice locking system  
- 🪅 Animated “Mexican!” pulse effect  
- ⚡ Built with Expo SDK 51 and Expo Router

---

## ⚙️ Prerequisites

Before starting, ensure you have the following installed:

| Tool | Description | Install |
|------|--------------|----------|
| **Node.js ≥ 18** | JavaScript runtime | [nodejs.org](https://nodejs.org/) |
| **Git** | Version control | [git-scm.com](https://git-scm.com/) |
| **VS Code** | Recommended editor | [code.visualstudio.com](https://code.visualstudio.com/) |
| **Expo Go (on your phone)** | Test app via QR code | [Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent) / [App Store](https://apps.apple.com/app/expo-go/id982107779) |

---

## 🛠️ Installation

Clone the repo and install dependencies:

```bash
git clone https://github.com/<your-username>/mexican-dice.git
cd mexican-dice
npm install
This will install all required Expo/React Native modules, including:

expo

expo-router

expo-av

expo-sensors

react-native

react-native-confetti-cannon

If any dependency errors occur, fix them with:

bash
Copy code
npx expo install <package-name>
🚀 Run the App
To start the development server:

bash
Copy code
npx expo start -c
This will open the Metro Bundler in your terminal or browser.

▶ Run options
Option	Action
Press a	Launch Android emulator
Press w	Open in web browser
Scan QR code	Open with Expo Go app on your phone

-c clears the Metro cache — useful if you’ve recently changed assets or dependencies.

📦 Build the APK (EAS Build)
First, install EAS CLI (Expo Application Services):

bash
Copy code
npm install -g eas-cli
Login to your Expo account:

bash
Copy code
eas login
If it’s your first time using EAS in this project, initialize it:

bash
Copy code
eas build:configure
Then build a preview APK for Android:

bash
Copy code
eas build -p android --profile preview
After completion, you’ll get a download link or it will appear in your Expo dashboard.

🧱 Project Structure
bash
Copy code
mexican-dice/
├── app/
│   ├── _layout.tsx          # App router layout
│   ├── index.tsx            # Title screen
│   ├── add-players.tsx      # Player setup
│   └── game.tsx             # Main game logic
├── assets/
│   ├── sounds/dice-roll.wav # Dice roll sound effect
│   └── icons/…              # Game icons and art
├── src/
│   └── styles/globalStyles.ts # Shared styles
└── package.json
💡 Common Issues
Problem	Solution
this._nativeModule.addListener is not a function	Run npx expo install expo-sensors
Platform is not defined	Add import { Platform } from 'react-native'
return outside of function	Remove extra } before a component’s return
Sound not working	Ensure expo-av is installed and imported
Expo stuck or broken	Run npx expo start -c to clear cache

🧃 Developer Commands
Command	Description
npx expo start -c	Run in dev mode (clear cache)
npx expo start --clear	Clear and restart bundler
npx expo install <module>	Install missing Expo dependency
npm run lint	Check for syntax issues (if ESLint setup)
npx expo-doctor	Diagnose common config issues
eas build -p android --profile preview	Build preview APK

🧑‍💻 Author
ChonkyVibes
💬 GitHub Profile
🌐 Building fun games, home servers, and chaos.

🪄 License
This project is licensed under the MIT License — feel free to fork, remix, and play.

🥂 Enjoy rolling the dice!
“Drink responsibly, and don’t blame the dice.”