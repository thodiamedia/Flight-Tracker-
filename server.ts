import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API routes FIRST
  app.get("/api/flights", async (req, res) => {
    try {
      const apiKey = process.env.AVIATIONSTACK_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "AVIATIONSTACK_API_KEY is not configured. Please add it to your environment variables." });
      }

      const { flight_iata, airline_name, flight_status } = req.query;
      
      const url = new URL("http://api.aviationstack.com/v1/flights");
      url.searchParams.append("access_key", apiKey);
      
      if (flight_iata) url.searchParams.append("flight_iata", flight_iata as string);
      if (airline_name) url.searchParams.append("airline_name", airline_name as string);
      if (flight_status) url.searchParams.append("flight_status", flight_status as string);

      const response = await fetch(url.toString());
      if (!response.ok) {
        throw new Error(`Aviationstack API error: ${response.statusText}`);
      }
      
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Error fetching flights:", error);
      res.status(500).json({ error: "Failed to fetch flight data." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
