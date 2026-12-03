package io.github.lukadoncicmagic.soundsprout;

import android.os.SystemClock;
import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.SocketTimeoutException;
import java.net.URI;
import java.net.URISyntaxException;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

@CapacitorPlugin(name = "SproutAi")
public class SproutAiPlugin extends Plugin {
    private static final int AUDIO_LIMIT = 2 * 1024 * 1024;
    private static final int RESPONSE_LIMIT = 256 * 1024;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();

    @PluginMethod
    public void request(PluginCall call) {
        worker.execute(() -> {
            try {
                call.resolve(forward(call));
            } catch (SocketTimeoutException timeout) {
                call.resolve(result(504, ""));
            } catch (IllegalArgumentException | JSONException invalid) {
                call.resolve(result(400, ""));
            } catch (IOException failure) {
                call.resolve(result(502, ""));
            }
        });
    }

    @Override
    protected void handleOnDestroy() {
        worker.shutdownNow();
        super.handleOnDestroy();
    }

    private JSONObject provider(String id) throws IOException, JSONException {
        try (InputStream asset = getContext().getAssets().open("public/ai-services.json")) {
            JSONArray entries = new JSONArray(new String(readBytes(asset, 32 * 1024, Long.MAX_VALUE), StandardCharsets.UTF_8));
            for (int index = 0; index < entries.length(); index++) {
                JSONObject provider = entries.getJSONObject(index);
                if (id.equals(provider.getString("id"))) return provider;
            }
        }
        throw new IllegalArgumentException("Unknown provider");
    }

    private static String customTarget(PluginCall call) {
        String endpoint = call.getString("endpoint", "");
        if (endpoint.length() > 600 || !endpoint.regionMatches(true, 0, "https://", 0, 8)
            || endpoint.chars().anyMatch(c -> c <= 32 || c == 127 || c == '\\' || c == '?' || c == '#')) {
            throw new IllegalArgumentException("Invalid endpoint");
        }
        try {
            URI url = new URI(endpoint);
            if (url.getHost() == null || url.getRawUserInfo() != null || url.getPort() == 0
                || url.getPort() > 65535 || !url.getRawPath().endsWith("/chat/completions")) {
                throw new IllegalArgumentException("Invalid endpoint");
            }
            return url.toASCIIString();
        } catch (URISyntaxException invalid) {
            throw new IllegalArgumentException("Invalid endpoint");
        }
    }

    private JSObject forward(PluginCall call) throws IOException, JSONException {
        JSONObject provider = provider(call.getString("provider", ""));
        String key = call.getString("key", "");
        if (!key.matches("[!-~]{1,512}")) return result(400, "");
        String endpoint = provider.getString("url");
        String contentType = "application/json";
        byte[] body;

        String operation = call.getString("operation", "");
        String auth = "bearer";
        if ("custom".equals(provider.getString("id"))) {
            auth = call.getString("auth", "");
            if (!"chat".equals(operation) || !("bearer".equals(auth) || "x-api-key".equals(auth) || "api-key".equals(auth))) {
                return result(400, "");
            }
            endpoint = customTarget(call);
        }
        if ("chat".equals(operation)) {
            JSObject payload = call.getObject("payload");
            if (payload == null) return result(400, "");
            body = payload.toString().getBytes(StandardCharsets.UTF_8);
            if (body.length > 32 * 1024) return result(413, "");
        } else if ("transcribe".equals(operation) && provider.has("transcription")) {
            String mime = call.getString("mime", "");
            String extension = switch (mime) {
                case "audio/webm" -> "webm";
                case "audio/mp4" -> "m4a";
                case "audio/ogg" -> "ogg";
                case "audio/wav" -> "wav";
                case "audio/mpeg" -> "mp3";
                default -> null;
            };
            String encoded = call.getString("audio", "");
            if (extension == null || !encoded.matches("[A-Za-z0-9+/]+={0,2}")) return result(400, "");
            if (encoded.length() > ((AUDIO_LIMIT + 2) / 3) * 4) return result(413, "");
            byte[] audio = Base64.decode(encoded, Base64.DEFAULT);
            if (audio.length == 0 || audio.length > AUDIO_LIMIT) return result(413, "");
            String boundary = "soundsprout-" + UUID.randomUUID();
            endpoint = provider.getString("transcription");
            contentType = "multipart/form-data; boundary=" + boundary;
            body = audioBody(boundary, mime, extension, audio);
        } else {
            return result(400, "");
        }

        URL url = new URL(endpoint);
        if (!"https".equals(url.getProtocol())) return result(400, "");
        HttpsURLConnection connection = (HttpsURLConnection) url.openConnection();
        try {
            connection.setInstanceFollowRedirects(false);
            connection.setConnectTimeout(10000);
            connection.setReadTimeout(30000);
            connection.setRequestMethod("POST");
            connection.setDoOutput(true);
            connection.setFixedLengthStreamingMode(body.length);
            connection.setRequestProperty("Accept", "application/json");
            connection.setRequestProperty("Content-Type", contentType);
            if ("anthropic".equals(provider.optString("protocol"))) {
                connection.setRequestProperty("x-api-key", key);
                connection.setRequestProperty("anthropic-version", "2023-06-01");
            } else if (!"bearer".equals(auth)) {
                connection.setRequestProperty(auth, key);
            } else {
                connection.setRequestProperty("Authorization", "Bearer " + key);
            }
            long deadline = SystemClock.elapsedRealtime() + 35000;
            try (java.io.OutputStream output = connection.getOutputStream()) {
                output.write(body);
            }
            int status = connection.getResponseCode();
            if (status < 200 || status >= 300) return result(status, "");
            try (InputStream response = connection.getInputStream()) {
                return result(status, new String(readBytes(response, RESPONSE_LIMIT, deadline), StandardCharsets.UTF_8));
            }
        } finally {
            connection.disconnect();
        }
    }

    private static byte[] audioBody(String boundary, String mime, String extension, byte[] audio) throws IOException {
        try (ByteArrayOutputStream body = new ByteArrayOutputStream()) {
            String start = "--" + boundary + "\r\n";
            body.write((start + "Content-Disposition: form-data; name=\"model\"\r\n\r\ngpt-4o-mini-transcribe\r\n")
                .getBytes(StandardCharsets.UTF_8));
            body.write((start + "Content-Disposition: form-data; name=\"language\"\r\n\r\nen\r\n")
                .getBytes(StandardCharsets.UTF_8));
            body.write((start + "Content-Disposition: form-data; name=\"file\"; filename=\"reply." + extension +
                "\"\r\nContent-Type: " + mime + "\r\n\r\n").getBytes(StandardCharsets.UTF_8));
            body.write(audio);
            body.write(("\r\n--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));
            return body.toByteArray();
        }
    }

    private static byte[] readBytes(InputStream stream, int limit, long deadline) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        byte[] chunk = new byte[4096];
        int length;
        while ((length = stream.read(chunk)) != -1) {
            if (SystemClock.elapsedRealtime() > deadline) throw new SocketTimeoutException();
            if (bytes.size() + length > limit) throw new IOException("Response exceeded limit");
            bytes.write(chunk, 0, length);
        }
        return bytes.toByteArray();
    }

    private static JSObject result(int status, String body) {
        JSObject response = new JSObject();
        response.put("status", status);
        response.put("body", body);
        return response;
    }
}
