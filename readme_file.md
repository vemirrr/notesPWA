# 📝 Notes PWA

A minimalist, iOS-inspired note-taking Progressive Web App with offline support and gesture-based navigation.

![Notes App Screenshot](https://via.placeholder.com/800x400/000000/007AFF?text=Add+Your+Screenshot+Here)

## Features

- **📁 Folder Organization** - Organize your notes into custom folders
- **🔍 Smart Search** - Search through folders and notes instantly
- **📱 Mobile-First Design** - iOS-inspired interface with smooth animations
- **👆 Gesture Navigation** - Swipe right to go back, swipe left to delete
- **💾 Auto-Save** - Notes are automatically saved as you type
- **📴 Offline Support** - Works without an internet connection
- **📲 Installable** - Add to home screen for a native app experience
- **🎨 Dark Theme** - Easy on the eyes with a sleek dark interface

## 🚀 Live Demo

[View Live Demo](https://yourusername.github.io/notes-pwa/) ← *Update this with your actual GitHub Pages link*

## 📱 Installation

### As a Web App
1. Visit the live demo link
2. On iOS: Tap Share → Add to Home Screen
3. On Android: Tap menu → Install app

## 🛠️ Technologies Used

- **HTML5** - Semantic markup
- **CSS3** - Custom properties, flexbox, grid, animations
- **JavaScript (ES6+)** - Vanilla JS with modern features
- **Service Workers** - Offline functionality and caching
- **Web App Manifest** - PWA configuration
- **LocalStorage API** - Data persistence

### Key Features Implementation

**Gesture Navigation**: Touch event handlers detect horizontal swipes for intuitive back navigation

**Auto-Save**: Debounced input handler saves notes 500ms after typing stops

**Offline Support**: Service worker caches app shell and serves content when offline

**Swipe-to-Delete**: Touch gestures reveal delete buttons for folders and notes

- Inspired by iOS Notes app design
- Icons and emoji from system fonts
- Built as a learning project for Progressive Web Apps