import React, { useEffect, useRef, useState } from 'react';
import { Chart, registerables } from 'chart.js';

// Register Chart.js components
Chart.register(...registerables);

export default function PortfolioDashboard() {
    const chartRef = useRef(null);
    const chartInstance = useRef(null);
    const [data, setData] = useState([]);

    const wsRef = useRef(null);

    const connect = () => {
        const ws = new WebSocket('ws://localhost:4000');

        ws.onopen = () => console.log('WebSocket connected');
        ws.onerror = (err) => console.error('WebSocket error', err);
        ws.onclose = () => {
            console.log('WebSocket closed. Retrying in 1s...');
            setTimeout(connectWebSocket, 1000); // auto-reconnect
        };

        ws.onmessage = (message) => {
            console.log('Message received:', message.data);
        };

        wsRef.current = ws;
    }


    // WebSocket connection with retry
    useEffect(() => {

        connect();

        // Cleanup on unmount
        return () => {
            if (wsRef.current) wsRef.current.close();
        };
    }, []);

    // Chart.js rendering
    useEffect(() => {
        if (!chartRef.current) return;

        // Destroy previous chart if exists
        if (chartInstance.current) {
            chartInstance.current.destroy();
        }

        chartInstance.current = new Chart(chartRef.current, {
            type: 'line',
            data: {
                labels: data.map(d => d.time),
                datasets: [
                    {
                        label: 'Portfolio Value',
                        data: data.map(d => d.value), // <-- use precomputed 'value'
                        borderColor: 'rgba(75, 192, 192, 1)',
                        backgroundColor: 'rgba(75, 192, 192, 0.2)',
                    },
                ],

            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 0,
                },
                scales: {
                    x: { title: { display: true, text: 'Time' } },
                    y: { title: { display: true, text: 'Price' } },
                },
            },
        });

        return () => {
            if (chartInstance.current) chartInstance.current.destroy();
        };
    }, [data]);

    return (
        <div style={{ height: '400px', width: '100%' }}>
            <canvas ref={chartRef} id="portfolioChart"></canvas>
        </div>
    );
}
