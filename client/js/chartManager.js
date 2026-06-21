/**
 * Chart Manager
 * Handles Chart.js temperature overview chart
 */

class ChartManager {
  constructor() {
    this.chart = null;
    this.colors = {
      jkt: '#ff6b6b',
      sg: '#4ecdc4',
      tyo: '#45b7d1',
      syd: '#96ceb4',
      nyc: '#dda0dd'
    };
    this.init();
  }

  init() {
    const ctx = document.getElementById('temp-chart');
    if (!ctx) return;

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: [],
        datasets: []
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              color: '#a0a0b0',
              font: { family: 'Inter', size: 12 },
              padding: 20,
              usePointStyle: true,
              pointStyle: 'circle'
            }
          },
          tooltip: {
            backgroundColor: '#16213e',
            titleColor: '#ffffff',
            bodyColor: '#a0a0b0',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1,
            padding: 12,
            cornerRadius: 8,
            displayColors: true,
            callbacks: {
              label: (context) => `${context.dataset.label}: ${context.parsed.y}°C`
            }
          }
        },
        scales: {
          x: {
            grid: {
              color: 'rgba(255,255,255,0.05)',
              drawBorder: false
            },
            ticks: {
              color: '#6c6c7c',
              font: { family: 'Inter', size: 11 }
            }
          },
          y: {
            grid: {
              color: 'rgba(255,255,255,0.05)',
              drawBorder: false
            },
            ticks: {
              color: '#6c6c7c',
              font: { family: 'Inter', size: 11 },
              callback: (value) => `${value}°C`
            }
          }
        }
      }
    });
  }

  update(weatherData) {
    if (!this.chart || !weatherData || weatherData.length === 0) return;

    // Extract forecast days as labels (from first location)
    const labels = weatherData[0].forecast.map(f => `${f.day}`);

    // Create datasets for each location
    const datasets = weatherData.map(location => ({
      label: `${location.country} ${location.name}`,
      data: location.forecast.map(f => f.tempMax),
      borderColor: this.colors[location.id] || this.getRandomColor(),
      backgroundColor: (this.colors[location.id] || this.getRandomColor()) + '20',
      tension: 0.3,
      fill: false,
      pointRadius: 4,
      pointHoverRadius: 6
    }));

    // Add min temp as secondary dataset
    weatherData.forEach(location => {
      datasets.push({
        label: `${location.country} ${location.name} (min)`,
        data: location.forecast.map(f => f.tempMin),
        borderColor: (this.colors[location.id] || this.getRandomColor()) + '80',
        backgroundColor: 'transparent',
        borderDash: [5, 5],
        tension: 0.3,
        fill: false,
        pointRadius: 2,
        pointHoverRadius: 4
      });
    });

    this.chart.data.labels = labels;
    this.chart.data.datasets = datasets;
    this.chart.update('none');
  }

  getRandomColor() {
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#dda0dd', '#feca57', '#ff9ff3'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  destroy() {
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  }
}

// Export for use in other modules
window.ChartManager = ChartManager;