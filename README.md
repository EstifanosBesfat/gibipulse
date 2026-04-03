# GibiPulse

GibiPulse is a modern web application built with [Next.js](https://nextjs.org/) and powered by [Groq](https://groq.com/). This project uses AI to analyze and provide intelligent features via a sleek interface.

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **AI Integration:** [Groq SDK](https://console.groq.com/docs/quickstart)

## Getting Started

### Prerequisites

You will need [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/your-username/gibipulse.git
   cd gibipulse
   ```

2. Install dependencies:

   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. Set up environment variables:

   Create a `.env.local` file in the root of your project and add your Groq API key (and any other required variables):

   ```env
   GROQ_API_KEY=your_api_key_here
   ```

4. Start the development server:

   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser to see the result.

## Available Scripts

- `npm run dev`: Starts the development server.
- `npm run build`: Builds the app for production.
- `npm run start`: Runs the built app in production mode.
- `npm run lint`: Lints the codebase.

## License

This project is licensed under the MIT License.
