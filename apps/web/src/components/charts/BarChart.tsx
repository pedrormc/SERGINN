import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

interface BarChartProps {
  labels: string[]
  inflow: number[]
  outflow: number[]
  height?: number
}

export function BarChart({ labels, inflow, outflow, height = 260 }: BarChartProps) {
  return (
    <div style={{ height }}>
      <Bar
        data={{
          labels,
          datasets: [
            {
              label: 'Entradas',
              data: inflow,
              backgroundColor: '#00b37e',
              borderRadius: 4,
            },
            {
              label: 'Saídas',
              data: outflow,
              backgroundColor: '#e53e3e',
              borderRadius: 4,
            },
          ],
        }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'top', align: 'end', labels: { boxWidth: 12, padding: 12 } },
          },
          scales: {
            y: {
              beginAtZero: true,
              grid: { color: '#eef1f4' },
              ticks: {
                callback: (v) =>
                  `R$ ${Number(v).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`,
              },
            },
            x: { grid: { display: false } },
          },
        }}
      />
    </div>
  )
}
