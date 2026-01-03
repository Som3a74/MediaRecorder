# Screen Recorder with Download - README

## Overview

This project demonstrates how to record your screen (or browser tab) using JavaScript's MediaDevices API, MediaRecorder, and Blob objects. It includes a live preview, logging console, and a download button for saving the recorded video.

### 1. Display Media Options
```js
const displayMediaOptions = {
  video: { displaySurface: "browser" },
  preferCurrentTab: true,
  selfBrowserSurface: "include",
  systemAudio: "include",
};
```
- `displaySurface: "browser"` - records only the browser tab.
- `preferCurrentTab: true` - automatically selects current tab.
- `selfBrowserSurface: "include"` - allows recording the current page.
- `systemAudio: "include"` - records system audio if available.

### 2. MediaRecorder & recordedChunks
```js
let mediaRecorder;
let recordedChunks = [];
```
- `mediaRecorder` handles the recording.
- `recordedChunks` stores small pieces of video data (Blobs).

### 3. Start Capture Function
```js
async function startCapture() {
  logElem.textContent = "";
  recordedChunks = [];
- نمسح أي تسجيل قديم
-نبدأ session جديدة
  const stream = await navigator.mediaDevices.getDisplayMedia(displayMediaOptions);
  videoElem.srcObject = stream;

-المتصفح يطلب إذن المستخدم
-يرجّع MediaStream
-نحطه في <video>

  mediaRecorder = new MediaRecorder(stream, { mimeType: "video/webm" });

  mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) recordedChunks.push(e.data); };
  mediaRecorder.onstop = () => { downloadElem.disabled = false; console.log("Recording stopped"); };

  mediaRecorder.start();
  console.log("Recording started");
  dumpOptionsInfo(stream);
}
```

- Assigns stream to video element for live preview.
- Initializes MediaRecorder.
- Stores chunks as they arrive.
- Enables download button on stop.- Requests screen capture.
- Assigns stream to video element for live preview.
- Initializes MediaRecorder.
- Stores chunks as they arrive.
- Enables download button on stop.


### 4. Stop Capture Function
```js
function stopCapture() {
  if (!videoElem.srcObject) return;
  const tracks = videoElem.srcObject.getTracks();
  tracks.forEach(track => track.stop());
  mediaRecorder.stop();
  videoElem.srcObject = null;
}
```
- Stops each track in the MediaStream (video + audio).
- Stops the MediaRecorder.
- Clears the video element.

### 5. Download Video Function
```js
function downloadVideo() {
  const blob = new Blob(recordedChunks, { type: "video/webm" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "screen-record.webm";
  a.click();

  URL.revokeObjectURL(url);
}
```
- Merges chunks into one Blob.
- Creates a temporary URL.
- Simulates a click on `<a>` to download.
- Cleans up the temporary URL to prevent memory leaks.

### 6. Dump Options Info
```js
function dumpOptionsInfo(stream) {
  const videoTrack = stream.getVideoTracks()[0];
  console.log("Track settings:");
  console.log(JSON.stringify(videoTrack.getSettings(), null, 2));
  console.log("Track constraints:");
  console.log(JSON.stringify(videoTrack.getConstraints(), null, 2));
}
```
- Logs track settings vs constraints.
- Helps debug what the browser actually applied.

---

## Chunks vs Blob
- **Chunk**: small part of video (Blob) from MediaRecorder.
- **Blob**: full video created by merging all chunks.
- **Binary Data**: both are actually bytes (0-255), represented in Uint8Array.

### Inspecting Chunks / Blob
```js
async function inspectBlob(blob) {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  console.log("First 50 bytes:", bytes.slice(0,50));
}

inspectBlob(recordedChunks[0]); // single chunk
inspectBlob(blob);              // full video
```
- Shows actual byte values of chunks and full Blob.
- Each byte is 0-255 → underlying bits are 0/1.

### Summary Table
| Concept | Description | Type |
|---------|------------|------|
| Chunk   | Part of video from recorder | Blob |
| Blob    | Full video after merging chunks | Blob |
| Bytes   | Numerical data 0-255 | Uint8Array |
| Bits    | 0 / 1 inside each byte | Binary |

---

## Lifecycle Overview
```
Screen / Camera -> MediaStream -> MediaRecorder -> Chunks (Blobs) -> Blob (full video) -> Object URL -> Download
```

---

## Notes / Best Practices
- Always stop all tracks when stopping recording to prevent sharing screen unintentionally.
- Always call `URL.revokeObjectURL()` to avoid memory leaks.
- Use `video/webm` for browser compatibility.
- Logging inside the page is useful for debugging without DevTools.
- Chunks are small Blobs, you can inspect their bytes using `Uint8Array`.
- Blob represents the full video, can be downloaded or uploaded.

---

## Optional Enhancements
- Dynamic file names.
- Show preview before download.
- Record microphone + screen.
- Convert WebM to MP4 using ffmpeg in frontend or backend.
- React / Next.js integration with hooks and state.


