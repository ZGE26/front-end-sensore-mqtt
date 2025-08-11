import { useState, useEffect } from 'react'
import { io } from 'socket.io-client'
import { LineChart } from '@mui/x-charts'

function App() {
  const [data, setData] = useState(null)
  const [highTemp, setHighTemp] = useState(0)
  const [chartData, setChartData] = useState([])

  useEffect(() => {
    const socket = io('http://localhost:3000')

    socket.on('sensorData', (newData) => {
      setData(newData)
      setChartData((prev) => {
        const newEntry = { time: new Date(newData.time).toLocaleTimeString(), temperature: newData.temperature }
        const updated = [...prev, newEntry]
        if (updated.length > 40) updated.shift()
        return updated
      })

      if (newData.temperature > highTemp) {
        setHighTemp(newData.temperature)
      } else {
        console.log('No new high temperature recorded.')
      }
    })

    return () => {
      socket.off('sensorData')
      socket.disconnect()
    }
  }, [highTemp])

  return (
    <div className="w-full h-screen flex flex-col items-center justify-center bg-gray-100 p-4">
      <h1>📊 Data Sensor</h1>
      {data ? (
        <>
          <p>🔥 High Temp: {highTemp}°C</p>
          <p>🌡 Temp: {data.temperature}°C</p>
          <p>💧 Humidity: {data.humidity}%</p>
          <p>🌱 Soil Temp: {data.soilTemperature}°C</p>

          <div style={{ width: '600px', height: '300px', marginTop: '20px' }}>
            <LineChart
              xAxis={[
                { scaleType: 'point',
                  data: chartData.map(d => d.time), 
                  label: 'Time',
                  zoom: { mode: 'x' },
                  pan : true
                }
              ]}
              yAxis={[{ min: 0, max: 50, label: 'Temperature (°C)' }]}
              series={[
                {
                  data: chartData.map(d => d.temperature),
                  label: 'Temperature',
                  line: true,
                  area: true,
                  color: 'blue',
                },
              ]}
            />
          </div>
        </>
      ) : (
        <p>Menunggu data...</p>
      )}
    </div>
  )
}

export default App
