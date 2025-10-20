const botao = document.getElementById("buscar");
const campoCidade = document.getElementById("cidade");
const resultado = document.getElementById("resultado");

botao.addEventListener("click", buscarTempo);

// Permite buscar ao pressionar Enter
document.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    buscarTempo();
  }
});

function buscarTempo() {
  const cidade = campoCidade.value.trim();

  if (cidade === "") {
    resultado.textContent = "<p>Por favor, digite o nome de uma cidade.</p>";
    return;
  }

  resultado.innerHTML = "<p>⏳ Carregando...</p>";

  // 1️⃣ Busca latitude e longitude da cidade
  fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cidade)}&language=pt&limit=1`)
    .then(res => res.json())
    .then(data => {
      if (!data.results || data.results.length === 0) {
        resultado.innerHTML = "<p>Cidade não encontrada.</p>";
        return;
      }

      const latitude = data.results[0].latitude;
      const longitude = data.results[0].longitude;

      // 2️⃣ Busca dados do clima
      return fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`);
    })
    .then(response => {
      if (!response) return;
      return response.json();
    })
    .then(data => {
      if (!data) return;

      const current = data.current_weather;
      const daily = data.daily;

      resultado.innerHTML = `
        <h2>✅ Previsão para ${cidade}</h2>
        <p><strong>Temperatura Atual:</strong> ${current.temperature}°C</p>
        <p><strong>Condição:</strong> ${obterDescricaoClima(current.weathercode)}</p>
        <p><strong>Máxima:</strong> ${daily.temperature_2m_max[0]}°C</p>
        <p><strong>Mínima:</strong> ${daily.temperature_2m_min[0]}°C</p>
      `;
    })
    .catch(error => {
      resultado.innerHTML = "<p>❌ Erro ao consultar previsão.</p>";
      console.error("Erro:", error);
    });
}

// Função para traduzir código do clima para descrição
function obterDescricaoClima(code) {
  const desc = {
    0: "☀️ Céu Limpo",
    1: "🌤️ Parcialmente Nublado",
    2: "☁️ Nublado",
    3: "🌥️ Muito Nublado",
    45: "🌫️ Nevoeiro",
    48: "🌫️ Nevoeiro com gelo",
    51: "🌧️ Garoa Leve",
    53: "🌧️ Garoa Moderada",
    55: "🌧️ Garoa Forte",
    61: "🌧️ Chuva Leve",
    63: "🌧️ Chuva Moderada",
    65: "⛈️ Chuva Forte",
    71: "❄️ Neve Leve",
    73: "❄️ Neve Moderada",
    75: "❄️ Neve Forte",
    80: "🌧️ Pancadas de Chuva",
    81: "🌧️ Pancadas de Chuva",
    82: "🌧️ Pancadas de Chuva Forte",
    95: "⛈️ Tempestade",
    96: "⛈️ Tempestade com granizo leve",
    99: "⛈️ Tempestade com granizo forte"
  };
  return desc[code] || "🌡️ Desconhecido";
}
