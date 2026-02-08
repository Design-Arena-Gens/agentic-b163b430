## Inventory & Sales Control Center

Web-based dashboard for small to mid-sized retailers to track products, monitor reorder health, and record daily sales activity. Data is stored locally in the browser via `localStorage`, so you can explore the demo dataset or clear it out and start with your own.

### Features

- Unified overview of inventory value, recent revenue, and low-stock alerts
- Product catalog with category filters, quick stock adjustments, and supplier notes
- Guided forms for adding products and logging sales across multiple channels
- Realtime analytics including top performers and two-week sales sparkline
- Historical inventory timeline built from automated snapshots

### Development

```bash
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) after starting the dev server.

### Production build

```bash
npm run build
npm run start
```

### Deployment

Already configured for Vercel. Use `vercel deploy --prod` from the project root when you are ready to ship.
