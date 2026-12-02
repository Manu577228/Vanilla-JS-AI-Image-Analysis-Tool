<div align="center">

# 🖼️ AI Image Analysis Studio

### Explore what an image contains with Google Gemini

A polished, framework-free AI image analysis project built with **HTML, CSS, JavaScript and Node.js**.

![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-22.13%2B-339933?logo=node.js&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini-4_Hydrogen-4285F4?logo=google&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue)

</div>

## Overview

Upload an image and request a natural-language visual description using the Google Gemini API. The interface shows a preview, a loading animation and the AI's analysis in a clean results panel.

The application originally began as a Google API Developer Competition project. Its API integration now runs through a lightweight Node.js backend rather than exposing a key in public browser code.

## Features

- Modern dark UI with animated gradient background and responsive layout
- Image upload and local preview
- JPEG, PNG, WebP and GIF uploads, maximum **10 MB**
- Google Gemini image analysis, using `gemini-4-hydrogen` as the configurable default
- Loading state, disabled button while analyzing and readable error messages
- Server-side API key storage via local environment variables
- Safe display of generated descriptions with `textContent`
- Native Node.js server with no third-party npm dependencies

## Architecture

```mermaid
flowchart LR
    A[Browser: upload image] --> B[POST /api/analyze]
    B --> C[Node.js server]
    D[Private GEMINI_API_KEY] --> C
    C --> E[Gemini generateContent]
    E --> C
    C --> F[JSON analysis]
    F --> A
```

The browser posts image bytes to the local backend. The backend validates the content type and size, converts the bytes to base64, and calls Gemini with an image part and an analysis prompt. It returns only the generated text to the browser.

## Requirements

- Node.js **22.13+**
- Git (for cloning)
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
- Internet connection

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Manu577228/Vanilla-JS-AI-Image-Analysis-Tool.git
cd Vanilla-JS-AI-Image-Analysis-Tool
```

### 2. Create your private environment file

On macOS / Linux:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Edit **.env**:

```dotenv
GEMINI_API_KEY=your_actual_api_key_here
GEMINI_MODEL=gemini-4-hydrogen
PORT=3000
```

**Important:** The key previously embedded directly in the original HTML source was exposed publicly. **Revoke that key and generate a new one** before using this project. Do not paste a real key into `.env.example` or commit it to GitHub.

### 3. Start the backend

```bash
npm start
```

Open **http://localhost:3000**. Do not open index.html directly or use a static-only Live Server—the image analysis endpoint requires Node.js.

No `npm install` is needed; the server uses built-in Node.js modules.

### 4. Analyze an image

1. Click **Select Image**.
2. Choose a supported image under 10 MB.
3. Review the preview.
4. Click **Analyze with AI**.
5. Read the generated description.

## Available Commands

| Command | Purpose |
| --- | --- |
| `npm start` | Start the HTTP server |
| `npm run dev` | Run in Node.js watch mode |
| `npm test` | Check server JavaScript syntax |

Environment variables are loaded from `.env` at process startup. Restart the server after editing them.

## Environment Variables

| Variable | Required? | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Yes | — | Private Gemini API credential |
| `GEMINI_MODEL` | No | `gemini-4-hydrogen` | Gemini model ID |
| `PORT` | No | `3000` | HTTP port |
| `HOST` | No | `127.0.0.1` | Network bind address |

You can choose a different model if your account supports it. See [Gemini models](https://ai.google.dev/gemini-api/docs/models). Image understanding depends on the model's capabilities and your API access.

## API Reference

### `POST /api/analyze`

The request body contains **raw image bytes**, not JSON.

| Header | Value |
| --- | --- |
| `Content-Type` | `image/jpeg`, `image/png`, `image/webp` or `image/gif` |

Maximum upload size: **10 MB**. The backend rejects unsupported types, empty files and oversized uploads.

Example local request:

```bash
curl -i http://localhost:3000/api/analyze \
  -H "Content-Type: image/png" \
  --data-binary @example.png
```

Example successful response:

```json
{
  "analysis": "The image shows a landscape with trees and a cloudy sky..."
}
```

Error responses use `{ "error": "..." }` with an appropriate status code.

| Status | Meaning |
| --- | --- |
| 200 | Analysis completed |
| 400 | Empty or unreadable image |
| 404 | Unknown URL |
| 405 | Wrong HTTP method |
| 413 | Upload exceeds size limit |
| 415 | Unsupported image MIME type |
| 429 | Upstream quota or rate limit |
| 502 | Gemini or network error |
| 503 | API key not configured |

## Project Structure

```text
.
├── index.html        # UI, CSS, preview and browser-side logic
├── server.js         # Local HTTP server and Gemini integration
├── package.json      # Node.js commands
├── .env.example      # Safe configuration template
├── .gitignore        # Prevents committing local secrets
├── README.md         # Setup and usage documentation
└── LICENSE           # MIT license
```

## Security and Privacy

- Keep the actual API key exclusively in `.env` or a hosting provider's private environment settings.
- The browser no longer receives the API key.
- The generated analysis is rendered as plain text, avoiding HTML injection from model output.
- The backend limits image size and accepted MIME types. MIME types are not cryptographic proof of file contents; additional file inspection is recommended for production.
- Uploaded images are sent to Google Gemini for processing; avoid submitting sensitive images without understanding the relevant privacy terms.
- There is currently **no authentication or rate limiting**. Do not expose the endpoint to the public internet without adding usage protections.

The original repository contained an embedded API credential. Removing it from the latest code does **not** erase it from historical commits; revoke and replace the original key.

## Troubleshooting

| Problem | Suggested action |
| --- | --- |
| Cannot connect | Start `npm start` and visit `http://localhost:3000` |
| API key not configured | Verify `.env`, then restart |
| HTTP 404 from Gemini | Verify the model ID is accessible to your key |
| HTTP 429 | Check your Google quota and billing limits |
| HTTP 502 | Check the backend terminal for upstream status; retry |
| HTTP 503 | If returned by the local endpoint, configure the key; upstream 503 errors are mapped to 502 |
| Image rejected | Use JPEG, PNG, WebP or GIF under 10 MB |
| Port already in use | Stop the existing server or change `PORT` |
| GitHub blocks a push | Remove any secret from the commit history; never bypass push protection |

Run `npm test` to check server syntax. A passing syntax check does not verify the Gemini API itself.

## Deployment

Use a hosting service that supports a persistent Node.js process, such as a Node.js web service on Render. Set the start command to `npm start`, configure `GEMINI_API_KEY` securely, and set `HOST=0.0.0.0` if required by your host. Static GitHub Pages hosting cannot run this backend.

Before public deployment, implement authentication, rate limiting, quota controls, logging safeguards and tests.

## Roadmap

- [ ] Drag-and-drop uploads
- [ ] Image analysis question prompts
- [ ] Multiple image support
- [ ] Copy/download generated descriptions
- [ ] Streaming output and retry handling
- [ ] Automated integration tests
- [ ] Authentication and rate limiting

These are future improvement ideas, not currently implemented features.

## Contributing

Fork the repository, create a feature branch, test your changes and open a pull request. Please do not include API keys or personal images in commits.

## Author

**Manu Bharadwaj** — Software Engineer

[GitHub](https://github.com/Manu577228) · [LinkedIn](https://www.linkedin.com/in/manu-bharadwaj-3507a345/) · [YouTube](https://www.youtube.com/@code-with-Bharadwaj)

## License

Distributed under the [MIT License](LICENSE).

---

If this project helped you learn Gemini image understanding, consider starring the repository!
