# App Review Notes — MoshPit 1.0

Exact text entered in App Store Connect (App Review Information > Notes) on 2026-10-12.

---

MoshPit is a real-time datamoshing video instrument. It takes live video (camera, a photo-library video, or a network stream), applies a glitch effect on the GPU, and lets the user perform it live, record it, or send it over the local network to VJ/streaming software. No account or sign-in is needed, there is no server component, and no data is collected.

HOW TO TEST
1. Launch and allow camera access. Wave a hand at the camera; the live feed smears where things move.
2. Swipe from the left edge for modes and panels; from the right for sliders and an XY pad.
3. Recording: tap record, wave, tap again. The clip lands in My Clips (swipe in from the left edge) with a small "MoshPit" watermark. The shutter button adds a watermarked snapshot there too. Free clips can be viewed, played, reused as an input and deleted.
4. To reach the paywall: record a clip, then tap Share on the toast (or the clip's menu > Share). The unlock sheet appears.
5. Network output needs no NDI hardware: in the Record & Stream panel (left drawer) enable "Serve MJPEG Stream", then open http://<device-ip>:8080/stream in a browser on the same Wi-Fi.

IN-APP PURCHASE
One non-consumable, "MoshPit Pro" (com.moshpit.app.pro). It removes the watermark from new recordings and snapshots and unlocks export (Share sheet including Save to Files, Save to Photos, Share to Social). Everything else is free. Test with a sandbox Apple account, or use Restore Purchases on the same sheet. New recordings after unlocking have no watermark.

PERMISSIONS
- Camera: primary video input; processed on-device, never uploaded.
- Microphone: only while recording, so clips have sound.
- Photo library (add): saving recordings and snapshots after the unlock.
- Photo library (read): choosing a video as a source.
- Local network / Bonjour (_ndi._tcp.): optional NDI and MJPEG output, only when the user turns an output on. No internet or analytics traffic.

The strobe flicker limiter (3 Hz) is on by default.
