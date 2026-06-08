import React from 'react'

interface FanPoint {
  temp: number
  pwm: number
}

interface FanCurveGraphProps {
  points: FanPoint[]
}

export const FanCurveGraph: React.FC<FanCurveGraphProps> = ({ points }) => {
  if (points.length === 0) return <div>No curve data</div>

  const width = 500
  const height = 300
  const padding = 40
  const graphWidth = width - 2 * padding
  const graphHeight = height - 2 * padding

  // Find ranges
  const minTemp = 30
  const maxTemp = 100
  const maxPwm = 255

  // Scale functions
  const scaleTemp = (temp: number) =>
    ((temp - minTemp) / (maxTemp - minTemp)) * graphWidth
  const scalePwm = (pwm: number) => graphHeight - (pwm / maxPwm) * graphHeight

  // SVG path string for the curve
  const pathData = points
    .map((p, i) => {
      const x = padding + scaleTemp(p.temp)
      const y = padding + scalePwm(p.pwm)
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
    })
    .join(' ')

  return (
    <div style={{ marginTop: 20 }}>
      <h3>Fan Curve Visualization</h3>
      <svg
        width={width}
        height={height}
        style={{ border: '1px solid #555', background: '#111' }}
      >
        {/* Grid lines */}
        {[0, 1, 2, 3, 4].map((i) => {
          const y = padding + (graphHeight / 4) * i
          return (
            <line
              key={`hline-${i}`}
              x1={padding}
              y1={y}
              x2={width - padding}
              y2={y}
              stroke="#333"
              strokeWidth="1"
            />
          )
        })}
        {[0, 1, 2, 3, 4].map((i) => {
          const x = padding + (graphWidth / 4) * i
          return (
            <line
              key={`vline-${i}`}
              x1={x}
              y1={padding}
              x2={x}
              y2={height - padding}
              stroke="#333"
              strokeWidth="1"
            />
          )
        })}

        {/* Axes */}
        <line
          x1={padding}
          y1={height - padding}
          x2={width - padding}
          y2={height - padding}
          stroke="#ccc"
          strokeWidth="2"
        />
        <line
          x1={padding}
          y1={padding}
          x2={padding}
          y2={height - padding}
          stroke="#ccc"
          strokeWidth="2"
        />

        {/* Axis labels */}
        <text x={width - 20} y={height - padding + 20} fontSize="12" fill="#ccc">
          Temp (°C)
        </text>
        <text x={10} y={20} fontSize="12" fill="#ccc">
          PWM
        </text>

        {/* Curve line */}
        <path
          d={pathData}
          stroke="#b88cff"
          strokeWidth="2"
          fill="none"
        />

        {/* Points */}
        {points.map((p, i) => (
          <circle
            key={i}
            cx={padding + scaleTemp(p.temp)}
            cy={padding + scalePwm(p.pwm)}
            r="4"
            fill="#b88cff"
          />
        ))}
      </svg>
    </div>
  )
}
