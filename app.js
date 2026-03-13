document.addEventListener('DOMContentLoaded', () => {
    if (typeof DASHBOARD_DATA === 'undefined') {
        console.error('Dashboard data not found!');
        return;
    }

    const { daily, recent, metadata } = DASHBOARD_DATA;

    // Update Header Stats (using the last record of 'recent')
    const last = recent[recent.length - 1];
    document.getElementById('stat-kva').innerText = `${metadata.kVA_rating} kVA`;
    document.getElementById('stat-rad').innerText = `${last.thermal_radiation_watts.toFixed(1)} W`;
    document.getElementById('stat-thresh').innerText = metadata.threshold_watts.toFixed(0);
    document.getElementById('stat-load').innerText = `${last.energy_consumption_kwh.toFixed(1)} kWh`;
    document.getElementById('stat-temp').innerText = `${last.surface_temp.toFixed(1)} °C`;

    const alertBox = document.getElementById('temp-alert');
    if (last.thermal_radiation_watts > metadata.threshold_watts) {
        alertBox.innerText = 'HIGH STRESS';
        alertBox.className = 'badge badge-red';
    } else {
        alertBox.innerText = 'NORMAL';
        alertBox.className = 'badge badge-green';
    }

    // Chart Configuration
    Chart.defaults.color = '#94a3b8';
    Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.1)';

    // 1. Load vs Radiation Chart
    new Chart(document.getElementById('loadRadChart'), {
        type: 'line',
        data: {
            labels: recent.map(r => new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })),
            datasets: [
                {
                    label: 'Energy (kWh)',
                    data: recent.map(r => r.energy_consumption_kwh),
                    borderColor: '#38bdf8',
                    backgroundColor: 'rgba(56, 189, 248, 0.1)',
                    yAxisID: 'y'
                },
                {
                    label: 'Radiation (W)',
                    data: recent.map(r => r.thermal_radiation_watts),
                    borderColor: '#f43f5e',
                    backgroundColor: 'rgba(244, 63, 94, 0.1)',
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { type: 'linear', position: 'left', title: { display: true, text: 'Energy (kWh)' } },
                y1: { type: 'linear', position: 'right', grid: { drawOnChartArea: false }, title: { display: true, text: 'Radiation (W)' } }
            }
        }
    });

    // 2. Temp Trend Chart
    new Chart(document.getElementById('tempTrendChart'), {
        type: 'line',
        data: {
            labels: recent.map(r => new Date(r.timestamp).toLocaleDateString()),
            datasets: [
                {
                    label: 'Surface Temp',
                    data: recent.map(r => r.surface_temp),
                    borderColor: '#f59e0b',
                    fill: false
                },
                {
                    label: 'Ambient Temp',
                    data: recent.map(r => r.ambient_temp),
                    borderColor: '#94a3b8',
                    borderDash: [5, 5],
                    fill: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            elements: { point: { radius: 0 } }
        }
    });

    // 3. Piezo Voltage Chart
    new Chart(document.getElementById('piezoChart'), {
        type: 'bar',
        data: {
            labels: recent.slice(-24).map(r => new Date(r.timestamp).getHours() + ':00'),
            datasets: [{
                label: 'Stabilization Voltage (V)',
                data: recent.slice(-24).map(r => r.piezo_voltage),
                backgroundColor: 'rgba(56, 189, 248, 0.5)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });

    // 4. Historical Chart
    new Chart(document.getElementById('historyChart'), {
        type: 'line',
        data: {
            labels: daily.map(d => new Date(d.timestamp).toLocaleDateString()),
            datasets: [{
                label: 'Avg Radiation (W)',
                data: daily.map(d => d.thermal_radiation_watts),
                borderColor: '#10b981',
                fill: true,
                backgroundColor: 'rgba(16, 185, 129, 0.05)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            elements: { point: { radius: 1 } }
        }
    });
});
