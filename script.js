// Variable globale pour stocker les données CSV
let csvData = [];
let currentChart = null;

document.getElementById("csvForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const file = document.getElementById("csvFile").files[0];
    if (!file) return;

    const delimiter = document.getElementById("csvDelimiter").value;

    Papa.parse(file, {
        header: true,
        delimiter: delimiter,
        skipEmptyLines: true,
        dynamicTyping: true,
        complete: function (results) {
            csvData = results.data;
            afficherTableau(csvData);
            initialiserFiltre(csvData);
        }
    });
});

function afficherTableau(data) {
    const noDataMessage = document.getElementById("noDataMessage");
    const tableContainer = document.getElementById("tableContainer");
    const table = document.getElementById("csvTable");
    const thead = table.querySelector("thead");
    const tbody = table.querySelector("tbody");

    noDataMessage.classList.add("d-none");
    tableContainer.classList.remove("d-none");

    thead.innerHTML = "";
    tbody.innerHTML = "";

    const headers = Object.keys(data[0]);

    const trHead = document.createElement("tr");
    headers.forEach(h => {
        const th = document.createElement("th");
        th.textContent = h;
        trHead.appendChild(th);
    });
    thead.appendChild(trHead);

    data.forEach(row => {
        const tr = document.createElement("tr");
        headers.forEach(h => {
            const td = document.createElement("td");
            td.textContent = row[h];
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
    });
}

function initialiserFiltre(data) {
    const headers = Object.keys(data[0]);
    // const filtreContainer = document.querySelector(".card-body");
    const filtreContainer = document.getElementById("filter");
    
    filtreContainer.innerHTML = `
        <div class="row g-3">
            <div class="col-md-12">
                <label for="chartType" class="form-label fw-bold">Type de graphique</label>
                <select id="chartType" class="form-select">
                    <option value="">-- Choisir un type --</option>
                    <option value="bar">Histogramme / Bar Chart</option>
                    <option value="line">Ligne / Line Chart</option>
                    <option value="pie">Camembert / Pie Chart</option>
                    <option value="horizontalBar">Barres horizontales / Horizontal Bar Chart</option>
                    <option value="combo">Graphique combiné / Combo Chart</option>
                </select>
            </div>
            
            <div id="optionsContainer" class="col-md-12 d-none">
                <div class="row g-3">
                    <div class="col-md-6" id="labelColumnContainer">
                        <label for="labelColumn" class="form-label">Colonne des étiquettes (axe X)</label>
                        <select id="labelColumn" class="form-select">
                            ${headers.map(h => `<option value="${h}">${h}</option>`).join('')}
                        </select>
                    </div>
                    
                    <div class="col-md-6" id="valueColumnContainer">
                        <label for="valueColumn" class="form-label">Colonne des valeurs (axe Y)</label>
                        <select id="valueColumn" class="form-select">
                            ${headers.map(h => `<option value="${h}">${h}</option>`).join('')}
                        </select>
                    </div>
                    
                    <div class="col-md-6 d-none" id="value2ColumnContainer">
                        <label for="value2Column" class="form-label">2ème colonne de valeurs (pour combo)</label>
                        <select id="value2Column" class="form-select">
                            ${headers.map(h => `<option value="${h}">${h}</option>`).join('')}
                        </select>
                    </div>
                    
                    <div class="col-md-12">
                        <button id="generateChart" class="btn btn-success">
                            Générer le graphique
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.getElementById("chartType").addEventListener("change", function(e) {
        const optionsContainer = document.getElementById("optionsContainer");
        const value2Container = document.getElementById("value2ColumnContainer");
        
        if (e.target.value) {
            optionsContainer.classList.remove("d-none");
            
            if (e.target.value === "combo") {
                value2Container.classList.remove("d-none");
            } else {
                value2Container.classList.add("d-none");
            }
        } else {
            optionsContainer.classList.add("d-none");
        }
    });

    document.getElementById("generateChart").addEventListener("click", genererGraphique);
}

function genererGraphique() {
    const chartType = document.getElementById("chartType").value;
    const labelColumn = document.getElementById("labelColumn").value;
    const valueColumn = document.getElementById("valueColumn").value;
    
    if (!chartType || !labelColumn || !valueColumn) {
        alert("Veuillez sélectionner toutes les options nécessaires");
        return;
    }

    const labels = csvData.map(row => row[labelColumn]);
    const values = csvData.map(row => parseFloat(row[valueColumn]) || 0);

    // const resultContainer = document.querySelector(".card-body:last-of-type");
    const resultContainer = document.getElementById("result");
    
    if (currentChart) {
        currentChart.destroy();
    }

    // resultContainer.innerHTML = '<canvas id="myChart"></canvas>';
    resultContainer.innerHTML = `
        <canvas id="myChart"></canvas>
        <div class="mt-4 text-center">
            <button id="downloadChart" class="btn btn-success">Télécharger le graphique (PNG)</button>
        </div>
    `;
    const ctx = document.getElementById("myChart").getContext("2d");

    let chartConfig = {};

    switch(chartType) {
        case "bar":
            chartConfig = {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: valueColumn,
                        data: values,
                        backgroundColor: 'rgba(54, 162, 235, 0.6)',
                        borderColor: 'rgba(54, 162, 235, 1)',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        title: {
                            display: true,
                            text: `Histogramme - ${valueColumn} par ${labelColumn}`
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            };
            break;

        case "line":
            chartConfig = {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [{
                        label: valueColumn,
                        data: values,
                        borderColor: 'rgba(75, 192, 192, 1)',
                        backgroundColor: 'rgba(75, 192, 192, 0.2)',
                        tension: 0.1
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        title: {
                            display: true,
                            text: `Graphique en ligne - ${valueColumn} par ${labelColumn}`
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            };
            break;

        case "pie":
            chartConfig = {
                type: 'pie',
                data: {
                    labels: labels,
                    datasets: [{
                        data: values,
                        backgroundColor: [
                            'rgba(255, 99, 132, 0.6)',
                            'rgba(54, 162, 235, 0.6)',
                            'rgba(255, 206, 86, 0.6)',
                            'rgba(75, 192, 192, 0.6)',
                            'rgba(153, 102, 255, 0.6)',
                            'rgba(255, 159, 64, 0.6)'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        title: {
                            display: true,
                            text: `Camembert - ${valueColumn} par ${labelColumn}`
                        },
                        legend: {
                            position: 'right'
                        }
                    }
                }
            };
            break;

        case "horizontalBar":
            chartConfig = {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: valueColumn,
                        data: values,
                        backgroundColor: 'rgba(255, 159, 64, 0.6)',
                        borderColor: 'rgba(255, 159, 64, 1)',
                        borderWidth: 1
                    }]
                },
                options: {
                    indexAxis: 'y',
                    responsive: true,
                    plugins: {
                        title: {
                            display: true,
                            text: `Barres horizontales - ${valueColumn} par ${labelColumn}`
                        }
                    },
                    scales: {
                        x: {
                            beginAtZero: true
                        }
                    }
                }
            };
            break;

        case "combo":
            const value2Column = document.getElementById("value2Column").value;
            const values2 = csvData.map(row => parseFloat(row[value2Column]) || 0);
            
            chartConfig = {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        type: 'bar',
                        label: valueColumn,
                        data: values,
                        backgroundColor: 'rgba(54, 162, 235, 0.6)',
                        borderColor: 'rgba(54, 162, 235, 1)',
                        borderWidth: 1
                    }, {
                        type: 'line',
                        label: value2Column,
                        data: values2,
                        borderColor: 'rgba(255, 99, 132, 1)',
                        backgroundColor: 'rgba(255, 99, 132, 0.2)',
                        tension: 0.1
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        title: {
                            display: true,
                            text: `Graphique combiné - ${valueColumn} et ${value2Column} par ${labelColumn}`
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            };
            break;
    }

    currentChart = new Chart(ctx, chartConfig);

    document.getElementById("downloadChart").addEventListener("click", function() {
        // Utilisation de toBlob pour générer le PNG
        currentChart.canvas.toBlob(function(blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "graphique.png";
            a.click();
            URL.revokeObjectURL(url);
        });
    });
}