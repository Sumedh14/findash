import React, { useEffect, useRef, useState } from 'react';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

export default function PortfolioDashboard() {
    const chartRef = useRef(null);
    const chartInstance = useRef(null);
    const wsRef = useRef(null);

    const [data, setData] = useState([]);

    const MAX_RETRIES = 10;
    const retryRef = useRef(null);
    const retryCountRef = useRef(0);

    const connectWebSocket = () => {
        const ws = new WebSocket('ws://localhost:4000');

        ws.onopen = () => {
            console.log('WebSocket connected');
            retryCountRef.current = 0; // reset retry counter on successful connection
        };

        ws.onerror = (err) => {
            console.error('WebSocket error', err);
        };

        ws.onclose = () => {
            if (retryCountRef.current < MAX_RETRIES) {
                console.warn(`WebSocket closed. Retrying in 1s... (Attempt ${retryCountRef.current + 1}/${MAX_RETRIES})`);
                retryCountRef.current += 1;
                retryRef.current = setTimeout(connectWebSocket, 1000);
            } else {
                console.error('Max WebSocket retry attempts reached. Giving up.');
            }
        };

        ws.onmessage = (message) => {
            const parsed = JSON.parse(message.data);
            const withValue = parsed.filter(d => d.value !== undefined);
            if (withValue.length > 0) {
                setData(prev => [...prev.slice(-20), ...withValue]);
            }
        };

        wsRef.current = ws;
    };

    // Cleanup on unmount
    useEffect(() => {
        connectWebSocket();

        return () => {
            if (retryRef.current) clearTimeout(retryRef.current);
            if (wsRef.current) wsRef.current.close();
        };
    }, []);


    // Chart rendering
    useEffect(() => {
        if (!chartRef.current || data.length === 0) return;

        if (!chartInstance.current) {
            chartInstance.current = new Chart(chartRef.current, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'Portfolio Value',
                        data: [],
                        borderColor: 'rgba(75, 192, 192, 1)',
                        backgroundColor: 'rgba(75, 192, 192, 0.2)',
                        tension: 0.3,
                    }],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    animation: {
                        duration: 1000,
                    },
                    scales: {
                        x: { title: { display: true, text: 'Time' } },
                        y: { title: { display: true, text: 'Value' } },
                    },
                },
            });
        }

        chartInstance.current.data.labels = data.map(d => d.time);
        chartInstance.current.data.datasets[0].data = data.map(d => d.value);
        chartInstance.current.update();
    }, [data]);


    return (
        <div style={{ height: '400px', width: '100%' }}>
            <canvas ref={chartRef} />
        </div>
    );
}
