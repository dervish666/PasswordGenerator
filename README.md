# Password Generator

A lightweight web application that generates passphrases with a joke up front and random words behind it, in a "Terminal" dark theme UI. Built with React 19 and Vite, containerized with Docker for easy deployment.

## Features

- **Two funny words, then three random ones** by default, such as `venerable duckling folic hula cabana`
- **Strength shown in bits.** The default gives at least 54, counted for an attacker who has this source code
- Random words come from a list of 8,207: the EFF Large Diceware list plus 435 extra comedy words
- Min/max length sliders from 12 to 64 characters. Raise the minimum to get more words. Ranges too short for both lose the joke before the strength, and anything under 50 bits is marked weak
- **Character requirement toggles** — capital letter, number, and special character options
- Click the box once to generate, click it again to copy. Copy also works over plain http
- All generation happens locally using `crypto.getRandomValues()` — nothing transmitted
- "The Terminal" dark theme — Inter + JetBrains Mono, electric cyan accent
- Responsive design with `prefers-reduced-motion` support

## Local Development

### Prerequisites

- Node.js 22+ (Vite 8 requires Node 20.19+)
- npm

### Installation

1. Clone the repository
```bash
git clone https://github.com/dervish666/PasswordGenerator.git
cd PasswordGenerator
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm start
```

4. Open your browser and navigate to `http://localhost:3000`

### Testing

```bash
npm test          # run all tests (Vitest)
npm run test:watch # run in watch mode
```

## Building for Production

```bash
npm run build
```

This creates a `build` directory with optimized production files.

## Docker Deployment

### Building the Docker Image

```bash
docker build -t password-generator .
```

### Running the Docker Container

```bash
docker run -p 8080:80 password-generator
```

The application will be available at `http://localhost:8080`.

### Deploying to Unraid

1. Make sure you have the Docker plugin installed on your Unraid server.
2. In the Unraid web UI, go to the Docker tab and click "Add Container".
3. Fill in the following details:
   - Repository: `your-docker-registry/password-generator` (or use a local path if you built the image on Unraid)
   - Network Type: Bridge
   - Port Mappings: `80:80/tcp` (or choose a different host port if needed)
   - Name: password-generator
   - Click "Apply"
4. The container should start automatically, and the application will be available at `http://your-unraid-ip:80` (or the port you specified).

## Security Considerations

- Passphrases are generated entirely in the browser using `crypto.getRandomValues()` with rejection sampling
- 54 bits suits online accounts. For a password manager, disk encryption or Wi-Fi key, set the sliders to 57 and 64, which gives at least 78 bits
- Passphrases made with v2.4.0 to v2.5.1 at the default settings had about 21 bits on average, and under 15 for the likeliest phrases. Replace any that protect something important
- Nothing is stored, logged, or transmitted
- Docker deployment includes security headers (CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy)
- For maximum security, consider running on your local network only

## License

MIT
