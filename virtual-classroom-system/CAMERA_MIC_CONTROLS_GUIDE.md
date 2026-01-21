# Camera & Microphone Controls - Complete Guide

## 🎥🎤 Toggle Controls for Teachers and Students

Both teachers and students can now turn their camera and microphone on/off during live classes.

---

## ✅ Features Implemented

### **For Teachers (LiveClass):**
- ✅ Camera toggle (on/off)
- ✅ Microphone toggle (on/off)
- ✅ Visual indicators (blue when on, red when off)
- ✅ Icon changes based on state
- ✅ End class button

### **For Students (JoinLiveClass):**
- ✅ Camera toggle (on/off)
- ✅ Microphone toggle (on/off)
- ✅ Visual indicators (blue when on, red when off)
- ✅ Icon changes based on state
- ✅ Leave class button

---

## 🎨 UI Design

### **Button States:**

**Camera On:**
```
[📹 Camera On]  (Blue button)
```

**Camera Off:**
```
[📹 Camera Off]  (Red button)
```

**Microphone On:**
```
[🎤 Mic On]  (Blue button)
```

**Microphone Off:**
```
[🎤 Mic Off]  (Red button)
```

---

## 🎯 How It Works

### **For Teachers:**

**Controls Location:**
- Below the video feed
- Above class information
- Easy to access during lecture

**Functionality:**
```javascript
const toggleVideo = () => {
  if (stream) {
    const videoTrack = stream.getVideoTracks()[0];
    videoTrack.enabled = !videoTrack.enabled;
    setVideoEnabled(videoTrack.enabled);
  }
};

const toggleAudio = () => {
  if (stream) {
    const audioTrack = stream.getAudioTracks()[0];
    audioTrack.enabled = !audioTrack.enabled;
    setAudioEnabled(audioTrack.enabled);
  }
};
```

**What Happens:**
1. Click "Camera On" → Camera turns off → Button changes to red "Camera Off"
2. Click "Camera Off" → Camera turns on → Button changes to blue "Camera On"
3. Same for microphone

---

### **For Students:**

**Controls Location:**
- Below the AI attendance camera
- Above class information
- Easy to access during class

**Functionality:**
- Same toggle mechanism as teacher
- Controls their own camera/mic
- For AI attendance and participation

---

## 📊 Visual Layout

### **Teacher View:**

```
┌─────────────────────────────────────────────────────┐
│  OOAD Class - Live Class    🟢 LIVE    👥 15  [End] │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌───────────────────────────────────────────────┐ │
│  │                                               │ │
│  │         Teacher's Video Feed                  │ │
│  │                                               │ │
│  └───────────────────────────────────────────────┘ │
│                                                     │
│  [📹 Camera On] [🎤 Mic On] [📞 End Call]          │
│                                                     │
│  Class Info: OOAD | Subject: Software Engineering  │
└─────────────────────────────────────────────────────┘
```

### **Student View:**

```
┌─────────────────────────────────────────────────────┐
│  OOAD Class - Live Class    🟢 LIVE       [Leave]   │
├─────────────────────────────────────────────────────┤
│                                                     │
│  Teacher's Video Stream (watching)                  │
│  ┌───────────────────────────────────────────────┐ │
│  │         [Teacher Video]                       │ │
│  └───────────────────────────────────────────────┘ │
│                                                     │
│  AI Attendance System                               │
│  ┌───────────────────────────────────────────────┐ │
│  │         [Your Face Camera]        [✓Verified] │ │
│  └───────────────────────────────────────────────┘ │
│  ✓ Your attendance has been marked automatically    │
│                                                     │
│  [📹 Camera On] [🎤 Mic On]                         │
│                                                     │
│  About This Class: OOAD | Teacher: Dr. Smith       │
└─────────────────────────────────────────────────────┘
```

---

## 🔄 Toggle Flow

### **Camera Toggle:**

```
Initial State: Camera ON (Blue)
    ↓
User Clicks Button
    ↓
videoTrack.enabled = false
    ↓
Camera Turns OFF
    ↓
Button Changes to Red "Camera Off"
    ↓
User Clicks Again
    ↓
videoTrack.enabled = true
    ↓
Camera Turns ON
    ↓
Button Changes to Blue "Camera On"
```

### **Microphone Toggle:**

```
Initial State: Mic ON (Blue)
    ↓
User Clicks Button
    ↓
audioTrack.enabled = false
    ↓
Microphone Mutes
    ↓
Button Changes to Red "Mic Off"
    ↓
User Clicks Again
    ↓
audioTrack.enabled = true
    ↓
Microphone Unmutes
    ↓
Button Changes to Blue "Mic On"
```

---

## 🎯 Use Cases

### **Teacher Use Cases:**

1. **Pause for Question:**
   - Turn off mic while students discuss
   - Turn back on to answer

2. **Private Moment:**
   - Turn off camera temporarily
   - Turn back on when ready

3. **Technical Issues:**
   - Toggle to reset connection
   - Check if working

4. **Break Time:**
   - Turn off both during break
   - Turn on when resuming

### **Student Use Cases:**

1. **Ask Question:**
   - Turn on mic to speak
   - Turn off when done

2. **Background Noise:**
   - Mute mic if noisy environment
   - Unmute when needed

3. **Privacy:**
   - Turn off camera if needed
   - Keep on for attendance

4. **Participation:**
   - Unmute to participate
   - Mute when listening

---

## 📋 Button Specifications

### **Camera Button:**

**When ON:**
- Background: `bg-blue-600`
- Hover: `hover:bg-blue-700`
- Icon: `Video` (camera icon)
- Text: "Camera On"

**When OFF:**
- Background: `bg-red-600`
- Hover: `hover:bg-red-700`
- Icon: `VideoOff` (camera with slash)
- Text: "Camera Off"

### **Microphone Button:**

**When ON:**
- Background: `bg-blue-600`
- Hover: `hover:bg-blue-700`
- Icon: `Mic` (microphone icon)
- Text: "Mic On"

**When OFF:**
- Background: `bg-red-600`
- Hover: `hover:bg-red-700`
- Icon: `MicOff` (microphone with slash)
- Text: "Mic Off"

---

## 🔧 Technical Details

### **State Management:**

```javascript
const [stream, setStream] = useState(null);
const [videoEnabled, setVideoEnabled] = useState(true);
const [audioEnabled, setAudioEnabled] = useState(true);
```

### **Media Stream:**

```javascript
const mediaStream = await navigator.mediaDevices.getUserMedia({ 
  video: true, 
  audio: true 
});
setStream(mediaStream);
```

### **Toggle Functions:**

```javascript
// Toggle video track
const toggleVideo = () => {
  if (stream) {
    const videoTrack = stream.getVideoTracks()[0];
    videoTrack.enabled = !videoTrack.enabled;
    setVideoEnabled(videoTrack.enabled);
  }
};

// Toggle audio track
const toggleAudio = () => {
  if (stream) {
    const audioTrack = stream.getAudioTracks()[0];
    audioTrack.enabled = !audioTrack.enabled;
    setAudioEnabled(audioTrack.enabled);
  }
};
```

---

## ✨ Key Features

### **Instant Toggle:**
- ✅ No delay
- ✅ Immediate effect
- ✅ Visual feedback

### **Independent Controls:**
- ✅ Camera and mic separate
- ✅ Can toggle individually
- ✅ Don't affect each other

### **State Persistence:**
- ✅ Remembers state during session
- ✅ Visual indicator always accurate
- ✅ Resets on page reload

### **User Friendly:**
- ✅ Clear labels
- ✅ Color coding (blue/red)
- ✅ Icon changes
- ✅ Easy to understand

---

## 🎓 Usage Instructions

### **For Teachers:**

1. **Start Live Class:**
   - Camera and mic are ON by default
   - Blue buttons visible

2. **Toggle Camera:**
   - Click "Camera On" to turn off
   - Click "Camera Off" to turn on

3. **Toggle Microphone:**
   - Click "Mic On" to mute
   - Click "Mic Off" to unmute

4. **During Lecture:**
   - Use as needed
   - Students can still see/hear when on

5. **End Class:**
   - Click "End Call" button
   - Everything stops automatically

### **For Students:**

1. **Join Live Class:**
   - Camera and mic are ON by default
   - Blue buttons visible below your camera

2. **Toggle Camera:**
   - Click "Camera On" to turn off
   - Click "Camera Off" to turn on
   - Note: May affect AI attendance

3. **Toggle Microphone:**
   - Click "Mic On" to mute
   - Click "Mic Off" to unmute

4. **During Class:**
   - Keep camera on for attendance
   - Mute mic when not speaking

5. **Leave Class:**
   - Click "Leave" button
   - Everything stops automatically

---

## ⚠️ Important Notes

### **For AI Attendance:**
- Students should keep camera ON
- Face detection requires visible face
- Turning camera off may affect attendance marking

### **For Privacy:**
- Both teacher and student have full control
- Can turn off anytime
- No one else can control your camera/mic

### **For Performance:**
- Toggling doesn't restart stream
- Just enables/disables tracks
- Very efficient

---

## 📊 Summary

### **Both Teacher and Student Can:**

✅ **Toggle Camera** - Turn video on/off
✅ **Toggle Microphone** - Mute/unmute audio
✅ **See Visual Feedback** - Blue (on) / Red (off)
✅ **Control Independently** - Camera and mic separate
✅ **Use Anytime** - During entire live session

### **Button Colors:**

- 🔵 **Blue** - Device is ON
- 🔴 **Red** - Device is OFF

### **Icons:**

- 📹 **Video** - Camera on
- 📹 **VideoOff** - Camera off
- 🎤 **Mic** - Microphone on
- 🎤 **MicOff** - Microphone off

---

**Teachers and students now have full control over their camera and microphone during live classes!** 🎉

**Toggle on/off anytime with clear visual feedback!** 🎥🎤
