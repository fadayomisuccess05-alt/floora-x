'use client';

import { useEffect, useRef } from 'react';

interface TrendsChartProps {
  data: { date: string; count: number }[];
}

declare global {
  interface Window {
    Chart?: any;
  }
}

export default function TrendsChart({ data }: TrendsChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !data.length) return;

    const loadChart = () => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js';
      script.integrity = 'sha384-8Qe5Uvl0PCmQe9A/VwCtvpfe+ij89vnVWoyk2Uu6GdgqJZC5x7O8XOjOyzJtY';
      script.crossOrigin = 'anonymous';
      script.onload = () => {
        if (window.Chart && canvasRef.current) {
          const ctx = canvasRef.current.getContext('2d');
          if (!ctx) return;

          new window.Chart(ctx, {
            type: 'line',
            data: {
              labels: data.map((d) => d.date),
              datasets: [
                {
                  label: 'Searches',
                  data: data.map((d) => d.count),
                  borderColor: '#0f4c75',
                  backgroundColor: 'rgba(15, 76, 117, 0.1)',
                  tension: 0.3,
                  fill: true,
                  pointRadius: 3,
                },
              ],
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
              scales: {
                x: { ticks: { maxTicksLimit: 10 } },
                y: { beginAtZero: true },
              },
            },
          });
        }
      };
      document.head.appendChild(script);
    };

    loadChart();
  }, [data]);

  return <canvas id="trendsChart" ref={canvasRef} />;
}
