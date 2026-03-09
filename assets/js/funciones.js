const API_URL = "https://mindicador.cl/api";
let miGrafico = null; // Variable global para borrar el gráfico previo

const inputMonto = document.getElementById('inputMonto');
const selectMoneda = document.getElementById('selectMoneda');
const btnBuscar = document.getElementById('btnBuscar');
const textoResultado = document.getElementById('textoResultado');
const errorContenedor = document.getElementById('errorContenedor');
const graficoBox = document.getElementById('graficoBox');

/* Función para buscar datos y realizar la conversión */
async function realizarConversion() {
    const monto = inputMonto.value;
    const moneda = selectMoneda.value;

    // Limpiar estados previos
    errorContenedor.textContent = "";
    textoResultado.textContent = "...";

    // Validaciones de los datos ingresados
    if (!monto || monto <= 0) {
        errorContenedor.textContent = "Error: Por favor ingrese un monto válido mayor a 0.";
        return;
    }
    if (!moneda) {
        errorContenedor.textContent = "Error: Por favor seleccione una moneda de destino.";
        return;
    }

    try {
        // Obtener los datos de la API
        const respuesta = await fetch(`${API_URL}/${moneda}`);
        
        if (!respuesta.ok) {
            throw new Error("No se pudo conectar con el servicio de indicadores.");
        }

        const datos = await respuesta.json();

        // Realizar el cálculo de conversión
        const valorMoneda = datos.serie[0].valor;
        const conversion = (monto / valorMoneda).toFixed(2);

        // Mostrar el resultado en el DOM
        textoResultado.textContent = `Resultado: $${conversion}`;

        // Preparar y mostrar el gráfico
        mostrarGrafico(datos.serie.slice(0, 10)); // Los últimos 10 días

    } catch (error) {
        // Capturar errores y mostrarlos en el DOM
        errorContenedor.textContent = `Error al procesar la solicitud: ${error.message}`;
        textoResultado.textContent = "Error";
        graficoBox.style.display = "none";
    }
}

/*Lógica para renderizar el gráfico usando Chart.js */
function mostrarGrafico(historial) {
    graficoBox.style.display = "block";
    
    // Invierto para que el gráfico se lea de pasado a presente (izquierda a derecha)
    const datosInvertidos = historial.reverse();
    
    const etiquetas = datosInvertidos.map(item => {
        const fecha = new Date(item.fecha);
        return fecha.toLocaleDateString();
    });
    const valores = datosInvertidos.map(item => item.valor);

    const ctx = document.getElementById('graficoHistorial').getContext('2d');

    // Si ya existe un gráfico, lo borramos para crear el nuevo
    if (miGrafico) {
        miGrafico.destroy();
    }

    miGrafico = new Chart(ctx, {
        type: 'line',
        data: {
            labels: etiquetas,
            datasets: [{
                label: 'Valor en los últimos 10 días',
                data: valores,
                borderColor: '#ff6b6b',
                backgroundColor: 'rgba(255, 107, 107, 0.2)',
                borderWidth: 2,
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: { color: '#333' }
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    ticks: { color: '#333' }
                },
                x: {
                    ticks: { color: '#333' }
                }
            }
        }
    });
}

// Event Listeners realizamos la acción
btnBuscar.addEventListener('click', realizarConversion);