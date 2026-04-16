import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Line } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

interface CashFlowChartProps {
  labels: string[]
  realized: number[]
  projected: number[]
  height?: number
}

export function CashFlowChart({ labels, realized, projected, height = 280 }: CashFlowChartProps) {
  return (
    <div style={{ height }}>
      <Line
        data={{
          labels,
          datasets: [
            {
              label: 'Realizado',
              data: realized,
              borderColor: '#2563eb',
              backgroundColor: 'rgba(37, 99, 235, 0.1)',
              tension: 0.35,
              fill: true,
              pointRadius: 4,
              pointBackgroundColor: '#2563eb',
            },
            {
              label: 'Projetado',
              data: projected,
              borderColor: '#00b37e',
              backgroundColor: 'rgba(0, 179, 126, 0.08)',
              borderDash: [6, 4],
              tension: 0.35,
              fill: true,
              pointRadius: 4,
              pointBackgroundColor: '#00b37e',
            },
          ],
        }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
              align: 'end',
              labels: { boxWidth: 12, padding: 16, font: { size: 12, family: 'DM Sans' } },
            },
            tooltip: { mode: 'index', intersect: false },
          },
          scales: {
            y: {
              beginAtZero: false,
              grid: { color: '#eef1f4' },
              ticks: {
                callback: (v) =>
                  `R$ ${Number(v).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`,
                font: { size: 11 },
              },
            },
            x: { grid: { display: false }, ticks: { font: { size: 11 } } },
          },
          interaction: { mode: 'nearest', axis: 'x', intersect: false },
        }}
      />
    </div>
  )
}
