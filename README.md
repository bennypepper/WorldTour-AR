# WorldTour AR: World Landmarks 🌍✨
> **"Scan. Explore. Discover the World."**

[![Platform](https://img.shields.io/badge/Platform-Android-green.svg)](#)
[![Engine](https://img.shields.io/badge/Unity-2022.3%20LTS-blue.svg)](#)
[![RenderPipeline](https://img.shields.io/badge/URP-Universal%20Render%20Pipeline-orange.svg)](#)
[![ARSDK](https://img.shields.io/badge/AR--SDK-Vuforia%20Engine-red.svg)](#)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**WorldTour AR** is an interactive mobile Augmented Reality (AR) application designed to introduce and educate users about 16 of the most famous historical landmarks around the globe. The app brings scaled 3D models into the real world through image tracking technology, complete with contextual educational info cards and interactive trivia quizzes.

This project was developed as a final project for the **Extended Reality Design** course, Informatics Engineering Department, Ma Chung University.

---

## 🚀 Key Features

- **16 Interactive 3D Landmarks:** Features mobile-optimized (low-poly, high-performance) 3D models of iconic world landmarks.
- **Interactive Info Cards:** Displays comprehensive details such as Name, Country, Location, Year Built, Historical Description, and Fun Facts.
- **Educational Trivia Quizzes:** Each landmark features a quiz to test the user's knowledge after exploring.
- **Learning Progress Tracker:** Locally saves exploration progress using Unity's `PlayerPrefs`, tracking scanned landmarks and showing a completion percentage slider.

---

## 📁 Repository Structure

The repository is organized as follows:

```
WorldTour-AR/
├── .gitignore                # Git ignore rules for Unity cache and builds
├── LICENSE                   # MIT License
├── README.md                 # Project documentation (this file)
├── PRD_WorldTour_AR.md       # Product Requirement Document (in Indonesian)
│
├── unity-project/            # Unity 2022.3 LTS Project Source
│   ├── Assets/               # Scripts, Scenes, Prefabs, Materials, etc.
│   ├── Packages/             # Unity Package Manager Manifests
│   └── ProjectSettings/      # Unity Project Configurations
│
├── design-assets/            # Promotional and Design Assets
│   ├── booklet-posters/      # Guide booklet & promotional posters (PDF/PNG)
│   ├── ui-mockups/           # UI/UX design mockups
│   └── markers/              # 16 Vuforia Image Targets (for printing or scanning)
│
└── media-audio/              # Sound effects and atmospheric background music
```

---

## ⚙️ Technical Specifications

| Component | Specification |
|---|---|
| **Game Engine** | Unity 2022.3 LTS |
| **Render Pipeline** | Universal Render Pipeline (URP) |
| **AR SDK** | Vuforia Engine 10.x |
| **Scripting Backend** | IL2CPP (ARM64) |
| **Target OS** | Android 8.0 (Oreo / API Level 26) or higher |
| **Graphics Limits** | Max 3,000–5,000 tris per landmark (ASTC Compressed textures) |

---

## 📲 Download & Try the App

To try the app on your Android device:
1. Go to the **[GitHub Releases](../../releases)** section on the right side of this repository.
2. Download the **`WorldTour AR.apk`** file.
3. Install the APK on your Android smartphone (enable installation from unknown sources if prompted).
4. Open the **`design-assets/markers/`** folder on your computer or print them out.
5. Launch the app, enter AR mode, and scan any of the 16 markers to spawn the 3D landmark!

---

## 🛠️ Development & Setup Guide

If you wish to open the project in Unity and build upon it:

1. **Prerequisites:**
   - Install Unity Hub.
   - Install **Unity Editor 2022.3 LTS** with *Android Build Support*, *OpenJDK*, and *Android SDK & NDK Tools*.
2. **Clone the Repository:**
   ```bash
   git clone https://github.com/bennypepper/WorldTour-AR.git
   ```
3. **Open Project:**
   - Open Unity Hub.
   - Click **Add** -> **Add project from disk**.
   - Select the **`unity-project`** folder inside the cloned repository.
   - Unity will automatically regenerate the `Library` folder on the first launch (this may take a few minutes).

---

## 📝 License & Documentation
* **MIT License:** Distributed under the MIT License. See [LICENSE](LICENSE) for more details.
* **Product Requirement Document (PRD):** Refer to [PRD_WorldTour_AR.md](PRD_WorldTour_AR.md) (in Indonesian) for game mechanics, database tables, and trivia question lists.
* **Booklet & Posters:** Access the booklets and posters in [design-assets/booklet-posters/](design-assets/booklet-posters/).
