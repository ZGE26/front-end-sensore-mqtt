import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { OrbitProgress } from 'react-loading-indicators';
import { Skeleton } from '@mui/material';
import ReactApexChart from 'react-apexcharts';
import 'rsuite/dist/rsuite.min.css';

export default function Items() {
    const [data, setData] = useState(null);

    const zoomRangeRef = useRef({ min: undefined, max: undefined }); 

    const [chartData, setChartData] = useState({
        series: [{ name: 'Temperature', data: [] }],
        options: {
            chart: {
                id: 'realtime',
                type: 'line',
                height: 350,
                animations: { enabled: true },
                toolbar: {
                    show: true,
                    tools: {
                        download: false,
                        selection: false,
                        zoom: true,
                        zoomin: false,
                        zoomout: true,
                        pan: false,
                        reset: true,
                    },
                },
                events: {
                    zoomed: (chartContext, { xaxis }) => {
                        zoomRangeRef.current = { min: xaxis.min, max: xaxis.max };
                    },
                },
            },
            xaxis: {
                type: 'datetime',
                min: undefined,
                max: undefined,
                labels: {
                    style: {
                        colors: '#eee',
                        fontSize: '12px',
                    },
                },
            },
            yaxis: {
                labels: {
                    style: {
                        colors: '#eee',
                        fontSize: '12px',
                    },
                },
            },
            colors: ['#00E396'],
            tooltip: {
                x: { format: 'dd/MM/yy HH:mm' },
                theme: 'dark',
                style: { fontSize: '12px', fontFamily: 'Arial, sans-serif' },
            },
            stroke: { curve: 'smooth' },
            title: { text: 'Temperature Over Time', align: 'left', style: { color: '#eee' } },
            dataLabels: { enabled: false },
            markers: { size: 0 },
            grid: { padding: { right: 30, left: 20 }, borderColor: '#444' },
        },
    });


    useEffect(() => {
        const socket = io('http://localhost:3000');

        socket.on('sensorData', (newData) => {
            setData(newData);

            setChartData((prev) => {
                const newPoint = [new Date(newData.time).getTime(), parseFloat(newData.temperature)];
                const updateddata = [...prev.series[0].data, newPoint];
                if (updateddata.length > 50) {
                    updateddata.shift();
                }

                // Pertahankan zoom range jika ada
                const shouldMaintainZoom = zoomRangeRef.current.min !== undefined && 
                                         zoomRangeRef.current.max !== undefined;

                return {
                    ...prev,
                    series: [{ ...prev.series[0], data: updateddata }],
                    options: {
                        ...prev.options,
                        xaxis: {
                            ...prev.options.xaxis,
                            // Hanya apply zoom jika ada zoom range yang tersimpan
                            min: shouldMaintainZoom ? zoomRangeRef.current.min : undefined,
                            max: shouldMaintainZoom ? zoomRangeRef.current.max : undefined,
                        }
                    }
                };
            });

        });

        return () => {
            socket.off('sensorData');
            socket.disconnect();
        };
    }, []);

    return (
        <div className="w-full min-h-screen flex bg-[#2E3138] text-white flex-col p-4 gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full min-h-[18rem]">
                <div className="bg-[#32363E] p-4 rounded-lg shadow-lg flex flex-col items-center justify-center min-h-[10rem] flex-1">
                    <h2 className="text-xl font-bold mb-2">Temperature</h2>
                    <div className="w-full h-full p-2 rounded-lg flex items-center justify-center">
                        {data ? (
                            <p className="text-gray-300 text-4xl font-bold">{data.temperature} °C</p>
                        ) : (
                            <OrbitProgress color="#ffffff" size="medium" text="" textColor="" />
                        )}
                    </div>
                </div>
                <div className="bg-[#32363E] p-4 rounded-lg shadow-lg flex flex-col items-center justify-center min-h-[10rem] flex-1">
                    <h2 className="text-xl font-bold mb-2">Humidity</h2>
                    <div className="w-full h-full p-2 rounded-lg flex items-center justify-center">
                        {data ? (
                            <p className="text-gray-300 text-4xl font-bold">{data.humidity} %</p>
                        ) : (
                            <OrbitProgress color="#ffffff" size="medium" text="" textColor="" />
                        )}
                    </div>
                </div>
                <div className="bg-[#32363E] p-4 rounded-lg shadow-lg flex flex-col items-center justify-center min-h-[10rem] flex-1">
                    <h2 className="text-xl font-bold mb-2">Soil Temperature</h2>
                    <div className="w-full h-full p-2 rounded-lg flex items-center justify-center">
                        {data ? (
                            <p className="text-gray-300 text-4xl font-bold">{data.soilTemperature} °C</p>
                        ) : (
                            <OrbitProgress color="#ffffff" size="medium" text="" textColor="" />
                        )}
                    </div>
                </div>
            </div>
            <div className="w-full flex items-center justify-center shadow-lg bg-[#32363E] rounded-lg p-4">
                <div className="w-full h-full">
                    {chartData.series[0].data.length === 0 ? (
                        <Skeleton variant="wave" width="100%" height="100%" />
                    ) : (
                        <ReactApexChart
                            options={chartData.options}
                            series={chartData.series}
                            type="line"
                            height={350}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}