
export default function RiskWidget({ data }) {
    const risk = data.length ? (Math.random() * 100).toFixed(2) : 0;
    return (
        <div>
            <h3>Risk Score: {risk}%</h3>
        </div>
    );
}