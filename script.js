const videoElem = document.getElementById("video");
const startElem = document.getElementById("start");
const stopElem = document.getElementById("stop");
const downloadElem = document.getElementById("download");
const logElem = document.getElementById("log");

let mediaRecorder;
let recordedChunks = [];

const displayMediaOptions = {
    video: {
        displaySurface: "browser",
    },
    audio: {
        suppressLocalAudioPlayback: true,
    },
    preferCurrentTab: false,
    selfBrowserSurface: "exclude",
    systemAudio: "include",
    surfaceSwitching: "include",
    monitorTypeSurfaces: "include",
};

// ===== Console inside page =====
console.log = (msg) => {
    logElem.textContent += `\n${msg}`;
};

console.error = (msg) => {
    logElem.textContent += `\n❌ ${msg}`;
};

// ===== Events =====
startElem.addEventListener("click", startCapture);
stopElem.addEventListener("click", stopCapture);
downloadElem.addEventListener("click", downloadVideo);

// ===== Start Capture =====
async function startCapture() {
    logElem.textContent = "";
    recordedChunks = [];

    try {
        const stream = await navigator.mediaDevices.getDisplayMedia(displayMediaOptions);
        videoElem.srcObject = stream;

        mediaRecorder = new MediaRecorder(stream, {
            mimeType: "video/webm",
        });


        mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) {
                recordedChunks.push(e.data);
            }
        };

        mediaRecorder.onstop = () => {
            downloadElem.disabled = false;
            console.log("Recording stopped");
        };

        mediaRecorder.start();
        console.log("Recording started");

        dumpOptionsInfo(stream);
    } catch (err) {
        console.error(err);
    }
}

// ===== Stop Capture =====
function stopCapture() {
    if (!videoElem.srcObject) return;

    const tracks = videoElem.srcObject.getTracks();
    tracks.forEach(track => track.stop());

    mediaRecorder.stop();
    videoElem.srcObject = null;
}

// ===== Download Video =====
function downloadVideo() {
    const blob = new Blob(recordedChunks, { type: "video/webm" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "screen-record.webm";
    a.click();

    URL.revokeObjectURL(url);
}

// ===== Debug Info =====
function dumpOptionsInfo(stream) {
    const videoTrack = stream.getVideoTracks()[0];

    console.log("Track settings:");
    console.log(JSON.stringify(videoTrack.getSettings(), null, 2));

    console.log("Track constraints:");
    console.log(JSON.stringify(videoTrack.getConstraints(), null, 2));
}